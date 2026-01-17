import type { ElementType } from '../types';

export const TYPE_CHART: Record<ElementType, Record<ElementType, number>> = {
  normal: { normal: 1, fire: 1, water: 1, leaf: 1 },
  fire:   { normal: 1, fire: 0.5, water: 0.5, leaf: 2 },
  water:  { normal: 1, fire: 2, water: 0.5, leaf: 0.5 },
  leaf:   { normal: 1, fire: 0.5, water: 2, leaf: 0.5 },
};

export function getMmuliplier(attacker: ElementType, defender: ElementType): number {
  return TYPE_CHART[attacker][defender];
}
