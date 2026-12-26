/**
 * Square-1 as 24 wedges of 30°, in the numbering of the `cubing` WEDGES orbit.
 * Slots 0-11 are the top layer, clockwise from above starting just left of the front centre;
 * 12-23 are the bottom layer, clockwise from below starting at the front centre.
 * A corner is two neighbouring wedges: 'a' and then 'b' in clockwise order. 'e' is an edge.
 */
export type WedgeKind = 'a' | 'b' | 'e';

export const wedgeKind = (wedge: number): WedgeKind =>
  wedge < 12 ? (['a', 'b', 'e'] as const)[wedge % 3] : (['e', 'a', 'b'] as const)[wedge % 3];

/** Slots right after a cut of the slice plane. A corner's second half there blocks the slice. */
const SLOTS_AFTER_CUT = [0, 6, 12, 18];

const mod12 = (n: number) => ((n % 12) + 12) % 12;

/** False when some `/` in the algorithm, played from a solved puzzle, would cut through a corner. */
export function isSquare1Sliceable(alg: string): boolean {
  let slots = Array.from({ length: 24 }, (_, i) => i);
  for (const [token, top, bottom] of alg.matchAll(/\/|\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/g)) {
    if (token === '/') {
      if (SLOTS_AFTER_CUT.some((slot) => wedgeKind(slots[slot]) === 'b')) return false;
      slots = [...slots.slice(0, 6), ...slots.slice(12, 18), ...slots.slice(6, 12), ...slots.slice(18)];
    } else {
      const before = slots;
      slots = before.map((_, i) =>
        i < 12 ? before[mod12(i - Number(top))] : before[12 + mod12(i - 12 - Number(bottom))]
      );
    }
  }
  return true;
}
