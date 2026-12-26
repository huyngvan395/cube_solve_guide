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
export const PuzzleCaseDiagram: FC<{
  visual: CaseVisualSpec;
  size?: number;
  className?: string;
}> = ({ visual, size = 60, className = '' }) => {
  const { bottomColor } = useCubeSettings();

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
    const Y = '#facc15';
    const G = '#22c55e';
    const B = '#3b82f6';
    const O = '#f97316';
    const R = '#ef4444';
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

    if (visual.submode === 'l2c-bar') {
      grid = [
        [D, D, D, D],
        [D, Y, G, D],
        [D, Y, G, D],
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
        [D, Y, G, D],
        [D, G, Y, D],
        [D, D, D, D],
      ];
      frontRim = [D, Y, G, D];
    } else if (visual.submode === 'edge-flip') {
      grid = [
        [D, D, D, D],
        [D, G, G, O],
        [D, G, G, G],
        [D, D, D, D],
      ];
      rightRim = [D, G, O, D];
    } else if (visual.submode === 'l2e-pair' || visual.submode === 'l2e-chain') {
      grid = [
        [D, D, D, D],
        [R, G, G, O],
        [O, G, G, R],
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
    } else if (visual.submode === 'pll-opp') {
      frontRim = [G, B, B, G];
      backRim = [B, G, G, B];
    } else if (visual.submode === 'pll-adj') {
      frontRim = [G, O, O, G];
      rightRim = [O, G, G, O];
    } else if (visual.submode === 'double-parity') {
      frontRim = [B, G, G, R];
      backRim = [R, B, B, G];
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
        {visual.submode === 'pll-opp' && (
          <line x1="60" y1="30" x2="60" y2="90" stroke="#06b6d4" strokeWidth="3.5" strokeLinecap="round" />
        )}
        {visual.submode === 'pll-adj' && (
          <line x1="60" y1="88" x2="88" y2="60" stroke="#06b6d4" strokeWidth="3.5" strokeLinecap="round" />
        )}
        {visual.submode === 'double-parity' && (
          <line x1="30" y1="30" x2="90" y2="90" stroke="#f43f5e" strokeWidth="3.5" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  // 5x5x5 VISUAL PATTERN DIAGRAM (3x3 Centers & 1x3 Wing-Midge-Wing L2E)
  if (visual.kind === '5x5-pattern') {
    const Y = '#facc15';
    const G = '#22c55e';
    const O = '#f97316';
    const B = '#3b82f6';
    const D = '#233044';

    if (visual.submode.startsWith('l2c')) {
      const center3x3 =
        visual.submode === 'l2c-bar'
          ? [
              [Y, Y, G],
              [Y, Y, G],
              [Y, Y, G],
            ]
          : visual.submode === 'l2c-corner'
          ? [
              [Y, Y, G],
              [Y, Y, Y],
              [Y, Y, Y],
            ]
          : [
              [Y, G, Y],
              [Y, Y, Y],
              [Y, Y, Y],
            ];
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
          <rect x="15" y="15" width="90" height="90" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
          {[0, 1, 2, 3, 4].map((r) =>
            [0, 1, 2, 3, 4].map((c) => {
              const inCenter = r >= 1 && r <= 3 && c >= 1 && c <= 3;
              const fill = inCenter ? center3x3[r - 1][c - 1] : D;
              return (
                <rect
                  key={`${r}-${c}`}
                  x={18 + c * 17}
                  y={18 + r * 17}
                  width="14.5"
                  height="14.5"
                  rx="2"
                  fill={fill}
                  stroke={inCenter && fill === G ? '#ffffff' : '#0f172a'}
                  strokeWidth={inCenter && fill === G ? '1.3' : '0.8'}
                />
              );
            })
          )}
        </svg>
      );
    }

    let topEdge: [string, string, string] = [Y, Y, Y];
    let topRim: [string, string, string] = [B, B, B];
    let botEdge: [string, string, string] = [Y, Y, Y];
    let botRim: [string, string, string] = [G, G, G];
    let centerLabel = 'L2E';

    switch (visual.submode) {
      case 'l2e-parity':
        botEdge = [G, Y, G];
        botRim = [Y, G, Y];
        centerLabel = 'PARITY';
        break;
      case 'l2e-sliceflip':
        topEdge = [Y, Y, G];
        topRim = [B, B, Y];
        botEdge = [Y, Y, B];
        botRim = [G, G, Y];
        centerLabel = 'SLICE R';
        break;
      case 'l2e-sliceflip-mirror':
        topEdge = [G, Y, Y];
        topRim = [Y, B, B];
        botEdge = [B, Y, Y];
        botRim = [Y, G, G];
        centerLabel = 'SLICE L';
        break;
      case 'l2e-wingswap':
        topEdge = [Y, B, Y];
        topRim = [B, G, B];
        botEdge = [Y, G, Y];
        botRim = [G, B, G];
        centerLabel = 'CHECK';
        break;
      case 'l2e-outerflip':
        topEdge = [Y, Y, B];
        topRim = [B, B, Y];
        botEdge = [G, Y, Y];
        botRim = [Y, G, G];
        centerLabel = 'DIAG';
        break;
      case 'l2e-sameside':
        topEdge = [Y, Y, B];
        topRim = [B, B, Y];
        botEdge = [Y, Y, G];
        botRim = [G, G, Y];
        centerLabel = 'SAME R';
        break;
      case 'l2e-leftflip':
        topEdge = [O, Y, Y];
        topRim = [Y, B, B];
        botEdge = [B, Y, Y];
        botRim = [Y, O, O];
        centerLabel = 'FLIP L';
        break;
      case 'l2e-3cycle':
        topEdge = [G, Y, G];
        topRim = [B, B, B];
        botEdge = [B, Y, B];
        botRim = [G, G, G];
        centerLabel = 'UW2';
        break;
      case 'l2e-oppmidge':
        topEdge = [B, Y, Y];
        topRim = [Y, B, B];
        botEdge = [Y, Y, G];
        botRim = [G, G, Y];
        centerLabel = 'SYM';
        break;
      case 'l2e-zwing':
        topEdge = [Y, G, B];
        topRim = [B, Y, Y];
        botEdge = [G, B, Y];
        botRim = [Y, Y, G];
        centerLabel = '2-GEN';
        break;
      case 'l2e-doubleparity':
        topEdge = [B, Y, B];
        topRim = [Y, B, Y];
        botEdge = [G, Y, G];
        botRim = [Y, G, Y];
        centerLabel = '2xPAR';
        break;
      case 'l2e-combo':
        topEdge = [Y, G, B];
        topRim = [B, B, Y];
        botEdge = [Y, B, G];
        botRim = [G, G, Y];
        centerLabel = 'COMBO';
        break;
      default:
        topEdge = [O, G, G];
        botEdge = [G, O, O];
        break;
    }

    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <rect x="16" y="20" width="88" height="80" rx="7" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
        {[0, 1, 2].map((i) => (
          <g key={`te-${i}`}>
            <rect x={31 + i * 20} y="11" width="17" height="7" rx="1.5" fill={topRim[i]} />
            <rect x={31 + i * 20} y="23" width="17" height="17" rx="2.5" fill={topEdge[i]} stroke="#ffffff" strokeWidth="0.8" />
          </g>
        ))}
        <rect x="24" y="47" width="72" height="26" rx="4" fill="#1e293b" />
        <text x="60" y="64" textAnchor="middle" fill="#38bdf8" fontSize="10.5" fontWeight="bold">
          {centerLabel}
        </text>
        {[0, 1, 2].map((i) => (
          <g key={`be-${i}`}>
            <rect x={31 + i * 20} y="80" width="17" height="17" rx="2.5" fill={botEdge[i]} stroke="#ffffff" strokeWidth="0.8" />
            <rect x={31 + i * 20} y="102" width="17" height="7" rx="1.5" fill={botRim[i]} />
          </g>
        ))}
      </svg>
    );
  }

  // PYRAMINX LBL & FULL L4E CASE DIAGRAM
  if (visual.kind === 'pyraminx-l4e') {
    const isFlippedD = visual.submode === 'flipped-d';
    const isTopD = visual.submode === 'sep-d' || visual.submode === 'conn-d' || visual.submode === 'l4e-down';
    const leftEdgeColor =
      visual.submode === 'two-flip' || visual.submode === 'left-insert' || visual.submode === 'conn-d'
        ? '#ef4444'
        : visual.submode === 'flipped-d'
        ? '#f97316'
        : '#3b82f6';
    const rightEdgeColor =
      visual.submode === 'two-flip' || visual.submode === 'right-insert' || visual.submode === 'sep-d'
        ? '#3b82f6'
        : visual.submode === 'sledge' || visual.submode === 'hedge'
        ? '#facc15'
        : '#ef4444';
    const bottomEdgeColor = isFlippedD
      ? '#ef4444'
      : isTopD
      ? '#facc15'
      : '#22c55e';

    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <polygon points="60,14 14,98 106,98" fill="#0f172a" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
        <polygon points="60,17 46,43 74,43" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />
        <polygon points="45,45 31,71 59,71" fill={leftEdgeColor} stroke="#ffffff" strokeWidth="1.3" />
        <polygon points="46,45 74,45 60,71" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />
        <polygon points="75,45 61,71 89,71" fill={rightEdgeColor} stroke="#ffffff" strokeWidth="1.3" />
        <polygon points="30,73 17,96 44,96" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />
        <polygon points="32,73 58,73 45,96" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />
        <polygon
          points="60,73 47,96 73,96"
          fill={bottomEdgeColor}
          stroke="#ffffff"
          strokeWidth={isFlippedD || isTopD ? '1.6' : '0.8'}
        />
        <polygon points="62,73 88,73 75,96" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />
        <polygon points="90,73 76,96 103,96" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />

        {visual.badge && (
          <g>
            <rect x="43" y="47" width="34" height="17" rx="5" fill="#0f172a" fillOpacity="0.88" stroke="#38bdf8" strokeWidth="1" />
            <text x="60" y="59" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="bold">
              {visual.badge}
            </text>
          </g>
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

        {(visual.cycle === 'ep-3' || visual.cycle === 'ep-3-ccw') && (
          <polygon
            points="60,34 84,65 54,84"
            fill="none"
            stroke={visual.cycle === 'ep-3' ? '#06b6d4' : '#38bdf8'}
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}
        {(visual.cycle === 'ep-22-adj' || visual.cycle === 'ep-22-opp' || visual.cycle === 'ep-split') && (
          <>
            <line x1="40" y1="44" x2="80" y2="44" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" />
            <line x1="44" y1="78" x2="76" y2="78" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        {visual.cycle === 'cp-3' && (
          <polygon points="60,20 98,50 82,95" fill="none" stroke="#f43f5e" strokeWidth="3" strokeLinejoin="round" />
        )}
        {visual.cycle === 'cp-22' && (
          <>
            <line x1="25" y1="50" x2="95" y2="50" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />
            <line x1="36" y1="92" x2="84" y2="92" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        {visual.cycle === 'cp-5' && (
          <polygon
            points="60,20 98,50 82,95 38,95 22,50"
            fill="none"
            stroke="#ec4899"
            strokeWidth="2.8"
            strokeDasharray="6 3"
          />
        )}
      </svg>
    );
  }

  // SKEWB DIAMOND-CUT CASE DIAGRAM
  if (visual.kind === 'skewb-case') {
    const Y = '#facc15';
    const D = '#263346';
    const G = '#22c55e';
    const B = '#3b82f6';
    const R = '#ef4444';

    const allTopCorners =
      visual.submode === 'u-center' || visual.submode === 'h-center' || visual.submode === 'z-center';
    const isPeanut =
      visual.submode === 'peanut' || visual.submode === 'peanut-opp' || visual.submode === 'peanut-adj';

    const cornersTop = allTopCorners
      ? [Y, Y, Y, Y]
      : isPeanut
      ? [Y, D, Y, D]
      : [D, D, D, D];

    const centerFill =
      visual.submode === 'u-center'
        ? G
        : visual.submode === 'pi-opp' || visual.submode === 'peanut-opp'
        ? R
        : visual.submode === 'pi-adj' || visual.submode === 'peanut-adj'
        ? B
        : Y;

    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <rect x="20" y="20" width="80" height="80" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
        <polygon points="22,22 58,22 22,58" fill={cornersTop[0]} stroke="#0f172a" strokeWidth="1.5" />
        <polygon points="98,22 62,22 98,58" fill={cornersTop[1]} stroke="#0f172a" strokeWidth="1.5" />
        <polygon points="98,98 62,98 98,62" fill={cornersTop[2]} stroke="#0f172a" strokeWidth="1.5" />
        <polygon points="22,98 58,98 22,62" fill={cornersTop[3]} stroke="#0f172a" strokeWidth="1.5" />
        <polygon points="60,23 97,60 60,97 23,60" fill={centerFill} stroke="#0f172a" strokeWidth="2" />

        {(visual.submode === 'pi' || visual.submode === 'pi-opp' || visual.submode === 'pi-adj') && (
          <>
            <rect x="11" y="24" width="6" height="26" rx="2" fill={Y} />
            <rect x="11" y="70" width="6" height="26" rx="2" fill={Y} />
            <rect x="70" y="11" width="26" height="6" rx="2" fill={Y} />
            <rect x="70" y="103" width="26" height="6" rx="2" fill={Y} />
          </>
        )}
        {visual.submode === 'u-center' && (
          <line x1="60" y1="98" x2="60" y2="22" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
        )}
        {visual.submode === 'h-center' && (
          <>
            <line x1="24" y1="60" x2="96" y2="60" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" />
            <line x1="60" y1="24" x2="60" y2="96" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        {visual.submode === 'z-center' && (
          <>
            <line x1="60" y1="96" x2="96" y2="60" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
            <line x1="24" y1="60" x2="60" y2="24" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
      </svg>
    );
  }

  // SQUARE-1 12-SECTOR SLICE DIAGRAM
  if (visual.kind === 'sq1-case') {
    const pieces: number[] =
      visual.submode === 'scallop' || visual.submode === 'scallop-kite'
        ? [1, 1, 1, 1, 2, 2, 2, 2]
        : visual.submode === 'kite'
        ? [2, 2, 1, 1, 2, 2, 1, 1]
        : visual.submode === 'barrel'
        ? [1, 1, 2, 2, 1, 1, 2, 2]
        : visual.submode === 'shield'
        ? [1, 1, 2, 1, 1, 2, 2, 2]
        : visual.submode === 'fist'
        ? [1, 1, 2, 1, 2, 1, 2, 2]
        : [2, 1, 2, 1, 2, 1, 2, 1];

    let curDeg = -75;
    const sectors = pieces.map((w, idx) => {
      const span = w * 30;
      const a1 = (curDeg * Math.PI) / 180;
      const a2 = ((curDeg + span - 2) * Math.PI) / 180;
      curDeg += span;
      const r = w === 2 ? 46 : 38;
      const p1: Pt = [60 + r * Math.cos(a1), 60 + r * Math.sin(a1)];
      const p2: Pt = [60 + r * Math.cos(a2), 60 + r * Math.sin(a2)];
      const isSwapped =
        (visual.submode === 'co-11' && idx === 2) ||
        (visual.submode === 'co-adj' && (idx === 0 || idx === 2)) ||
        (visual.submode === 'co-diag' && (idx === 0 || idx === 4)) ||
        (visual.submode === 'eo-11' && idx === 1) ||
        (visual.submode === 'eo-adj' && (idx === 1 || idx === 3)) ||
        (visual.submode === 'eo-opp' && (idx === 1 || idx === 5)) ||
        (visual.submode === 'eo-all' && w === 1);
      const fill = isSwapped ? '#f8fafc' : w === 2 ? '#facc15' : '#fde047';
      return { pts: ptsToSvg([[60, 60], p1, p2]), fill };
    });

    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className}>
        <circle cx="60" cy="60" r="50" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
        {sectors.map((s, i) => (
          <polygon key={i} points={s.pts} fill={s.fill} stroke="#0f172a" strokeWidth="1.8" />
        ))}
        <line x1="47" y1="12" x2="73" y2="108" stroke="#06b6d4" strokeWidth="2.4" strokeDasharray="4 2" />
        {(visual.submode === 'cp-jj' || visual.submode === 'cp-jtop' || visual.submode === 'cp-jn') && (
          <line x1="36" y1="36" x2="84" y2="36" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
        )}
        {(visual.submode === 'cp-ntop' || visual.submode === 'cp-nn') && (
          <line x1="34" y1="34" x2="86" y2="86" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
        )}
        {(visual.submode === 'ep-adj' || visual.submode === 'ep-parity') && (
          <line x1="60" y1="24" x2="88" y2="58" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
        )}
        {(visual.submode === 'ep-opp' || visual.submode === 'ep-zh') && (
          <line x1="60" y1="22" x2="60" y2="98" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
        )}
        {(visual.submode === 'ep-ua' || visual.submode === 'ep-ub') && (
          <polygon points="60,24 90,60 60,94" fill="none" stroke="#06b6d4" strokeWidth="3" strokeLinejoin="round" />
        )}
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

  // EXTENDED POLYHEDRAL VARIANTS
  if (visual.kind === 'poly-variant') {
    const mapShapeToId: Record<'fto' | 'kilominx' | 'redi' | 'tetraminx', SupportedPuzzleId> = {
      fto: 'fto',
      kilominx: 'kilominx',
      redi: 'redi_cube',
      tetraminx: 'master_tetraminx',
    };
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        <PuzzleEmblemIcon puzzleId={mapShapeToId[visual.shape]} size={size} />
        {visual.tag && (
          <span className="absolute bottom-0.5 right-0.5 px-1 py-0.5 rounded bg-slate-950/90 border border-cyan-500/40 text-[8px] font-extrabold text-cyan-300 leading-none">
            {visual.tag}
          </span>
        )}
      </div>
    );
  }

  return null;
};
