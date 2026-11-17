export type NotationCategory = 'basic' | 'modifiers' | 'wide' | 'slice' | 'rotations';

export interface NotationMove {
  symbol: string;
  name: string;
  vietnameseName: string;
  description: string;
  directionRule: string;
  category: NotationCategory;
  alg: string;
  fingertrickTip?: string;
}

export const NOTATION_CATEGORIES: { id: NotationCategory; label: string; badge: string }[] = [
  { id: 'basic', label: '6 Mặt Cơ Bản', badge: 'R, L, U, D, F, B' },
  { id: 'modifiers', label: 'Biến Thể Chiều Xoay', badge: "Thuận, Ngược ('), 180° (2)" },
  { id: 'wide', label: 'Xoay 2 Tầng (Wide)', badge: 'Rw, Lw, Uw, Dw, Fw, Bw' },
  { id: 'slice', label: 'Tầng Giữa (Slice)', badge: 'M, E, S' },
  { id: 'rotations', label: 'Xoay Toàn Khối', badge: 'x, y, z' },
];

export const NOTATION_DATA: NotationMove[] = [
  // ==========================================
  // NHÓM 1: 6 MẶT CƠ BẢN (BASIC 6 FACES)
  // ==========================================
  {
    symbol: 'R',
    name: 'Right',
    vietnameseName: 'Mặt Phải',
    description: 'Xoay mặt bên Phải 90° theo chiều kim đồng hồ.',
    directionRule: 'Nhìn trực diện vào mặt Phải, xoay theo chiều kim đồng hồ (từ dưới đẩy lên trên).',
    category: 'basic',
    alg: 'R',
    fingertrickTip: 'Dùng cổ tay phải hoặc lòng bàn tay đẩy nhẹ R lên.',
  },
  {
    symbol: 'L',
    name: 'Left',
    vietnameseName: 'Mặt Trái',
    description: 'Xoay mặt bên Trái 90° theo chiều kim đồng hồ.',
    directionRule: 'Nhìn trực diện vào mặt Trái, xoay theo chiều kim đồng hồ (từ trên kéo xuống dưới).',
    category: 'basic',
    alg: 'L',
    fingertrickTip: 'Lưu ý: Chiều L ngược hướng chuyển động của R khi nhìn từ trước!',
  },
  {
    symbol: 'U',
    name: 'Up',
    vietnameseName: 'Mặt Trên',
    description: 'Xoay mặt Trên 90° theo chiều kim đồng hồ.',
    directionRule: 'Nhìn từ trên đỉnh xuống, xoay theo chiều kim đồng hồ (từ phải sang trái).',
    category: 'basic',
    alg: 'U',
    fingertrickTip: 'Dùng ngón trỏ tay phải búng mặt U từ phải sang trái.',
  },
  {
    symbol: 'D',
    name: 'Down',
    vietnameseName: 'Mặt Đáy',
    description: 'Xoay mặt Đáy 90° theo chiều kim đồng hồ.',
    directionRule: 'Nhìn từ đáy lên, xoay theo chiều kim đồng hồ (từ trái sang phải).',
    category: 'basic',
    alg: 'D',
    fingertrickTip: 'Dùng ngón áp út (ring finger) hoặc ngón út tay trái đẩy nhẹ đáy.',
  },
  {
    symbol: 'F',
    name: 'Front',
    vietnameseName: 'Mặt Trước',
    description: 'Xoay mặt Trước 90° theo chiều kim đồng hồ.',
    directionRule: 'Nhìn thẳng vào mặt trước, xoay theo chiều kim đồng hồ.',
    category: 'basic',
    alg: 'F',
    fingertrickTip: 'Dùng ngón trỏ phải gập xuống hoặc ngón cái đẩy nhẹ cạnh F.',
  },
  {
    symbol: 'B',
    name: 'Back',
    vietnameseName: 'Mặt Sau',
    description: 'Xoay mặt Sau 90° theo chiều kim đồng hồ.',
    directionRule: 'Nhìn trực diện vào mặt sau, xoay theo chiều kim đồng hồ.',
    category: 'basic',
    alg: 'B',
    fingertrickTip: 'Dùng ngón trỏ hoặc ngón giữa vươn ra sau để kéo mặt B.',
  },

  // ==========================================
  // NHÓM 2: BIẾN THỂ CHIỀU XOAY (MODIFIERS)
  // ==========================================
  {
    symbol: "R'",
    name: "R Prime (R')",
    vietnameseName: 'Phải Ngược',
    description: "Xoay mặt Phải 90° NGƯỢC chiều kim đồng hồ (có dấu phẩy ').",
    directionRule: 'Nhìn vào mặt Phải: xoay ngược chiều kim đồng hồ (kéo từ trên xuống dưới).',
    category: 'modifiers',
    alg: "R'",
    fingertrickTip: 'Hạ cổ tay phải hoặc kéo nhẹ xuống bằng ngón cái và ngón giữa.',
  },
  {
    symbol: 'R2',
    name: 'R Double (R2)',
    vietnameseName: 'Phải 180°',
    description: 'Xoay mặt Phải 180° (nửa vòng).',
    directionRule: 'Xoay cùng hoặc ngược chiều kim đồng hồ đều cho vị trí giống nhau.',
    category: 'modifiers',
    alg: 'R2',
    fingertrickTip: 'Dùng đà cổ tay xoay dứt khoát 180° trong 1 nhịp thở.',
  },
  {
    symbol: "U'",
    name: "U Prime (U')",
    vietnameseName: 'Trên Ngược',
    description: 'Xoay mặt Trên 90° NGƯỢC chiều kim đồng hồ.',
    directionRule: 'Nhìn từ trên đỉnh: xoay ngược chiều kim đồng hồ (từ trái sang phải).',
    category: 'modifiers',
    alg: "U'",
    fingertrickTip: 'Dùng ngón trỏ tay trái búng U từ trái sang phải.',
  },
  {
    symbol: 'U2',
    name: 'U Double (U2)',
    vietnameseName: 'Trên 180°',
    description: 'Xoay mặt Trên 180°.',
    directionRule: 'Double turn: xoay mặt U nửa vòng.',
    category: 'modifiers',
    alg: 'U2',
    fingertrickTip: 'Double flick: Ngón trỏ búng trước, ngón giữa búng ngay sau đó.',
  },
  {
    symbol: "F'",
    name: "F Prime (F')",
    vietnameseName: 'Trước Ngược',
    description: 'Xoay mặt Trước 90° NGƯỢC chiều kim đồng hồ.',
    directionRule: 'Nhìn thẳng vào mặt trước, xoay ngược chiều kim đồng hồ.',
    category: 'modifiers',
    alg: "F'",
    fingertrickTip: 'Dùng ngón cái tay phải đẩy ngược F lên trên.',
  },
  {
    symbol: 'F2',
    name: 'F Double (F2)',
    vietnameseName: 'Trước 180°',
    description: 'Xoay mặt Trước 180°.',
    directionRule: 'Xoay mặt F nửa vòng.',
    category: 'modifiers',
    alg: 'F2',
    fingertrickTip: 'Dùng 2 ngón tay phối hợp để xoay 180° không vấp.',
  },

  // ==========================================
  // NHÓM 3A: XOAY 2 TẦNG (WIDE MOVES)
  // ==========================================
  {
    symbol: 'Rw / r',
    name: 'R Wide (Rw hoặc r)',
    vietnameseName: '2 Tầng Phải',
    description: 'Xoay cả mặt Phải VÀ tầng giữa (R + M) 90° theo chiều R.',
    directionRule: 'Kẹp cả 2 tầng bên phải và xoay cùng chiều với nước đi R.',
    category: 'wide',
    alg: 'Rw',
    fingertrickTip: 'Rất phổ biến trong OLL và F2L (ví dụ r U R\' U\').',
  },
  {
    symbol: "Rw' / r'",
    name: "R Wide Prime (r')",
    vietnameseName: '2 Tầng Phải Ngược',
    description: 'Xoay cả 2 tầng phải 90° NGƯỢC chiều kim đồng hồ.',
    directionRule: 'Kéo cả tầng R và tầng M xuống cùng lúc.',
    category: 'wide',
    alg: "Rw'",
    fingertrickTip: 'Thường dùng để kết thúc các công thức OLL dạng r U R\' U\' r\'.',
  },
  {
    symbol: 'Lw / l',
    name: 'L Wide (Lw hoặc l)',
    vietnameseName: '2 Tầng Trái',
    description: 'Xoay cả 2 tầng bên Trái (L + M) theo chiều L.',
    directionRule: 'Kẹp cả 2 tầng bên trái và xoay cùng chiều với L.',
    category: 'wide',
    alg: 'Lw',
    fingertrickTip: 'Giúp chuyển hướng góc nhìn mà không cần xoay cả thân cube.',
  },
  {
    symbol: 'Uw / u',
    name: 'U Wide (Uw hoặc u)',
    vietnameseName: '2 Tầng Trên',
    description: 'Xoay cả 2 tầng trên cùng (U + E) theo chiều U.',
    directionRule: 'Tương đương với việc xoay D và quay toàn bộ cube y.',
    category: 'wide',
    alg: 'Uw',
    fingertrickTip: 'Cực kỳ tiện lợi trong giải F2L và PLL.',
  },
  {
    symbol: 'Dw / d',
    name: 'D Wide (Dw hoặc d)',
    vietnameseName: '2 Tầng Đáy',
    description: 'Xoay cả 2 tầng đáy (D + E) theo chiều D.',
    directionRule: 'Dùng ngón tay kẹp cả tầng 1 và tầng 2 xoay nhẹ.',
    category: 'wide',
    alg: 'Dw',
    fingertrickTip: 'Tương đương thao tác d R\' U R trong các bài F2L Rotationless.',
  },
  {
    symbol: 'Fw / f',
    name: 'F Wide (Fw hoặc f)',
    vietnameseName: '2 Tầng Trước',
    description: 'Xoay cả 2 tầng mặt trước (F + S) theo chiều F.',
    directionRule: 'Xoay mặt F và tầng lát giữa S cùng lúc theo chiều kim đồng hồ.',
    category: 'wide',
    alg: 'Fw',
    fingertrickTip: 'Công thức f R U R\' U\' f\' (F2L & OLL chữ T, P-Shape).',
  },

  // ==========================================
  // NHÓM 3B: TẦNG GIỮA (SLICE MOVES)
  // ==========================================
  {
    symbol: 'M',
    name: 'Middle Slice (M)',
    vietnameseName: 'Tầng Giữa (Dọc)',
    description: 'Tầng giữa nằm giữa L và R. Chiều chuẩn: CÙNG CHIỀU VỚI L (từ trên xuống dưới).',
    directionRule: 'QUY TẮC VÀNG WCA: M xoay theo chiều của L (từ U hạ xuống F/D).',
    category: 'slice',
    alg: 'M',
    fingertrickTip: 'Dùng ngón áp út đẩy từ sau ra trước hoặc kéo từ trên xuống.',
  },
  {
    symbol: "M'",
    name: "Middle Prime (M')",
    vietnameseName: 'Tầng Giữa Ngược',
    description: 'Xoay tầng giữa M ngược lại: CÙNG CHIỀU VỚI R (từ dưới đẩy lên trên).',
    directionRule: 'Đẩy tầng M từ mặt đáy D lên mặt trước F và lên U.',
    category: 'slice',
    alg: "M'",
    fingertrickTip: 'Ngón áp út tay trái/phải móc vào đáy viên tâm dưới và đẩy hất lên.',
  },
  {
    symbol: 'M2',
    name: 'Middle Double (M2)',
    vietnameseName: 'Tầng Giữa 180°',
    description: 'Xoay tầng giữa M 180°.',
    directionRule: 'Tráo đổi tâm trên và tâm dưới (cực kỳ quan trọng trong H-Perm, Z-Perm, U-Perm).',
    category: 'slice',
    alg: 'M2',
    fingertrickTip: 'Double flick ngón áp út rồi ngón giữa (ring-middle) đẩy liên tiếp ở đáy.',
  },
  {
    symbol: 'E',
    name: 'Equator Slice (E)',
    vietnameseName: 'Tầng Giữa (Ngang)',
    description: 'Tầng xích đạo nằm giữa U và D. Chiều chuẩn: CÙNG CHIỀU VỚI D.',
    directionRule: 'Nhìn từ đáy lên: xoay theo chiều kim đồng hồ (từ trái sang phải).',
    category: 'slice',
    alg: 'E',
    fingertrickTip: 'Ít dùng trực tiếp trong speedsolve, thường thay bằng Uw / Dw.',
  },
  {
    symbol: 'S',
    name: 'Standing Slice (S)',
    vietnameseName: 'Tầng Giữa (Đứng)',
    description: 'Tầng đứng nằm giữa F và B. Chiều chuẩn: CÙNG CHIỀU VỚI F.',
    directionRule: 'Xoay theo chiều kim đồng hồ khi nhìn thẳng vào mặt trước.',
    category: 'slice',
    alg: 'S',
    fingertrickTip: 'Dùng trong một số thuật toán Z-Perm và OLL nâng cao.',
  },

  // ==========================================
  // NHÓM 4: XOAY TOÀN KHỐI (CUBE ROTATIONS)
  // ==========================================
  {
    symbol: 'x',
    name: 'X Rotation',
    vietnameseName: 'Xoay Trục X',
    description: 'Xoay toàn bộ khối Rubik theo trục R (mặt F chuyển lên U, mặt U chuyển ra B).',
    directionRule: 'Toàn bộ khối lật lên trên theo hướng xoay của mặt Phải (R).',
    category: 'rotations',
    alg: 'x',
    fingertrickTip: 'Thường dùng ở đầu công thức A-Perm: x R\' U R\' D2...',
  },
  {
    symbol: "x'",
    name: "X Prime (x')",
    vietnameseName: 'Xoay Trục X Ngược',
    description: 'Lật toàn bộ khối Rubik xuống dưới (ngược lại với x).',
    directionRule: 'Toàn bộ khối lật xuống theo hướng R\'.',
    category: 'rotations',
    alg: "x'",
    fingertrickTip: 'Khôi phục lại góc nhìn ban đầu sau khi chạy xong A-Perm.',
  },
  {
    symbol: 'y',
    name: 'Y Rotation',
    vietnameseName: 'Xoay Trục Y',
    description: 'Xoay toàn bộ khối Rubik theo trục U (mặt F chuyển sang L, mặt R chuyển ra F).',
    directionRule: 'Toàn bộ khối quay sang trái theo chiều kim đồng hồ của mặt Trên (U).',
    category: 'rotations',
    alg: 'y',
    fingertrickTip: 'Dùng để đổi góc nhìn trong F2L (mục tiêu Sub-15 là hạn chế y tối đa).',
  },
  {
    symbol: "y'",
    name: "Y Prime (y')",
    vietnameseName: 'Xoay Trục Y Ngược',
    description: 'Xoay toàn bộ khối Rubik sang phải (mặt F chuyển sang R).',
    directionRule: 'Quay ngược chiều kim đồng hồ của mặt U.',
    category: 'rotations',
    alg: "y'",
    fingertrickTip: 'Đổi góc nhìn sang slot F2L bên trái.',
  },
  {
    symbol: 'z',
    name: 'Z Rotation',
    vietnameseName: 'Xoay Trục Z',
    description: 'Nghiêng toàn bộ khối Rubik theo trục F (mặt U chuyển sang R, mặt R chuyển xuống D).',
    directionRule: 'Nghiêng toàn bộ khối theo chiều kim đồng hồ của mặt Trước (F).',
    category: 'rotations',
    alg: 'z',
    fingertrickTip: 'Dùng trong một số công thức PLL Na/Nb chuyên biệt.',
  },
  {
    symbol: "z'",
    name: "Z Prime (z')",
    vietnameseName: 'Xoay Trục Z Ngược',
    description: 'Nghiêng toàn bộ khối Rubik ngược chiều kim đồng hồ của mặt Trước (F).',
    directionRule: 'Nghiêng cả khối sang trái.',
    category: 'rotations',
    alg: "z'",
    fingertrickTip: 'Dùng để đưa thế tay thuận vào giải các góc hóc búa.',
  },
];
