import type { OLLCase } from '../types/cfop';

export const OLL_CASES: OLLCase[] = [
  // ==========================================
  // OLL 1 - 4: ALL EDGES FLIPPED (DOT CASES)
  // ==========================================
  {
    id: 1,
    name: 'OLL 1 - Runway (Dot)',
    group: 'Dot',
    alg: "R U2 R2' F R F' U2 R' F R F'",
    alternativeAlgs: ["y R U2 R2' F R F' U2 R' F R F'"],
    topGrid: [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ],
    sideBars: { top: [0, 1, 2], bottom: [0, 1, 2], left: [1], right: [1] },
  },
  {
    id: 2,
    name: 'OLL 2 - Zamboni (Dot)',
    group: 'Dot',
    alg: "r U r' U2 r y R U R' U' y' r'",
    alternativeAlgs: ["F R U R' U' F' f R U R' U' f'"],
    topGrid: [
      [1, 0, 1],
      [0, 1, 0],
      [0, 0, 0],
    ],
    sideBars: { top: [1], bottom: [0, 1, 2], left: [1], right: [1] },
  },
  {
    id: 3,
    name: 'OLL 3 - Anti-Squeegee (Dot)',
    group: 'Dot',
    alg: "f R U R' U' f' U' F R U R' U' F'",
    alternativeAlgs: ["y' r' R2 U R' U r U2 r' U M'"],
    topGrid: [
      [0, 0, 1],
      [0, 1, 0],
      [0, 0, 1],
    ],
    sideBars: { top: [0, 1], bottom: [0, 1], left: [0, 1, 2], right: [1] },
  },
  {
    id: 4,
    name: 'OLL 4 - Squeegee (Dot)',
    group: 'Dot',
    alg: "f R U R' U' f' U F R U R' U' F'",
    alternativeAlgs: ["M U' r U2 r' U' R U' R' M'"],
    topGrid: [
      [1, 0, 0],
      [0, 1, 0],
      [1, 0, 0],
    ],
    sideBars: { top: [1, 2], bottom: [1, 2], left: [1], right: [0, 1, 2] },
  },

  // ==========================================
  // OLL 5 - 6: SQUARE CASES
  // ==========================================
  {
    id: 5,
    name: 'OLL 5 - Right Back Square',
    group: 'Square',
    alg: "r' U2 R U R' U r",
    alternativeAlgs: ["y2 l' U2 L U L' U l"],
    topGrid: [
      [0, 1, 1],
      [0, 1, 1],
      [0, 0, 0],
    ],
    sideBars: { top: [0], bottom: [0, 1, 2], left: [0, 2], right: [] },
  },
  {
    id: 6,
    name: 'OLL 6 - Left Back Square',
    group: 'Square',
    alg: "r U2 R' U' R U' r'",
    alternativeAlgs: ["y2 l U2 L' U' L U' l'"],
    topGrid: [
      [1, 1, 0],
      [1, 1, 0],
      [0, 0, 0],
    ],
    sideBars: { top: [2], bottom: [0, 1, 2], left: [], right: [0, 2] },
  },

  // ==========================================
  // OLL 7 - 12: LIGHTNING CASES
  // ==========================================
  {
    id: 7,
    name: 'OLL 7 - Small Lightning 1',
    group: 'Lightning',
    alg: "r U R' U R U2 r'",
    alternativeAlgs: ["L' U2 L U2 L F' L' F"],
    topGrid: [
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
    sideBars: { top: [0, 1], bottom: [0, 2], left: [0, 1], right: [] },
  },
  {
    id: 8,
    name: 'OLL 8 - Small Lightning 2',
    group: 'Lightning',
    alg: "r' U' R U' R' U2 r",
    alternativeAlgs: ["R U2 R' U2 R' F R F'"],
    topGrid: [
      [1, 0, 0],
      [1, 1, 0],
      [0, 1, 0],
    ],
    sideBars: { top: [1, 2], bottom: [0, 2], left: [], right: [0, 1] },
  },
  {
    id: 9,
    name: 'OLL 9 - Kites (Fish Shape)',
    group: 'Fish',
    alg: "R U R' U' R' F R2 U R' U' F'",
    alternativeAlgs: ["y' R' U' R y' x' R U' R' F R U R' x"],
    topGrid: [
      [0, 0, 1],
      [0, 1, 1],
      [1, 1, 0],
    ],
    sideBars: { top: [0, 1], bottom: [2], left: [0, 1], right: [] },
  },
  {
    id: 10,
    name: 'OLL 10 - Anti-Kites (Fish Shape)',
    group: 'Fish',
    alg: "R U R' U R' F R F' R U2 R'",
    alternativeAlgs: ["y2 R' F R U R' U' F' R U' R' U2 R"],
    topGrid: [
      [1, 0, 0],
      [1, 1, 0],
      [0, 1, 1],
    ],
    sideBars: { top: [1, 2], bottom: [0], left: [], right: [0, 1] },
  },
  {
    id: 11,
    name: 'OLL 11 - Down Dog (Lightning)',
    group: 'Lightning',
    alg: "r U R' U R' F R F' R U2 r'",
    alternativeAlgs: ["y2 r' R2 U R' U R U2 R' U M'"],
    topGrid: [
      [0, 0, 0],
      [1, 1, 0],
      [0, 1, 1],
    ],
    sideBars: { top: [0, 1, 2], bottom: [0], left: [2], right: [0, 1] },
  },
  {
    id: 12,
    name: 'OLL 12 - Up Dog (Lightning)',
    group: 'Lightning',
    alg: "M' R' U' R U' R' U2 R U' R r'",
    alternativeAlgs: ["F R U R' U' F' U F R U R' U' F'"],
    topGrid: [
      [0, 0, 0],
      [0, 1, 1],
      [1, 1, 0],
    ],
    sideBars: { top: [0, 1, 2], bottom: [2], left: [0, 1], right: [2] },
  },

  // ==========================================
  // OLL 13 - 16: KNIGHT MOVE CASES
  // ==========================================
  {
    id: 13,
    name: 'OLL 13 - Gun 1 (Knight)',
    group: 'Knight',
    alg: "F U R U' R2 F' R U R U' R'",
    alternativeAlgs: ["r U' r' U' r U r' y' R' U R"],
    topGrid: [
      [0, 1, 0],
      [1, 1, 0],
      [0, 0, 1],
    ],
    sideBars: { top: [0, 2], bottom: [0, 1], left: [2], right: [0, 1] },
  },
  {
    id: 14,
    name: 'OLL 14 - Gun 2 (Knight)',
    group: 'Knight',
    alg: "R' F R U R' F' R F U' F'",
    alternativeAlgs: ["l' U l U l' U' l y F R' F'"],
    topGrid: [
      [0, 1, 0],
      [0, 1, 1],
      [1, 0, 0],
    ],
    sideBars: { top: [0, 2], bottom: [1, 2], left: [0, 1], right: [2] },
  },
  {
    id: 15,
    name: 'OLL 15 - Squeegee Knight 1',
    group: 'Knight',
    alg: "r' U' r R' U' R U r' U r",
    alternativeAlgs: ["y2 r' U' r U' R' U R r' U r"],
    topGrid: [
      [0, 1, 0],
      [0, 1, 1],
      [0, 0, 1],
    ],
    sideBars: { top: [0, 2], bottom: [0, 1, 2], left: [0, 1], right: [] },
  },
  {
    id: 16,
    name: 'OLL 16 - Squeegee Knight 2',
    group: 'Knight',
    alg: "r U r' R U R' U' r U' r'",
    alternativeAlgs: ["y2 r U r' U R U' R' r U' r'"],
    topGrid: [
      [0, 1, 0],
      [1, 1, 0],
      [1, 0, 0],
    ],
    sideBars: { top: [0, 2], bottom: [0, 1, 2], left: [], right: [0, 1] },
  },

  // ==========================================
  // OLL 17 - 20: DOT CASES WITH CORNERS
  // ==========================================
  {
    id: 17,
    name: 'OLL 17 - Diagonal Dot',
    group: 'Dot',
    alg: "F R' F' R2 r' U R U' R' U' M'",
    alternativeAlgs: ["R U R' U R' F R F' U2 R' F R F'"],
    topGrid: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    sideBars: { top: [1, 2], bottom: [0, 1], left: [1, 2], right: [0, 1] },
  },
  {
    id: 18,
    name: 'OLL 18 - Crown Dot',
    group: 'Dot',
    alg: "r U R' U R U2 r2 U' R U' R' U2 r",
    alternativeAlgs: ["y F R U R' U F' f R U R' U' f'"],
    topGrid: [
      [0, 0, 1],
      [0, 1, 0],
      [1, 0, 0],
    ],
    sideBars: { top: [0, 1], bottom: [1, 2], left: [0, 1], right: [1, 2] },
  },
  {
    id: 19,
    name: 'OLL 19 - Shield Dot',
    group: 'Dot',
    alg: "M U R U R' U' M' R' F R F'",
    alternativeAlgs: ["r' R U R U R' U' r R2' F R F'"],
    topGrid: [
      [0, 0, 0],
      [0, 1, 0],
      [1, 0, 1],
    ],
    sideBars: { top: [0, 1, 2], bottom: [1], left: [0, 1], right: [0, 1] },
  },
  {
    id: 20,
    name: 'OLL 20 - Checkerboard Dot',
    group: 'Dot',
    alg: "r U R' U' M2 U R U' R' U' M'",
    alternativeAlgs: ["M U R U R' U' M2 U R U' r'"],
    topGrid: [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ],
    sideBars: { top: [1], bottom: [1], left: [1], right: [1] },
  },

  // ==========================================
  // OLL 21 - 27: CROSS CASES (ALL EDGES ORIENTED)
  // ==========================================
  {
    id: 21,
    name: 'OLL 21 - Cross (H)',
    group: 'Cross',
    alg: "R U2 R' U' R U R' U' R U' R'",
    alternativeAlgs: ["y R U R' U R U' R' U R U2 R'"],
    topGrid: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 1, 0],
    ],
    sideBars: { top: [], bottom: [], left: [0, 2], right: [0, 2] },
  },
  {
    id: 22,
    name: 'OLL 22 - Cross (Pi)',
    group: 'Cross',
    alg: "R U2' R2' U' R2 U' R2' U2' R",
    alternativeAlgs: ["f R U R' U' f'"],
    topGrid: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 1, 0],
    ],
    sideBars: { top: [0, 2], bottom: [], left: [2], right: [2] },
  },
  {
    id: 23,
    name: 'OLL 23 - Cross (Headlights)',
    group: 'Cross',
    alg: "R2 D' R U2 R' D R U2 R",
    alternativeAlgs: ["y2 R2 D R' U2 R D' R' U2 R'"],
    topGrid: [
      [1, 1, 1],
      [1, 1, 1],
      [0, 1, 0],
    ],
    sideBars: { top: [], bottom: [0, 2], left: [], right: [] },
  },
  {
    id: 24,
    name: 'OLL 24 - Cross (Chameleon)',
    group: 'Cross',
    alg: "r U R' U' r' F R F'",
    alternativeAlgs: ["y L F R' F' L' F R F'"],
    topGrid: [
      [0, 1, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
    sideBars: { top: [], bottom: [], left: [0, 2], right: [] },
  },
  {
    id: 25,
    name: 'OLL 25 - Cross (Bowtie)',
    group: 'Cross',
    alg: "F' r U R' U' r' F R",
    alternativeAlgs: ["y' R' F R B' R' F' R B"],
    topGrid: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
    ],
    sideBars: { top: [], bottom: [2], left: [0], right: [] },
  },
  {
    id: 26,
    name: 'OLL 26 - Anti-Sune',
    group: 'Cross',
    alg: "R U2 R' U' R U' R'",
    alternativeAlgs: ["y' R' U' R U' R' U2 R"],
    topGrid: [
      [0, 1, 1],
      [1, 1, 1],
      [0, 1, 0],
    ],
    sideBars: { top: [0], bottom: [0], left: [2], right: [] },
  },
  {
    id: 27,
    name: 'OLL 27 - Sune',
    group: 'Cross',
    alg: "R U R' U R U2 R'",
    alternativeAlgs: ["y' R' U2 R U R' U R"],
    topGrid: [
      [0, 1, 0],
      [1, 1, 1],
      [1, 1, 0],
    ],
    sideBars: { top: [2], bottom: [2], left: [], right: [0] },
  },

  // ==========================================
  // OLL 28 - 30: CORNERS SOLVED / SMALL L
  // ==========================================
  {
    id: 28,
    name: 'OLL 28 - Stealth',
    group: 'Cross',
    alg: "r U R' U' M U R U' R'",
    alternativeAlgs: ["M' U M U2 M' U M"],
    topGrid: [
      [1, 0, 1],
      [1, 1, 1],
      [1, 0, 1],
    ],
    sideBars: { top: [1], bottom: [1], left: [], right: [] },
  },
  {
    id: 29,
    name: 'OLL 29 - Spotted Chameleon (L-Shape)',
    group: 'L-Shape',
    alg: "R U R' U' R U' R' F' U' F R U R'",
    alternativeAlgs: ["y2 r2 D' r U r' D r2 U' r' U' r"],
    topGrid: [
      [0, 1, 1],
      [0, 1, 0],
      [0, 0, 1],
    ],
    sideBars: { top: [0], bottom: [0, 1], left: [0, 1, 2], right: [] },
  },
  {
    id: 30,
    name: 'OLL 30 - Anti-Spotted Chameleon (L-Shape)',
    group: 'L-Shape',
    alg: "F U R U2 R' U' R U2 R' F'",
    alternativeAlgs: ["y2 r' D' r U' r' D r2 U' r' U r U r'"],
    topGrid: [
      [1, 1, 0],
      [0, 1, 0],
      [1, 0, 0],
    ],
    sideBars: { top: [2], bottom: [1, 2], left: [], right: [0, 1, 2] },
  },

  // ==========================================
  // OLL 31 - 32: P-SHAPES (1 & 2)
  // ==========================================
  {
    id: 31,
    name: 'OLL 31 - Couch (P-Shape 1)',
    group: 'P-Shape',
    alg: "R' U' F U R U' R' F' R",
    alternativeAlgs: ["S R U R' U' R' F R f'"],
    topGrid: [
      [0, 1, 1],
      [0, 1, 1],
      [0, 0, 1],
    ],
    sideBars: { top: [0], bottom: [0, 1], left: [0, 1, 2], right: [] },
  },
  {
    id: 32,
    name: 'OLL 32 - Anti-Couch (P-Shape 2)',
    group: 'P-Shape',
    alg: "L U F' U' L' U L F L'",
    alternativeAlgs: ["y2 R U B' U' R' U R B R'"],
    topGrid: [
      [1, 1, 0],
      [1, 1, 0],
      [1, 0, 0],
    ],
    sideBars: { top: [2], bottom: [1, 2], left: [], right: [0, 1, 2] },
  },

  // ==========================================
  // OLL 33 - 34: T-SHAPE & C-SHAPE
  // ==========================================
  {
    id: 33,
    name: 'OLL 33 - T-Shape 1',
    group: 'T-Shape',
    alg: "R U R' U' R' F R F'",
    alternativeAlgs: ["y2 F R U R' U' F'"],
    topGrid: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 1, 0],
    ],
    sideBars: { top: [0, 2], bottom: [], left: [], right: [] },
  },
  {
    id: 34,
    name: 'OLL 34 - City (C-Shape 1)',
    group: 'C-Shape',
    alg: "R U R2 U' R' F R U R U' F'",
    alternativeAlgs: ["y2 R U R' U' B' R' F R F' B"],
    topGrid: [
      [1, 1, 1],
      [0, 1, 0],
      [1, 1, 1],
    ],
    sideBars: { top: [], bottom: [], left: [1], right: [1] },
  },

  // ==========================================
  // OLL 35 & 37: FISH SHAPES
  // ==========================================
  {
    id: 35,
    name: 'OLL 35 - Fish Salad',
    group: 'Fish',
    alg: "R U2 R2' F R F' R U2 R'",
    alternativeAlgs: ["y2 R' U2 R2 U R' U R U2 R'"],
    topGrid: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 1, 1],
    ],
    sideBars: { top: [0], bottom: [0], left: [0, 2], right: [] },
  },
  {
    id: 36,
    name: 'OLL 36 - Downstairs (W-Shape 1)',
    group: 'W-Shape',
    alg: "L' U' L U' L' U L U L F' L' F",
    alternativeAlgs: ["R' U' R U' R' U R U R B' R' B"],
    topGrid: [
      [0, 0, 1],
      [0, 1, 1],
      [1, 1, 0],
    ],
    sideBars: { top: [0, 1], bottom: [2], left: [0, 1], right: [] },
  },
  {
    id: 37,
    name: 'OLL 37 - Mounted Fish',
    group: 'Fish',
    alg: "F R' F' R U R U' R'",
    alternativeAlgs: ["y F R U' R' U' R U R' F'"],
    topGrid: [
      [1, 1, 0],
      [0, 1, 1],
      [1, 1, 0],
    ],
    sideBars: { top: [2], bottom: [2], left: [], right: [0, 2] },
  },
  {
    id: 38,
    name: 'OLL 38 - Upstairs (W-Shape 2)',
    group: 'W-Shape',
    alg: "R U R' U R U' R' U' R' F R F'",
    alternativeAlgs: ["y2 L U L' U L U' L' U' L' B L B'"],
    topGrid: [
      [1, 0, 0],
      [1, 1, 0],
      [0, 1, 1],
    ],
    sideBars: { top: [1, 2], bottom: [0], left: [], right: [0, 1] },
  },

  // ==========================================
  // OLL 39 - 40: BIG LIGHTNING CASES
  // ==========================================
  {
    id: 39,
    name: 'OLL 39 - Fung (Big Lightning 1)',
    group: 'Lightning',
    alg: "L F' L' U' L U F U' L'",
    alternativeAlgs: ["y2 R B' R' U' R U B U' R'"],
    topGrid: [
      [0, 1, 0],
      [1, 1, 0],
      [0, 1, 1],
    ],
    sideBars: { top: [0, 2], bottom: [0], left: [2], right: [0, 1] },
  },
  {
    id: 40,
    name: 'OLL 40 - Anti-Fung (Big Lightning 2)',
    group: 'Lightning',
    alg: "R' F R U R' U' F' U R",
    alternativeAlgs: ["y2 L' B L U L' U' B' U L"],
    topGrid: [
      [0, 1, 0],
      [0, 1, 1],
      [1, 1, 0],
    ],
    sideBars: { top: [0, 2], bottom: [2], left: [0, 1], right: [2] },
  },

  // ==========================================
  // OLL 41 - 42: AWKWARD SHAPES (categorized as Lightning/L)
  // ==========================================
  {
    id: 41,
    name: 'OLL 41 - Awkward Fish 1',
    group: 'Fish',
    alg: "R U R' U R U2 R' F R U R' U' F'",
    alternativeAlgs: ["y2 R' U' R U' R' U2 R F R U R' U' F'"],
    topGrid: [
      [1, 1, 1],
      [0, 1, 0],
      [0, 1, 1],
    ],
    sideBars: { top: [], bottom: [0], left: [1, 2], right: [] },
  },
  {
    id: 42,
    name: 'OLL 42 - Awkward Fish 2',
    group: 'Fish',
    alg: "R' U' R U' R' U2 R F R U R' U' F'",
    alternativeAlgs: ["y2 R U R' U R U2 R' F' L' U' L U F"],
    topGrid: [
      [1, 1, 1],
      [0, 1, 0],
      [1, 1, 0],
    ],
    sideBars: { top: [], bottom: [2], left: [], right: [1, 2] },
  },

  // ==========================================
  // OLL 43 - 44: P-SHAPES (3 & 4)
  // ==========================================
  {
    id: 43,
    name: 'OLL 43 - Anti-P 1',
    group: 'P-Shape',
    alg: "f' L' U' L U f",
    alternativeAlgs: ["y' R' U' F R' F' R U R"],
    topGrid: [
      [1, 1, 0],
      [1, 1, 0],
      [0, 1, 0],
    ],
    sideBars: { top: [2], bottom: [0, 2], left: [], right: [0, 1] },
  },
  {
    id: 44,
    name: 'OLL 44 - P 2',
    group: 'P-Shape',
    alg: "f R U R' U' f'",
    alternativeAlgs: ["y2 F U R U' R' F'"],
    topGrid: [
      [0, 1, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
    sideBars: { top: [0], bottom: [0, 2], left: [0, 1], right: [] },
  },

  // ==========================================
  // OLL 45 - 46: T-SHAPE & C-SHAPE
  // ==========================================
  {
    id: 45,
    name: 'OLL 45 - T-Shape 2',
    group: 'T-Shape',
    alg: "F R U R' U' F'",
    alternativeAlgs: ["y2 f R U R' U' f'"],
    topGrid: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 1, 0],
    ],
    sideBars: { top: [0], bottom: [2], left: [], right: [] },
  },
  {
    id: 46,
    name: 'OLL 46 - Seein Headlights (C-Shape 2)',
    group: 'C-Shape',
    alg: "R' U' R' F R F' U R",
    alternativeAlgs: ["y2 R' U' R' F R F' R"],
    topGrid: [
      [1, 1, 1],
      [0, 1, 0],
      [1, 1, 1],
    ],
    sideBars: { top: [], bottom: [], left: [1], right: [1] },
  },

  // ==========================================
  // OLL 47 - 50: L-SHAPES
  // ==========================================
  {
    id: 47,
    name: 'OLL 47 - Anti-Breakneck (L-Shape 1)',
    group: 'L-Shape',
    alg: "R' U' R' F R F' R' F R F' U R",
    alternativeAlgs: ["F' L' U' L U L' U' L U F"],
    topGrid: [
      [0, 1, 0],
      [0, 1, 1],
      [0, 1, 0],
    ],
    sideBars: { top: [0, 2], bottom: [0, 2], left: [0, 1, 2], right: [] },
  },
  {
    id: 48,
    name: 'OLL 48 - Breakneck (L-Shape 2)',
    group: 'L-Shape',
    alg: "F R U R' U' R U R' U' F'",
    alternativeAlgs: ["y2 f R U R' U' R U R' U' f'"],
    topGrid: [
      [0, 1, 0],
      [1, 1, 0],
      [0, 1, 0],
    ],
    sideBars: { top: [0, 2], bottom: [0, 2], left: [], right: [0, 1, 2] },
  },
  {
    id: 49,
    name: 'OLL 49 - Squeegee L 1',
    group: 'L-Shape',
    alg: "r U' r2 U r2 U r2 U' r",
    alternativeAlgs: ["y R B' R2 F R2 B R2 F' R"],
    topGrid: [
      [0, 1, 0],
      [0, 1, 1],
      [1, 1, 0],
    ],
    sideBars: { top: [0, 2], bottom: [2], left: [0, 1], right: [2] },
  },
  {
    id: 50,
    name: 'OLL 50 - Squeegee L 2',
    group: 'L-Shape',
    alg: "r' U r2 U' r2 U' r2 U r'",
    alternativeAlgs: ["y' R' F R2 B' R2 F' R2 B R'"],
    topGrid: [
      [0, 1, 0],
      [1, 1, 0],
      [0, 1, 1],
    ],
    sideBars: { top: [0, 2], bottom: [0], left: [2], right: [0, 1] },
  },

  // ==========================================
  // OLL 51 - 56: I-SHAPES & AWKWARD
  // ==========================================
  {
    id: 51,
    name: 'OLL 51 - Bottle Cap (I-Shape 1)',
    group: 'Lightning',
    alg: "f R U R' U' R U R' U' f'",
    alternativeAlgs: ["y2 F U R U' R' U R U' R' F'"],
    topGrid: [
      [0, 1, 0],
      [0, 1, 0],
      [0, 1, 0],
    ],
    sideBars: { top: [0, 2], bottom: [0, 2], left: [0, 1, 2], right: [0, 1, 2] },
  },
  {
    id: 52,
    name: 'OLL 52 - Rice Cooker (I-Shape 2)',
    group: 'Lightning',
    alg: "R U R' U R U' B U' B' R'",
    alternativeAlgs: ["y2 R' U' R U' R' U F' U F R"],
    topGrid: [
      [0, 1, 1],
      [0, 1, 0],
      [0, 1, 1],
    ],
    sideBars: { top: [0], bottom: [0], left: [0, 1, 2], right: [] },
  },
  {
    id: 53,
    name: 'OLL 53 - Frying Pan (L-Shape 3)',
    group: 'L-Shape',
    alg: "r' U' R U' R' U R U' R' U2 r",
    alternativeAlgs: ["y2 l' U' L U' L' U L U' L' U2 l"],
    topGrid: [
      [0, 1, 0],
      [1, 1, 0],
      [0, 1, 0],
    ],
    sideBars: { top: [0, 2], bottom: [0, 2], left: [], right: [0, 1, 2] },
  },
  {
    id: 54,
    name: 'OLL 54 - Anti-Frying Pan (L-Shape 4)',
    group: 'L-Shape',
    alg: "r U R' U R U' R' U R U2 r'",
    alternativeAlgs: ["y2 l U L' U L U' L' U L U2 l'"],
    topGrid: [
      [0, 1, 0],
      [0, 1, 1],
      [0, 1, 0],
    ],
    sideBars: { top: [0, 2], bottom: [0, 2], left: [0, 1, 2], right: [] },
  },
  {
    id: 55,
    name: 'OLL 55 - Highway (I-Shape 3)',
    group: 'Lightning',
    alg: "R' F R U R U' R2 F' R2 U' R' U R U R'",
    alternativeAlgs: ["y R U2 R2' U' R U' R' U2 F R F'"],
    topGrid: [
      [0, 1, 0],
      [0, 1, 0],
      [0, 1, 0],
    ],
    sideBars: { top: [0, 2], bottom: [0, 2], left: [1], right: [1] },
  },
  {
    id: 56,
    name: 'OLL 56 - Streetlights (I-Shape 4)',
    group: 'Lightning',
    alg: "r U r' U R U' R' U R U' R' r U' r'",
    alternativeAlgs: ["F R U R' U' R F' r U R' U' r'"],
    topGrid: [
      [0, 1, 0],
      [0, 1, 0],
      [0, 1, 0],
    ],
    sideBars: { top: [0, 2], bottom: [0, 2], left: [0, 2], right: [0, 2] },
  },

  // ==========================================
  // OLL 57: CORNERS ORIENTED (H-SHAPE)
  // ==========================================
  {
    id: 57,
    name: 'OLL 57 - H-Shape (All Corners Oriented)',
    group: 'Cross',
    alg: "R U R' U' M' U R U' r'",
    alternativeAlgs: ["M' U M U2 M' U M"],
    topGrid: [
      [1, 0, 1],
      [1, 1, 1],
      [1, 0, 1],
    ],
    sideBars: { top: [1], bottom: [1], left: [], right: [] },
  },
];
