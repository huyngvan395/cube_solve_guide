import type { SupportedPuzzleId } from '../components/Rubik3DViewer';

export interface TokenExplanation {
  token: string;
  title: string;
  detail: string;
}

const FACE_VI: Record<string, string> = {
  R: 'Mặt Phải (Right)',
  L: 'Mặt Trái (Left)',
  U: 'Mặt Trên (Up)',
  D: 'Mặt Đáy (Down)',
  F: 'Mặt Trước (Front)',
  B: 'Mặt Sau (Back)',
  FR: 'Mặt Trước-Phải (FR)',
  FL: 'Mặt Trước-Trái (FL)',
  BR: 'Mặt Sau-Phải (BR)',
  BL: 'Mặt Sau-Trái (BL)',
  DR: 'Mặt Dưới-Phải (DR)',
  DL: 'Mặt Dưới-Trái (DL)',
  UR: 'Đỉnh Trên-Phải (UR)',
  UL: 'Đỉnh Trên-Trái (UL)',
};

/** Tetrahedral puzzles turn around their four vertices, not their faces. */
const TETRA_VERTEX_VI: Record<string, string> = {
  U: 'Đỉnh Trên (U)',
  L: 'Đỉnh Trái (L)',
  R: 'Đỉnh Phải (R)',
  B: 'Đỉnh Sau (B)',
};

/** On the Redi Cube every letter names a corner, seen with the front corner F facing you. */
const REDI_CORNER_VI: Record<string, string> = {
  F: 'Đỉnh Trên-Trước-Phải',
  UR: 'Đỉnh Trên-Sau-Phải',
  UL: 'Đỉnh Trên-Trước-Trái',
  U: 'Đỉnh Trên-Sau-Trái',
  D: 'Đỉnh Dưới-Trước-Phải',
  R: 'Đỉnh Dưới-Sau-Phải',
  L: 'Đỉnh Dưới-Trước-Trái',
  B: 'Đỉnh Dưới-Sau-Trái',
};

// Skewb moves turn half of the cube around a corner
const SKEWB_CORNER_VI: Record<string, string> = {
  F: 'Góc Trên Trước-Phải',
  UR: 'Góc Trên Sau-Phải',
  U: 'Góc Trên Sau-Trái',
  UL: 'Góc Trên Trước-Trái',
  D: 'Góc Dưới Trước-Phải',
  R: 'Góc Dưới Sau-Phải',
  B: 'Góc Dưới Sau-Trái',
  L: 'Góc Dưới Trước-Trái',
};

function placeName(puzzleId: SupportedPuzzleId, letters: string): string {
  if (puzzleId === 'redi_cube') return REDI_CORNER_VI[letters] || `Đỉnh ${letters}`;
  if (puzzleId === 'pyraminx' || puzzleId === 'master_tetraminx') {
    return TETRA_VERTEX_VI[letters] || `Đỉnh ${letters}`;
  }
  if (puzzleId === 'skewb') return SKEWB_CORNER_VI[letters] || `Góc ${letters}`;
  return FACE_VI[letters] || `Mặt ${letters}`;
}

const CLOCK_PIN_VI: Record<string, string> = {
  UR: 'Chốt Pin Trên-Phải (UR)',
  DR: 'Chốt Pin Dưới-Phải (DR)',
  DL: 'Chốt Pin Dưới-Trái (DL)',
  UL: 'Chốt Pin Trên-Trái (UL)',
  U: 'Cặp 2 Pin Trên (UL + UR)',
  R: 'Cặp 2 Pin Phải (UR + DR)',
  D: 'Cặp 2 Pin Dưới (DL + DR)',
  L: 'Cặp 2 Pin Trái (UL + DL)',
  ALL: 'Cả 4 Chốt Pin Nổi Lên (ALL)',
};

export function tokenizeAlgorithm(puzzleId: SupportedPuzzleId, alg: string): string[] {
  if (!alg || !alg.trim()) return [];
  if (puzzleId === 'square1') {
    return alg.match(/\/|\(\s*-?\d+\s*,\s*-?\d+\s*\)/g) || alg.trim().split(/\s+/);
  }
  return alg
    .replace(/[()[\]{}]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function explainMoveToken(puzzleId: SupportedPuzzleId, token: string): TokenExplanation {
  const t = token.trim();

  if (puzzleId === 'square1') {
    if (t === '/') {
      return {
        token: t,
        title: 'Chém lát phải 180° (Slice /)',
        detail: 'Xoay nửa bên phải của khối Square-1 đúng 180° qua đường cắt chéo.',
      };
    }
    const m = t.match(/^\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/);
    if (m) {
      const u = parseInt(m[1], 10);
      const d = parseInt(m[2], 10);
      const fmt = (val: number, layer: string) =>
        val === 0
          ? `${layer} giữ nguyên`
          : `${layer} xoay ${Math.abs(val) * 30}° (${Math.abs(val)} nấc) ${val > 0 ? 'thuận' : 'ngược'} kim`;
      return {
        token: t,
        title: `Xoay Tầng Trên ${u} • Tầng Dưới ${d}`,
        detail: `${fmt(u, 'Tầng trên U')}; ${fmt(d, 'Tầng dưới D')}.`,
      };
    }
  }

  if (puzzleId === 'clock') {
    if (t === 'y2') {
      return {
        token: t,
        title: 'Lật sang mặt đối diện (y2)',
        detail: 'Quay đồng hồ 180° theo trục đứng (giữ đỉnh 12 giờ luôn ở phía trên).',
      };
    }
    const cm = t.match(/^(ALL|UR|DR|DL|UL|U|R|D|L)(\d*)([+-])$/);
    if (cm) {
      const pinName = CLOCK_PIN_VI[cm[1]] || cm[1];
      const hours = cm[2] || 'N';
      const dir = cm[3] === '+' ? 'thuận chiều kim đồng hồ (+)' : 'ngược chiều kim đồng hồ (-)';
      return {
        token: t,
        title: `${pinName} • ${cm[2] ? `${hours} giờ ` : ''}${cm[3]}`,
        detail: `Nâng ${pinName} lên rồi xoay bánh răng góc tương ứng ${cm[2] ? `${hours} nấc giờ ` : ''}${dir}.`,
      };
    }
  }

  if (t.endsWith('++') || t.endsWith('--')) {
    const face = t.slice(0, -2);
    const dir = t.endsWith('++') ? 'thuận kim 144° (2 nấc lớn)' : 'ngược kim 144° (2 nấc lớn)';
    return {
      token: t,
      title: `Xoay Khối Rộng ${face} (Pochmann)`,
      detail: `Giữ cố định đỉnh Trái-Trên (UFL), xoay cả cụm mặt ${face} ${dir}.`,
    };
  }

  if (puzzleId === 'pyraminx' && /^[urlb]'?$/.test(t)) {
    const base = t[0].toUpperCase();
    const isPrime = t.endsWith("'");
    return {
      token: t,
      title: `Đỉnh Nhỏ (Tip) ${base}${isPrime ? "'" : ''}`,
      detail: `Chỉ xoay phần chóp đỉnh nhỏ ${placeName(puzzleId, base)} 120° ${isPrime ? 'ngược' : 'thuận'} chiều kim đồng hồ.`,
    };
  }

  const rotM = t.match(/^([xyz])(2'?|')?$/);
  if (rotM) {
    const axis = rotM[1];
    const mod = rotM[2] || '';
    const axisDesc: Record<string, string> = {
      x: 'lật toàn khối theo trục R (mặt Trước lên Trên)',
      y: 'xoay ngang toàn khối theo trục U (nhìn sang phải/trái)',
      z: 'nghiêng toàn khối theo trục F',
    };
    const dirText = mod.startsWith('2')
      ? '180° (nửa vòng)'
      : mod === "'"
      ? '90° ngược chiều chuẩn'
      : '90° thuận chiều chuẩn';
    return {
      token: t,
      title: `Xoay toàn khối ${t}`,
      detail: `${axisDesc[axis]} — góc ${dirText}.`,
    };
  }

  const sliceM = t.match(/^([MES])(2'?|')?$/);
  if (sliceM) {
    const sl = sliceM[1];
    const mod = sliceM[2] || '';
    const sliceDesc: Record<string, string> = {
      M: 'Tầng giữa dọc (giữa L & R, chiều thuận cùng chiều L)',
      E: 'Tầng giữa ngang (giữa U & D, chiều thuận cùng chiều D)',
      S: 'Tầng giữa đứng (giữa F & B, chiều thuận cùng chiều F)',
    };
    const dirText = mod.startsWith('2')
      ? '180°'
      : mod === "'"
      ? '90° ngược chiều chuẩn'
      : '90° thuận chiều chuẩn';
    return {
      token: t,
      title: `Tầng Giữa ${t}`,
      detail: `${sliceDesc[sl]} — xoay ${dirText}.`,
    };
  }

  const innerM = t.match(/^(\d)(BL|BR|FR|FL|[RLUDFB])(w)?(2'?|')?$/);
  if (innerM) {
    const depth = innerM[1];
    const face = innerM[2];
    const isTriWide = puzzleId === 'master_tetraminx' || puzzleId === 'fto';
    // "2R" is the second slice alone; two layers together is "r" or "Rw"
    const isWide = Boolean(innerM[3]);
    const place = placeName(puzzleId, face);
    const mod = innerM[4] || '';
    const angle = isTriWide
      ? mod === "'"
        ? '120° ngược chiều kim đồng hồ'
        : '120° thuận chiều kim đồng hồ'
      : mod.startsWith('2')
      ? '180°'
      : mod === "'"
      ? '90° ngược chiều kim đồng hồ'
      : '90° thuận chiều kim đồng hồ';
    return {
      token: t,
      title: isWide
        ? `Xoay Sâu ${depth} Tầng ${place}`
        : `Lát Trong Số ${depth} (${place})`,
      detail: isWide
        ? `Kẹp đồng thời ${depth} tầng từ ${place} xoay ${angle}.`
        : `Chỉ xoay riêng lát trong thứ ${depth} tính từ ${place} góc ${angle}.`,
    };
  }

  const wideM = t.match(/^([RLUDFB]w|br|bl|[rludfb])(2'?|')?$/);
  if (wideM) {
    const face = wideM[1].replace('w', '').toUpperCase();
    const place = placeName(puzzleId, face);
    const mod = wideM[2] || '';
    const isTriWide = puzzleId === 'master_tetraminx' || puzzleId === 'fto';
    const angle = isTriWide
      ? mod === "'"
        ? '120° ngược chiều kim đồng hồ'
        : '120° thuận chiều kim đồng hồ'
      : mod.startsWith('2')
      ? '180°'
      : mod === "'"
      ? '90° ngược chiều kim đồng hồ'
      : '90° thuận chiều kim đồng hồ';
    return {
      token: t,
      title: `Xoay 2 Tầng (Wide) ${place}`,
      detail: `Kẹp cả 2 tầng phía ${place} xoay cùng lúc ${angle}.`,
    };
  }

  const stdM = t.match(/^(FR|FL|BR|BL|DR|DL|UR|UL|[RLUDFB])(2'?|')?$/);
  if (stdM) {
    const face = stdM[1];
    const mod = stdM[2] || '';
    const isPentagon = puzzleId === 'megaminx' || puzzleId === 'kilominx';
    const isTriangle =
      puzzleId === 'pyraminx' ||
      puzzleId === 'skewb' ||
      puzzleId === 'fto' ||
      puzzleId === 'redi_cube' ||
      puzzleId === 'master_tetraminx';

    let angle = '';
    if (isPentagon) {
      angle =
        mod === "2'"
          ? '144° (2 nấc ngược kim)'
          : mod === '2'
          ? '144° (2 nấc thuận kim)'
          : mod === "'"
          ? '72° ngược chiều kim đồng hồ'
          : '72° thuận chiều kim đồng hồ';
    } else if (isTriangle) {
      angle = mod === "'" ? '120° ngược chiều kim đồng hồ' : '120° thuận chiều kim đồng hồ';
    } else {
      angle = mod.startsWith('2')
        ? '180° (nửa vòng)'
        : mod === "'"
        ? '90° ngược chiều kim đồng hồ'
        : '90° thuận chiều kim đồng hồ';
    }

    const place = placeName(puzzleId, face);

    return {
      token: t,
      title: `${place} (${t})`,
      detail: `Nhìn thẳng vào ${place}, xoay ${angle}.`,
    };
  }

  return {
    token: t,
    title: `Bước xoay ${t}`,
    detail: 'Thực hiện bước xoay theo chuẩn ký hiệu WCA của khối hiện tại.',
  };
}
