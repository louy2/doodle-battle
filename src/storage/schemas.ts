import { z } from 'zod';

export const ElementTypeSchema = z.enum(['normal', 'fire', 'water', 'leaf']);

export const StatsSchema = z.object({
  hp: z.number(),
  maxHp: z.number(),
  atk: z.number(),
  def: z.number(),
  spd: z.number(),
});

export const StatusBehaviorSchema = z.union([
  z.object({ type: z.literal('dot'), damage: z.number() }),
  z.object({ type: z.literal('stat_mod'), stat: z.enum(['atk', 'def', 'spd']), multiplier: z.number() }),
  z.object({ type: z.literal('stun'), chance: z.number() }),
]);

export const ActiveStatusSchema = z.object({
  id: z.string(),
  templateId: z.string(),
  name: z.string(),
  duration: z.number(),
  effects: z.array(StatusBehaviorSchema),
});

export const SkillEffectSchema = z.union([
  z.object({
    type: z.literal('apply_status'),
    target: z.enum(['self', 'enemy']),
    status: ActiveStatusSchema.omit({ id: true })
  }),
  z.object({ type: z.literal('heal'), amount: z.number() }),
]);

export const SkillSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: ElementTypeSchema,
  power: z.number(),
  accuracy: z.number(),
  effects: z.array(SkillEffectSchema).optional(),
});

export const MonsterSchema = z.object({
  id: z.string(),
  templateId: z.string(),
  name: z.string(),
  type: ElementTypeSchema,
  stats: StatsSchema,
  skills: z.array(SkillSchema),
  statuses: z.array(ActiveStatusSchema),
  spriteUrl: z.string(),
});

export const SaveDataSchema = z.object({
  version: z.number(),
  monsters: z.array(MonsterSchema),
  skills: z.array(SkillSchema),
  statusTemplates: z.array(ActiveStatusSchema.omit({ id: true })),
});

export type SaveData = z.infer<typeof SaveDataSchema>;
