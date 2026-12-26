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
        | 'oll-parity-pure'
        | 'pll-opp'
        | 'pll-adj'
        | 'double-parity';
    }
  | {
      kind: '5x5-pattern';
      submode:
        | 'l2c-bar'
        | 'l2c-corner'
        | 'l2c-tcenter'
        | 'edge-flip'
        | 'l2e-parity'
        | 'l2e-sliceflip'
        | 'l2e-sliceflip-mirror'
        | 'l2e-wingswap'
        | 'l2e-outerflip'
        | 'l2e-sameside'
        | 'l2e-leftflip'
        | 'l2e-3cycle'
        | 'l2e-oppmidge'
        | 'l2e-zwing'
        | 'l2e-doubleparity'
        | 'l2e-combo';
    }
  | {
      kind: 'pyraminx-l4e';
      submode:
        | 'right-insert'
        | 'left-insert'
        | 'two-flip'
        | 'cw-cycle'
        | 'ccw-cycle'
        | 'sledge'
        | 'hedge'
        | 'l4e-down'
        | 'solved-d'
        | 'flipped-d'
        | 'sep-d'
        | 'conn-d';
      badge?: string;
    }
  | {
      kind: 'megaminx-ll';
      starEdges: [number, number, number, number, number]; // 1 = oriented, 0 = unoriented
      corners: [number, number, number, number, number]; // 1 = oriented, 0 = twisted, 2/3 = twisted with the top colour on the corner's right/left side
      cornerMoves?: [number, number][]; // arrows between corner indices, a 2-swap lists both directions
      edgeMoves?: [number, number][]; // same for edges; edge i sits between corners i and i + 1
      cycle?: 'ep-3' | 'ep-3-ccw' | 'ep-22-adj' | 'ep-22-opp' | 'ep-split' | 'cp-3' | 'cp-22' | 'cp-5' | 'none';
    }
  | {
      kind: 'skewb-case';
      submode:
        | 'sledge'
        | 'hedge'
        | 'pi'
        | 'peanut'
        | 'u-center'
        | 'h-center'
        | 'z-center'
        | 'pi-opp'
        | 'pi-adj'
        | 'peanut-opp'
        | 'peanut-adj'
        | 'swirl';
    }
  | {
      kind: 'sq1-case';
      submode:
        | 'scallop'
        | 'kite'
        | 'scallop-kite'
        | 'barrel'
        | 'shield'
        | 'fist'
        | 'co-11'
        | 'co-adj'
        | 'co-diag'
        | 'eo-11'
        | 'eo-adj'
        | 'eo-opp'
        | 'eo-all'
        | 'cp-jj'
        | 'cp-jtop'
        | 'cp-ntop'
        | 'cp-nn'
        | 'cp-jn'
        | 'ep-adj'
        | 'ep-opp'
        | 'ep-ua'
        | 'ep-ub'
        | 'ep-zh'
        | 'ep-parity';
    }
  | {
      kind: 'clock-pins';
      pinsUp: [boolean, boolean, boolean, boolean]; // [UL, UR, DL, DR]
      activeDials: number[]; // indices 0..8
      isBack?: boolean;
      label?: string;
    }
  | {
      kind: 'poly-variant';
      shape: 'fto' | 'kilominx' | 'redi' | 'tetraminx';
      variantIdx: number;
      tag?: string;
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
