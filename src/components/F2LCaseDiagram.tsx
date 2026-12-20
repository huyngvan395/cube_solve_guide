import { useMemo, type FC } from 'react';
import { useCubeSettings, type BottomColor } from '../context/CubeSettingsContext';
import type { SlotPosition } from '../types/cfop';
import {
  computeF2LCaseVisual,
  WCA_FACE_HEX,
  type FaceId,
  type StickerRole,
} from '../utils/cube3x3Simulator';

interface F2LCaseDiagramProps {
  alg: string;
  slot?: SlotPosition;
  bottomColor?: BottomColor;
  size?: number;
  className?: string;
}

type Pt = [number, number];

function lerpPt(a: Pt, b: Pt, t: number): Pt {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function bilerpQuad(p00: Pt, p10: Pt, p01: Pt, p11: Pt, u: number, v: number): Pt {
  const top = lerpPt(p00, p10, u);
  const bot = lerpPt(p01, p11, u);
  return lerpPt(top, bot, v);
}

function ptsToSvg(pts: Pt[]): string {
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

// Isometric grid vertex functions for U, F, R (r, c in [0..3])
function ptU(r: number, c: number): Pt {
  return [60 - 13.5 * r + 13.5 * c, 15 + 6.8 * r + 6.8 * c];
}

function ptF(r: number, c: number): Pt {
  return [19.5 + 13.5 * c, 35.4 + 6.8 * c + 16.5 * r];
}

function ptR(r: number, c: number): Pt {
  return [60 + 13.5 * c, 55.8 - 6.8 * c + 16.5 * r];
}

function cellPolygon(
  gridFn: (r: number, c: number) => Pt,
  r: number,
  c: number,
  inset = 0.08
): string {
  const p00 = gridFn(r, c);
  const p10 = gridFn(r, c + 1);
  const p01 = gridFn(r + 1, c);
  const p11 = gridFn(r + 1, c + 1);

  const q00 = bilerpQuad(p00, p10, p01, p11, inset, inset);
  const q10 = bilerpQuad(p00, p10, p01, p11, 1 - inset, inset);
  const q11 = bilerpQuad(p00, p10, p01, p11, 1 - inset, 1 - inset);
  const q01 = bilerpQuad(p00, p10, p01, p11, inset, 1 - inset);

  return ptsToSvg([q00, q10, q11, q01]);
}

function getStickerStyle(
  faceColor: FaceId,
  role: StickerRole
): { fill: string; stroke: string; strokeWidth: number; opacity: number } {
  if (role === 'dim-ll') {
    return {
      fill: '#243044',
      stroke: '#131b29',
      strokeWidth: 0.9,
      opacity: 1,
    };
  }
  const hex = WCA_FACE_HEX[faceColor];
  if (role === 'target') {
    return {
      fill: hex.fill,
      stroke: '#ffffff',
      strokeWidth: 1.5,
      opacity: 1,
    };
  }
  return {
    fill: hex.fill,
    stroke: hex.stroke,
    strokeWidth: 0.9,
    opacity: 0.76,
  };
}

export const F2LCaseDiagram: FC<F2LCaseDiagramProps> = ({
  alg,
  slot = 'FR',
  bottomColor: propBottomColor,
  size = 60,
  className = '',
}) => {
  const { bottomColor: contextBottomColor } = useCubeSettings();
  const effectiveBottom = propBottomColor ?? contextBottomColor;

  const visual = useMemo(
    () => computeF2LCaseVisual(alg, effectiveBottom, slot),
    [alg, effectiveBottom, slot]
  );

  const { state, roles } = visual;

  // Whole-face base shells for plastic cube body
  const shellU = ptsToSvg([ptU(0, 0), ptU(0, 3), ptU(3, 3), ptU(3, 0)]);
  const shellF = ptsToSvg([ptF(0, 0), ptF(0, 3), ptF(3, 3), ptF(3, 0)]);
  const shellR = ptsToSvg([ptR(0, 0), ptR(0, 3), ptR(3, 3), ptR(3, 0)]);

  return (
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <svg width={size} height={size} viewBox="0 0 120 120" className="drop-shadow-sm">
        {/* Back-Left Rim Bars (L face top row L[0..2] adjacent to U col 0, r=0..2) */}
        {[0, 1, 2].map((r) => {
          if (roles.L[r] !== 'target') return null;
          const color = WCA_FACE_HEX[state.L[r]];
          const a = lerpPt(ptU(r, 0), ptU(r + 1, 0), 0.1);
          const b = lerpPt(ptU(r, 0), ptU(r + 1, 0), 0.9);
          const off1: Pt = [-3.5, -4.5];
          const off2: Pt = [-7.8, -8.8];
          const poly = ptsToSvg([
            [a[0] + off1[0], a[1] + off1[1]],
            [b[0] + off1[0], b[1] + off1[1]],
            [b[0] + off2[0], b[1] + off2[1]],
            [a[0] + off2[0], a[1] + off2[1]],
          ]);
          return (
            <polygon
              key={`rim-l-${r}`}
              points={poly}
              fill={color.fill}
              stroke="#ffffff"
              strokeWidth="1.1"
            />
          );
        })}

        {/* Back-Right Rim Bars (B face top row B[2-c] adjacent to U row 0, c=0..2) */}
        {[0, 1, 2].map((c) => {
          const bIdx = 2 - c;
          if (roles.B[bIdx] !== 'target') return null;
          const color = WCA_FACE_HEX[state.B[bIdx]];
          const a = lerpPt(ptU(0, c), ptU(0, c + 1), 0.1);
          const b = lerpPt(ptU(0, c), ptU(0, c + 1), 0.9);
          const off1: Pt = [3.5, -4.5];
          const off2: Pt = [7.8, -8.8];
          const poly = ptsToSvg([
            [a[0] + off1[0], a[1] + off1[1]],
            [b[0] + off1[0], b[1] + off1[1]],
            [b[0] + off2[0], b[1] + off2[1]],
            [a[0] + off2[0], a[1] + off2[1]],
          ]);
          return (
            <polygon
              key={`rim-b-${c}`}
              points={poly}
              fill={color.fill}
              stroke="#ffffff"
              strokeWidth="1.1"
            />
          );
        })}

        {/* Plastic Cube Shells */}
        <polygon points={shellU} fill="#0b1120" stroke="#1e293b" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points={shellF} fill="#090e1a" stroke="#1e293b" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points={shellR} fill="#070b14" stroke="#1e293b" strokeWidth="1.5" strokeLinejoin="round" />

        {/* U Face 3x3 Stickers */}
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const idx = r * 3 + c;
            const st = getStickerStyle(state.U[idx], roles.U[idx]);
            return (
              <polygon
                key={`u-${idx}`}
                points={cellPolygon(ptU, r, c)}
                fill={st.fill}
                stroke={st.stroke}
                strokeWidth={st.strokeWidth}
                opacity={st.opacity}
                strokeLinejoin="round"
              />
            );
          })
        )}

        {/* F Face 3x3 Stickers */}
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const idx = r * 3 + c;
            const st = getStickerStyle(state.F[idx], roles.F[idx]);
            return (
              <polygon
                key={`f-${idx}`}
                points={cellPolygon(ptF, r, c)}
                fill={st.fill}
                stroke={st.stroke}
                strokeWidth={st.strokeWidth}
                opacity={st.opacity}
                strokeLinejoin="round"
              />
            );
          })
        )}

        {/* R Face 3x3 Stickers */}
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const idx = r * 3 + c;
            const st = getStickerStyle(state.R[idx], roles.R[idx]);
            return (
              <polygon
                key={`r-${idx}`}
                points={cellPolygon(ptR, r, c)}
                fill={st.fill}
                stroke={st.stroke}
                strokeWidth={st.strokeWidth}
                opacity={st.opacity}
                strokeLinejoin="round"
              />
            );
          })
        )}

        {/* Bottom DFR Corner Indicator Tab when Target Corner is inside the FR Slot */}
        {roles.D[2] === 'target' && (
          <polygon
            points="51,107.5 60,112 69,107.5 60,116.5"
            fill={WCA_FACE_HEX[state.D[2]].fill}
            stroke="#ffffff"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        )}

        {/* Active Slot Highlight Bracket along F-R seam (FR slot) */}
        <line
          x1="60"
          y1="72.5"
          x2="60"
          y2="105.5"
          stroke="#10b981"
          strokeWidth="1.8"
          strokeDasharray="3 2"
          opacity="0.75"
        />
      </svg>
    </div>
  );
};

export default F2LCaseDiagram;
