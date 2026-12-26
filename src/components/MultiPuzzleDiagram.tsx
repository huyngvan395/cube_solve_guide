import { useMemo, type FC } from 'react';
import type { SupportedPuzzleId } from './Rubik3DViewer';
import type { CaseVisualSpec } from '../types/cubes';
import { useCubeSettings } from '../context/CubeSettingsContext';
import {
  applyAlg3x3,
  createSolved3x3,
  WCA_FACE_HEX,
  type FaceId,
} from '../utils/cube3x3Simulator';
import { invertAlgorithm } from '../utils/scrambleGenerator';

type Pt = [number, number];

// Sticker colours with green in front, for a white and for a yellow bottom
const WHITE_BOTTOM_FILL: Record<string, string> = {
  U: '#facc15',
  D: '#f8fafc',
  F: '#22c55e',
  B: '#3b82f6',
  R: '#f97316',
  L: '#ef4444',
};
const YELLOW_BOTTOM_FILL: Record<string, string> = {
  ...WHITE_BOTTOM_FILL,
  U: '#f8fafc',
  D: '#facc15',
  R: '#ef4444',
  L: '#f97316',
};

// Square-1 uses the colours of the cubing library, with red in front
const SQ1_FILL: Record<string, string> = {
  U: '#facc15',
  D: '#f8fafc',
  F: '#ef4444',
  R: '#22c55e',
  B: '#f97316',
  L: '#3b82f6',
};
// Side faces in clockwise order, seen from outside each layer
const SQ1_SIDES: Record<string, string> = { U: 'FLBR', D: 'FRBL' };

function lerpPt(a: Pt, b: Pt, t: number): Pt {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function bilerpQuad(p00: Pt, p10: Pt, p01: Pt, p11: Pt, u: number, v: number): Pt {
  return lerpPt(lerpPt(p00, p10, u), lerpPt(p01, p11, u), v);
}

function ptsToSvg(pts: Pt[]): string {
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

function makeIsoGridFns(n: number) {
  const stepX = 40.5 / n;
  const stepY = 20.4 / n;
  const stepV = 49.5 / n;
  const ptU = (r: number, c: number): Pt => [
    60 - stepX * r + stepX * c,
    15 + stepY * r + stepY * c,
  ];
  const ptF = (r: number, c: number): Pt => [
    60 - 40.5 + stepX * c,
    35.4 + stepY * c + stepV * r,
  ];
  const ptR = (r: number, c: number): Pt => [
    60 + stepX * c,
    55.8 - stepY * c + stepV * r,
  ];
  const cellPoly = (fn: (r: number, c: number) => Pt, r: number, c: number, inset = 0.08) => {
    const p00 = fn(r, c);
    const p10 = fn(r, c + 1);
    const p01 = fn(r + 1, c);
    const p11 = fn(r + 1, c + 1);
    return ptsToSvg([
      bilerpQuad(p00, p10, p01, p11, inset, inset),
      bilerpQuad(p00, p10, p01, p11, 1 - inset, inset),
      bilerpQuad(p00, p10, p01, p11, 1 - inset, 1 - inset),
      bilerpQuad(p00, p10, p01, p11, inset, 1 - inset),
    ]);
  };
  return { ptU, ptF, ptR, cellPoly };
}

// ============================================================================
// 1. PUZZLE EMBLEM ICON FOR RUBIK CATALOG & SWITCHER
// ============================================================================
export const PuzzleEmblemIcon: FC<{
  puzzleId: SupportedPuzzleId;
  size?: number;
  className?: string;
}> = ({ puzzleId, size = 56, className = '' }) => {
  if (puzzleId === '2x2x2' || puzzleId === '3x3x3' || puzzleId === '4x4x4' || puzzleId === '5x5x5') {
    const n = puzzleId === '2x2x2' ? 2 : puzzleId === '3x3x3' ? 3 : puzzleId === '4x4x4' ? 4 : 5;
    const { ptU, ptF, ptR, cellPoly } = makeIsoGridFns(n);
    const indices = Array.from({ length: n }, (_, i) => i);
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <polygon
          points={ptsToSvg([ptU(0, 0), ptU(0, n), ptU(n, n), ptU(n, 0)])}
          fill="#0f172a"
          stroke="#1e293b"
          strokeWidth="1.5"
        />
        <polygon
          points={ptsToSvg([ptF(0, 0), ptF(0, n), ptF(n, n), ptF(n, 0)])}
          fill="#090d16"
          stroke="#1e293b"
          strokeWidth="1.5"
        />
        <polygon
          points={ptsToSvg([ptR(0, 0), ptR(0, n), ptR(n, n), ptR(n, 0)])}
          fill="#060911"
          stroke="#1e293b"
          strokeWidth="1.5"
        />
        {indices.map((r) =>
          indices.map((c) => (
            <polygon
              key={`u-${r}-${c}`}
              points={cellPoly(ptU, r, c, 0.09)}
              fill="#facc15"
              stroke="#a16207"
              strokeWidth="0.7"
            />
          ))
        )}
        {indices.map((r) =>
          indices.map((c) => (
            <polygon
              key={`f-${r}-${c}`}
              points={cellPoly(ptF, r, c, 0.09)}
              fill="#22c55e"
              stroke="#15803d"
              strokeWidth="0.7"
            />
          ))
        )}
        {indices.map((r) =>
          indices.map((c) => (
            <polygon
              key={`r-${r}-${c}`}
              points={cellPoly(ptR, r, c, 0.09)}
              fill="#f97316"
              stroke="#c2410c"
              strokeWidth="0.7"
            />
          ))
        )}
      </svg>
    );
  }

  if (puzzleId === 'pyraminx' || puzzleId === 'master_tetraminx') {
    const layers = puzzleId === 'pyraminx' ? 3 : 4;
    const top: Pt = [60, 14];
    const bl: Pt = [16, 98];
    const br: Pt = [104, 98];
    const tris: Array<{ pts: string; fill: string }> = [];
    const gridPt = (r: number, c: number): Pt => {
      if (r === 0) return top;
      const rowLeft = lerpPt(top, bl, r / layers);
      const rowRight = lerpPt(top, br, r / layers);
      return lerpPt(rowLeft, rowRight, c / r);
    };
    for (let r = 0; r < layers; r++) {
      for (let c = 0; c <= r; c++) {
        const p1 = gridPt(r, c);
        const p2 = gridPt(r + 1, c);
        const p3 = gridPt(r + 1, c + 1);
        tris.push({
          pts: ptsToSvg([p1, p2, p3]),
          fill: (r + c) % 2 === 0 ? '#22c55e' : '#4ade80',
        });
        if (c < r) {
          const p4 = gridPt(r, c + 1);
          tris.push({
            pts: ptsToSvg([p1, p4, p3]),
            fill: '#16a34a',
          });
        }
      }
    }
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <polygon points="60,11 13,100 107,100" fill="#0f172a" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
        {tris.map((t, i) => (
          <polygon key={i} points={t.pts} fill={t.fill} stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
        ))}
      </svg>
    );
  }

  if (puzzleId === 'megaminx' || puzzleId === 'kilominx') {
    const outer: Pt[] = Array.from({ length: 5 }, (_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return [60 + 46 * Math.cos(a), 62 + 46 * Math.sin(a)];
    });
    const inner: Pt[] = Array.from({ length: 5 }, (_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return [60 + 21 * Math.cos(a), 62 + 21 * Math.sin(a)];
    });
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <polygon points={ptsToSvg(outer)} fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
        {outer.map((p, i) => {
          const next = outer[(i + 1) % 5];
          const inA = inner[i];
          const inB = inner[(i + 1) % 5];
          const colors = ['#facc15', '#22c55e', '#3b82f6', '#ec4899', '#f97316'];
          return (
            <polygon
              key={i}
              points={ptsToSvg([p, next, inB, inA])}
              fill={colors[i]}
              stroke="#0f172a"
              strokeWidth="2"
              opacity="0.9"
            />
          );
        })}
        {puzzleId === 'megaminx' && (
          <polygon points={ptsToSvg(inner)} fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
        )}
      </svg>
    );
  }

  if (puzzleId === 'skewb' || puzzleId === 'redi_cube') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <rect x="20" y="20" width="80" height="80" rx="8" fill="#0f172a" stroke="#334155" strokeWidth="2" />
        <polygon points="22,22 60,22 22,60" fill="#ef4444" stroke="#0f172a" strokeWidth="2" />
        <polygon points="98,22 60,22 98,60" fill="#3b82f6" stroke="#0f172a" strokeWidth="2" />
        <polygon points="22,98 60,98 22,60" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />
        <polygon points="98,98 60,98 98,60" fill="#f97316" stroke="#0f172a" strokeWidth="2" />
        <polygon
          points="60,24 96,60 60,96 24,60"
          fill={puzzleId === 'skewb' ? '#facc15' : '#38bdf8'}
          stroke="#0f172a"
          strokeWidth="2.5"
        />
        {puzzleId === 'redi_cube' && (
          <circle cx="60" cy="60" r="10" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.5" />
        )}
      </svg>
    );
  }

  if (puzzleId === 'square1') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <rect x="20" y="20" width="80" height="80" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="2" />
        <polygon points="22,22 50,22 60,60 22,50" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
        <polygon points="50,22 70,22 60,60" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
        <polygon points="70,22 98,22 98,50 60,60" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
        <polygon points="98,50 98,70 60,60" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />
        <polygon points="98,70 98,98 70,98 60,60" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
        <polygon points="70,98 50,98 60,60" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
        <polygon points="50,98 22,98 22,70 60,60" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
        <polygon points="22,70 22,50 60,60" fill="#ef4444" stroke="#0f172a" strokeWidth="2" />
        <line x1="47" y1="16" x2="73" y2="104" stroke="#06b6d4" strokeWidth="2.8" strokeDasharray="4 2" />
      </svg>
    );
  }

  if (puzzleId === 'clock') {
    const pos = [34, 60, 86];
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <circle cx="60" cy="60" r="46" fill="#0c192c" stroke="#38bdf8" strokeWidth="2.5" />
        {pos.map((y, r) =>
          pos.map((x, c) => (
            <g key={`${r}-${c}`}>
              <circle cx={x} cy={y} r="9.5" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.2" />
              <line x1={x} y1={y} x2={x} y2={y - 6.5} stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
            </g>
          ))
        )}
        <circle cx="47" cy="47" r="3.5" fill="#facc15" stroke="#0f172a" strokeWidth="1" />
        <circle cx="73" cy="47" r="3.5" fill="#facc15" stroke="#0f172a" strokeWidth="1" />
        <circle cx="47" cy="73" r="3.5" fill="#475569" stroke="#0f172a" strokeWidth="1" />
        <circle cx="73" cy="73" r="3.5" fill="#facc15" stroke="#0f172a" strokeWidth="1" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
      <polygon points="60,12 106,60 60,108 14,60" fill="#0f172a" stroke="#a855f7" strokeWidth="2.2" />
      <polygon points="60,15 103,60 60,60" fill="#a855f7" stroke="#0f172a" strokeWidth="2" />
      <polygon points="60,15 17,60 60,60" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
      <polygon points="60,105 103,60 60,60" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />
      <polygon points="60,105 17,60 60,60" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
    </svg>
  );
};

// ============================================================================
// 2. CASE VISUAL PREVIEW DIAGRAM FOR EVERY CASE IN THE CASE LIST & DETAIL PAGE
// ============================================================================
// The colours of the 3D Pyraminx, which the bottom colour setting does not change
const TETRA_FILL: Record<string, string> = {
  F: '#22c55e',
  L: '#ef4444',
  R: '#3b82f6',
  D: '#facc15',
};

/** Pieces that are already solved (lowercase) are dimmed so the case stands out. */
const stickerOpacity = (colour: string) => (colour === colour.toLowerCase() ? 0.3 : 1);

/** Sticker outlines of one face of the tetrahedron net: 0 = F, 1 = L, 2 = R, 3 = D. */
function tetraFaceCells(face: number, n: number): { index: number; points: Pt[] }[] {
  const w = 58 / n;
  const h = 50.2 / n;
  const pointsUp = face === 0;
  const left = [31, 2, 60, 31][face];
  const top = face === 3 ? 60.2 : 10;
  const cells: Pt[][] = [];
  for (let r = 0; r < n; r++) {
    const count = pointsUp ? 2 * r + 1 : 2 * (n - r) - 1;
    const x0 = left + ((pointsUp ? n - 1 - r : r) * w) / 2;
    for (let c = 0; c < count; c++) {
      const x = x0 + (c * w) / 2;
      const cellUp = pointsUp === (c % 2 === 0);
      const base = top + (cellUp ? r + 1 : r) * h;
      const tip = top + (cellUp ? r : r + 1) * h;
      cells.push([[x, base], [x + w / 2, tip], [x + w, base]]);
    }
  }
  if (n !== 4) return cells.map((points, index) => ({ index, points }));

  // On Master Pyraminx a corner sticker covers the tip and the triangle behind it
  const corners = pointsUp ? [[0, 2], [9, 10], [15, 14]] : [[0, 1], [6, 5], [15, 13]];
  const joined = corners.map(([tip, inner]) => {
    const shared = cells[inner].filter((p) => cells[tip].some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01));
    const apex = (cell: Pt[]) => cell.find((p) => !shared.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01))!;
    return { index: tip, points: [apex(cells[tip]), shared[0], apex(cells[inner]), shared[1]] };
  });
  const used = corners.flat();
  return [...cells.map((points, index) => ({ index, points })).filter((c) => !used.includes(c.index)), ...joined];
}

/** Turns a point of the front side a quarter at a time around the diagram centre: front, right, back, left. */
const turnPt = ([x, y]: Pt, turns: number): Pt => {
  let [dx, dy] = [x - 60, y - 60];
  for (let i = 0; i < turns; i++) [dx, dy] = [dy, -dx];
  return [60 + dx, 60 + dy];
};

// Redi stickers on a 48-wide face: corners are thirds, edges reach the middle of the face
const REDI_EDGE: Pt[] = [[60, 60], [52, 52], [52, 36], [68, 36], [68, 52]];
const REDI_CORNER: Pt[] = [[36, 36], [52, 36], [52, 52], [36, 52]];
const REDI_TOP: Pt[][] = [
  REDI_CORNER,
  REDI_EDGE,
  REDI_CORNER.map((p) => turnPt(p, 3)),
  REDI_EDGE.map((p) => turnPt(p, 1)),
  REDI_EDGE.map((p) => turnPt(p, 3)),
  REDI_CORNER.map((p) => turnPt(p, 1)),
  REDI_EDGE.map((p) => turnPt(p, 2)),
  REDI_CORNER.map((p) => turnPt(p, 2)),
];
// Same outlines on the front side, which hangs below the top face
const REDI_SIDE: Pt[][] = [0, 1, 2, 3, 4].map((i) => REDI_TOP[i].map(([x, y]): Pt => [x, y + 50]));

// The colours of the 3D FTO: X = BL, Y = BR
const FTO_FILL: Record<string, string> = {
  U: '#f8fafc',
  F: '#22c55e',
  L: '#a21caf',
  R: '#ef4444',
  B: '#3b82f6',
  D: '#facc15',
  X: '#f97316',
  Y: '#94a3b8',
};

/** The 9 stickers of a triangular face given by its [tip, left, right] corners, row by row from the tip. */
const triangleStickers = ([tip, left, right]: Pt[]): Pt[][] => {
  const at = (l: number, r: number): Pt => [
    tip[0] + ((left[0] - tip[0]) * l + (right[0] - tip[0]) * r) / 3,
    tip[1] + ((left[1] - tip[1]) * l + (right[1] - tip[1]) * r) / 3,
  ];
  return [0, 1, 2].flatMap((row) =>
    Array.from({ length: 2 * row + 1 }, (_, i): Pt[] => {
      const r = Math.floor(i / 2);
      const l = row - r;
      return i % 2 === 0 ? [at(l, r), at(l + 1, r), at(l, r + 1)] : [at(l, r), at(l - 1, r + 1), at(l, r + 1)];
    })
  );
};

const FTO_CENTRE: Pt = [60, 54.4];
/** Turns a point counter-clockwise by thirds around the centre of U. */
const turnFto = ([x, y]: Pt, thirds: number): Pt => {
  const a = (thirds * 2 * Math.PI) / 3;
  const [dx, dy] = [x - FTO_CENTRE[0], y - FTO_CENTRE[1]];
  return [
    FTO_CENTRE[0] + dx * Math.cos(a) + dy * Math.sin(a),
    FTO_CENTRE[1] - dx * Math.sin(a) + dy * Math.cos(a),
  ];
};
const FTO_FRONT: Pt = [60, 76.9];
const FTO_BACK_LEFT = turnFto(FTO_FRONT, 2);
const FTO_BACK_RIGHT = turnFto(FTO_FRONT, 1);
const FTO_B_FACE: Pt[] = [[60, 9.4], FTO_BACK_LEFT, FTO_BACK_RIGHT];
const FTO_F_FACE: Pt[] = [FTO_FRONT, [40.5, 110.7], [79.5, 110.7]];
const FTO_FACES: Pt[][][] = [
  [FTO_FRONT, FTO_BACK_RIGHT, FTO_BACK_LEFT], // U
  FTO_B_FACE.map((p) => turnFto(p, 1)), // L
  FTO_B_FACE.map((p) => turnFto(p, 2)), // R
  FTO_B_FACE,
  FTO_F_FACE,
  FTO_F_FACE.map((p) => turnFto(p, 2)), // BL
  FTO_F_FACE.map((p) => turnFto(p, 1)), // BR
].map(triangleStickers);

export const PuzzleCaseDiagram: FC<{
  visual: CaseVisualSpec;
  size?: number;
  className?: string;
}> = ({ visual, size = 60, className = '' }) => {
  const { bottomColor } = useCubeSettings();
  const faceFill = bottomColor === 'white' ? WHITE_BOTTOM_FILL : YELLOW_BOTTOM_FILL;

  const simState = useMemo(() => {
    if (visual.kind !== '2x2-iso' && visual.kind !== '3x3-iso') return null;
    const base = applyAlg3x3(createSolved3x3(), bottomColor === 'white' ? 'z2' : '');
    const inv = invertAlgorithm(visual.alg);
    let st = applyAlg3x3(base, inv);
    for (const pre of ['', 'y', 'y2', "y'"]) {
      const cand = applyAlg3x3(base, `${pre} ${inv}`.trim());
      if (cand.D[4] === base.D[4] && cand.F[4] === base.F[4]) {
        st = cand;
        break;
      }
    }
    return { st, topFaceColor: base.U[4] };
  }, [visual, bottomColor]);

  // 2x2x2 ISOMETRIC 3D CASE DIAGRAM
  if (visual.kind === '2x2-iso' && simState) {
    const { st, topFaceColor } = simState;
    const { ptU, ptF, ptR, cellPoly } = makeIsoGridFns(2);
    const cMap = [
      [0, 2],
      [6, 8],
    ];
    const colorFor = (faceVal: FaceId) => {
      if (visual.mode === 'oll') {
        return faceVal === topFaceColor
          ? { fill: WCA_FACE_HEX[topFaceColor].fill, stroke: '#ffffff' }
          : { fill: '#263245', stroke: '#131c2b' };
      }
      return WCA_FACE_HEX[faceVal];
    };

    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        {[0, 1].map((r) => {
          const idx = r === 0 ? 0 : 2;
          const val = st.L[idx];
          if (visual.mode === 'oll' && val !== topFaceColor) return null;
          const col = WCA_FACE_HEX[val];
          const a = lerpPt(ptU(r, 0), ptU(r + 1, 0), 0.12);
          const b = lerpPt(ptU(r, 0), ptU(r + 1, 0), 0.88);
          return (
            <polygon
              key={`l-${r}`}
              points={ptsToSvg([
                [a[0] - 3.5, a[1] - 4.5],
                [b[0] - 3.5, b[1] - 4.5],
                [b[0] - 8, b[1] - 9],
                [a[0] - 8, a[1] - 9],
              ])}
              fill={col.fill}
              stroke="#ffffff"
              strokeWidth="1"
            />
          );
        })}
        {[0, 1].map((c) => {
          const idx = c === 0 ? 2 : 0;
          const val = st.B[idx];
          if (visual.mode === 'oll' && val !== topFaceColor) return null;
          const col = WCA_FACE_HEX[val];
          const a = lerpPt(ptU(0, c), ptU(0, c + 1), 0.12);
          const b = lerpPt(ptU(0, c), ptU(0, c + 1), 0.88);
          return (
            <polygon
              key={`b-${c}`}
              points={ptsToSvg([
                [a[0] + 3.5, a[1] - 4.5],
                [b[0] + 3.5, b[1] - 4.5],
                [b[0] + 8, b[1] - 9],
                [a[0] + 8, a[1] - 9],
              ])}
              fill={col.fill}
              stroke="#ffffff"
              strokeWidth="1"
            />
          );
        })}

        <polygon points={ptsToSvg([ptU(0, 0), ptU(0, 2), ptU(2, 2), ptU(2, 0)])} fill="#0b1120" stroke="#1e293b" strokeWidth="1.5" />
        <polygon points={ptsToSvg([ptF(0, 0), ptF(0, 2), ptF(2, 2), ptF(2, 0)])} fill="#090e1a" stroke="#1e293b" strokeWidth="1.5" />
        <polygon points={ptsToSvg([ptR(0, 0), ptR(0, 2), ptR(2, 2), ptR(2, 0)])} fill="#070b14" stroke="#1e293b" strokeWidth="1.5" />

        {[0, 1].map((r) =>
          [0, 1].map((c) => {
            const col = colorFor(st.U[cMap[r][c]]);
            return (
              <polygon key={`u-${r}-${c}`} points={cellPoly(ptU, r, c)} fill={col.fill} stroke={col.stroke} strokeWidth="1.2" />
            );
          })
        )}
        {[0, 1].map((r) =>
          [0, 1].map((c) => {
            const val = st.F[cMap[r][c]];
            const col = r === 1 && visual.mode === 'oll' ? WCA_FACE_HEX[val] : colorFor(val);
            return (
              <polygon
                key={`f-${r}-${c}`}
                points={cellPoly(ptF, r, c)}
                fill={col.fill}
                stroke={col.stroke}
                strokeWidth="1.1"
                opacity={r === 1 && visual.mode === 'oll' ? 0.65 : 1}
              />
            );
          })
        )}
        {[0, 1].map((r) =>
          [0, 1].map((c) => {
            const val = st.R[cMap[r][c]];
            const col = r === 1 && visual.mode === 'oll' ? WCA_FACE_HEX[val] : colorFor(val);
            return (
              <polygon
                key={`r-${r}-${c}`}
                points={cellPoly(ptR, r, c)}
                fill={col.fill}
                stroke={col.stroke}
                strokeWidth="1.1"
                opacity={r === 1 && visual.mode === 'oll' ? 0.65 : 1}
              />
            );
          })
        )}

        {visual.swapHint === 'adj-top' && (
          <line x1="65" y1="43" x2="82" y2="33" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" />
        )}
        {visual.swapHint === 'diag-top' && (
          <line x1="42" y1="35" x2="78" y2="35" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />
        )}
        {visual.swapHint === 'diag-both' && (
          <>
            <line x1="42" y1="35" x2="78" y2="35" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />
            <line x1="32" y1="78" x2="88" y2="78" stroke="#f43f5e" strokeWidth="3" strokeDasharray="4 2" />
          </>
        )}
        {visual.swapHint === 'adj-both' && (
          <>
            <line x1="60" y1="22" x2="79" y2="32" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" />
            <line x1="68" y1="88" x2="88" y2="78" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        {visual.swapHint === 'adj-diag' && (
          <>
            <line x1="60" y1="22" x2="79" y2="32" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" />
            <line x1="32" y1="82" x2="88" y2="82" stroke="#f43f5e" strokeWidth="2.8" strokeDasharray="4 2" />
          </>
        )}
      </svg>
    );
  }

  // 3x3x3 ISOMETRIC CASE DIAGRAM
  if (visual.kind === '3x3-iso' && simState) {
    const { st } = simState;
    const { ptU, ptF, ptR, cellPoly } = makeIsoGridFns(3);
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <polygon points={ptsToSvg([ptU(0, 0), ptU(0, 3), ptU(3, 3), ptU(3, 0)])} fill="#0b1120" stroke="#1e293b" strokeWidth="1.5" />
        <polygon points={ptsToSvg([ptF(0, 0), ptF(0, 3), ptF(3, 3), ptF(3, 0)])} fill="#090e1a" stroke="#1e293b" strokeWidth="1.5" />
        <polygon points={ptsToSvg([ptR(0, 0), ptR(0, 3), ptR(3, 3), ptR(3, 0)])} fill="#070b14" stroke="#1e293b" strokeWidth="1.5" />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const col = WCA_FACE_HEX[st.U[r * 3 + c]];
            return <polygon key={`u-${r}-${c}`} points={cellPoly(ptU, r, c)} fill={col.fill} stroke={col.stroke} strokeWidth="0.9" />;
          })
        )}
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const col = WCA_FACE_HEX[st.F[r * 3 + c]];
            return <polygon key={`f-${r}-${c}`} points={cellPoly(ptF, r, c)} fill={col.fill} stroke={col.stroke} strokeWidth="0.9" />;
          })
        )}
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const col = WCA_FACE_HEX[st.R[r * 3 + c]];
            return <polygon key={`r-${r}-${c}`} points={cellPoly(ptR, r, c)} fill={col.fill} stroke={col.stroke} strokeWidth="0.9" />;
          })
        )}
      </svg>
    );
  }

  // 4x4x4 VISUAL PATTERN DIAGRAM
  if (visual.kind === '4x4-pattern') {
    const { U: Y, F: G, B, R: O, L: R } = faceFill;
    const D = '#253145';

    let grid: string[][] = [
      [Y, Y, Y, Y],
      [Y, Y, Y, Y],
      [Y, Y, Y, Y],
      [Y, Y, Y, Y],
    ];
    let frontRim: string[] = [G, G, G, G];
    let rightRim: string[] = [O, O, O, O];
    let backRim: string[] = [B, B, B, B];
    let leftRim: string[] = [];

    if (visual.submode === 'l2c-bar') {
      grid = [
        [D, D, D, D],
        [D, G, Y, D],
        [D, G, Y, D],
        [D, D, D, D],
      ];
      frontRim = [D, G, Y, D];
    } else if (visual.submode === 'l2c-diag') {
      grid = [
        [D, D, D, D],
        [D, Y, Y, D],
        [D, Y, G, D],
        [D, D, D, D],
      ];
      frontRim = [D, G, Y, D];
    } else if (visual.submode === 'l2c-single') {
      grid = [
        [D, D, D, D],
        [D, G, Y, D],
        [D, Y, G, D],
        [D, D, D, D],
      ];
      frontRim = [D, Y, G, D];
    } else if (visual.submode === 'edge-flip') {
      grid = [
        [D, D, D, D],
        [D, G, G, O],
        [D, G, G, O],
        [D, D, D, D],
      ];
      rightRim = [D, G, G, D];
    } else if (visual.submode === 'l2e-pair') {
      grid = [
        [D, D, D, D],
        [O, G, G, R],
        [R, G, G, O],
        [D, D, D, D],
      ];
    } else if (visual.submode === 'l2e-chain') {
      grid = [
        [D, D, D, D],
        [O, G, G, D],
        [D, G, G, O],
        [D, D, D, D],
      ];
    } else if (visual.submode === 'l2e-slice') {
      grid = [
        [D, D, D, D],
        [O, G, G, O],
        [R, G, G, R],
        [D, D, D, D],
      ];
    } else if (visual.submode === 'oll-parity' || visual.submode === 'oll-parity-pure') {
      grid = [
        [Y, Y, Y, Y],
        [Y, Y, Y, Y],
        [Y, Y, Y, Y],
        [Y, G, G, Y],
      ];
      frontRim = [G, Y, Y, G];
    } else if (visual.submode === 'pll') {
      [backRim, rightRim, frontRim, leftRim] = visual.rims.map((rim) => [...rim].map((f) => faceFill[f]));
    }

    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <rect x="20" y="20" width="80" height="80" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={23 + c * 19}
              y={23 + r * 19}
              width="16"
              height="16"
              rx="2.5"
              fill={grid[r][c]}
              stroke="#0f172a"
              strokeWidth="1"
            />
          ))
        )}
        {backRim.map((col, idx) => (
          <rect key={`b-${idx}`} x={23 + idx * 19} y="12" width="16" height="5.5" rx="1.5" fill={col} />
        ))}
        {frontRim.map((col, idx) => (
          <rect key={`f-${idx}`} x={23 + idx * 19} y="102.5" width="16" height="5.5" rx="1.5" fill={col} />
        ))}
        {rightRim.map((col, idx) => (
          <rect key={`r-${idx}`} x="102.5" y={23 + idx * 19} width="5.5" height="16" rx="1.5" fill={col} />
        ))}
        {leftRim.map((col, idx) => (
          <rect key={`l-${idx}`} x="12" y={23 + idx * 19} width="5.5" height="16" rx="1.5" fill={col} />
        ))}
      </svg>
    );
  }

  // 5x5x5 LAST TWO CENTRES (U above F) OR LAST TWO EDGES
  if (visual.kind === '5x5-pattern') {
    if ('centers' in visual) {
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
          {visual.centers.map((grid, face) => {
            const own = faceFill[face === 0 ? 'U' : 'F'];
            const other = faceFill[face === 0 ? 'F' : 'U'];
            const y0 = face === 0 ? 4 : 62;
            return (
              <g key={face}>
                <rect x="33" y={y0} width="54" height="54" rx="4" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
                <text x="22" y={y0 + 31} textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="bold">
                  {face === 0 ? 'U' : 'F'}
                </text>
                {grid.split('/').map((row, r) =>
                  [...row].map((cell, c) => (
                    <rect
                      key={`${r}-${c}`}
                      x={36.5 + c * 16}
                      y={y0 + 3.5 + r * 16}
                      width="15"
                      height="15"
                      rx="2"
                      fill={cell === 'x' ? other : own}
                    />
                  ))
                )}
              </g>
            );
          })}
        </svg>
      );
    }

    const [first, second] = visual.edges.map((edge) => {
      const [slot, pieces] = edge.split(':');
      return { slot, pieces: pieces.split(',') };
    });
    const vertical = !/[UD]/.test(first.slot);
    // The face shared by both slots sits between them
    const shared = [...first.slot].find((f) => second.slot.includes(f));

    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <rect x="14" y="14" width="92" height="92" rx="7" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
        <text x="60" y="64.5" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="bold">
          {shared}
        </text>
        {[first, second].map(({ slot, pieces }, side) =>
          pieces.map((piece, i) =>
            [...piece].map((colour, k) => {
              const inner = slot[k] === shared;
              const along = 27 + (vertical ? 2 - i : i) * 23;
              const across = side === 0 ? (inner ? 29 : 17) : inner ? 71 : 95;
              const depth = inner ? 20 : 8;
              return (
                <rect
                  key={`${side}-${i}-${k}`}
                  x={vertical ? across : along}
                  y={vertical ? along : across}
                  width={vertical ? depth : 20}
                  height={vertical ? 20 : depth}
                  rx="2"
                  fill={faceFill[colour]}
                />
              );
            })
          )
        )}
      </svg>
    );
  }

  // PYRAMINX AND MASTER PYRAMINX: the four faces laid flat, L | F | R above D
  if (visual.kind === 'tetra-net') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        {visual.faces.map((stickers, face) =>
          tetraFaceCells(face, Math.sqrt(stickers.length)).map(({ index, points }) => (
            <polygon
              key={`${face}-${index}`}
              points={ptsToSvg(points)}
              fill={TETRA_FILL[stickers[index].toUpperCase()]}
              fillOpacity={stickerOpacity(stickers[index])}
              stroke="#0f172a"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          ))
        )}
      </svg>
    );
  }

  // REDI CUBE: top face with the upper two thirds of the side faces folded out around it
  if (visual.kind === 'redi-case') {
    const sticker = (key: string, colour: string, points: Pt[]) => (
      <polygon
        key={key}
        points={ptsToSvg(points)}
        fill={YELLOW_BOTTOM_FILL[colour.toUpperCase()]}
        fillOpacity={stickerOpacity(colour)}
        stroke="#0f172a"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    );
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        {REDI_TOP.map((points, i) => sticker(`u-${i}`, visual.top[i], points))}
        {visual.sides.map((side, s) =>
          REDI_SIDE.map((points, i) => sticker(`${s}-${i}`, side[i], points.map((p) => turnPt(p, s))))
        )}
      </svg>
    );
  }

  // MEGAMINX PENTAGON STAR LAST LAYER DIAGRAM
  if (visual.kind === 'megaminx-ll') {
    const activeFill = '#e2e8f0';
    const dimFill = '#283548';
    const outer: Pt[] = Array.from({ length: 5 }, (_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return [60 + 46 * Math.cos(a), 62 + 46 * Math.sin(a)];
    });
    const mid: Pt[] = Array.from({ length: 5 }, (_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return [60 + 23 * Math.cos(a), 62 + 23 * Math.sin(a)];
    });
    const edgeMid = outer.map((v, i) =>
      lerpPt(lerpPt(v, outer[(i + 1) % 5], 0.5), lerpPt(mid[i], mid[(i + 1) % 5], 0.5), 0.4)
    );
    const arrows = [
      ...(visual.cornerMoves ?? []).map(([from, to]) => [outer[from], outer[to]]),
      ...(visual.edgeMoves ?? []).map(([from, to]) => [edgeMid[from], edgeMid[to]]),
    ];

    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <polygon points={ptsToSvg(outer)} fill="#0f172a" stroke="#334155" strokeWidth="2" />
        {outer.map((v, i) => {
          const prev = lerpPt(v, outer[(i + 4) % 5], 0.36);
          const next = lerpPt(v, outer[(i + 1) % 5], 0.36);
          const m = mid[i];
          const isOriented = visual.corners[i] === 1;
          return (
            <polygon
              key={`c-${i}`}
              points={ptsToSvg([v, next, m, prev])}
              fill={isOriented ? activeFill : dimFill}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          );
        })}
        {outer.map((v, i) => {
          const vNext = outer[(i + 1) % 5];
          const e1 = lerpPt(v, vNext, 0.36);
          const e2 = lerpPt(v, vNext, 0.64);
          const m1 = mid[i];
          const m2 = mid[(i + 1) % 5];
          const isOriented = visual.starEdges[i] === 1;
          return (
            <polygon
              key={`e-${i}`}
              points={ptsToSvg([e1, e2, m2, m1])}
              fill={isOriented ? '#facc15' : dimFill}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          );
        })}
        <polygon points={ptsToSvg(mid)} fill="#facc15" stroke="#0f172a" strokeWidth="1.6" />
        {outer.map((v, i) => {
          const twist = visual.corners[i];
          if (twist !== 2 && twist !== 3) return null;
          // The indices run clockwise, so the next corner is on this corner's left
          const end = lerpPt(v, outer[(i + (twist === 3 ? 1 : 4)) % 5], 0.32);
          const dx = (v[0] + end[0]) / 2 - 60;
          const dy = (v[1] + end[1]) / 2 - 62;
          const k = 5 / Math.hypot(dx, dy);
          return (
            <line
              key={`t-${i}`}
              x1={v[0] + dx * k}
              y1={v[1] + dy * k}
              x2={end[0] + dx * k}
              y2={end[1] + dy * k}
              stroke={activeFill}
              strokeWidth="5"
            />
          );
        })}
        {arrows.map(([from, to], i) => {
          const a = lerpPt(from, to, 0.16);
          const b = lerpPt(from, to, 0.84);
          const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const ux = (b[0] - a[0]) / len;
          const uy = (b[1] - a[1]) / len;
          const base: Pt = [b[0] - ux * 9, b[1] - uy * 9];
          return (
            <g key={`m-${i}`}>
              <line x1={a[0]} y1={a[1]} x2={base[0]} y2={base[1]} stroke="#e11d48" strokeWidth="3" />
              <polygon
                points={ptsToSvg([b, [base[0] - uy * 5, base[1] + ux * 5], [base[0] + uy * 5, base[1] - ux * 5]])}
                fill="#e11d48"
              />
            </g>
          );
        })}

        {visual.cycle === 'ep-3' && (
          <polygon points="60,34 84,65 54,84" fill="none" stroke="#06b6d4" strokeWidth="3" strokeLinejoin="round" />
        )}
      </svg>
    );
  }

  // SKEWB: TOP FACE WITH THE UPPER STICKERS OF THE FOUR SIDES
  if (visual.kind === 'skewb-case') {
    const [centre, ...corners] = visual.top;
    const cornerPts = ['24,24 58,24 24,58', '96,24 96,58 62,24', '96,96 62,96 96,62', '24,96 24,62 58,96'];
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <rect x="21" y="21" width="78" height="78" rx="5" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
        {corners.map((colour, i) => (
          <polygon key={i} points={cornerPts[i]} fill={faceFill[colour]} stroke="#0f172a" strokeWidth="1.5" />
        ))}
        <polygon points="60,25 95,60 60,95 25,60" fill={faceFill[centre]} stroke="#0f172a" strokeWidth="2" />
        {visual.sides.map((side, face) =>
          [...side].map((colour, i) => {
            const along = [24, 47, 80][i];
            const length = i === 1 ? 26 : 16;
            const across = face === 0 || face === 3 ? 8 : 103;
            const horizontal = face % 2 === 0;
            return (
              <rect
                key={`${face}-${i}`}
                x={horizontal ? along : across}
                y={horizontal ? across : along}
                width={horizontal ? length : 9}
                height={horizontal ? 9 : length}
                rx="2"
                fill={faceFill[colour]}
              />
            );
          })
        )}
      </svg>
    );
  }

  // SQUARE-1: BOTH LAYERS IN THEIR REAL SHAPE, EACH SEEN FROM OUTSIDE
  if (visual.kind === 'sq1-case') {
    const { show } = visual;
    const edgeRadius = 20 / Math.cos(Math.PI / 12);
    const cornerRadius = 20 * Math.SQRT2;
    const layer = (pieces: string, cx: number, cy: number, startDeg: number) => {
      const at = (deg: number, radius: number): Pt => [
        cx + radius * Math.cos((deg * Math.PI) / 180),
        cy + radius * Math.sin((deg * Math.PI) / 180),
      ];
      const rim = (a: Pt, b: Pt): Pt[] => {
        const grow = ([x, y]: Pt, k: number): Pt => [cx + (x - cx) * k, cy + (y - cy) * k];
        return [grow(a, 1.05), grow(b, 1.05), grow(b, 1.24), grow(a, 1.24)];
      };
      let deg = startDeg;
      return pieces.split(' ').map((piece) => {
        const isCorner = piece.length === 3;
        const from = deg;
        deg += isCorner ? 60 : 30;
        const a = at(from, edgeRadius);
        const b = at(deg, edgeRadius);
        const tip = at(from + 30, cornerRadius);
        const neutral = isCorner ? '#94a3b8' : '#e2e8f0';
        const fill =
          show === 'shape' ? neutral : show === 'corners' && !isCorner ? '#334155' : SQ1_FILL[piece[0]];
        // Going clockwise, a corner shows the side it shares with the previous edge first
        const order = SQ1_SIDES[piece[0]];
        const sides = isCorner
          ? order[(order.indexOf(piece[1]) + 1) % 4] === piece[2]
            ? [piece[1], piece[2]]
            : [piece[2], piece[1]]
          : [piece[1]];
        const rims =
          show === 'perm' || (show === 'perm-corners' && isCorner)
            ? isCorner
              ? [
                  { side: sides[0], pts: rim(a, tip) },
                  { side: sides[1], pts: rim(tip, b) },
                ]
              : [{ side: sides[0], pts: rim(a, b) }]
            : [];
        return (
          <g key={piece}>
            <polygon
              points={ptsToSvg(isCorner ? [[cx, cy], a, tip, b] : [[cx, cy], a, b])}
              fill={fill}
              stroke="#0f172a"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {rims.map(({ side, pts }) => (
              <polygon key={side} points={ptsToSvg(pts)} fill={SQ1_FILL[side]} />
            ))}
          </g>
        );
      });
    };
    const cut = (cx: number, cy: number, deg: number) => {
      const dx = 37 * Math.cos((deg * Math.PI) / 180);
      const dy = 37 * Math.sin((deg * Math.PI) / 180);
      return (
        <line
          x1={cx - dx}
          y1={cy - dy}
          x2={cx + dx}
          y2={cy + dy}
          stroke="#e11d48"
          strokeWidth="1.6"
          strokeDasharray="4 2"
        />
      );
    };

    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        {layer(visual.top, 35, 38, 105)}
        {cut(35, 38, 105)}
        {layer(visual.bottom, 85, 82, 255)}
        {cut(85, 82, 75)}
        <text x="82" y="26" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="bold">
          U
        </text>
        <text x="38" y="104" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="bold">
          D
        </text>
      </svg>
    );
  }

  // RUBIK'S CLOCK 9-DIAL + 4-PIN DIAGRAM
  if (visual.kind === 'clock-pins') {
    const pos = [33, 60, 87];
    const pinLocs: Pt[] = [
      [46.5, 46.5],
      [73.5, 46.5],
      [46.5, 73.5],
      [73.5, 73.5],
    ];
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <circle
          cx="60"
          cy="60"
          r="48"
          fill={visual.isBack ? '#1e1b4b' : '#0c192c'}
          stroke={visual.isBack ? '#818cf8' : '#38bdf8'}
          strokeWidth="2.2"
        />
        {pos.map((y, r) =>
          pos.map((x, c) => {
            const idx = r * 3 + c;
            const active = visual.activeDials.includes(idx);
            return (
              <g key={idx}>
                <circle
                  cx={x}
                  cy={y}
                  r="9.5"
                  fill={active ? '#f8fafc' : '#334155'}
                  stroke="#0f172a"
                  strokeWidth="1.2"
                />
                <line
                  x1={x}
                  y1={y}
                  x2={x}
                  y2={y - 6.5}
                  stroke={active ? '#ef4444' : '#94a3b8'}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            );
          })
        )}
        {pinLocs.map(([px, py], i) => (
          <circle
            key={`pin-${i}`}
            cx={px}
            cy={py}
            r="4.2"
            fill={visual.pinsUp[i] ? '#facc15' : '#1e293b'}
            stroke="#ffffff"
            strokeWidth="1"
          />
        ))}
      </svg>
    );
  }

  // FTO seen from above U: L, R, B joined to its sides and F, BL, BR to its corners
  if (visual.kind === 'fto-case') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        {visual.faces.map((stickers, face) =>
          FTO_FACES[face].map((points, i) => (
            <polygon
              key={`${face}-${i}`}
              points={ptsToSvg(points)}
              fill={FTO_FILL[stickers[i].toUpperCase()]}
              fillOpacity={stickerOpacity(stickers[i])}
              stroke="#0f172a"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          ))
        )}
      </svg>
    );
  }

  return null;
};
