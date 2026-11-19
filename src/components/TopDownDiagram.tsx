import type { FC } from 'react';
import type { OLLCase, PLLCase } from '../types/cfop';
import { useCubeSettings, type BottomColor } from '../context/CubeSettingsContext';

interface OLLDiagramProps {
  oll: OLLCase;
  size?: number;
  className?: string;
  bottomColor?: BottomColor;
}

export const OLLDiagram: FC<OLLDiagramProps> = ({
  oll,
  size = 100,
  className = '',
  bottomColor: propBottomColor,
}) => {
  let contextBottomColor: BottomColor = 'white';
  try {
    contextBottomColor = useCubeSettings().bottomColor;
  } catch {
    // Fallback if rendered outside provider
  }
  const effectiveBottom = propBottomColor ?? contextBottomColor;

  // If bottomColor === 'white': Top layer is Yellow (#facc15)
  // If bottomColor === 'yellow': Top layer is White (#f8fafc)
  const activeFill = effectiveBottom === 'white' ? '#facc15' : '#f8fafc';
  const activeStroke = effectiveBottom === 'white' ? '#ca8a04' : '#cbd5e1';

  const cellPositions = [
    [24, 24], [50, 24], [76, 24],
    [24, 50], [50, 50], [76, 50],
    [24, 76], [50, 76], [76, 76],
  ];

  const sideTop = oll.sideBars.top || [];
  const sideBottom = oll.sideBars.bottom || [];
  const sideLeft = oll.sideBars.left || [];
  const sideRight = oll.sideBars.right || [];

  return (
    <div className={`inline-flex items-center justify-center ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        className="drop-shadow-sm select-none"
      >
        {/* Background / Base Cube Top Frame */}
        <rect x="20" y="20" width="80" height="80" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />

        {/* 3x3 U Face Stickers */}
        {oll.topGrid.map((row, r) =>
          row.map((val, c) => {
            const idx = r * 3 + c;
            const [x, y] = cellPositions[idx];
            const isOriented = val === 1;
            return (
              <rect
                key={`u-${r}-${c}`}
                x={x}
                y={y}
                width="20"
                height="20"
                rx="3"
                fill={isOriented ? activeFill : '#334155'}
                stroke={isOriented ? activeStroke : '#1e293b'}
                strokeWidth="1.5"
              />
            );
          })
        )}

        {/* Outer Side Bars: Top (Back face oriented stickers) */}
        {[0, 1, 2].map((idx) => {
          const isOriented = sideTop.includes(idx);
          if (!isOriented) return null;
          const x = 24 + idx * 26;
          return (
            <rect
              key={`top-${idx}`}
              x={x}
              y="11"
              width="20"
              height="6"
              rx="2"
              fill={activeFill}
              stroke={activeStroke}
              strokeWidth="1"
            />
          );
        })}

        {/* Outer Side Bars: Bottom (Front face oriented stickers) */}
        {[0, 1, 2].map((idx) => {
          const isOriented = sideBottom.includes(idx);
          if (!isOriented) return null;
          const x = 24 + idx * 26;
          return (
            <rect
              key={`bottom-${idx}`}
              x={x}
              y="103"
              width="20"
              height="6"
              rx="2"
              fill={activeFill}
              stroke={activeStroke}
              strokeWidth="1"
            />
          );
        })}

        {/* Outer Side Bars: Left (Left face oriented stickers) */}
        {[0, 1, 2].map((idx) => {
          const isOriented = sideLeft.includes(idx);
          if (!isOriented) return null;
          const y = 24 + idx * 26;
          return (
            <rect
              key={`left-${idx}`}
              x="11"
              y={y}
              width="6"
              height="20"
              rx="2"
              fill={activeFill}
              stroke={activeStroke}
              strokeWidth="1"
            />
          );
        })}

        {/* Outer Side Bars: Right (Right face oriented stickers) */}
        {[0, 1, 2].map((idx) => {
          const isOriented = sideRight.includes(idx);
          if (!isOriented) return null;
          const y = 24 + idx * 26;
          return (
            <rect
              key={`right-${idx}`}
              x="103"
              y={y}
              width="6"
              height="20"
              rx="2"
              fill={activeFill}
              stroke={activeStroke}
              strokeWidth="1"
            />
          );
        })}
      </svg>
    </div>
  );
};

interface PLLDiagramProps {
  pll: PLLCase;
  size?: number;
  className?: string;
  bottomColor?: BottomColor;
}

export const PLLDiagram: FC<PLLDiagramProps> = ({
  pll,
  size = 100,
  className = '',
  bottomColor: propBottomColor,
}) => {
  let contextBottomColor: BottomColor = 'white';
  try {
    contextBottomColor = useCubeSettings().bottomColor;
  } catch {
    // Fallback if rendered outside provider
  }
  const effectiveBottom = propBottomColor ?? contextBottomColor;

  // If bottomColor === 'white': Top layer is Yellow (#facc15), z2 swaps L(Red) and R(Orange)
  // If bottomColor === 'yellow': Top layer is White (#f8fafc), default L(Orange) and R(Red)
  const activeFill = effectiveBottom === 'white' ? '#facc15' : '#f8fafc';
  const activeStroke = effectiveBottom === 'white' ? '#ca8a04' : '#cbd5e1';

  const sideColorMap: Record<'F' | 'R' | 'B' | 'L', string> =
    effectiveBottom === 'white'
      ? { F: '#22c55e', B: '#3b82f6', L: '#ef4444', R: '#f97316' }
      : { F: '#22c55e', B: '#3b82f6', L: '#f97316', R: '#ef4444' };

  // U face is solved top color, but corners/edges have directional arrows for permutation swaps
  const cellCenters: Record<string, [number, number]> = {
    '0,0': [34, 34],
    '0,1': [60, 34],
    '0,2': [86, 34],
    '1,0': [34, 60],
    '1,1': [60, 60],
    '1,2': [86, 60],
    '2,0': [34, 86],
    '2,1': [60, 86],
    '2,2': [86, 86],
  };

  return (
    <div className={`inline-flex items-center justify-center ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        className="drop-shadow-sm select-none"
      >
        <defs>
          <marker
            id={`arrowhead-${pll.id}`}
            markerWidth="6"
            markerHeight="6"
            refX="4"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 6 3, 0 6" fill="#06b6d4" />
          </marker>
          <marker
            id={`arrowhead-start-${pll.id}`}
            markerWidth="6"
            markerHeight="6"
            refX="2"
            refY="3"
            orient="auto"
          >
            <polygon points="6 0, 0 3, 6 6" fill="#06b6d4" />
          </marker>
          <marker
            id={`arrowhead-orange-${pll.id}`}
            markerWidth="6"
            markerHeight="6"
            refX="4"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 6 3, 0 6" fill="#f97316" />
          </marker>
          <marker
            id={`arrowhead-orange-start-${pll.id}`}
            markerWidth="6"
            markerHeight="6"
            refX="2"
            refY="3"
            orient="auto"
          >
            <polygon points="6 0, 0 3, 6 6" fill="#f97316" />
          </marker>
        </defs>

        {/* Base Frame */}
        <rect x="20" y="20" width="80" height="80" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />

        {/* 12 Outer Rim Side Stickers (B, F, L, R) synced with 3D TwistyPlayer */}
        {pll.sideColors && (
          <>
            {pll.sideColors.top.map((face, idx) => (
              <rect
                key={`pll-top-${idx}`}
                x={24 + idx * 26}
                y="11"
                width="20"
                height="6"
                rx="2"
                fill={sideColorMap[face]}
                stroke="#0f172a"
                strokeWidth="0.8"
              />
            ))}
            {pll.sideColors.bottom.map((face, idx) => (
              <rect
                key={`pll-bottom-${idx}`}
                x={24 + idx * 26}
                y="103"
                width="20"
                height="6"
                rx="2"
                fill={sideColorMap[face]}
                stroke="#0f172a"
                strokeWidth="0.8"
              />
            ))}
            {pll.sideColors.left.map((face, idx) => (
              <rect
                key={`pll-left-${idx}`}
                x="11"
                y={24 + idx * 26}
                width="6"
                height="20"
                rx="2"
                fill={sideColorMap[face]}
                stroke="#0f172a"
                strokeWidth="0.8"
              />
            ))}
            {pll.sideColors.right.map((face, idx) => (
              <rect
                key={`pll-right-${idx}`}
                x="103"
                y={24 + idx * 26}
                width="6"
                height="20"
                rx="2"
                fill={sideColorMap[face]}
                stroke="#0f172a"
                strokeWidth="0.8"
              />
            ))}
          </>
        )}

        {/* 3x3 All Top Color for PLL */}
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const x = 24 + c * 26;
            const y = 24 + r * 26;
            return (
              <rect
                key={`pll-u-${r}-${c}`}
                x={x}
                y={y}
                width="20"
                height="20"
                rx="3"
                fill={activeFill}
                stroke={activeStroke}
                strokeWidth="1.2"
                opacity="0.9"
              />
            );
          })
        )}

        {/* Permutation Cycle Arrows */}
        {pll.arrows.map((arr, idx) => {
          const fromKey = `${arr.from[0]},${arr.from[1]}`;
          const toKey = `${arr.to[0]},${arr.to[1]}`;
          const [x1, y1] = cellCenters[fromKey] || [60, 60];
          const [x2, y2] = cellCenters[toKey] || [60, 60];

          // Compute shortened arrow vector to not overlap sticker center dots
          const dx = x2 - x1;
          const dy = y2 - y1;
          const len = Math.sqrt(dx * dx + dy * dy);
          if (len === 0) return null;

          const shorten = 5;
          const startX = x1 + (dx / len) * shorten;
          const startY = y1 + (dy / len) * shorten;
          const endX = x2 - (dx / len) * shorten;
          const endY = y2 - (dy / len) * shorten;

          const isOrange = arr.color === 'orange';
          const strokeColor = isOrange ? '#f97316' : '#06b6d4';
          const markerEndId = isOrange ? `arrowhead-orange-${pll.id}` : `arrowhead-${pll.id}`;
          const markerStartId = isOrange
            ? `arrowhead-orange-start-${pll.id}`
            : `arrowhead-start-${pll.id}`;

          return (
            <g key={`arrow-${idx}`}>
              <line
                x1={startX}
                y1={startY}
                x2={endX}
                y2={endY}
                stroke={strokeColor}
                strokeWidth="2.5"
                strokeLinecap="round"
                markerEnd={`url(#${markerEndId})`}
                markerStart={arr.isDoubleHeaded ? `url(#${markerStartId})` : undefined}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
};
