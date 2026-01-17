import { v4 as uuidv4 } from 'uuid';
import type { BattleAction, BattleState, Monster, Skill, ActiveStatus } from './types';
import { getMmuliplier } from './data/elements';

// Helper: Deep copy to avoid mutation issues
function clone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

// Helper: RNG (can be injected later for deterministic testing)
let rng = () => Math.random();
export function setRng(newRng: () => number) {
  rng = newRng;
}

function calculateDamage(attacker: Monster, defender: Monster, skill: Skill): number {
  if (skill.power === 0) return 0;

  // Apply Stat Modifiers from Status
  const getStat = (m: Monster, stat: 'atk' | 'def') => {
    let val = m.stats[stat];
    m.statuses.forEach(s => {
      s.effects.forEach(e => {
        if (e.type === 'stat_mod' && e.stat === stat) {
          val *= e.multiplier;
        }
      });
    });
    return val;
  };

  const atk = getStat(attacker, 'atk');
  const def = getStat(defender, 'def');

  const typeMod = getMmuliplier(skill.type, defender.type);
  const randomMod = 0.9 + (rng() * 0.2); // 0.9 to 1.1

  // Damage Formula: ((Atk / Def) * Power * 0.5 + 2) * Modifiers
  const damage = Math.floor( ( (atk / def) * skill.power * 0.5 + 2 ) * typeMod * randomMod );
  return Math.max(1, damage);
}

function applyStatus(target: Monster, statusTemplate: Omit<ActiveStatus, 'id'>, log: string[]) {
  const newStatus: ActiveStatus = { ...statusTemplate, id: uuidv4() };
  target.statuses.push(newStatus);
  log.push(`${target.name} is now ${newStatus.name}!`);
}

function processTurn(
  attacker: Monster,
  defender: Monster,
  action: BattleAction,
  log: string[]
): boolean {
  // Returns true if turn execution should continue (defender not dead)

  // 1. Check Stun
  let stunned = false;
  attacker.statuses.forEach(s => {
    s.effects.forEach(e => {
      if (e.type === 'stun' && rng() < e.chance) {
        stunned = true;
      }
    });
  });

  if (stunned) {
    log.push(`${attacker.name} is stunned and cannot move!`);
    return true;
  }

  // 2. Find Skill
  const skill = attacker.skills.find(s => s.id === action.skillId);
  if (!skill) {
    log.push(`${attacker.name} tries to use unknown skill...`);
    return true;
  }

  log.push(`${attacker.name} uses ${skill.name}!`);

  // 3. Accuracy Check
  if (rng() * 100 > skill.accuracy) {
    log.push(`${attacker.name} missed!`);
    return true;
  }

  // 4. Damage
  if (skill.power > 0) {
    const damage = calculateDamage(attacker, defender, skill);
    defender.stats.hp = Math.max(0, defender.stats.hp - damage);
    log.push(`It deals ${damage} damage!`);

    // Type effectiveness log
    const typeMod = getMmuliplier(skill.type, defender.type);
    if (typeMod > 1) log.push("It's super effective!");
    if (typeMod < 1) log.push("It's not very effective...");
  }

  if (defender.stats.hp === 0) return false; // KO

  // 5. Skill Effects
  if (skill.effects) {
    skill.effects.forEach(effect => {
      if (effect.type === 'apply_status') {
        const target = effect.target === 'self' ? attacker : defender;
        applyStatus(target, effect.status, log);
      } else if (effect.type === 'heal') {
        attacker.stats.hp = Math.min(attacker.stats.maxHp, attacker.stats.hp + effect.amount);
        log.push(`${attacker.name} healed ${effect.amount} HP!`);
      }
    });
  }

  return true;
}

function processEndOfTurn(monster: Monster, log: string[]) {
  // DoT and Duration Tick
  for (let i = monster.statuses.length - 1; i >= 0; i--) {
    const status = monster.statuses[i];

    // DoT
    status.effects.forEach(e => {
      if (e.type === 'dot') {
        monster.stats.hp = Math.max(0, monster.stats.hp - e.damage);
        log.push(`${monster.name} takes ${e.damage} damage from ${status.name}!`);
      }
    });

    if (monster.stats.hp === 0) return; // KO check handled by main loop usually, but good to know

    // Tick Duration
    status.duration -= 1;
    if (status.duration <= 0) {
      log.push(`${monster.name}'s ${status.name} wore off.`);
      monster.statuses.splice(i, 1);
    }
  }
}

export function resolveRound(
  initialState: BattleState,
  p1Action: BattleAction,
  p2Action: BattleAction
): BattleState {
  const state = clone(initialState);
  const { player1, player2 } = state.monsters;
  const log = state.log; // Append to existing log

  log.push(`--- Turn ${state.currentTurn + 1} ---`);

  // Determine Order
  // Speed check needs to account for status modifiers
  const getSpeed = (m: Monster) => {
    let val = m.stats.spd;
    m.statuses.forEach(s => s.effects.forEach(e => {
        if (e.type === 'stat_mod' && e.stat === 'spd') val *= e.multiplier;
    }));
    return val;
  };

  const p1Spd = getSpeed(player1);
  const p2Spd = getSpeed(player2);

  let first = player1;
  let second = player2;
  let firstAction = p1Action;
  let secondAction = p2Action;

  if (p2Spd > p1Spd) {
    first = player2;
    second = player1;
    firstAction = p2Action;
    secondAction = p1Action;
  } else if (p2Spd === p1Spd && rng() > 0.5) {
     // Speed tie break
    first = player2;
    second = player1;
    firstAction = p2Action;
    secondAction = p1Action;
  }

  // 1. First Action
  if (!processTurn(first, second, firstAction, log)) {
    // Second died
    state.phase = first === player1 ? 'victory_p1' : 'victory_p2';
    log.push(`${second.name} fainted!`);
    return state;
  }

  // 2. Second Action
  if (!processTurn(second, first, secondAction, log)) {
    // First died
    state.phase = second === player1 ? 'victory_p1' : 'victory_p2';
    log.push(`${first.name} fainted!`);
    return state;
  }

  // 3. End of Turn Effects
  processEndOfTurn(player1, log);
  if (player1.stats.hp === 0) {
    state.phase = 'victory_p2';
    log.push(`${player1.name} fainted!`);
    return state;
  }

  processEndOfTurn(player2, log);
  if (player2.stats.hp === 0) {
    state.phase = 'victory_p1';
    log.push(`${player2.name} fainted!`);
    return state;
  }

  state.currentTurn += 1;
  state.phase = 'input'; // Back to input

  return state;
}
