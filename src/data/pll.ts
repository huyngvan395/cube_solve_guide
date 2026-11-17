import type { PLLCase } from '../types/cfop';

export const PLL_CASES: PLLCase[] = [
  // ==========================================
  // NHÓM 1: EPLL (EDGES ONLY) - 4 CASES
  // ==========================================
  {
    id: 'Ua',
    name: 'Ua-Perm',
    group: 'EPLL',
    alg: "R U' R U R U R U' R' U' R2",
    alternativeAlgs: ["M2 U M U2 M' U M2", "y2 R2 U' R' U' R U R U R U' R"],
    recognitionClues: '1 mặt giải hoàn chỉnh (Back/Front), 3 cạnh còn lại hoán vị ngược chiều kim đồng hồ.',
    twoSidedClues: {
      frontRight: 'Front mặt giải (hoặc 1 thanh màu đồng nhất), Right cạnh đối diện với góc.',
      description: 'Nếu thanh hoàn chỉnh ở Front và Right có màu đối xứng, đó là Ua-Perm.',
    },
    arrows: [
      { from: [0, 1], to: [1, 2] },
      { from: [1, 2], to: [1, 0] },
      { from: [1, 0], to: [0, 1] },
    ],
  },
  {
    id: 'Ub',
    name: 'Ub-Perm',
    group: 'EPLL',
    alg: "R2 U R U R' U' R' U' R' U R'",
    alternativeAlgs: ["M2 U' M U2 M' U' M2", "y2 R' U R' U' R' U' R' U R U R2"],
    recognitionClues: '1 mặt giải hoàn chỉnh, 3 cạnh hoán vị cùng chiều kim đồng hồ.',
    twoSidedClues: {
      frontRight: 'Front mặt giải, Right cạnh có màu trùng với góc đối diện.',
      description: '3 cạnh xoay theo chiều kim đồng hồ.',
    },
    arrows: [
      { from: [0, 1], to: [1, 0] },
      { from: [1, 0], to: [1, 2] },
      { from: [1, 2], to: [0, 1] },
    ],
  },
  {
    id: 'H',
    name: 'H-Perm',
    group: 'EPLL',
    alg: "M2 U M2 U2 M2 U M2",
    alternativeAlgs: ["M2 U' M2 U2 M2 U' M2"],
    recognitionClues: '4 cạnh đối xứng nhau qua tâm (Opposite colors swap across).',
    twoSidedClues: {
      frontRight: 'Tất cả 4 mặt đều có dạng Corner - Opp Edge - Corner (Ví dụ Đỏ - Cam - Đỏ).',
      description: 'Nhận diện tức thì: Mặt Front và Right đều có cạnh màu đối lập với 2 góc.',
    },
    arrows: [
      { from: [0, 1], to: [2, 1], isDoubleHeaded: true },
      { from: [1, 0], to: [1, 2], isDoubleHeaded: true, color: 'orange' },
    ],
  },
  {
    id: 'Z',
    name: 'Z-Perm',
    group: 'EPLL',
    alg: "M' U M2 U M2 U M' U2 M2",
    alternativeAlgs: ["y M2 U M2 U M' U2 M2 U2 M'", "y' M' U' M2 U' M2 U' M' U2 M2"],
    recognitionClues: 'Hoán vị 2 cặp cạnh liền kề (Adjacent edge swap).',
    twoSidedClues: {
      frontRight: 'Mỗi mặt có 1 cạnh thuộc mặt bên cạnh. Không có thanh hoàn chỉnh hay mặt đối xứng toàn bộ.',
      description: 'Cạnh Front cần sang Right, cạnh Right cần sang Front.',
    },
    arrows: [
      { from: [0, 1], to: [1, 2], isDoubleHeaded: true },
      { from: [1, 0], to: [2, 1], isDoubleHeaded: true, color: 'orange' },
    ],
  },

  // ==========================================
  // NHÓM 2: ADJACENT CORNER SWAP - 8 CASES
  // ==========================================
  {
    id: 'Aa',
    name: 'Aa-Perm',
    group: 'Adjacent Swap',
    alg: "x R' U R' D2 R U' R' D2 R2 x'",
    alternativeAlgs: ["y x' R2 D2 R' U' R D2 R' U R' x"],
    recognitionClues: 'Đèn pha (Headlights) ở mặt Front/Back, 1 block 2x1 ở cạnh đối diện.',
    twoSidedClues: {
      frontRight: 'Headlights ở Left, góc FR và BR cùng màu với thanh 2x1.',
      description: 'Dấu hiệu: 1 block 2x1 dính liền và 1 cặp headlights.',
    },
    arrows: [
      { from: [0, 0], to: [0, 2] },
      { from: [0, 2], to: [2, 2] },
      { from: [2, 2], to: [0, 0] },
    ],
  },
  {
    id: 'Ab',
    name: 'Ab-Perm',
    group: 'Adjacent Swap',
    alg: "x R2 D2 R U R' D2 R U' R x'",
    alternativeAlgs: ["y x' R U' R D2 R' U R D2 R2 x"],
    recognitionClues: 'Đèn pha (Headlights), block 2x1 nằm ở vị trí đảo ngược so với Aa-Perm.',
    twoSidedClues: {
      frontRight: 'Headlights ở Front, block 2x1 nằm ở Back-Left.',
      description: '3 góc hoán vị theo chiều kim đồng hồ.',
    },
    arrows: [
      { from: [0, 0], to: [2, 2] },
      { from: [2, 2], to: [0, 2] },
      { from: [0, 2], to: [0, 0] },
    ],
  },
  {
    id: 'F',
    name: 'F-Perm',
    group: 'Adjacent Swap',
    alg: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R",
    alternativeAlgs: ["y R' U2 R' d' R' F' R2 U' R' U R' F R U' F"],
    recognitionClues: '1 mặt hoàn chỉnh 3x1 (Bar) ở Front/Left, các góc còn lại không tạo thành headlights.',
    twoSidedClues: {
      frontRight: 'Front có 1 thanh dài 3x1 (Bar) hoàn chỉnh. Right không có headlights.',
      description: 'Thanh 3x1 sáng rõ kèm 2 góc bên hông cần tráo chéo.',
    },
    arrows: [
      { from: [0, 0], to: [2, 0], isDoubleHeaded: true },
      { from: [1, 2], to: [2, 1], isDoubleHeaded: true, color: 'orange' },
    ],
  },
  {
    id: 'Ja',
    name: 'Ja-Perm',
    group: 'Adjacent Swap',
    alg: "x R2 F R F' R U2 r' U r U2 x'",
    alternativeAlgs: ["y' L' U' L F L' U' L U L F' L2 U L"],
    recognitionClues: 'Thanh 3x1 dính liền ở mặt Left nối liền với góc Front.',
    twoSidedClues: {
      frontRight: 'Block 2x1 ở góc Front-Left và Headlights ở Right.',
      description: 'Góc và cạnh tráo đổi tạo thành hình chữ J bên trái.',
    },
    arrows: [
      { from: [0, 0], to: [2, 0], isDoubleHeaded: true },
      { from: [0, 1], to: [1, 0], isDoubleHeaded: true, color: 'orange' },
    ],
  },
  {
    id: 'Jb',
    name: 'Jb-Perm',
    group: 'Adjacent Swap',
    alg: "R U R' F' R U R' U' R' F R2 U' R'",
    alternativeAlgs: ["y2 L U2 L' U' L U2 R' U L' U' R"],
    recognitionClues: 'Thanh 3x1 dính liền ở mặt Right nối liền với góc Front.',
    twoSidedClues: {
      frontRight: 'Thanh hoàn chỉnh 3x1 ở Right hoặc block 2x1 ở Front-Right.',
      description: 'Công thức được yêu thích nhất vì TPS cực cao (> 9.0 TPS).',
    },
    arrows: [
      { from: [0, 2], to: [2, 2], isDoubleHeaded: true },
      { from: [0, 1], to: [1, 2], isDoubleHeaded: true, color: 'orange' },
    ],
  },
  {
    id: 'Ra',
    name: 'Ra-Perm',
    group: 'Adjacent Swap',
    alg: "R U' R' U' R U R D R' U' R D' R' U2 R'",
    alternativeAlgs: ["y R U R' F' R U2 R' U2 R' F R U R U2 R'"],
    recognitionClues: 'Headlights ở mặt Left, block 2x1 ở mặt Front bên phải.',
    twoSidedClues: {
      frontRight: 'Headlights ở Left kèm block 2x1 Front-Right tách rời.',
      description: 'Nhận diện 2 mặt: Có block 2x1 nhưng không tạo thành J-perm.',
    },
    arrows: [
      { from: [2, 0], to: [2, 2], isDoubleHeaded: true },
      { from: [1, 0], to: [0, 1], isDoubleHeaded: true, color: 'orange' },
    ],
  },
  {
    id: 'Rb',
    name: 'Rb-Perm',
    group: 'Adjacent Swap',
    alg: "R' U2 R' D' R U' R' D R U R U' R' U' R",
    alternativeAlgs: ["R' U2 R U2 R' F R U R' U' R' F' R2"],
    recognitionClues: 'Headlights ở mặt Front, block 2x1 ở mặt Back bên trái.',
    twoSidedClues: {
      frontRight: 'Headlights ở Front, mặt Right không có block.',
      description: 'Tráo đổi 2 góc và 2 cạnh đối xứng gương với Ra.',
    },
    arrows: [
      { from: [0, 0], to: [0, 2], isDoubleHeaded: true },
      { from: [1, 2], to: [0, 1], isDoubleHeaded: true, color: 'orange' },
    ],
  },
  {
    id: 'T',
    name: 'T-Perm',
    group: 'Adjacent Swap',
    alg: "R U R' U' R' F R2 U' R' U' R U R' F'",
    alternativeAlgs: ["y2 R' U' R U R F' R2 U R U R' U' R F"],
    recognitionClues: '2 headlights đối diện nhau qua mặt, 2 block 2x1 ở hai đầu.',
    twoSidedClues: {
      frontRight: 'Front có headlights, Right có block 2x1 hoặc ngược lại.',
      description: 'King of PLL: Dễ nhận diện nhất, tráo 2 góc phải và 2 cạnh trên-dưới.',
    },
    arrows: [
      { from: [0, 2], to: [2, 2], isDoubleHeaded: true },
      { from: [0, 1], to: [2, 1], isDoubleHeaded: true, color: 'orange' },
    ],
  },

  // ==========================================
  // NHÓM 3: DIAGONAL CORNER SWAP - 5 CASES
  // ==========================================
  {
    id: 'E',
    name: 'E-Perm',
    group: 'Diagonal Swap',
    alg: "x' R U' R' D R U R' D' R U R' D R U' R' D' x",
    alternativeAlgs: ["y x' R U' R' D R U R' u2 R' U R D R' U' R x"],
    recognitionClues: 'Không có headlights ở bất kỳ mặt nào, nhưng tất cả các cạnh đều trùng màu với cạnh đối diện.',
    twoSidedClues: {
      frontRight: 'Cả mặt Front và Right đều không có headlights (sách gọi là "no-bar chess pattern").',
      description: 'Tráo 2 cặp góc chéo đối xứng qua tâm.',
    },
    arrows: [
      { from: [0, 0], to: [2, 2], isDoubleHeaded: true },
      { from: [0, 2], to: [2, 0], isDoubleHeaded: true, color: 'orange' },
    ],
  },
  {
    id: 'Na',
    name: 'Na-Perm',
    group: 'Diagonal Swap',
    alg: "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'",
    alternativeAlgs: ["z U R' D R2 U' R D' U R' D R2 U' R D'"],
    recognitionClues: '2 block 2x1 đối xứng chéo qua góc, 2 headlights ở 2 mặt đối nhau.',
    twoSidedClues: {
      frontRight: 'Block 2x1 ở Front-Left và Block 2x1 ở Back-Right.',
      description: 'Hoán vị đường chéo góc và cạnh đối lập.',
    },
    arrows: [
      { from: [0, 0], to: [2, 2], isDoubleHeaded: true },
      { from: [1, 0], to: [1, 2], isDoubleHeaded: true, color: 'orange' },
    ],
  },
  {
    id: 'Nb',
    name: 'Nb-Perm',
    group: 'Diagonal Swap',
    alg: "R' U R U' R' F' U' F R U R' F R' F' R U' R",
    alternativeAlgs: ["z' U' R D' R2 U R' D U' R D' R2 U R' D"],
    recognitionClues: 'Gương của Na: 2 block 2x1 nằm ở vị trí đối xứng.',
    twoSidedClues: {
      frontRight: 'Block 2x1 ở Front-Right và Block 2x1 ở Back-Left.',
      description: 'Nhận diện đối xứng qua đường chéo phụ.',
    },
    arrows: [
      { from: [0, 2], to: [2, 0], isDoubleHeaded: true },
      { from: [0, 1], to: [2, 1], isDoubleHeaded: true, color: 'orange' },
    ],
  },
  {
    id: 'V',
    name: 'V-Perm',
    group: 'Diagonal Swap',
    alg: "R' U R' U' y R' F' R2 U' R' U R' F R F",
    alternativeAlgs: ["R' U R' U' B' R' B2 U' B' U B' R B R"],
    recognitionClues: '1 block 2x2x1 liền kề (Corner + Edge) và tráo góc đường chéo.',
    twoSidedClues: {
      frontRight: 'Thanh 2x1 ở góc Front-Right, không có headlights.',
      description: '1 block 2x1 duy nhất cùng các góc đối diện phân mảnh.',
    },
    arrows: [
      { from: [0, 0], to: [2, 2], isDoubleHeaded: true },
      { from: [0, 1], to: [1, 2], isDoubleHeaded: true, color: 'orange' },
    ],
  },
  {
    id: 'Y',
    name: 'Y-Perm',
    group: 'Diagonal Swap',
    alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'",
    alternativeAlgs: ["y2 F R' F R2 U' R' U' R U R' F' R U R' U' F'"],
    recognitionClues: '2 block 2x1 nằm ở góc chéo, tạo thành hình chữ Y với góc tâm.',
    twoSidedClues: {
      frontRight: 'Headlights ở Right và 1 block 2x1 ở Front.',
      description: 'Cực kỳ dễ nhận diện và có chuỗi Fingertrick Sexy + Sledge mượt mà.',
    },
    arrows: [
      { from: [0, 0], to: [2, 2], isDoubleHeaded: true },
      { from: [0, 1], to: [1, 0], isDoubleHeaded: true, color: 'orange' },
    ],
  },

  // ==========================================
  // NHÓM 4: G-PERMS (G-PERMUTATIONS) - 4 CASES
  // ==========================================
  {
    id: 'Ga',
    name: 'Ga-Perm',
    group: 'G-Perms',
    alg: "R2 U R' U R' U' R U' R2 D U' R' U R D'",
    alternativeAlgs: ["R2 U R' U R' U' R U' R2' D U' R' U R D'"],
    recognitionClues: 'Headlights ở Left, block 2x1 ở Back-Right.',
    twoSidedClues: {
      frontRight: 'Không có headlights ở Front/Right. Block 2x1 nằm ở Back.',
      description: 'G-Perm chuẩn: 1 cặp headlights + 1 block 2x1.',
    },
    arrows: [
      { from: [2, 0], to: [2, 2] },
      { from: [2, 2], to: [0, 2] },
      { from: [0, 2], to: [2, 0] },
    ],
  },
  {
    id: 'Gb',
    name: 'Gb-Perm',
    group: 'G-Perms',
    alg: "R' U' R U D' R2 U R' U R U' R U' R2 D",
    alternativeAlgs: ["y' F' U' F R2 u R' U R U' R u' R2'"],
    recognitionClues: 'Headlights ở Left, block 2x1 ở Front-Right.',
    twoSidedClues: {
      frontRight: 'Block 2x1 nằm ngay góc Front-Right, Headlights ở Left.',
      description: 'Nhìn 2 mặt: Có block ở cạnh phải mặt trước.',
    },
    arrows: [
      { from: [0, 2], to: [2, 2] },
      { from: [2, 2], to: [2, 0] },
      { from: [2, 0], to: [0, 2] },
    ],
  },
  {
    id: 'Gc',
    name: 'Gc-Perm',
    group: 'G-Perms',
    alg: "R2 U' R U' R U R' U R2 D' U R U' R' D",
    alternativeAlgs: ["y2 R2' u' R U' R U R' u R2 f R' f'"],
    recognitionClues: 'Headlights ở Right, block 2x1 ở Back-Left.',
    twoSidedClues: {
      frontRight: 'Headlights ở Right, block 2x1 giấu ở phía sau bên trái.',
      description: 'Góc nhìn Front-Right thấy rõ đèn pha bên phải.',
    },
    arrows: [
      { from: [2, 2], to: [2, 0] },
      { from: [2, 0], to: [0, 0] },
      { from: [0, 0], to: [2, 2] },
    ],
  },
  {
    id: 'Gd',
    name: 'Gd-Perm',
    group: 'G-Perms',
    alg: "R U R' U' D R2 U' R U' R' U R' U R2 D'",
    alternativeAlgs: ["y2 R2 u R' U R' U' R u' R2' F' U F"],
    recognitionClues: 'Headlights ở Right, block 2x1 ở Front-Left.',
    twoSidedClues: {
      frontRight: 'Headlights ở Right, block 2x1 nằm ở mép trái mặt Front.',
      description: '1 trong 4 biến thể G-Perm tối quan trọng cần thuộc lòng.',
    },
    arrows: [
      { from: [0, 0], to: [2, 0] },
      { from: [2, 0], to: [2, 2] },
      { from: [2, 2], to: [0, 0] },
    ],
  },
];
