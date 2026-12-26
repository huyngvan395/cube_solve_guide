import type { SupportedPuzzleId } from '../components/Rubik3DViewer';

export type PuzzleCategory = 'nxn' | 'wca_variant' | 'extended_variant';

export type CaseLevel = 'beginner' | 'speed';

export type CaseVisualSpec =
  | {
      kind: '2x2-iso';
      alg: string;
      mode: 'oll' | 'pbl';
      swapHint?: 'adj-top' | 'diag-top' | 'diag-both' | 'adj-both' | 'adj-diag';
    }
  | {
      kind: '3x3-iso';
      alg: string;
      highlight?: 'f2l' | 'll' | 'full';
    }
  | {
      kind: '4x4-pattern';
      submode:
        | 'l2c-bar'
        | 'l2c-diag'
        | 'l2c-single'
        | 'edge-flip'
        | 'l2e-pair'
        | 'l2e-slice'
        | 'l2e-chain'
        | 'oll-parity'
        | 'oll-parity-pure';
    }
  | {
      kind: '4x4-pattern';
      submode: 'pll';
      // Side colours (F/R/B/L) of the last layer as [back, right, front, left], 4 stickers each.
      // Back and front run left to right, right and left run back to front.
      rims: [string, string, string, string];
    }
  | {
      kind: '5x5-pattern';
      // Centres of U and F. Rows separated by "/", "x" marks a piece that belongs on the other face
      centers: [string, string];
    }
  | {
      kind: '5x5-pattern';
      // "UF:FU,UF,FU" is a slot and its wing, midge, wing (left to right, or bottom to top).
      // Each piece is the colours on the slot's first and second face.
      edges: [string, string];
    }
  | {
      kind: 'tetra-net';
      // Stickers of the F, L, R, D faces of Pyraminx (9 triangles) or Master Pyraminx (16), row by row
      // as drawn: F points up, the other three point down around it. Lowercase = the piece is solved.
      faces: [string, string, string, string];
    }
  | {
      kind: 'redi-case';
      // Lowercase = the piece is solved.
      top: string; // U face without a centre, row by row with the back row first
      // Front, right, back, left faces, each seen upright from outside:
      // top-left corner, top edge, top-right corner, left edge, right edge
      sides: [string, string, string, string];
    }
  | {
      kind: 'megaminx-ll';
      starEdges: [number, number, number, number, number]; // 1 = oriented, 0 = unoriented
      corners: [number, number, number, number, number]; // 1 = oriented, 0 = twisted, 2/3 = twisted with the top colour on the corner's right/left side
      cornerMoves?: [number, number][]; // arrows between corner indices, a 2-swap lists both directions
      edgeMoves?: [number, number][]; // same for edges; edge i sits between corners i and i + 1
      cycle?: 'ep-3'; // generic edge cycle
    }
  | {
      kind: 'skewb-case';
      top: string; // U face colours: centre, then corners back-left, back-right, front-right, front-left
      // Upper half of the back, right, front, left faces: corner, centre, corner.
      // Back and front run left to right, right and left run back to front.
      sides: [string, string, string, string];
    }
  | {
      kind: 'sq1-case';
      // What the case is about: outline only, corner layers, corner and edge layers, corner places, all places
      show: 'shape' | 'corners' | 'layers' | 'perm-corners' | 'perm';
      // Pieces clockwise from the slice line, seen from outside that face.
      // top starts at the front (just left of UF when solved), bottom starts at the front (with DF when solved)
      top: string;
      bottom: string;
    }
  | {
      kind: 'clock-pins';
      pinsUp: [boolean, boolean, boolean, boolean]; // [UL, UR, DL, DR]
      activeDials: number[]; // indices 0..8
      isBack?: boolean;
      label?: string;
    }
  | {
      kind: 'fto-case';
      // Stickers of the U, L, R, B, F, BL, BR faces (D is left out), 9 triangles each: the tip first,
      // then row by row from left to right with the tip on top. U's tip is the front corner; the tip of
      // L, R, B points away from U and the tip of F, BL, BR touches a corner of U.
      // Colours are U L R B F D, X = BL, Y = BR. Lowercase = the piece is solved.
      faces: [string, string, string, string, string, string, string];
    };

export interface PuzzleTrainingCase {
  id: string; // Unique URL slug
  name: string;
  level: CaseLevel;
  group: string;
  algorithm: string; // Standard WCA fingertrick algorithm
  alg: string; // Alias synced with algorithm
  altAlgorithms?: string[];
  setup: string; // Setup scramble (exact inverse of algorithm)
  recognition: string; // 1-2 Vietnamese sentences describing visual recognition
  recognitionCue: string; // Alias synced with recognition
  tips?: string; // Quick tip or grip cue
  tip: string; // Alias synced with tips
  visual: CaseVisualSpec;
}

export interface MovePadGroup {
  label: string;
  moves: string[];
}

export interface PuzzleRoadmapStep {
  phase: string;
  level: CaseLevel;
  title: string;
  summary: string;
}

export interface PuzzleCatalogItem {
  id: SupportedPuzzleId;
  name: string;
  shortName: string;
  vietnameseTitle: string;
  category: PuzzleCategory;
  wcaCode?: string;
  isWcaOfficial: boolean;
  piecesSummary: string;
  primaryMethod: string;
  beginnerMethod: string;
  speedMethod: string;
  targetBenchmark: string;
  targetSeconds: number;
  hasParity: boolean;
  parityNote: string;
  defaultVisualization: 'auto' | '2D';
  cameraLatitude?: number;
  cameraLongitude?: number;
  shortSummary: string; // Crisp 1-2 line card description for Home
  description: string; // Detailed overview for /cubes/:cubeId
  roadmap: PuzzleRoadmapStep[];
  splitPhases: Array<{ name: string; targetRatio: number }>;
  movePad: MovePadGroup[];
  cases: PuzzleTrainingCase[];
}
