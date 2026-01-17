import { describe, it, expect, beforeEach } from 'vitest';
import { resolveRound, setRng } from './battle';
import type { BattleState, Monster, Skill } from './types';

const tackle: Skill = {
  id: 'tackle',
  name: 'Tackle',
  type: 'normal',
  power: 40,
  accuracy: 100
};

const ember: Skill = {
  id: 'ember',
  name: 'Ember',
  type: 'fire',
  power: 40,
  accuracy: 100
};

const leafBlade: Skill = {
  id: 'leaf_blade',
  name: 'Leaf Blade',
  type: 'leaf',
  power: 40,
  accuracy: 100
};

const poisonPowder: Skill = {
    id: 'poison',
    name: 'Poison',
    type: 'leaf',
    power: 0,
    accuracy: 100,
    effects: [{
        type: 'apply_status',
        target: 'enemy',
        status: {
            templateId: 'poison',
            name: 'Poison',
            duration: 3,
            effects: [{ type: 'dot', damage: 10 }]
        }
    }]
};

function createMonster(id: string, name: string, type: any, spd: number): Monster {
  return {
    id,
    templateId: 'test',
    name,
    type,
    stats: { hp: 100, maxHp: 100, atk: 50, def: 50, spd },
    skills: [tackle, ember, leafBlade, poisonPowder],
    statuses: [],
    spriteUrl: ''
  };
}

describe('Battle Engine', () => {
  let state: BattleState;

  beforeEach(() => {
    // Deterministic RNG: returns 0.5 (middle of range)
    setRng(() => 0.5);

    state = {
      monsters: {
        player1: createMonster('p1', 'Char', 'fire', 10),
        player2: createMonster('p2', 'Bulb', 'leaf', 5)
      },
      currentTurn: 0,
      phase: 'input',
      log: []
    };
  });

  it('should have P1 attack first due to speed', () => {
    // P1 (Speed 10) vs P2 (Speed 5)
    // P1 uses Ember (Fire) vs P2 (Leaf) -> Super effective

    const newState = resolveRound(
      state,
      { playerId: 'player1', type: 'attack', skillId: 'ember' },
      { playerId: 'player2', type: 'attack', skillId: 'tackle' }
    );

    // Check log to see order
    expect(newState.log[1]).toContain('Char uses Ember');
    expect(newState.log).toContain("It's super effective!");
  });

  it('should calculate damage correctly with type advantage', () => {
    // Fire (Atk 50) vs Leaf (Def 50). Power 40.
    // Formula: ((50/50 * 40 * 0.5) + 2) * 2.0 (Type) * 1.0 (RNG 0.5 maps to 1.0 logic in code?)
    // Wait, code says: randomMod = 0.9 + (0.5 * 0.2) = 1.0. Correct.
    // ((1 * 20) + 2) * 2 * 1 = 44 damage.

    const newState = resolveRound(
      state,
      { playerId: 'player1', type: 'attack', skillId: 'ember' },
      { playerId: 'player2', type: 'attack', skillId: 'tackle' }
    );

    const p2Health = newState.monsters.player2.stats.hp;
    expect(p2Health).toBe(100 - 44);
  });

  it('should apply status effects and deal DoT', () => {
    // P1 uses PoisonPowder
    const newState = resolveRound(
      state,
      { playerId: 'player1', type: 'attack', skillId: 'poison' },
      { playerId: 'player2', type: 'attack', skillId: 'tackle' }
    );

    // P2 should have status
    expect(newState.monsters.player2.statuses.length).toBe(1);
    expect(newState.monsters.player2.statuses[0].name).toBe('Poison');

    // End of turn, DoT should trigger.
    // P2 took 0 damage from skill, but 10 from poison at end of turn.
    // Also P2 attacked back with tackle (Normal vs Fire -> 0.5x? No, Fire/Normal is 1x).
    // Tackle: ((50/50 * 40 * 0.5) + 2) * 1 * 1 = 22 damage to P1.

    expect(newState.monsters.player1.stats.hp).toBe(100 - 22);
    expect(newState.monsters.player2.stats.hp).toBe(100 - 10);
    expect(newState.log).toContain('Bulb takes 10 damage from Poison!');
  });

  it('should end game when HP reaches 0', () => {
    state.monsters.player2.stats.hp = 10;

    const newState = resolveRound(
      state,
      { playerId: 'player1', type: 'attack', skillId: 'ember' }, // Deals 44
      { playerId: 'player2', type: 'attack', skillId: 'tackle' }
    );

    expect(newState.monsters.player2.stats.hp).toBe(0);
    expect(newState.phase).toBe('victory_p1');
    expect(newState.log).toContain('Bulb fainted!');
  });
});
