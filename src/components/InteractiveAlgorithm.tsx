import { useState, type FC } from 'react';
import type { SupportedPuzzleId } from './Rubik3DViewer';
import { tokenizeAlgorithm, explainMoveToken } from '../utils/notationExplainer';

interface InteractiveAlgorithmProps {
  puzzleId: SupportedPuzzleId;
  algorithm: string;
  /** Index of the move being played; its explanation stays visible. */
  activeTokenIndex?: number;
  /** When set, tapping a move also seeks playback to it. */
  onTokenClick?: (index: number) => void;
  className?: string;
}

/** Algorithm as tappable moves, with a fixed line below that explains the current one. */
export const InteractiveAlgorithm: FC<InteractiveAlgorithmProps> = ({
  puzzleId,
  algorithm,
  activeTokenIndex = -1,
  onTokenClick,
  className = '',
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);

  const tokens = tokenizeAlgorithm(puzzleId, algorithm);
  const shownIdx = hoverIdx ?? (activeTokenIndex >= 0 ? activeTokenIndex : pickedIdx);
  const shownToken = shownIdx !== null ? tokens[shownIdx] : undefined;
  const info = shownToken ? explainMoveToken(puzzleId, shownToken) : null;

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-1.5" onMouseLeave={() => setHoverIdx(null)}>
        {tokens.map((tok, idx) => {
          const isActive = idx === activeTokenIndex;
          const isDone = idx < activeTokenIndex;
          return (
            <button
              key={`${tok}-${idx}`}
              type="button"
              onMouseEnter={() => setHoverIdx(idx)}
              onClick={() => {
                setPickedIdx(idx);
                onTokenClick?.(idx);
              }}
              aria-current={isActive ? 'step' : undefined}
              className={`min-h-9 min-w-9 rounded-lg px-2 font-mono text-[15px] font-bold transition-colors ${
                isActive
                  ? 'bg-accent text-on-accent'
                  : isDone
                    ? 'bg-raised text-faint hover:text-ink'
                    : 'bg-raised text-ink hover:bg-line-strong'
              }`}
            >
              {tok}
            </button>
          );
        })}
      </div>
      <p className="mt-2.5 min-h-10 text-[13px] leading-5 text-muted">
        {info ? (
          <>
            <span className="font-semibold text-ink">{info.title}.</span> {info.detail}
          </>
        ) : (
          'Chạm vào từng ký hiệu để xem cách xoay.'
        )}
      </p>
    </div>
  );
};

export default InteractiveAlgorithm;
