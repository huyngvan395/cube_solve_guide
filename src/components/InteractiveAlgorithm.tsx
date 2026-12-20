import { useState, type FC } from 'react';
import { Copy, CheckCheck } from 'lucide-react';
import type { SupportedPuzzleId } from './Rubik3DViewer';
import { tokenizeAlgorithm, explainMoveToken } from '../utils/notationExplainer';
import { sound } from '../utils/audio';

interface InteractiveAlgorithmProps {
  puzzleId: SupportedPuzzleId;
  algorithm: string;
  activeTokenIndex?: number;
  onTokenClick?: (index: number) => void;
  showCopy?: boolean;
  tone?: 'emerald' | 'cyan' | 'amber';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const InteractiveAlgorithm: FC<InteractiveAlgorithmProps> = ({
  puzzleId,
  algorithm,
  activeTokenIndex,
  onTokenClick,
  showCopy = false,
  tone = 'emerald',
  size = 'md',
  className = '',
}) => {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const tokens = tokenizeAlgorithm(puzzleId, algorithm);

  const toneClasses = {
    emerald: 'text-emerald-300 border-emerald-500/25 hover:border-emerald-400 hover:bg-emerald-500/15',
    cyan: 'text-cyan-300 border-cyan-500/25 hover:border-cyan-400 hover:bg-cyan-500/15',
    amber: 'text-amber-300 border-amber-500/25 hover:border-amber-400 hover:bg-amber-500/15',
  }[tone];

  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-sm px-2 py-1',
    lg: 'text-base px-2.5 py-1.5',
  }[size];

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(algorithm);
    setCopied(true);
    sound.playSplitClick();
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className={`flex items-start justify-between gap-2 ${className}`}>
      <div className="flex flex-wrap items-center gap-1.5">
        {tokens.map((tok, idx) => {
          const isTooltipOpen = openIdx === idx;
          const isActiveStep = activeTokenIndex === idx;
          const info = isTooltipOpen ? explainMoveToken(puzzleId, tok) : null;

          return (
            <span
              key={`${tok}-${idx}`}
              className="relative inline-block"
              onMouseEnter={() => setOpenIdx(idx)}
              onMouseLeave={() => setOpenIdx((prev) => (prev === idx ? null : prev))}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onTokenClick) {
                    onTokenClick(idx);
                  } else {
                    setOpenIdx((prev) => (prev === idx ? null : idx));
                  }
                }}
                className={`font-mono font-bold rounded-lg border transition-all cursor-pointer select-none ${sizeClasses} ${
                  isActiveStep
                    ? 'bg-cyan-400 text-slate-950 border-cyan-200 shadow-lg shadow-cyan-500/30 scale-105'
                    : `bg-slate-900/90 ${toneClasses}`
                }`}
                aria-label={`Giải thích ký hiệu ${tok}`}
              >
                {tok}
              </button>

              {isTooltipOpen && info && (
                <div
                  role="tooltip"
                  className="absolute z-40 bottom-full left-1/2 -translate-x-1/2 mb-2 w-60 p-2.5 rounded-xl bg-slate-950/95 border border-cyan-500/50 shadow-2xl pointer-events-none text-left backdrop-blur-md"
                >
                  <div className="text-[11px] font-extrabold text-cyan-300 leading-snug">
                    {info.title}
                  </div>
                  <div className="text-[11px] text-slate-300 leading-relaxed mt-0.5">
                    {info.detail}
                  </div>
                </div>
              )}
            </span>
          );
        })}
      </div>

      {showCopy && (
        <button
          type="button"
          onClick={handleCopy}
          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1 shrink-0 transition-colors"
          title="Sao chép chuỗi công thức"
        >
          {copied ? <CheckCheck size={13} className="text-emerald-400" /> : <Copy size={13} />}
          <span>{copied ? 'Đã copy' : 'Copy'}</span>
        </button>
      )}
    </div>
  );
};

export default InteractiveAlgorithm;
