import type { BottomColor } from '../context/CubeSettingsContext';
import type { SlotPosition } from '../types/cfop';
import { invertAlgorithm } from './scrambleGenerator';

export type FaceId = 'U' | 'D' | 'F' | 'B' | 'L' | 'R';

export type Cube3x3State = Record<FaceId, FaceId[]>;

export function createSolved3x3(): Cube3x3State {
  return {
    U: Array(9).fill('U'),
    D: Array(9).fill('D'),
    F: Array(9).fill('F'),
    B: Array(9).fill('B'),
    L: Array(9).fill('L'),
    R: Array(9).fill('R'),
  };
}

export function clone3x3(s: Cube3x3State): Cube3x3State {
  return {
    U: [...s.U],
    D: [...s.D],
    F: [...s.F],
    B: [...s.B],
    L: [...s.L],
    R: [...s.R],
  };
}

function rotCW(f: FaceId[]): FaceId[] {
  return [f[6], f[3], f[0], f[7], f[4], f[1], f[8], f[5], f[2]];
}

type StickerLoc = [FaceId, number];

function cycle4(
  state: Cube3x3State,
  a: StickerLoc[],
  b: StickerLoc[],
  c: StickerLoc[],
  d: StickerLoc[]
): void {
  const tmp = a.map(([f, i]) => state[f][i]);
  for (let k = 0; k < a.length; k++) state[a[k][0]][a[k][1]] = state[d[k][0]][d[k][1]];
  for (let k = 0; k < d.length; k++) state[d[k][0]][d[k][1]] = state[c[k][0]][c[k][1]];
  for (let k = 0; k < c.length; k++) state[c[k][0]][c[k][1]] = state[b[k][0]][b[k][1]];
  for (let k = 0; k < b.length; k++) state[b[k][0]][b[k][1]] = tmp[k];
}

export function applyMoveCW3x3(s: Cube3x3State, base: string): void {
  switch (base) {
    case 'U':
      s.U = rotCW(s.U);
      cycle4(
        s,
        [['F', 0], ['F', 1], ['F', 2]],
        [['L', 0], ['L', 1], ['L', 2]],
        [['B', 0], ['B', 1], ['B', 2]],
        [['R', 0], ['R', 1], ['R', 2]]
      );
      break;
    case 'D':
      s.D = rotCW(s.D);
      cycle4(
        s,
        [['F', 6], ['F', 7], ['F', 8]],
        [['R', 6], ['R', 7], ['R', 8]],
        [['B', 6], ['B', 7], ['B', 8]],
        [['L', 6], ['L', 7], ['L', 8]]
      );
      break;
    case 'R':
      s.R = rotCW(s.R);
      cycle4(
        s,
        [['F', 2], ['F', 5], ['F', 8]],
        [['U', 2], ['U', 5], ['U', 8]],
        [['B', 6], ['B', 3], ['B', 0]],
        [['D', 2], ['D', 5], ['D', 8]]
      );
      break;
    case 'L':
      s.L = rotCW(s.L);
      cycle4(
        s,
        [['F', 0], ['F', 3], ['F', 6]],
        [['D', 0], ['D', 3], ['D', 6]],
        [['B', 8], ['B', 5], ['B', 2]],
        [['U', 0], ['U', 3], ['U', 6]]
      );
      break;
    case 'F':
      s.F = rotCW(s.F);
      cycle4(
        s,
        [['U', 6], ['U', 7], ['U', 8]],
        [['R', 0], ['R', 3], ['R', 6]],
        [['D', 2], ['D', 1], ['D', 0]],
        [['L', 8], ['L', 5], ['L', 2]]
      );
      break;
    case 'B':
      s.B = rotCW(s.B);
      cycle4(
        s,
        [['U', 2], ['U', 1], ['U', 0]],
        [['L', 0], ['L', 3], ['L', 6]],
        [['D', 6], ['D', 7], ['D', 8]],
        [['R', 8], ['R', 5], ['R', 2]]
      );
      break;
    case 'M':
      cycle4(
        s,
        [['F', 1], ['F', 4], ['F', 7]],
        [['D', 1], ['D', 4], ['D', 7]],
        [['B', 7], ['B', 4], ['B', 1]],
        [['U', 1], ['U', 4], ['U', 7]]
      );
      break;
    case 'E':
      cycle4(
        s,
        [['F', 3], ['F', 4], ['F', 5]],
        [['R', 3], ['R', 4], ['R', 5]],
        [['B', 3], ['B', 4], ['B', 5]],
        [['L', 3], ['L', 4], ['L', 5]]
      );
      break;
    case 'S':
      cycle4(
        s,
        [['U', 3], ['U', 4], ['U', 5]],
        [['R', 1], ['R', 4], ['R', 7]],
        [['D', 5], ['D', 4], ['D', 3]],
        [['L', 7], ['L', 4], ['L', 1]]
      );
      break;
    case 'r':
    case 'Rw':
      applyMoveCW3x3(s, 'R');
      applyMoveCW3x3(s, 'M');
      applyMoveCW3x3(s, 'M');
      applyMoveCW3x3(s, 'M');
      break;
    case 'l':
    case 'Lw':
      applyMoveCW3x3(s, 'L');
      applyMoveCW3x3(s, 'M');
      break;
    case 'u':
    case 'Uw':
      applyMoveCW3x3(s, 'U');
      applyMoveCW3x3(s, 'E');
      applyMoveCW3x3(s, 'E');
      applyMoveCW3x3(s, 'E');
      break;
    case 'd':
    case 'Dw':
      applyMoveCW3x3(s, 'D');
      applyMoveCW3x3(s, 'E');
      break;
    case 'f':
    case 'Fw':
      applyMoveCW3x3(s, 'F');
      applyMoveCW3x3(s, 'S');
      break;
    case 'b':
    case 'Bw':
      applyMoveCW3x3(s, 'B');
      applyMoveCW3x3(s, 'S');
      applyMoveCW3x3(s, 'S');
      applyMoveCW3x3(s, 'S');
      break;
    case 'x':
      applyMoveCW3x3(s, 'R');
      applyMoveCW3x3(s, 'M');
      applyMoveCW3x3(s, 'M');
      applyMoveCW3x3(s, 'M');
      applyMoveCW3x3(s, 'L');
      applyMoveCW3x3(s, 'L');
      applyMoveCW3x3(s, 'L');
      break;
    case 'y':
      applyMoveCW3x3(s, 'U');
      applyMoveCW3x3(s, 'E');
      applyMoveCW3x3(s, 'E');
      applyMoveCW3x3(s, 'E');
      applyMoveCW3x3(s, 'D');
      applyMoveCW3x3(s, 'D');
      applyMoveCW3x3(s, 'D');
      break;
    case 'z':
      applyMoveCW3x3(s, 'F');
      applyMoveCW3x3(s, 'S');
      applyMoveCW3x3(s, 'B');
      applyMoveCW3x3(s, 'B');
      applyMoveCW3x3(s, 'B');
      break;
  }
}

export function applyAlg3x3(initial: Cube3x3State, algStr: string): Cube3x3State {
  const s = clone3x3(initial);
  if (!algStr) return s;
  const tokens = algStr
    .replace(/[()[\]{}]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  for (const tok of tokens) {
    let base = tok;
    let times = 1;
    if (tok.endsWith("2'")) {
      base = tok.slice(0, -2);
      times = 2;
    } else if (tok.endsWith("'")) {
      base = tok.slice(0, -1);
      times = 3;
    } else if (tok.endsWith('2')) {
      base = tok.slice(0, -1);
      times = 2;
    }
    for (let i = 0; i < times; i++) {
      applyMoveCW3x3(s, base);
    }
  }
  return s;
}

// Color mapping matching WCA standard (U=White, D=Yellow, F=Green, B=Blue, L=Orange, R=Red)
export const WCA_FACE_HEX: Record<FaceId, { fill: string; stroke: string }> = {
  U: { fill: '#f8fafc', stroke: '#cbd5e1' }, // White
  D: { fill: '#facc15', stroke: '#ca8a04' }, // Yellow
  F: { fill: '#22c55e', stroke: '#15803d' }, // Green
  B: { fill: '#3b82f6', stroke: '#1d4ed8' }, // Blue
  L: { fill: '#f97316', stroke: '#c2410c' }, // Orange
  R: { fill: '#ef4444', stroke: '#b91c1c' }, // Red
};

export const CORNER_CUBIES: Record<string, [StickerLoc, StickerLoc, StickerLoc]> = {
  UFL: [['U', 6], ['F', 0], ['L', 2]],
  UFR: [['U', 8], ['F', 2], ['R', 0]],
  UBL: [['U', 0], ['B', 2], ['L', 0]],
  UBR: [['U', 2], ['B', 0], ['R', 2]],
  DFL: [['D', 0], ['F', 6], ['L', 8]],
  DFR: [['D', 2], ['F', 8], ['R', 6]],
  DBL: [['D', 6], ['B', 8], ['L', 6]],
  DBR: [['D', 8], ['B', 6], ['R', 8]],
};

export const EDGE_CUBIES: Record<string, [StickerLoc, StickerLoc]> = {
  UB: [['U', 1], ['B', 1]],
  UR: [['U', 5], ['R', 1]],
  UF: [['U', 7], ['F', 1]],
  UL: [['U', 3], ['L', 1]],
  FR: [['F', 5], ['R', 3]],
  FL: [['F', 3], ['L', 5]],
  BR: [['B', 3], ['R', 5]],
  BL: [['B', 5], ['L', 3]],
  DF: [['D', 1], ['F', 7]],
  DR: [['D', 5], ['R', 7]],
  DB: [['D', 7], ['B', 7]],
  DL: [['D', 3], ['L', 7]],
};

export type StickerRole = 'target' | 'solved-f2l' | 'dim-ll';

export interface F2LVisualAnalysis {
  state: Cube3x3State;
  roles: Record<FaceId, StickerRole[]>;
  cornerLocation: string;
  edgeLocation: string;
}

/**
 * Computes the normalized start state of an F2L case for isometric U-F-R viewing.
 * If slot is FL/BR/BL, rotates the camera frame around y so the active target slot
 * sits front-and-center at FR in the isometric view with accurate face colors!
 */
export function computeF2LCaseVisual(
  solveAlgForSlot: string,
  bottomColor: BottomColor,
  slot: SlotPosition = 'FR'
): F2LVisualAnalysis {
  const baseOrientation = bottomColor === 'white' ? 'z2' : '';
  const baseSolved = applyAlg3x3(createSolved3x3(), baseOrientation);
  const inv = invertAlgorithm(solveAlgForSlot);

  // Find y pre-rotation so centers match baseSolved (anchors F=Green, R=Orange/Red before solve)
  let anchored = applyAlg3x3(baseSolved, inv);
  for (const pre of ['', 'y', 'y2', "y'"]) {
    const candidate = applyAlg3x3(baseSolved, `${pre} ${inv}`.trim());
    if (
      candidate.F[4] === baseSolved.F[4] &&
      candidate.R[4] === baseSolved.R[4] &&
      candidate.D[4] === baseSolved.D[4]
    ) {
      anchored = candidate;
      break;
    }
  }

  // Rotate camera view so target slot is positioned at front-right (DFR/FR) of isometric diagram
  const slotCameraRot: Record<SlotPosition, string> = {
    FR: '',
    FL: "y'",
    BR: 'y',
    BL: 'y2',
  };
  const viewState = applyAlg3x3(anchored, slotCameraRot[slot]);

  const topFaceColor = viewState.U[4]; // Yellow when bottom=white, White when bottom=yellow
  const bottomFaceColor = viewState.D[4];
  const frontFaceColor = viewState.F[4];
  const rightFaceColor = viewState.R[4];

  const roles: Record<FaceId, StickerRole[]> = {
    U: Array(9).fill('dim-ll'),
    D: Array(9).fill('solved-f2l'),
    F: Array(9).fill('solved-f2l'),
    B: Array(9).fill('solved-f2l'),
    L: Array(9).fill('solved-f2l'),
    R: Array(9).fill('solved-f2l'),
  };

  // Centers
  roles.U[4] = 'dim-ll';
  roles.D[4] = 'solved-f2l';
  roles.F[4] = 'solved-f2l';
  roles.B[4] = 'solved-f2l';
  roles.L[4] = 'solved-f2l';
  roles.R[4] = 'solved-f2l';

  let cornerLocation = 'UFR';
  let edgeLocation = 'UR';

  // Classify all 8 corners
  for (const [locName, locs] of Object.entries(CORNER_CUBIES)) {
    const colors = locs.map(([f, i]) => viewState[f][i]);
    const isLL = colors.includes(topFaceColor);
    const isTarget =
      colors.includes(bottomFaceColor) &&
      colors.includes(frontFaceColor) &&
      colors.includes(rightFaceColor);

    const role: StickerRole = isTarget ? 'target' : isLL ? 'dim-ll' : 'solved-f2l';
    if (isTarget) cornerLocation = locName;
    for (const [f, i] of locs) {
      roles[f][i] = role;
    }
  }

  // Classify all 12 edges
  for (const [locName, locs] of Object.entries(EDGE_CUBIES)) {
    const colors = locs.map(([f, i]) => viewState[f][i]);
    const isLL = colors.includes(topFaceColor);
    const isTarget = colors.includes(frontFaceColor) && colors.includes(rightFaceColor);

    const role: StickerRole = isTarget ? 'target' : isLL ? 'dim-ll' : 'solved-f2l';
    if (isTarget) edgeLocation = locName;
    for (const [f, i] of locs) {
      roles[f][i] = role;
    }
  }

  return {
    state: viewState,
    roles,
    cornerLocation,
    edgeLocation,
  };
}
