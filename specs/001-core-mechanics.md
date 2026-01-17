# RFC 001: Core Mechanics & Data Schema

## 1. Overview
The core of the simulator is a 1v1 turn-based battle engine. The engine handles state transitions, damage calculations, and status effect management. It is designed to be deterministic (seeded RNG) or non-deterministic, but for now we assume standard Javascript `Math.random()`.

## 2. Stats
Monsters have the following base stats:
- **HP (Health Points):** Current / Max. Reaching 0 results in defeat.
- **Attack (Atk):** Determines physical/magical damage output.
- **Defense (Def):** Reduces incoming damage.
- **Speed (Spd):** Determines turn order.

## 3. Elemental Types
To start, we will use a classic 4-element system:
- **Normal:** Neutral.
- **Fire:** Strong against Leaf, Weak against Water.
- **Water:** Strong against Fire, Weak against Leaf.
- **Leaf:** Strong against Water, Weak against Fire.

**Multipliers:**
- Advantage: 2.0x
- Disadvantage: 0.5x
- Neutral: 1.0x

## 4. Skills
A Skill consists of:
- **Name:** String (e.g., "Scratch", "Ember").
- **Type:** Element.
- **Power:** Integer (Base damage). 0 for status moves.
- **Accuracy:** Integer (0-100).
- **Cost:** (Optional for now, maybe PP later).
- **Effects:** List of side effects.

### Skill Effects
Effects can be:
- `applyStatus`: Adds a status condition to the target or self.
- `heal`: Restores HP.

## 5. Status Effects (The "Builder" System)
Status effects are data-driven, defined by a component-like structure.
A Status object instance on a monster looks like:
```typescript
interface ActiveStatus {
  id: string; // unique instance id
  templateId: string; // e.g., "poison"
  name: string;
  duration: number; // Turns remaining
  effects: StatusBehavior[];
}

type StatusBehavior =
  | { type: 'dot', damage: number } // Damage over time
  | { type: 'stat_mod', stat: 'atk' | 'def' | 'spd', multiplier: number }
  | { type: 'stun', chance: number } // Chance to skip turn
```

## 6. Battle Logic

### State Machine
The battle state consists of:
- **Player 1 Monster** (Active)
- **Player 2 Monster** (Active)
- **Current Turn:** 0, 1...
- **Phase:** `Input` | `Resolution` | `GameOver`
- **Log:** History of events.

### Damage Formula
```
Damage = floor( ( (Attacker.Atk / Defender.Def) * Power * 0.5 + 2 ) * TypeMod * Random(0.9, 1.1) )
```
*Note: The "+2" ensures minimum damage logic exists similar to other games.*

### Turn Flow
1. **Input Phase:** Both players (or Player + AI) select an action.
   - In 1v1 hotseat, P1 selects, then P2 selects.
2. **Resolution Phase:**
   - Determine order based on Speed.
   - **First Attacker:**
     - Check Status (Stun?).
     - Execute Skill (Check Accuracy).
     - Apply Damage/Effects.
     - Check KO.
   - **Second Attacker** (if not KO'd):
     - Check Status.
     - Execute Skill.
     - Apply Damage/Effects.
     - Check KO.
   - **End of Turn:**
     - Apply DoT effects.
     - Reduce Status durations.
3. **Loop** back to Input, or transition to **GameOver**.

## 7. Data Models (Types)

```typescript
export type ElementType = 'normal' | 'fire' | 'water' | 'leaf';

export interface Stats {
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
}

export interface Skill {
  id: string;
  name: string;
  type: ElementType;
  power: number;
  accuracy: number;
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
```
