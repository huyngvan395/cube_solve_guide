// Comprehensive CFOP Types for Sub-15 CFOP Trainer

export type LearningState = 'unlearned' | 'learning' | 'mastered';

export type SlotPosition = 'FR' | 'FL' | 'BR' | 'BL';

export interface F2LCase {
  id: number; // 1 to 41
  name: string;
  group:
    | 'Basic Inserts'
    | 'Split Pair'
    | 'Connected Pair'
    | 'Corner in Slot'
    | 'Edge in Slot'
    | 'Both in Slot';
  alg: string; // Standard FR-anchored solve
  rotationlessAlg?: string;
  backSlotAlg?: string;
  setupAlg?: string;
  recognitionHint?: string; // Quick visual cue so user knows immediately if it matches their cube
  triggerNotes: string;
  sub15Tip: string;
}

export type OLLGroup =
  | 'Dot'
  | 'Square'
  | 'Lightning'
  | 'Fish'
  | 'Knight'
  | 'OCLL'
  | 'Awkward'
  | 'P-Shape'
  | 'T-Shape'
  | 'C-Shape'
  | 'W-Shape'
  | 'L-Shape'
  | 'Line';

export interface OLLCase {
  id: number; // 1 to 57
  name: string;
  group: OLLGroup;
  alg: string;
  alternativeAlgs?: string[];
  // 3x3 grid: 1 = yellow on U face, 0 = non-yellow
  topGrid: number[][]; // [row 0..2][col 0..2]
  // Yellow sticker orientations on outer rim (0=left/top, 1=center, 2=right/bottom)
  sideBars: {
    top?: number[]; // facing Back
    bottom?: number[]; // facing Front
    left?: number[]; // facing Left
    right?: number[]; // facing Right
  };
}

export type PLLGroup = 'Adjacent Swap' | 'Diagonal Swap' | 'EPLL' | 'G-Perms';

export interface PLLCase {
  id: string; // 'Aa', 'T', 'Ua', etc.
  name: string; // 'T-Perm', 'Ua-Perm', etc.
  group: PLLGroup;
  alg: string;
  alternativeAlgs?: string[];
  recognitionClues: string;
  twoSidedClues: {
    frontRight: string;
    description: string;
  };
  // Grid permutation representation or arrows
  arrows: Array<{
    from: [number, number]; // [row, col] on 3x3 U face
    to: [number, number];
    isDoubleHeaded?: boolean;
    color?: string;
  }>;
  // 12 side stickers on outer rim (B, F, L, R), expressed as solved face letter ('F'|'R'|'B'|'L')
  sideColors?: {
    top: ('F' | 'R' | 'B' | 'L')[]; // Back face: [ULB, UB, UBR]
    bottom: ('F' | 'R' | 'B' | 'L')[]; // Front face: [UFL, UF, URF]
    left: ('F' | 'R' | 'B' | 'L')[]; // Left face: [ULB, UL, UFL]
    right: ('F' | 'R' | 'B' | 'L')[]; // Right face: [UBR, UR, URF]
  };
}

export interface SplitTimes {
  cross?: number;
  f2l?: number;
  oll?: number;
  pll?: number;
}

export interface SolveRecord {
  id: string;
  timestamp: number;
  totalTime: number; // in seconds
  splits?: SplitTimes;
  scramble?: string; // missing when the player scrambled freely
  inspectionTime?: number;
  isBlindCross?: boolean;
  notes?: string;
}

export interface Sub15Standard {
  cross: number; // 1.8s (12%)
  f2l: number; // 7.5s (50%)
  oll: number; // 2.5s (17%)
  pll: number; // 3.2s (21%)
  total: number; // 15.0s
}

export const SUB_15_BENCHMARKS: Sub15Standard = {
  cross: 1.8,
  f2l: 7.5,
  oll: 2.5,
  pll: 3.2,
  total: 15.0,
};
