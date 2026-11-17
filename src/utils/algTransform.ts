import type { SlotPosition } from '../types/cfop';

// Transform an algorithm to target a specific F2L slot (FR, FL, BR, BL)
export function transformAlgForSlot(baseAlg: string, slot: SlotPosition): string {
  if (!baseAlg) return '';
  switch (slot) {
    case 'FR':
      return baseAlg;
    case 'FL':
      // Mirror across L/R
      return mirrorLeftRight(baseAlg);
    case 'BR':
      // Target back right slot
      return `y ${baseAlg} y'`;
    case 'BL':
      // Target back left slot
      return `y' ${mirrorLeftRight(baseAlg)} y`;
    default:
      return baseAlg;
  }
}

// Mirrors moves across Left <-> Right
function mirrorLeftRight(alg: string): string {
  const moves = alg.trim().split(/\s+/);
  const mirrored = moves.map((move) => {
    const face = move[0];
    const mod = move.slice(1);
    let newFace = face;
    let newMod = mod;

    if (face === 'R') newFace = 'L';
    else if (face === 'L') newFace = 'R';
    else if (face === 'r') newFace = 'l';
    else if (face === 'l') newFace = 'r';

    // Inverting turns for U, D, F, B when mirrored
    if (['U', 'D', 'F', 'B'].includes(face)) {
      if (mod === '') newMod = "'";
      else if (mod === "'") newMod = '';
    } else if (['R', 'L', 'r', 'l'].includes(face)) {
      if (mod === '') newMod = "'";
      else if (mod === "'") newMod = '';
    }

    return `${newFace}${newMod}`;
  });

  return mirrored.join(' ');
}
