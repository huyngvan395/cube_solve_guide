import type { SupportedPuzzleId } from '../components/Rubik3DViewer';

export type PuzzleCategory = 'nxn' | 'wca_variant' | 'extended_variant';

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
      submode: 'l2c-bar' | 'l2c-diag' | 'edge-flip' | 'l2e-pair' | 'oll-parity' | 'pll-opp' | 'pll-adj' | 'double-parity';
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
        | 'l2e-wingswap'
        | 'l2e-outerflip';
    }
  | {
      kind: 'pyraminx-l4e';
      submode: 'right-insert' | 'left-insert' | 'two-flip' | 'cw-cycle' | 'ccw-cycle' | 'l4e-down';
    }
  | {
      kind: 'megaminx-ll';
      starEdges: [number, number, number, number, number]; // 1 = oriented, 0 = unoriented
      corners: [number, number, number, number, number]; // 1 = oriented, 0 = twisted
      cycle?: 'ep-3' | 'cp-3' | 'none';
    }
  | {
      kind: 'skewb-case';
      submode: 'sledge' | 'hedge' | 'pi' | 'peanut' | 'u-center' | 'z-center';
    }
  | {
      kind: 'sq1-case';
      submode: 'scallop' | 'shield' | 'co-11' | 'eo-11' | 'cp-jj' | 'ep-parity';
    }
  | {
      kind: 'clock-pins';
      pinsUp: [boolean, boolean, boolean, boolean]; // [UL, UR, DL, DR]
      activeDials: number[]; // indices 0..8
      isBack?: boolean;
    }
  | {
      kind: 'poly-variant';
      shape: 'fto' | 'kilominx' | 'redi' | 'tetraminx';
      variantIdx: number;
    };

export interface PuzzleTrainingCase {
  id: string;
  name: string;
  group: string;
  alg: string;
  recognitionCue: string;
  tip: string;
  visual: CaseVisualSpec;
}

export interface MovePadGroup {
  label: string;
  moves: string[];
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
  targetBenchmark: string;
  targetSeconds: number;
  hasParity: boolean;
  parityNote: string;
  defaultVisualization: 'auto' | '2D';
  cameraLatitude?: number;
  cameraLongitude?: number;
  description: string;
  splitPhases: Array<{ name: string; targetRatio: number }>;
  movePad: MovePadGroup[];
  cases: PuzzleTrainingCase[];
}

export const PUZZLE_CATEGORIES: Array<{
  id: PuzzleCategory;
  title: string;
  subtitle: string;
  badge: string;
}> = [
  {
    id: 'nxn',
    title: '1. Nhóm Lập Phương Chuẩn & Big Cube (2x2x2 → 5x5x5)',
    subtitle: 'Các khối NxNxN cốt lõi của WCA (Big Cube giới hạn tối đa đến 5x5x5 theo chuẩn luyện tập trọng tâm).',
    badge: '4 Khối Chuẩn',
  },
  {
    id: 'wca_variant',
    title: '2. Nhóm Biến Thể WCA Chính Thức (Side Events)',
    subtitle: 'Các bộ môn thi đấu chính thức của Hiệp hội Rubik Thế giới (WCA) có hình học phi lập phương & biến hình.',
    badge: '5 Khối WCA',
  },
  {
    id: 'extended_variant',
    title: '3. Nhóm Biến Thể Mở Rộng Nổi Tiếng (Non-WCA Popular)',
    subtitle: 'Các dòng Rubik mở rộng được cộng đồng Speedcubing yêu thích nhất với cơ chế xoay trục đặc biệt.',
    badge: '4 Biến Thể',
  },
];

export const PUZZLE_CATALOG: PuzzleCatalogItem[] = [
  // ===========================================================================
  // 1. NHÓM LẬP PHƯƠNG CHUẨN & BIG CUBE (2x2x2 -> 5x5x5)
  // ===========================================================================
  {
    id: '2x2x2',
    name: 'Rubik 2x2x2 (Pocket Cube)',
    shortName: '2x2x2',
    vietnameseTitle: 'Khối Bỏ Túi 2x2x2',
    category: 'nxn',
    wcaCode: '222',
    isWcaOfficial: true,
    piecesSummary: '8 viên góc (Không tâm cố định, không cạnh)',
    primaryMethod: 'Ortega (Varasano) • CLL • EG',
    targetBenchmark: 'Sub-4.0s',
    targetSeconds: 4.0,
    hasParity: false,
    parityNote: 'Không có Parity',
    defaultVisualization: 'auto',
    cameraLatitude: 28,
    cameraLongitude: 45,
    description:
      'Chỉ gồm 8 viên góc, giải cực nhanh trong 3 bước Ortega: Giải 1 mặt bất kỳ (không cần đúng vị trí góc) → Định hướng tầng trên (7 OLL) → Hoán vị đồng thời cả 2 tầng (5 PBL).',
    splitPhases: [
      { name: '1. Mặt Đầu (Face)', targetRatio: 0.28 },
      { name: '2. OLL (7 Cases)', targetRatio: 0.34 },
      { name: '3. PBL (5 Cases)', targetRatio: 0.38 },
    ],
    movePad: [
      { label: 'Mặt Phải / Trên / Trước', moves: ['R', "R'", 'R2', 'U', "U'", 'U2', 'F', "F'", 'F2'] },
      { label: 'Mặt Phụ & Xoay Khối', moves: ['L', "L'", 'D', "D'", 'B', 'B2', 'x', 'y', 'z'] },
    ],
    cases: [
      {
        id: '2x2-oll-1',
        name: '2x2 OLL 1 - Sune',
        group: 'Ortega OLL (7)',
        alg: "R U R' U R U2 R'",
        recognitionCue: '1 góc đúng màu ở UFL, góc UFR hướng màu đỉnh ra mặt Trước (F)',
        tip: 'Đặt góc đã lật đúng ở trước-trái (UFL), thực hiện Sune 1 hơi dưới 0.55s.',
        visual: { kind: '2x2-iso', alg: "R U R' U R U2 R'", mode: 'oll' },
      },
      {
        id: '2x2-oll-2',
        name: '2x2 OLL 2 - Anti-Sune',
        group: 'Ortega OLL (7)',
        alg: "R U2 R' U' R U' R'",
        recognitionCue: '1 góc đúng màu ở UBR, góc UFR hướng màu đỉnh sang Phải (R)',
        tip: 'Đặt góc đúng ở sau-phải (UBR), búng R U2 R\' double-flick liền mạch.',
        visual: { kind: '2x2-iso', alg: "R U2 R' U' R U' R'", mode: 'oll' },
      },
      {
        id: '2x2-oll-3',
        name: '2x2 OLL 3 - Headlights (U)',
        group: 'Ortega OLL (7)',
        alg: "F R U R' U' F'",
        recognitionCue: '2 góc bên phải đã lật đúng, 2 góc bên trái chiếu thẳng sang Trái (Headlights)',
        tip: 'Tổ hợp F (Sexy Move) F\' kinh điển, ngón trỏ phải đẩy U và trỏ trái kéo U\'.',
        visual: { kind: '2x2-iso', alg: "F R U R' U' F'", mode: 'oll' },
      },
      {
        id: '2x2-oll-4',
        name: '2x2 OLL 4 - Chameleon (T)',
        group: 'Ortega OLL (7)',
        alg: "R U R' U' R' F R F'",
        recognitionCue: '2 góc bên phải đã đúng, 2 góc bên trái mở ra 2 phía Trước-Sau',
        tip: 'Sexy Move nối thẳng Sledgehammer không regrip cực nhanh.',
        visual: { kind: '2x2-iso', alg: "R U R' U' R' F R F'", mode: 'oll' },
      },
      {
        id: '2x2-oll-5',
        name: '2x2 OLL 5 - Bowtie (L)',
        group: 'Ortega OLL (7)',
        alg: "F R' F' R U R U' R'",
        recognitionCue: '2 góc chéo nhau (UFL & UBR) đã đúng, 2 góc còn lại lệch hướng',
        tip: 'Hedgeslammer mở đầu nối thẳng vào U R U\' R\'.',
        visual: { kind: '2x2-iso', alg: "F R' F' R U R U' R'", mode: 'oll' },
      },
      {
        id: '2x2-oll-6',
        name: '2x2 OLL 6 - Pi',
        group: 'Ortega OLL (7)',
        alg: "F R U R' U' R U R' U' F'",
        recognitionCue: '0 góc đúng trên U: 2 góc trái chiếu sang Trái, 2 góc phải mở Trước-Sau',
        tip: 'F + (Sexy Move × 2) + F\' cực dễ thuộc và tốc độ TPS rất cao.',
        visual: { kind: '2x2-iso', alg: "F R U R' U' R U R' U' F'", mode: 'oll' },
      },
      {
        id: '2x2-oll-7',
        name: '2x2 OLL 7 - H (Double Headlights)',
        group: 'Ortega OLL (7)',
        alg: "R2 U2 R U2 R2",
        recognitionCue: '0 góc đúng trên U: 2 cặp đèn pha đối xứng Trước & Sau',
        tip: 'Công thức độc quyền của 2x2 chỉ 5 bước (ngắn hơn nhiều so với 3x3)!',
        visual: { kind: '2x2-iso', alg: "R2 U2 R U2 R2", mode: 'oll' },
      },
      {
        id: '2x2-pbl-1',
        name: '2x2 PBL 1 - Hoán Vị Kề Tầng Trên (Adj Top)',
        group: 'Ortega PBL (5)',
        alg: "R U R' U' R' F R2 U' R' U' R U R' F'",
        recognitionCue: 'Tầng dưới ĐÃ GIẢI • Tầng trên có 1 thanh Bar cùng màu bên Trái',
        tip: 'Chính là T-Perm (hoặc Jb-Perm): giữ thanh Bar đã ghép ở bên Trái.',
        visual: {
          kind: '2x2-iso',
          alg: "R U R' U' R' F R2 U' R' U' R U R' F'",
          mode: 'pbl',
          swapHint: 'adj-top',
        },
      },
      {
        id: '2x2-pbl-2',
        name: '2x2 PBL 2 - Hoán Vị Chéo Tầng Trên (Diag Top)',
        group: 'Ortega PBL (5)',
        alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'",
        recognitionCue: 'Tầng dưới ĐÃ GIẢI • Tầng trên KHÔNG có thanh Bar nào cùng màu',
        tip: 'Y-Perm chuẩn, áp dụng từ mọi góc AUF không cần căn chỉnh trước.',
        visual: {
          kind: '2x2-iso',
          alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'",
          mode: 'pbl',
          swapHint: 'diag-top',
        },
      },
      {
        id: '2x2-pbl-3',
        name: '2x2 PBL 3 - Đổi Chéo Cả 2 Tầng (Diag-Diag)',
        group: 'Ortega PBL (5)',
        alg: "R2 F2 R2",
        recognitionCue: 'Cả tầng trên VÀ tầng dưới đều KHÔNG có thanh Bar nào',
        tip: 'Chỉ 3 bước R2 F2 R2 (< 0.35s) giải quyết đổi chéo cả hai tầng cùng lúc!',
        visual: { kind: '2x2-iso', alg: 'R2 F2 R2', mode: 'pbl', swapHint: 'diag-both' },
      },
      {
        id: '2x2-pbl-4',
        name: '2x2 PBL 4 - Hai Thanh Bar Kề Cả 2 Tầng (Adj-Adj)',
        group: 'Ortega PBL (5)',
        alg: "R2 U' B2 U2 R2 U' R2",
        recognitionCue: 'Tầng trên có 1 Bar • Tầng dưới cũng có 1 Bar (đặt cả 2 Bar ra mặt Trước F)',
        tip: 'Xếp thẳng hàng 2 thanh Bar ở mặt Trước (F) rồi xoay 7 bước cực mượt.',
        visual: {
          kind: '2x2-iso',
          alg: "R2 U' B2 U2 R2 U' R2",
          mode: 'pbl',
          swapHint: 'adj-both',
        },
      },
      {
        id: '2x2-pbl-5',
        name: '2x2 PBL 5 - Trên Kề + Dưới Chéo (Adj-Diag)',
        group: 'Ortega PBL (5)',
        alg: "R U' R F2 R' U R'",
        recognitionCue: 'Tầng trên có 1 Bar (đặt ở mặt Trước F) • Tầng dưới không có Bar',
        tip: 'Đặt thanh Bar duy nhất của tầng trên về phía Trước (F) rồi bắn 7 bước!',
        visual: {
          kind: '2x2-iso',
          alg: "R U' R F2 R' U R'",
          mode: 'pbl',
          swapHint: 'adj-diag',
        },
      },
    ],
  },

  {
    id: '3x3x3',
    name: 'Rubik 3x3x3 (Standard Cube)',
    shortName: '3x3x3',
    vietnameseTitle: 'Rubik Chuẩn Quốc Tế 3x3x3',
    category: 'nxn',
    wcaCode: '333',
    isWcaOfficial: true,
    piecesSummary: '6 tâm cố định • 12 cạnh • 8 góc',
    primaryMethod: 'CFOP (Fridrich) • Roux • ZZ',
    targetBenchmark: 'Sub-15.0s',
    targetSeconds: 15.0,
    hasParity: false,
    parityNote: 'Không có Parity',
    defaultVisualization: 'auto',
    cameraLatitude: 26,
    cameraLongitude: 45,
    description:
      'Nền tảng trung tâm của mọi loại Rubik. Hệ thống này có sẵn 4 Module CFOP chuyên sâu (Cross, 41 F2L, 57 OLL, 21 PLL) và phòng mô phỏng tự xoay ở đây.',
    splitPhases: [
      { name: '1. Cross', targetRatio: 0.12 },
      { name: '2. F2L', targetRatio: 0.5 },
      { name: '3. OLL', targetRatio: 0.17 },
      { name: '4. PLL', targetRatio: 0.21 },
    ],
    movePad: [
      { label: '6 Mặt Cơ Bản', moves: ['R', "R'", 'U', "U'", 'F', "F'", 'L', "L'", 'D', "D'", 'B', "B'"] },
      { label: 'Xoay Đôi & Slice', moves: ['R2', 'U2', 'F2', 'M', "M'", 'M2', 'r', "r'", 'x', 'y', 'z'] },
    ],
    cases: [
      {
        id: '3x3-core-1',
        name: '2-Look OLL - Sune (OCLL 27)',
        group: '2-Look Last Layer',
        alg: "R U R' U R U2 R'",
        recognitionCue: 'Chữ thập mặt trên + 1 góc đúng ở UFL, 3 góc xoay theo chiều kim đồng hồ',
        tip: 'Trigger quan trọng nhất của Rubik 3x3, nền tảng cho cả 2x2, 4x4, 5x5 và Megaminx.',
        visual: { kind: '3x3-iso', alg: "R U R' U R U2 R'" },
      },
      {
        id: '3x3-core-2',
        name: '2-Look OLL - Tạo Chữ Thập Từ Đường Thẳng',
        group: '2-Look Last Layer',
        alg: "F R U R' U' F'",
        recognitionCue: 'Đường kẻ ngang 3 ô màu đỉnh (đặt nằm ngang Trái-Phải)',
        tip: 'Giữ thanh ngang song song với mặt trước, dùng F (Sexy Move) F\'.',
        visual: { kind: '3x3-iso', alg: "F R U R' U' F'" },
      },
      {
        id: '3x3-core-3',
        name: 'PLL Chuẩn - T-Perm (Đổi Kề Góc & Cạnh)',
        group: 'Essential PLL',
        alg: "R U R' U' R' F R2 U' R' U' R U R' F'",
        recognitionCue: 'Đèn pha (Headlights) bên Trái + 2 thanh Bar kề ở Trước/Sau',
        tip: 'Xem đủ 57 OLL, 21 PLL và 41 F2L ở các Module chuyên sâu bên thanh menu trái!',
        visual: { kind: '3x3-iso', alg: "R U R' U' R' F R2 U' R' U' R U R' F'" },
      },
      {
        id: '3x3-core-4',
        name: 'PLL Chuẩn - Ua-Perm (Đổi 3 Cạnh Ngược Kim)',
        group: 'Essential PLL',
        alg: "M2 U M U2 M' U M2",
        recognitionCue: '4 góc đã giải đúng + 1 mặt nguyên vẹn hoàn toàn (đặt ra Sau B)',
        tip: 'Dùng ngón áp út + ngón giữa búng M2 double-flick đạt dưới 0.9s.',
        visual: { kind: '3x3-iso', alg: "M2 U M U2 M' U M2" },
      },
    ],
  },

  {
    id: '4x4x4',
    name: 'Rubik 4x4x4 (Rubik\'s Revenge)',
    shortName: '4x4x4',
    vietnameseTitle: 'Big Cube 4x4x4 (Yau & Parity)',
    category: 'nxn',
    wcaCode: '444',
    isWcaOfficial: true,
    piecesSummary: '24 tâm động • 24 cạnh đơn (12 cặp) • 8 góc',
    primaryMethod: 'Yau Method • Reduction • Hoya',
    targetBenchmark: 'Sub-60.0s',
    targetSeconds: 60.0,
    hasParity: true,
    parityNote: 'Có cả OLL Parity (lật 1 cạnh đôi) & PLL Parity (đổi 2 cạnh đôi)',
    defaultVisualization: 'auto',
    cameraLatitude: 26,
    cameraLongitude: 42,
    description:
      'Khối lập phương chẵn không có tâm cố định (phải nhớ hệ màu chuẩn Đáy Trắng - Trước Xanh Lá - Phải Cam). Nổi bật với kỹ thuật ghép cạnh 3-2-3 của Yau và xử lý 2 lỗi Parity đặc trưng.',
    splitPhases: [
      { name: '1. 2 Tâm Đối', targetRatio: 0.12 },
      { name: '2. 3 Cạnh Cross & 4 Tâm', targetRatio: 0.28 },
      { name: '3. Ghép 9 Cạnh (3-2-3)', targetRatio: 0.25 },
      { name: '4. 3x3 & Xử Lý Parity', targetRatio: 0.35 },
    ],
    movePad: [
      { label: 'Tầng Ngoài', moves: ['R', "R'", 'U', "U'", 'F', "F'", 'L', "L'", 'D', "D'", 'B', "B'"] },
      { label: 'Tầng Đôi (Wide)', moves: ['Rw', "Rw'", 'Rw2', 'Uw', "Uw'", 'Uw2', 'Lw', "Lw'", 'Fw', "Fw'"] },
      { label: 'Lát Trong & Trục', moves: ['2R2', '2U2', 'x', "x'", 'y', "y'", 'z2'] },
    ],
    cases: [
      {
        id: '4x4-l2c-1',
        name: '4x4 L2C 1 - Ghép 2 Thanh Tâm Cuối (Bar Swap)',
        group: 'Ghép Tâm (L2C)',
        alg: "Rw U2 Rw'",
        recognitionCue: 'Mặt U và mặt F mỗi mặt có 1 thanh tâm 1x2 cần tráo vào nhau',
        tip: 'Đặt 2 thanh tâm cần giữ cùng nằm bên trái (cột L), đẩy Rw U2 Rw\' để gom trọn mặt tâm.',
        visual: { kind: '4x4-pattern', submode: 'l2c-bar' },
      },
      {
        id: '4x4-l2c-2',
        name: '4x4 L2C 2 - Đổi 1 Viên Tâm Đơn Lẻ',
        group: 'Ghép Tâm (L2C)',
        alg: "Rw U Rw' U Rw U2 Rw'",
        recognitionCue: '3 viên tâm đã đúng ở F, còn 1 viên tâm lẻ nằm trên mặt U',
        tip: ' Sune phiên bản Rw: đưa viên tâm lẻ ở F lên góc phải-trên, viên cần lấy ở U xuống góc trước-phải.',
        visual: { kind: '4x4-pattern', submode: 'l2c-diag' },
      },
      {
        id: '4x4-edge-1',
        name: '4x4 Edge 1 - Flipping Alg (Lật Cặp Cạnh Tại Chỗ)',
        group: 'Ghép Cạnh (3-2-3)',
        alg: "R U R' F R' F' R",
        recognitionCue: '2 viên cạnh cùng màu nằm ngang hàng nhau ở khe FR (không ghép trực tiếp được)',
        tip: 'Công thức bắt buộc phải thuộc lòng như hơi thở cho cả 4x4 và 5x5!',
        visual: { kind: '4x4-pattern', submode: 'edge-flip' },
      },
      {
        id: '4x4-edge-2',
        name: '4x4 L2E - Ghép 2 Cặp Cạnh Cuối Cùng (Slice-Flip-Slice)',
        group: 'Ghép Cạnh (3-2-3)',
        alg: "Uw' R U R' F R' F' R Uw",
        recognitionCue: '2 cặp cạnh cuối nằm đối nhau ở FL và FR với màu cùng hàng ngang',
        tip: 'Cắt Uw\' để ghép, lật cạnh ở FR bằng Flipping Alg, rồi trả Uw đưa 2 cặp cùng hoàn thành!',
        visual: { kind: '4x4-pattern', submode: 'l2e-pair' },
      },
      {
        id: '4x4-oll-parity',
        name: '4x4 OLL Parity - Lật 1 Cạnh Đôi Tầng Cuối (Lucas Parity)',
        group: '4x4 Parity',
        alg: "Rw U2 x Rw U2 Rw U2 Rw' U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw'",
        recognitionCue: 'Tầng U có số lẻ (1 hoặc 3) cặp cạnh hướng màu đỉnh lên — không thể xảy ra trên 3x3!',
        tip: 'Lucas Parity là thuật toán nhanh nhất thế giới hiện nay vì toàn bộ bước xoay là U2 và Rw/Lw!',
        visual: { kind: '4x4-pattern', submode: 'oll-parity' },
      },
      {
        id: '4x4-pll-opp',
        name: '4x4 PLL Parity - Đổi Đối Diện 2 Cạnh Đôi (UF ↔ UB)',
        group: '4x4 Parity',
        alg: '2R2 U2 2R2 Uw2 2R2 Uw2',
        recognitionCue: 'Tất cả góc và 2 cạnh trái-phải ĐÃ ĐÚNG, chỉ còn 2 cạnh Trước-Sau bị tráo chỗ',
        tip: 'Chỉ 6 bước siêu gọn! Nhớ 2R2 là xoay riêng lát giữa bên phải, Uw2 là xoay 2 tầng trên.',
        visual: { kind: '4x4-pattern', submode: 'pll-opp' },
      },
      {
        id: '4x4-pll-adj',
        name: '4x4 PLL Adjacent Parity - Đổi Kề 2 Cạnh (UF ↔ UR)',
        group: '4x4 Parity',
        alg: "R U R' U' 2R2 U2 2R2 Uw2 2R2 Uw2 U R U' R'",
        recognitionCue: 'Toàn bộ khối ĐÃ ĐÚNG trừ 2 cặp cạnh liền kề nhau ở Trước (UF) và Phải (UR)',
        tip: 'Setup Sexy Move (R U R\' U\') biến đổi kề thành đổi đối diện, chạy PLL Parity rồi trả lại!',
        visual: { kind: '4x4-pattern', submode: 'pll-adj' },
      },
      {
        id: '4x4-double-parity',
        name: '4x4 Double Parity - Xử Lý Gộp OLL + PLL Parity',
        group: '4x4 Parity',
        alg: "Rw2 B2 U2 Lw U2 Rw' U2 Rw U2 F2 Rw F2 Lw' B2 Rw2",
        recognitionCue: '1 cạnh UF bị lật đồng thời cần hoán vị chẵn/lẻ cạnh tầng cuối',
        tip: 'Lật cạnh UF kết hợp đảo chẵn lẻ hoán vị cạnh giúp tiết kiệm 1 lượt PLL Parity về sau.',
        visual: { kind: '4x4-pattern', submode: 'double-parity' },
      },
    ],
  },

  {
    id: '5x5x5',
    name: 'Rubik 5x5x5 (Professor\'s Cube)',
    shortName: '5x5x5',
    vietnameseTitle: 'Big Cube 5x5x5 (Tối Đa Nhóm Big Cube)',
    category: 'nxn',
    wcaCode: '555',
    isWcaOfficial: true,
    piecesSummary: '54 tâm (6 tâm cố định) • 36 cạnh (12 midge + 24 wing) • 8 góc',
    primaryMethod: 'Reduction (Freeslice) • Yau5',
    targetBenchmark: 'Sub-1:45 (105s)',
    targetSeconds: 105.0,
    hasParity: true,
    parityNote: 'Chỉ có L2E Edge Parity (không có PLL Parity vì có tâm & cạnh giữa cố định)',
    defaultVisualization: 'auto',
    cameraLatitude: 26,
    cameraLongitude: 42,
    description:
      'Đỉnh cao kỹ năng Big Cube (tối đa tới 5x5x5): sở hữu tâm cố định giống 3x3 nên không bị sai hệ màu và không có PLL Parity, trọng tâm nằm ở ghép 6 vùng tâm 3x3 và xử lý 2 bộ cạnh cuối (L2E).',
    splitPhases: [
      { name: '1. 6 Vùng Tâm 3x3', targetRatio: 0.32 },
      { name: '2. 8 Cạnh Đầu (Freeslice)', targetRatio: 0.33 },
      { name: '3. 4 Cạnh Cuối (L4E/L2E)', targetRatio: 0.15 },
      { name: '4. Giai Đoạn 3x3', targetRatio: 0.2 },
    ],
    movePad: [
      { label: 'Tầng Ngoài', moves: ['R', "R'", 'U', "U'", 'F', "F'", 'L', "L'", 'D', "D'", 'B', "B'"] },
      { label: '2 Tầng (Wide)', moves: ['Rw', "Rw'", 'Rw2', 'Uw', "Uw'", 'Lw', "Lw'", 'Fw', "Fw'"] },
      { label: '3 Tầng & Trục', moves: ['3Rw', "3Rw'", '3Uw', "3Uw'", '3Lw', "3Lw'", 'x', 'y', 'z'] },
    ],
    cases: [
      {
        id: '5x5-l2c-1',
        name: '5x5 L2C 1 - Ghép Thanh Tâm 1x3 Cuối',
        group: '5x5 Tâm Cuối (L2C)',
        alg: "Rw U Rw' U Rw U2 Rw'",
        recognitionCue: '2 mặt tâm cuối (F và U) còn 2 thanh 1x3 bị trộn góc phải',
        tip: 'Đặt phần tâm 2x3 đã giải bên trái, dùng Sune Rw để gom thanh 1x3 cuối cùng.',
        visual: { kind: '5x5-pattern', submode: 'l2c-bar' },
      },
      {
        id: '5x5-l2c-2',
        name: '5x5 L2C 2 - Commutator Đổi 1 Tâm Góc (Niklas)',
        group: '5x5 Tâm Cuối (L2C)',
        alg: "Rw U' Lw' U Rw' U' Lw",
        recognitionCue: 'Chỉ còn đúng 1 viên tâm góc (Corner-Center) bị tráo giữa mặt F và U',
        tip: 'Đặt viên tâm sai trên F ở góc phải-trên, viên tâm trên U ở góc trái-trên rồi chạy Niklas!',
        visual: { kind: '5x5-pattern', submode: 'l2c-corner' },
      },
      {
        id: '5x5-l2c-3',
        name: '5x5 L2C 3 - Commutator Đổi 1 Tâm Cạnh (T-Center)',
        group: '5x5 Tâm Cuối (L2C)',
        alg: "Rw U Rw' U' 3Lw' U Rw U' 3Lw",
        recognitionCue: 'Chỉ còn đúng 1 viên tâm chữ thập (T-Center) bị tráo giữa mặt F và U',
        tip: 'Kỹ thuật Commutator kết hợp Rw và 3Lw là chìa khóa cho mọi Big Cube từ 5x5.',
        visual: { kind: '5x5-pattern', submode: 'l2c-tcenter' },
      },
      {
        id: '5x5-edge-flip',
        name: '5x5 Edge - Lật Bộ Cạnh Tại Khe FR',
        group: '5x5 Ghép Cạnh (L2E)',
        alg: "R U R' F R' F' R",
        recognitionCue: 'Cạnh đang ghép ở khe FR cần đổi đầu trên-dưới để khớp hướng màu với Wing ở FL',
        tip: 'Trong Freeslice, luôn dùng R U R\' F R\' F\' R để không phá các tâm nếu đã hoàn thành tâm.',
        visual: { kind: '5x5-pattern', submode: 'edge-flip' },
      },
      {
        id: '5x5-l2e-parity',
        name: '5x5 Edge Parity - Lật 2 Wing Của Cạnh Cuối Đơn Lẻ',
        group: '5x5 Ghép Cạnh (L2E)',
        alg: "Rw U2 x Rw U2 Rw U2 3Rw' U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw'",
        recognitionCue: '11 bộ cạnh đã giải xong, bộ cạnh thứ 12 ở UF có viên giữa đúng nhưng 2 viên Wing bị ngược!',
        tip: 'Giống hệt Lucas Parity của 4x4, chỉ thay bước Rw\' thứ 4 thành 3Rw\' (xoay 3 tầng phải)!',
        visual: { kind: '5x5-pattern', submode: 'l2e-parity' },
      },
      {
        id: '5x5-l2e-sliceflip',
        name: '5x5 L2E 2 - Đổi Cặp Wing Song Song (Slice-Flip-Slice)',
        group: '5x5 Ghép Cạnh (L2E)',
        alg: "Uw' R U R' F R' F' R Uw",
        recognitionCue: '2 bộ cạnh cuối ở FL và FR có 1 cặp Wing cần đổi ngang sang nhau',
        tip: 'Cắt Uw\', lật FR bằng Flipping Alg, trả Uw — giải gọn trong dưới 1.5 giây.',
        visual: { kind: '5x5-pattern', submode: 'l2e-sliceflip' },
      },
      {
        id: '5x5-l2e-checker',
        name: '5x5 L2E 3 - Hoán Vị Cạnh So Le (Checkerboard)',
        group: '5x5 Ghép Cạnh (L2E)',
        alg: 'Rw2 F2 U2 Rw2 U2 F2 Rw2',
        recognitionCue: '2 bộ cạnh cuối ở UF và UB có viên Midge giữa bị tráo màu kiểu bàn cờ (A-B-A / B-A-B)',
        tip: 'Chỉ 7 bước đối xứng toàn góc 180 độ (Rw2, F2, U2), tốc độ xoay như tên bắn!',
        visual: { kind: '5x5-pattern', submode: 'l2e-wingswap' },
      },
      {
        id: '5x5-l2e-outerflip',
        name: '5x5 L2E 4 - Lật Cặp Wing Chéo UF & UB',
        group: '5x5 Ghép Cạnh (L2E)',
        alg: "Rw' U2 Rw' U2 F2 Rw' F2 Rw U2 Rw U2 Rw2",
        recognitionCue: '2 bộ cạnh cuối ở UF và UB mỗi bên có 1 viên Wing bị lật chéo nhau',
        tip: 'Đặt 2 bộ cạnh ở UF và UB, hai viên sai nằm chéo trước-trái & sau-phải.',
        visual: { kind: '5x5-pattern', submode: 'l2e-outerflip' },
      },
    ],
  },

  // ===========================================================================
  // 2. NHÓM BIẾN THỂ WCA CHÍNH THỨC (SIDE EVENTS)
  // ===========================================================================
  {
    id: 'pyraminx',
    name: 'Pyraminx (Khối Kim Tự Tháp)',
    shortName: 'Pyraminx',
    vietnameseTitle: 'Kim Tự Tháp 4 Mặt WCA',
    category: 'wca_variant',
    wcaCode: 'pyram',
    isWcaOfficial: true,
    piecesSummary: '4 đỉnh nhỏ (Tips) • 4 tâm trục • 6 viên cạnh',
    primaryMethod: 'Layer-By-Layer (LBL) • Keyhole • L4E',
    targetBenchmark: 'Sub-5.0s',
    targetSeconds: 5.0,
    hasParity: false,
    parityNote: 'Không có Parity',
    defaultVisualization: 'auto',
    cameraLatitude: 22,
    cameraLongitude: 30,
    description:
      'Khối tứ diện đều 4 mặt tam giác không có viên góc thực sự (4 đỉnh nhỏ xoay độc lập). Chỉ cần ghép chữ V ở mặt đáy rồi dùng 1 công thức L4E (Last 4 Edges) để kết thúc!',
    splitPhases: [
      { name: '1. Tips & Khối V Đáy', targetRatio: 0.45 },
      { name: '2. L4E (3-4 Cạnh Cuối)', targetRatio: 0.55 },
    ],
    movePad: [
      { label: '4 Trục Chính', moves: ['R', "R'", 'L', "L'", 'U', "U'", 'B', "B'"] },
      { label: '4 Đỉnh Nhỏ (Tips)', moves: ['r', "r'", 'l', "l'", 'u', "u'", 'b', "b'"] },
    ],
    cases: [
      {
        id: 'pyra-1',
        name: 'Pyraminx 1 - Cắm Cạnh Phải Cơ Bản',
        group: 'Cắm Cạnh Đáy',
        alg: "R U' R'",
        recognitionCue: 'Cạnh thuộc mặt đáy nằm ở tầng trên, màu mặt trước hướng sang Phải',
        tip: 'Mở trục phải R lên, xoay U\' đón cạnh rồi đóng R\' xuống.',
        visual: { kind: 'pyraminx-l4e', submode: 'right-insert' },
      },
      {
        id: 'pyra-2',
        name: 'Pyraminx 2 - Cắm Cạnh Trái Cơ Bản',
        group: 'Cắm Cạnh Đáy',
        alg: "L' U L",
        recognitionCue: 'Cạnh thuộc mặt đáy nằm ở tầng trên, màu mặt trước hướng sang Trái',
        tip: 'Đối xứng tay trái của R U\' R\': dùng ngón trỏ đẩy U mượt mà.',
        visual: { kind: 'pyraminx-l4e', submode: 'left-insert' },
      },
      {
        id: 'pyra-3',
        name: 'Pyraminx LL 1 - Lật Tại Chỗ 2 Cạnh Trên (2-Edge Flip)',
        group: 'Tầng Cuối & L4E',
        alg: "R U' R' U L' U L",
        recognitionCue: 'Tầng đáy đã giải • 2 cạnh trước mặt (UL & UR) đúng vị trí nhưng bị lật ngược màu',
        tip: 'Cắm phải (R U\' R\') + U + Cắm trái (L\' U L) — công thức biểu tượng của Pyraminx!',
        visual: { kind: 'pyraminx-l4e', submode: 'two-flip' },
      },
      {
        id: 'pyra-4',
        name: 'Pyraminx LL 2 - Xoay Vòng 3 Cạnh Thuận Kim (CW 3-Cycle)',
        group: 'Tầng Cuối & L4E',
        alg: "R U' R' U' R U' R'",
        recognitionCue: '3 cạnh đỉnh U đều có đôi mắt cùng màu (Headlights) cần dịch chuyển sang Trái',
        tip: 'Thuần 2 trục <R, U\'> chỉ mất 0.6 giây nếu dùng wrist-turn kết hợp trỏ trái.',
        visual: { kind: 'pyraminx-l4e', submode: 'cw-cycle' },
      },
      {
        id: 'pyra-5',
        name: 'Pyraminx LL 3 - Xoay Vòng 3 Cạnh Ngược Kim (CCW 3-Cycle)',
        group: 'Tầng Cuối & L4E',
        alg: "R U R' U R U R'",
        recognitionCue: '3 cạnh đỉnh U có đôi mắt cùng màu (Headlights) cần dịch chuyển sang Phải',
        tip: 'Chiều ngược lại của CW 3-Cycle: R U R\' U R U R\' không đổi thế cầm.',
        visual: { kind: 'pyraminx-l4e', submode: 'ccw-cycle' },
      },
      {
        id: 'pyra-6',
        name: 'Pyraminx L4E - Sledge + Insert Giải Cạnh Đáy Trống',
        group: 'Tầng Cuối & L4E',
        alg: "L R' L' R U' R U R'",
        recognitionCue: 'Khối V ở đáy còn trống khe DF • 4 cạnh cuối ghép đồng thời trong 1 chuỗi',
        tip: 'Hedgeslammer (L R\' L\' R) nối tiếp R U R\' là xương sống của phương pháp L4E Sub-4!',
        visual: { kind: 'pyraminx-l4e', submode: 'l4e-down' },
      },
    ],
  },

  {
    id: 'megaminx',
    name: 'Megaminx (Khối 12 Mặt Ngũ Giác)',
    shortName: 'Megaminx',
    vietnameseTitle: 'Thập Nhị Diện 12 Mặt WCA',
    category: 'wca_variant',
    wcaCode: 'minx',
    isWcaOfficial: true,
    piecesSummary: '12 tâm cố định • 30 cạnh • 20 góc',
    primaryMethod: 'Westlund S2L + 4-Look Last Layer',
    targetBenchmark: 'Sub-1:30 (90s)',
    targetSeconds: 90.0,
    hasParity: false,
    parityNote: 'Không có Parity (mọi phép xoay mặt ngũ giác là hoán vị chẵn 5-cycle)',
    defaultVisualization: 'auto',
    cameraLatitude: 30,
    cameraLongitude: 36,
    description:
      'Mở rộng tư duy F2L của 3x3 lên khối 12 mặt đều: giải Ngôi Sao Đáy → F2L → S2L (Second Two Layers) → Tầng cuối Mặt Xám theo 4 bước (Ngôi sao EO → Định hướng góc CO → Cạnh EP → Góc CP).',
    splitPhases: [
      { name: '1. Ngôi Sao & F2L Đáy', targetRatio: 0.25 },
      { name: '2. Chuỗi S2L (5 Mặt Bên)', targetRatio: 0.55 },
      { name: '3. Last Layer (4LLL)', targetRatio: 0.2 },
    ],
    movePad: [
      { label: 'Mặt Chính', moves: ['R', "R'", 'U', "U'", 'U2', "U2'", 'F', "F'", 'L', "L'"] },
      { label: 'Mặt Bên & Scramble', moves: ['BR', "BR'", 'BL', "BL'", 'DR', "DR'", 'R++', 'R--', 'D++', 'D--'] },
    ],
    cases: [
      {
        id: 'minx-eo-1',
        name: 'Megaminx EO 1 - Tạo Ngôi Sao Từ Mũi Tên / Đường Ngang',
        group: '1. Định Hướng Cạnh (Star EO)',
        alg: "F R U R' U' F'",
        recognitionCue: '3 cạnh mặt trên đã đúng tạo thành mũi tên (đặt 1 cạnh đúng ở Sau-Trái và 2 cạnh ngang)',
        tip: 'Y hệt công thức chữ thập F R U R\' U\' F\' trên 3x3!',
        visual: { kind: 'megaminx-ll', starEdges: [1, 1, 0, 0, 1], corners: [0, 0, 0, 0, 0] },
      },
      {
        id: 'minx-eo-2',
        name: 'Megaminx EO 2 - Tạo Ngôi Sao Từ 3 Cạnh Liền Kề',
        group: '1. Định Hướng Cạnh (Star EO)',
        alg: "F U R U' R' F'",
        recognitionCue: '3 cạnh liền kề trên mặt U đã lật đúng (đặt ở cụm Trái & Sau)',
        tip: 'F (Inverse Sexy) F\' lật đúng ngay 2 cạnh trước-phải còn lại để hoàn tất Ngôi Sao.',
        visual: { kind: 'megaminx-ll', starEdges: [1, 0, 0, 1, 1], corners: [0, 0, 0, 0, 0] },
      },
      {
        id: 'minx-co-1',
        name: 'Megaminx CO 1 - Sune 5 Góc',
        group: '2. Định Hướng Góc (CO)',
        alg: "R U R' U R U2' R'",
        recognitionCue: 'Ngôi sao đã đủ • 2 góc trái đúng, 3 góc phải xoay hướng màu đỉnh theo kim đồng hồ',
        tip: 'Trên Megaminx, bước trả cuối là U2\' (xoay ngược 2 nấc ngũ giác = 144°) để đóng lại R\'!',
        visual: { kind: 'megaminx-ll', starEdges: [1, 1, 1, 1, 1], corners: [1, 0, 0, 0, 1] },
      },
      {
        id: 'minx-co-2',
        name: 'Megaminx CO 2 - Anti-Sune 5 Góc',
        group: '2. Định Hướng Góc (CO)',
        alg: "R U2 R' U' R U' R'",
        recognitionCue: 'Ngôi sao đã đủ • 2 góc trái-sau đúng, 3 góc xoay ngược chiều Sune',
        tip: 'R U2 R\' U\' R U\' R\' giải quyết mượt mà nhóm 3 góc xoắn không chạm tới 2 góc đã đúng.',
        visual: { kind: 'megaminx-ll', starEdges: [1, 1, 1, 1, 1], corners: [0, 0, 1, 1, 0] },
      },
      {
        id: 'minx-ep-1',
        name: 'Megaminx EP 1 - Hoán Vị 3 Cạnh Ngôi Sao',
        group: '3. Hoán Vị Cạnh & Góc',
        alg: "R U R' U R' U' R2 U' R' U R' U R",
        recognitionCue: '2 cạnh sau đã đúng vị trí • 3 cạnh phía trước-phải cần hoán vị vòng tròn',
        tip: 'Thuần 2-gen <R, U> cực kỳ êm tay và giữ nguyên định hướng các góc.',
        visual: {
          kind: 'megaminx-ll',
          starEdges: [1, 1, 1, 1, 1],
          corners: [1, 1, 1, 1, 1],
          cycle: 'ep-3',
        },
      },
      {
        id: 'minx-cp-1',
        name: 'Megaminx CP - Commutator Đưa Từng Góc Về Đúng Chỗ',
        group: '3. Hoán Vị Cạnh & Góc',
        alg: "R' D' R U R' D R U'",
        recognitionCue: 'Toàn bộ mặt trên đúng màu & đúng cạnh, chỉ còn 3 góc sai vị trí',
        tip: 'Nhấc góc sai xuống bằng R\' D\' R, xoay U đưa vị trí đích tới UFR rồi trả R\' D R!',
        visual: {
          kind: 'megaminx-ll',
          starEdges: [1, 1, 1, 1, 1],
          corners: [1, 1, 1, 1, 1],
          cycle: 'cp-3',
        },
      },
    ],
  },

  {
    id: 'skewb',
    name: 'Skewb (Khối Lập Phương Cắt Xéo)',
    shortName: 'Skewb',
    vietnameseTitle: 'Khối Trục Góc Cắt Sâu WCA',
    category: 'wca_variant',
    wcaCode: 'skewb',
    isWcaOfficial: true,
    piecesSummary: '6 tâm mặt lớn • 8 viên góc (xoay nửa khối mỗi nhát cắt)',
    primaryMethod: "Sarah's Beginner • Sarah's Intermediate",
    targetBenchmark: 'Sub-6.0s',
    targetSeconds: 6.0,
    hasParity: false,
    parityNote: 'Không có Parity',
    defaultVisualization: 'auto',
    cameraLatitude: 26,
    cameraLongitude: 45,
    description:
      'Mỗi nhát xoay đi xuyên chéo tâm khối làm di chuyển một nửa khối Rubik! Kỳ diệu ở chỗ gần như toàn bộ bài giải Skewb chỉ xây dựng từ một tổ hợp 4 bước duy nhất: Sledgehammer.',
    splitPhases: [
      { name: '1. Mặt Đầu Đúng Góc', targetRatio: 0.38 },
      { name: '2. Tâm & Góc Đỉnh + 4 Tâm Bên', targetRatio: 0.62 },
    ],
    movePad: [
      { label: '4 Trục Góc Chính', moves: ['R', "R'", 'L', "L'", 'U', "U'", 'B', "B'"] },
      { label: 'Trục Phụ', moves: ['F', "F'", 'D', "D'"] },
    ],
    cases: [
      {
        id: 'skewb-1',
        name: 'Skewb Core 1 - Sledgehammer (Tổ Hợp Gốc)',
        group: 'Nền Tảng Sarah',
        alg: "R' L R L'",
        recognitionCue: 'Đổi tâm mặt trên với tâm mặt trước và xoay hướng 2 cặp góc tầng trên',
        tip: '90% công thức Skewb từ cơ bản đến vô địch thế giới chỉ là nối các Sledgehammer từ nhiều góc độ!',
        visual: { kind: 'skewb-case', submode: 'sledge' },
      },
      {
        id: 'skewb-2',
        name: 'Skewb Core 2 - Hedgeslammer (Đảo Chiều Sledge)',
        group: 'Nền Tảng Sarah',
        alg: "L R' L' R",
        recognitionCue: 'Đảo ngược chính xác hiệu ứng của Sledgehammer không cần xoay khối',
        tip: 'Kết hợp Sledge và Hedge giúp triệt tiêu thời gian đổi thế cầm tay.',
        visual: { kind: 'skewb-case', submode: 'hedge' },
      },
      {
        id: 'skewb-3',
        name: 'Skewb LL 1 - Trường Hợp Pi (2 Cặp Đèn Pha Đối Xứng)',
        group: 'Định Hướng Góc & Tâm',
        alg: "R' L R L' R' L R L'",
        recognitionCue: '4 góc tầng trên gồm 1 cặp Headlights chiếu sang Trái, 2 góc phải mở Trước-Sau',
        tip: 'Đặt cặp đèn pha (Headlights) bên tay Phải hoặc Trái theo hệ cầm và bắn Double Sledge!',
        visual: { kind: 'skewb-case', submode: 'pi' },
      },
      {
        id: 'skewb-4',
        name: 'Skewb LL 2 - Trường Hợp Peanut (4 Góc So Le)',
        group: 'Định Hướng Góc & Tâm',
        alg: "R' L R L' y2 R' L R L'",
        recognitionCue: '2 góc chéo nhau đã hướng màu đỉnh lên U, 2 góc còn lại xiên chéo',
        tip: 'Thực hiện 1 Sledgehammer biến Peanut thành Pi, xoay y2 rồi làm Sledgehammer thứ 2!',
        visual: { kind: 'skewb-case', submode: 'peanut' },
      },
      {
        id: 'skewb-5',
        name: 'Skewb Center - U-Perm Hoán Vị 3 Viên Tâm Cuối',
        group: 'Hoán Vị Tâm Cuối',
        alg: "R' L R L' y2 R' L R L'",
        recognitionCue: 'Tất cả 8 góc và 3 mặt tâm đã đúng, còn 3 viên tâm tạo chu trình 3-Cycle',
        tip: 'Đặt mặt tâm đối diện cần chuyển lên đỉnh ở mặt Trước, chạy Sledge + y2 + Sledge hoàn tất khối!',
        visual: { kind: 'skewb-case', submode: 'u-center' },
      },
    ],
  },

  {
    id: 'square1',
    name: 'Square-1 (Shape-Shifting WCA)',
    shortName: 'Square-1',
    vietnameseTitle: 'Khối Biến Hình Duy Nhất Của WCA',
    category: 'wca_variant',
    wcaCode: 'sq1',
    isWcaOfficial: true,
    piecesSummary: '8 góc rộng 60° • 8 cạnh hẹp 30° • Lát cắt chéo /',
    primaryMethod: 'Vandenbergh (Shape → CO → EO → CP → EP)',
    targetBenchmark: 'Sub-22.0s',
    targetSeconds: 22.0,
    hasParity: true,
    parityNote: 'Có Odd Permutation Parity (50% lượt giải gặp phải ở bước EP cuối)',
    defaultVisualization: '2D',
    description:
      'Vì góc rộng gấp đôi cạnh (60° = 2 cạnh 30°), lát cắt "/" trộn lẫn góc và cạnh khiến khối biến dạng hoàn toàn! Ký hiệu (u, d) / nghĩa là xoay tầng trên u×30°, tầng dưới d×30°, rồi chém lát phải 180°.',
    splitPhases: [
      { name: '1. Cube Shape (Về Lập Phương)', targetRatio: 0.28 },
      { name: '2. CO + EO (Tách Màu 2 Tầng)', targetRatio: 0.25 },
      { name: '3. CP + EP & Parity', targetRatio: 0.47 },
    ],
    movePad: [
      { label: 'Chém Lát & Xoay Tầng Trên', moves: ['/', '(1, 0)', '(-1, 0)', '(3, 0)', '(-3, 0)', '(6, 0)'] },
      { label: 'Tầng Dưới & Kép', moves: ['(0, 1)', '(0, -1)', '(0, 3)', '(0, -3)', '(1, 1)', '(-1, -1)'] },
    ],
    cases: [
      {
        id: 'sq1-shape-1',
        name: 'Sq-1 Shape 1 - Scallop-Scallop Về Lập Phương (3 Slices)',
        group: '1. Cube Shape',
        alg: '/ (-2, -4) / (-1, -2) / (-3, -3) /',
        recognitionCue: 'Cả 2 mặt đều có cụm 4 cạnh gom liền nhau (hình vỏ sò Scallop)',
        tip: 'Hình gốc kinh điển nhất của bước Cube Shape: đưa về Kite-Kite rồi đóng thẳng thành hình vuông!',
        visual: { kind: 'sq1-case', submode: 'scallop' },
      },
      {
        id: 'sq1-shape-2',
        name: 'Sq-1 Shape 2 - Shield-Shield Về Lập Phương (3 Slices)',
        group: '1. Cube Shape',
        alg: '/ (-3, 0) / (1, 1) / (0, -3) /',
        recognitionCue: 'Cả 2 mặt có hình chiếc khiên đối xứng (2 cặp cạnh kẹp góc)',
        tip: 'Chỉ 3 nhát cắt / đưa Shield-Shield về Barrel-Barrel rồi thành Kite-Kite -> Square!',
        visual: { kind: 'sq1-case', submode: 'shield' },
      },
      {
        id: 'sq1-co-1',
        name: 'Sq-1 CO - Tráo 1 Góc Tầng Trên Với 1 Góc Tầng Dưới',
        group: '2. Định Hướng CO & EO',
        alg: '(1, 0) / (-1, -1) / (0, 1)',
        recognitionCue: 'Tầng U thiếu 1 góc màu trên, tầng D giữ 1 góc màu trên ở góc trước-phải',
        tip: 'Chú ý lệch tâm (1, 0) mở đầu để lát cắt "/" không làm biến dạng hình vuông!',
        visual: { kind: 'sq1-case', submode: 'co-11' },
      },
      {
        id: 'sq1-eo-1',
        name: 'Sq-1 EO - Đổi Đơn 1 Cạnh Trên ↔ 1 Cạnh Dưới (M2-Style)',
        group: '2. Định Hướng CO & EO',
        alg: '(1, 0) / (3, 0) / (3, 0) / (-1, -1) / (-2, 1) / (-3, 0)',
        recognitionCue: 'Tất cả góc đã đúng tầng, chỉ còn 1 cạnh UR và 1 cạnh DF bị tráo tầng',
        tip: 'Công thức EO quan trọng số 1 của Vandenbergh — giữ nguyên toàn bộ Cube Shape và CO.',
        visual: { kind: 'sq1-case', submode: 'eo-11' },
      },
      {
        id: 'sq1-cp-1',
        name: 'Sq-1 CP - Đổi Kề Góc Cả 2 Tầng (J-J Corner Swap)',
        group: '3. Hoán Vị CP & EP',
        alg: '/ (3, -3) / (3, 0) / (-3, 0) / (0, 3) / (-3, 0) /',
        recognitionCue: 'Cả tầng trên và tầng dưới đều có 1 cặp đèn pha góc (Headlights) ở mặt Trước/Sau',
        tip: 'Chỉ 6 nhát cắt giải quyết đồng thời hoán vị góc của cả hai tầng U và D!',
        visual: { kind: 'sq1-case', submode: 'cp-jj' },
      },
      {
        id: 'sq1-parity',
        name: 'Sq-1 Odd Parity - Đổi Đơn 1 Cặp Cạnh Kề Tầng Trên',
        group: '3. Hoán Vị CP & EP',
        alg: '/ (-3, 0) / (0, 3) / (0, -3) / (0, 3) / (2, 0) / (0, 2) / (-2, 0) / (4, 0) / (0, -2) / (0, 2) / (-1, 4) / (0, -3) /',
        recognitionCue: 'Mọi góc và tầng dưới đã giải xong, tầng trên chỉ còn 2 cạnh liền kề bị đổi chỗ',
        tip: 'Phá khỏi hình vuông tạm thời sang Scallop-Kite để đổi tính chẵn lẻ rồi khôi phục lập phương.',
        visual: { kind: 'sq1-case', submode: 'ep-parity' },
      },
    ],
  },

  {
    id: 'clock',
    name: "Rubik's Clock (Đồng Hồ WCA)",
    shortName: 'Clock',
    vietnameseTitle: 'Đồng Hồ 18 Mặt Kim & 4 Chốt Pin',
    category: 'wca_variant',
    wcaCode: 'clock',
    isWcaOfficial: true,
    piecesSummary: '9 mặt kim trước • 9 mặt kim sau • 4 chốt Pin • 4 bánh răng góc',
    primaryMethod: 'Flip Method • 7-Simul (No-Flip)',
    targetBenchmark: 'Sub-10.0s',
    targetSeconds: 10.0,
    hasParity: false,
    parityNote: 'Không có Parity (hệ phương trình tuyến tính modulo 12)',
    defaultVisualization: '2D',
    description:
      'Bộ môn cơ khí độc nhất của WCA: bấm chốt Pin lên/xuống để nối bánh răng và đưa tất cả 18 kim đồng hồ ở cả 2 mặt chỉ đúng hướng 12 giờ!',
    splitPhases: [
      { name: '1. Chữ Thập Mặt Trước', targetRatio: 0.42 },
      { name: '2. Lật y2: Chữ Thập Sau & 4 Góc', targetRatio: 0.58 },
    ],
    movePad: [
      { label: 'Chốt Góc Đơn', moves: ['UR1+', 'UR1-', 'DR1+', 'DR1-', 'DL1+', 'DL1-', 'UL1+', 'UL1-'] },
      { label: 'Cặp Chốt & Lật Mặt', moves: ['U1+', 'U1-', 'R1+', 'R1-', 'D1+', 'D1-', 'L1+', 'L1-', 'ALL1+', 'ALL1-', 'y2'] },
    ],
    cases: [
      {
        id: 'clock-1',
        name: 'Clock Bước 1 - Đồng Bộ Tâm Với Cạnh Đỉnh & Trái/Phải',
        group: 'Phương Pháp Flip Chuẩn',
        alg: 'UR3+ UL2- U1+',
        recognitionCue: 'Bấm lần lượt Pin UR và UL để khớp kim Tâm (Center) với kim 12h phía trên',
        tip: 'Quy tắc vàng: bánh răng thuộc vùng Pin đang NỔI LÊN sẽ quay cùng nhau ở mặt trước.',
        visual: { kind: 'clock-pins', pinsUp: [true, true, false, false], activeDials: [0, 1, 2, 4] },
      },
      {
        id: 'clock-2',
        name: 'Clock Bước 2 - Hoàn Tất Chữ Thập Mặt Trước Về 12 Giờ',
        group: 'Phương Pháp Flip Chuẩn',
        alg: 'U4+ R2- D3+ L1- ALL2+',
        recognitionCue: 'Ghép nốt kim R, D, L trùng với Tâm rồi nâng ALL đưa cả 5 kim chữ thập về 12h',
        tip: 'Trước khi lật y2, luôn kiểm tra cả 5 kim chữ thập mặt trước đều chỉ thẳng đứng 12h!',
        visual: {
          kind: 'clock-pins',
          pinsUp: [true, true, true, true],
          activeDials: [1, 3, 4, 5, 7],
        },
      },
      {
        id: 'clock-3',
        name: 'Clock Bước 3 - Lật y2 & Giải Chữ Thập Mặt Sau',
        group: 'Phương Pháp Flip Chuẩn',
        alg: 'y2 U3- R5+ D1- L4+ ALL2-',
        recognitionCue: 'Lật sang mặt sau (y2): giải chữ thập mặt sau mà KHÔNG làm hỏng chữ thập mặt trước',
        tip: '4 kim góc không ảnh hưởng chữ thập mặt đối diện vì góc luôn quay theo Pin mặt kia.',
        visual: {
          kind: 'clock-pins',
          pinsUp: [true, true, true, true],
          activeDials: [1, 3, 4, 5, 7],
          isBack: true,
        },
      },
      {
        id: 'clock-4',
        name: 'Clock Bước 4 - Khớp Nốt 4 Kim Góc Cuối Cùng',
        group: 'Phương Pháp Flip Chuẩn',
        alg: 'UR4+ DR2- DL3+ UL5-',
        recognitionCue: 'Hạ từng Pin góc xuống (3 Pin kia nổi lên) để khớp đám chữ thập vào từng góc rồi ALL về 12h',
        tip: 'Thứ tự cố định theo vòng tròn UR → DR → DL → UL giúp tay không bao giờ bị rối Pin.',
        visual: { kind: 'clock-pins', pinsUp: [false, true, true, true], activeDials: [0, 2, 6, 8] },
      },
    ],
  },

  // ===========================================================================
  // 3. NHÓM BIẾN THỂ MỞ RỘNG NỔI TIẾNG (NON-WCA POPULAR VARIANTS)
  // ===========================================================================
  {
    id: 'fto',
    name: 'FTO (Face-Turning Octahedron)',
    shortName: 'FTO',
    vietnameseTitle: 'Khối Bát Diện Xoay Mặt 8 Mặt',
    category: 'extended_variant',
    isWcaOfficial: false,
    piecesSummary: '8 mặt tam giác • 6 đỉnh góc 4 màu • 12 cạnh • 24 tâm tam giác',
    primaryMethod: 'Bencisco Method',
    targetBenchmark: 'Sub-40.0s',
    targetSeconds: 40.0,
    hasParity: false,
    parityNote: 'Không có Parity',
    defaultVisualization: 'auto',
    cameraLatitude: 25,
    cameraLongitude: 35,
    description:
      'Ứng cử viên số 1 được cộng đồng đề xuất trở thành môn thi WCA mới! Khác với Pyraminx xoay đỉnh, FTO xoay trượt từng mặt của khối bát diện 8 mặt cực kỳ cuốn hút.',
    splitPhases: [
      { name: '1. Tâm Đầu & Khối Đáy', targetRatio: 0.45 },
      { name: '2. Ghép Triples & Last Layer', targetRatio: 0.55 },
    ],
    movePad: [
      { label: '4 Mặt Trước/Trên', moves: ['U', "U'", 'F', "F'", 'R', "R'", 'L', "L'"] },
      { label: '4 Mặt Sau/Dưới', moves: ['D', "D'", 'B', "B'", 'BR', "BR'", 'BL', "BL'"] },
    ],
    cases: [
      {
        id: 'fto-1',
        name: 'FTO Core 1 - Sexy Trigger Bát Diện (R U R\' U\')',
        group: 'Nền Tảng Bencisco',
        alg: "R U R' U'",
        recognitionCue: 'Hoán vị cụm tam giác và đỉnh giao tuyến giữa 2 mặt R và U',
        tip: 'Trên FTO mỗi mặt tam giác xoay 120° (chu kỳ 3 thay vì 4 như lập phương)!',
        visual: { kind: 'poly-variant', shape: 'fto', variantIdx: 0 },
      },
      {
        id: 'fto-2',
        name: 'FTO Core 2 - Sune 3-Cycle Góc Đỉnh (R U R\' U R U\' R\')',
        group: 'Nền Tảng Bencisco',
        alg: "R U R' U R U' R'",
        recognitionCue: 'Xoay vòng và định hướng 3 đỉnh tầng trên của khối bát diện',
        tip: 'Vì bậc mặt U là 3 nên bước cuối là U\' thay vì U2 của Rubik 3x3!',
        visual: { kind: 'poly-variant', shape: 'fto', variantIdx: 1 },
      },
      {
        id: 'fto-3',
        name: 'FTO Core 3 - Ghép Khối Triple Trái (L U\' L\' U L U\' L\')',
        group: 'Nền Tảng Bencisco',
        alg: "L U' L' U L U' L'",
        recognitionCue: 'Đối xứng trục trái để bảo toàn các cụm tâm đã giải ở mặt đáy D/BL',
        tip: 'Phương pháp Bencisco xoay quanh việc xây cụm tâm lớn trước rồi đóng 3 cặp Triple cuối.',
        visual: { kind: 'poly-variant', shape: 'fto', variantIdx: 2 },
      },
    ],
  },

  {
    id: 'kilominx',
    name: 'Kilominx (2x2 Megaminx)',
    shortName: 'Kilominx',
    vietnameseTitle: 'Thập Nhị Diện 2x2 (Flowerminx)',
    category: 'extended_variant',
    isWcaOfficial: false,
    piecesSummary: '20 viên góc 3 màu trên 12 mặt ngũ giác (Không cạnh)',
    primaryMethod: 'First Faces + 2-Look Megaminx Corner LL',
    targetBenchmark: 'Sub-28.0s',
    targetSeconds: 28.0,
    hasParity: false,
    parityNote: 'Không có Parity',
    defaultVisualization: 'auto',
    cameraLatitude: 30,
    cameraLongitude: 36,
    description:
      'Phiên bản 2x2 của Megaminx: loại bỏ toàn bộ 30 viên cạnh giúp người chơi rèn luyện khả năng thuộc sơ đồ 12 màu Megaminx và giải 20 viên góc cực kỳ thú vị.',
    splitPhases: [
      { name: '1. Mặt Đáy & Tầng Giữa', targetRatio: 0.68 },
      { name: '2. 5 Góc Tầng Cuối (CO + CP)', targetRatio: 0.32 },
    ],
    movePad: [
      { label: 'Mặt Trên & Quanh Đỉnh', moves: ['R', "R'", 'U', "U'", 'U2', "U2'", 'F', "F'", 'L', "L'"] },
      { label: 'Mặt Sau & Dưới', moves: ['BR', "BR'", 'BL', "BL'", 'D', "D'"] },
    ],
    cases: [
      {
        id: 'kilo-1',
        name: 'Kilominx CO 1 - Sune Định Hướng 3 Góc Ngũ Giác',
        group: 'Tầng Cuối Kilominx',
        alg: "R U R' U R U2' R'",
        recognitionCue: '2 góc bên trái đúng màu đỉnh, 3 góc bên phải xoắn thuận chiều',
        tip: 'Không có viên cạnh cản trở nên bạn nhìn hệ màu 5 góc tầng cuối rõ hơn Megaminx gấp bội.',
        visual: { kind: 'poly-variant', shape: 'kilominx', variantIdx: 0 },
      },
      {
        id: 'kilo-2',
        name: 'Kilominx CO 2 - Anti-Sune Định Hướng 3 Góc',
        group: 'Tầng Cuối Kilominx',
        alg: "R U2 R' U' R U' R'",
        recognitionCue: '2 góc bên trái-sau đúng, 3 góc xoắn ngược chiều Sune',
        tip: 'Luyện kết hợp Sune + Anti-Sune giải được mọi trường hợp lật 5 góc Kilominx.',
        visual: { kind: 'poly-variant', shape: 'kilominx', variantIdx: 1 },
      },
      {
        id: 'kilo-3',
        name: 'Kilominx CP - Commutator Hoán Vị 3 Góc Cuối',
        group: 'Tầng Cuối Kilominx',
        alg: "R' D' R U R' D R U'",
        recognitionCue: '5 góc mặt trên đã đều màu đỉnh nhưng sai vị trí kề với các mặt bên',
        tip: 'Nhớ luôn trả đủ bước D cuối cùng để phần thân dưới tự khôi phục nguyên vẹn!',
        visual: { kind: 'poly-variant', shape: 'kilominx', variantIdx: 2 },
      },
    ],
  },

  {
    id: 'redi_cube',
    name: 'Redi Cube (Corner-Turning Cube)',
    shortName: 'Redi Cube',
    vietnameseTitle: 'Khối Xoay Đỉnh 8 Trục (Oskar)',
    category: 'extended_variant',
    isWcaOfficial: false,
    piecesSummary: '8 góc trục xoay (120°) • 12 viên cạnh trượt quanh góc',
    primaryMethod: 'First Layer + Sledge 3-Cycle Edges',
    targetBenchmark: 'Sub-15.0s',
    targetSeconds: 15.0,
    hasParity: false,
    parityNote: 'Không có Parity',
    defaultVisualization: '2D',
    description:
      'Thiết kế nổi tiếng của Oskar van Deventer: 8 viên góc không bao giờ đổi chỗ cho nhau (chỉ tự xoay 120° tại chỗ) và kéo theo 3 viên cạnh xung quanh nó!',
    splitPhases: [
      { name: '1. 4 Góc & Tầng Đáy + Giữa', targetRatio: 0.55 },
      { name: '2. 4 Cạnh & Góc Tầng Trên', targetRatio: 0.45 },
    ],
    movePad: [
      { label: 'Trục Đỉnh Trên / Trước', moves: ['R', "R'", 'L', "L'", 'U', "U'", 'F', "F'"] },
      { label: 'Trục Phụ', moves: ['B', "B'", 'D', "D'"] },
    ],
    cases: [
      {
        id: 'redi-1',
        name: 'Redi 1 - Sledge Chu Trình 3 Cạnh (R L\' R\' L)',
        group: 'Chu Trình Cạnh Redi',
        alg: "R L' R' L",
        recognitionCue: '3 viên cạnh mặt trước-trên hoán vị vòng tròn quanh 2 đỉnh trước',
        tip: 'Chỉ 4 bước xoay góc cơ bản tạo ra 3-cycle cạnh mà không làm xáo trộn tầng đáy!',
        visual: { kind: 'poly-variant', shape: 'redi', variantIdx: 0 },
      },
      {
        id: 'redi-2',
        name: 'Redi 2 - Đảo Chiều 3 Cạnh (L\' R L R\')',
        group: 'Chu Trình Cạnh Redi',
        alg: "L' R L R'",
        recognitionCue: 'Chu trình 3 viên cạnh theo chiều ngược lại của R L\' R\' L',
        tip: 'Quan sát viên cạnh đỉnh di chuyển xuống khe trái hay khe phải để chọn chiều chuẩn.',
        visual: { kind: 'poly-variant', shape: 'redi', variantIdx: 1 },
      },
      {
        id: 'redi-3',
        name: 'Redi 3 - Xoắn Đôi Đỉnh Mà Giữ Nguyên Các Cạnh',
        group: 'Chu Trình Cạnh Redi',
        alg: "R L' R' L U L' R L R' U'",
        recognitionCue: 'Tất cả 12 cạnh đã đúng vị trí, cần chỉnh định hướng góc đỉnh cuối',
        tip: 'Commutator [Sledge, U] kinh điển áp dụng trực tiếp trên Redi Cube!',
        visual: { kind: 'poly-variant', shape: 'redi', variantIdx: 2 },
      },
    ],
  },

  {
    id: 'master_tetraminx',
    name: 'Master Tetraminx (4-Layer Pyraminx)',
    shortName: 'Master Pyraminx',
    vietnameseTitle: 'Kim Tự Tháp Big Cube 4 Tầng',
    category: 'extended_variant',
    isWcaOfficial: false,
    piecesSummary: '4 đỉnh Tips • 4 tâm mặt trung tâm • 12 tâm góc • 12 cạnh wing',
    primaryMethod: 'Centers & Edge Pairing → Giải Như Pyraminx 3 Tầng',
    targetBenchmark: 'Sub-45.0s',
    targetSeconds: 45.0,
    hasParity: false,
    parityNote: 'Có trường hợp 3-Cycle cạnh đơn hoặc tâm trung tâm cuối',
    defaultVisualization: 'auto',
    cameraLatitude: 22,
    cameraLongitude: 30,
    description:
      'Sự giao thoa hoàn hảo giữa Big Cube 4x4 và Pyraminx: mỗi cạnh gồm 2 viên Wing cần ghép đôi và mỗi mặt có viên tâm tam giác trung tâm riêng biệt!',
    splitPhases: [
      { name: '1. Ghép Tâm & 6 Cặp Cạnh Đôi', targetRatio: 0.65 },
      { name: '2. Giải Như Pyraminx 3 Tầng', targetRatio: 0.35 },
    ],
    movePad: [
      { label: 'Tầng Đỉnh Ngoài', moves: ['R', "R'", 'L', "L'", 'U', "U'", 'B', "B'"] },
      { label: '2 Tầng Sâu (Wide 2R..2B)', moves: ['2R', "2R'", '2L', "2L'", '2U', "2U'", '2B', "2B'"] },
    ],
    cases: [
      {
        id: 'tetra-1',
        name: 'Master Pyraminx 1 - Ghép Cặp Cạnh Wing (Slice-Insert-Restore)',
        group: 'Reduction Tứ Diện',
        alg: "2R U 2R' U'",
        recognitionCue: 'Tráo và ghép cặp viên cạnh Wing giữa tầng sâu 2R và đỉnh U',
        tip: 'Ký hiệu 2R xoay sâu 2 tầng của đỉnh phải để cắt đôi cặp cạnh Wing giống Uw trên 4x4!',
        visual: { kind: 'poly-variant', shape: 'tetraminx', variantIdx: 0 },
      },
      {
        id: 'tetra-2',
        name: 'Master Pyraminx 2 - Chu Trình 3 Cặp Cạnh Đã Ghép',
        group: 'Reduction Tứ Diện',
        alg: "R U' R' U' R U' R'",
        recognitionCue: 'Sau khi ghép xong 6 cặp cạnh đôi, giải tầng cuối hệt như Pyraminx chuẩn',
        tip: 'Giữ chặt rãnh tầng 2 khi xoay R và U để không làm bung các cặp cạnh vừa ghép!',
        visual: { kind: 'poly-variant', shape: 'tetraminx', variantIdx: 1 },
      },
      {
        id: 'tetra-3',
        name: 'Master Pyraminx 3 - Hedgeslammer Đổi Tâm Mặt',
        group: 'Reduction Tứ Diện',
        alg: "L R' L' R",
        recognitionCue: 'Hoán vị cụm cạnh ngoài đồng thời hiệu chỉnh viên tâm tam giác trung tâm',
        tip: 'Kiểm tra màu 4 viên tâm chính diện 4 mặt ngay sau khi hoàn tất khối V đầu tiên.',
        visual: { kind: 'poly-variant', shape: 'tetraminx', variantIdx: 2 },
      },
    ],
  },
];
