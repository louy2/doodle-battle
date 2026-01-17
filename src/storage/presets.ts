import type { Monster, Skill, ActiveStatus } from '../engine/types';

export const PRESET_SKILLS: Skill[] = [
  {
    id: 'skill_scratch',
    name: 'Scratch',
    type: 'normal',
    power: 40,
    accuracy: 100,
    effects: []
  },
  {
    id: 'skill_ember',
    name: 'Ember',
    type: 'fire',
    power: 40,
    accuracy: 100,
    effects: []
  },
  {
    id: 'skill_watergun',
    name: 'Water Gun',
    type: 'water',
    power: 40,
    accuracy: 100,
    effects: []
  },
  {
    id: 'skill_razorleaf',
    name: 'Razor Leaf',
    type: 'leaf',
    power: 55,
    accuracy: 95,
    effects: []
  },
  {
    id: 'skill_heal',
    name: 'Recover',
    type: 'normal',
    power: 0,
    accuracy: 100,
    effects: [{ type: 'heal', amount: 50 }]
  }
];

export const PRESET_STATUSES: ActiveStatus[] = [
    // Templates
    {
        id: 'status_poison',
        templateId: 'poison',
        name: 'Poison',
        duration: 5,
        effects: [{ type: 'dot', damage: 1/8 }] // 1/8 logic needs to be handled, currently engine uses flat number.
        // Let's stick to flat number for spec simplicity as per RFC 001, or update engine.
        // RFC said "damage: number". I'll use flat 10 for now.
    }
];
// Updating preset status to match engine type
export const PRESET_STATUS_TEMPLATES: Omit<ActiveStatus, 'id'>[] = [
    {
        templateId: 'poison',
        name: 'Poison',
        duration: 5,
        effects: [{ type: 'dot', damage: 10 }]
    }
];

export const PRESET_MONSTERS: Monster[] = [
  {
    id: 'mon_charmander',
    templateId: 'charmander',
    name: 'Char-Lizard',
    type: 'fire',
    stats: { hp: 100, maxHp: 100, atk: 52, def: 43, spd: 65 },
    skills: [PRESET_SKILLS[0], PRESET_SKILLS[1]],
    statuses: [],
    spriteUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png'
  },
  {
    id: 'mon_squirtle',
    templateId: 'squirtle',
    name: 'Squirt-Turtle',
    type: 'water',
    stats: { hp: 100, maxHp: 100, atk: 48, def: 65, spd: 43 },
    skills: [PRESET_SKILLS[0], PRESET_SKILLS[2]],
    statuses: [],
    spriteUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/7.png'
  },
  {
    id: 'mon_bulbasaur',
    templateId: 'bulbasaur',
    name: 'Bulb-Plant',
    type: 'leaf',
    stats: { hp: 100, maxHp: 100, atk: 49, def: 49, spd: 45 },
    skills: [PRESET_SKILLS[0], PRESET_SKILLS[3]],
    statuses: [],
    spriteUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png'
  }
];
