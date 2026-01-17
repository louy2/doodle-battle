export type ElementType = 'normal' | 'fire' | 'water' | 'leaf';

export interface Stats {
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
}

export type StatusBehavior =
  | { type: 'dot'; damage: number } // Damage over time
  | { type: 'stat_mod'; stat: 'atk' | 'def' | 'spd'; multiplier: number }
  | { type: 'stun'; chance: number }; // Chance to skip turn

export interface ActiveStatus {
  id: string; // unique instance id
  templateId: string; // e.g., "poison"
  name: string;
  duration: number; // Turns remaining
  effects: StatusBehavior[];
}

export type SkillEffect =
  | { type: 'apply_status'; target: 'self' | 'enemy'; status: Omit<ActiveStatus, 'id'> }
  | { type: 'heal'; amount: number };

export interface Skill {
  id: string;
  name: string;
  type: ElementType;
  power: number; // 0 for status moves
  accuracy: number; // 0-100
  effects?: SkillEffect[];
}

export interface Monster {
  id: string; // instance id
  templateId: string; // species id
  name: string;
  type: ElementType;
  stats: Stats;
  skills: Skill[];
  statuses: ActiveStatus[];
  spriteUrl: string;
}

export interface BattleState {
  monsters: {
    player1: Monster;
    player2: Monster;
  };
  currentTurn: number;
  phase: 'input' | 'resolution' | 'gameover' | 'victory_p1' | 'victory_p2';
  log: string[];
}

export interface BattleAction {
  playerId: 'player1' | 'player2';
  type: 'attack';
  skillId: string;
}
