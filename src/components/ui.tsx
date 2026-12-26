import { useEffect, useRef, useState, type FC, type ReactNode } from 'react';
import { Check, Circle, CircleDashed, Copy, X } from 'lucide-react';
import type { LearningState } from '../types/cfop';
import type { CaseLevel } from '../types/cubes';
import { sound } from '../utils/audio';

const STATUS_OPTIONS: Array<{ id: LearningState; label: string; active: string }> = [
  { id: 'unlearned', label: 'Chưa học', active: 'bg-line-strong text-ink' },
  { id: 'learning', label: 'Đang luyện', active: 'bg-warn/15 text-warn' },
  { id: 'mastered', label: 'Đã thuộc', active: 'bg-good/15 text-good' },
];

/** Same three-state control everywhere a case can be marked. */
export const StatusPicker: FC<{
  value: LearningState;
  onChange: (state: LearningState) => void;
  className?: string;
}> = ({ value, onChange, className = '' }) => (
  <div
    role="group"
    aria-label="Trạng thái học"
    className={`inline-flex rounded-[10px] border border-line bg-page p-0.5 ${className}`}
  >
    {STATUS_OPTIONS.map((opt) => (
      <button
        key={opt.id}
        type="button"
        aria-pressed={value === opt.id}
        onClick={() => {
          if (value === opt.id) return;
          onChange(opt.id);
          if (opt.id === 'mastered') sound.playCorrect();
          else sound.playSplitClick();
        }}
        className={`min-h-8 flex-1 whitespace-nowrap rounded-lg px-2.5 text-[13px] font-medium transition-colors ${
          value === opt.id ? opt.active : 'text-faint hover:text-ink'
        }`}
      >
        {opt.label}
      </button>
    ))}
  </div>
);

export const StatusMark: FC<{ status: LearningState; className?: string }> = ({
  status,
  className = '',
}) => {
  if (status === 'mastered')
    return <Check size={16} aria-label="Đã thuộc" className={`shrink-0 text-good ${className}`} />;
  if (status === 'learning')
    return (
      <CircleDashed size={16} aria-label="Đang luyện" className={`shrink-0 text-warn ${className}`} />
    );
  return (
    <Circle size={16} aria-label="Chưa học" className={`shrink-0 text-line-strong ${className}`} />
  );
};

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
  className = '',
}: {
  options: ReadonlyArray<{ id: T; label: ReactNode; title?: string }>;
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex rounded-[10px] border border-line bg-page p-0.5 ${className}`}
    >
      {options.map((opt) => (
        <button
          key={String(opt.id)}
          type="button"
          aria-pressed={value === opt.id}
          title={opt.title}
          onClick={() => onChange(opt.id)}
          className={`min-h-8 flex-1 whitespace-nowrap rounded-lg px-3 text-[13px] font-medium transition-colors ${
            value === opt.id ? 'bg-raised text-ink' : 'text-faint hover:text-ink'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export const ProgressBar: FC<{ value: number; total: number; label: string }> = ({
  value,
  total,
  label,
}) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={total}
    aria-valuenow={value}
    className="h-1.5 w-full overflow-hidden rounded-full bg-raised"
  >
    <div
      className="h-full rounded-full bg-good transition-[width] duration-500"
      style={{ width: total > 0 ? `${(value / total) * 100}%` : 0 }}
    />
  </div>
);

export const CopyButton: FC<{ text: string; label?: string; className?: string }> = ({
  text,
  label = 'Sao chép',
  className = 'btn btn-sm btn-secondary',
}) => {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  const timeoutRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    []
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('done');
      sound.playSplitClick();
    } catch {
      setState('failed');
    }
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setState('idle'), 1800);
  };

  return (
    <button type="button" onClick={copy} className={className}>
      {state === 'done' ? <Check size={15} className="text-good" /> : <Copy size={15} />}
      <span aria-live="polite">
        {state === 'done' ? 'Đã chép' : state === 'failed' ? 'Không chép được' : label}
      </span>
    </button>
  );
};

export const LevelTag: FC<{ level: CaseLevel }> = ({ level }) => (
  <span className="tag">{level === 'beginner' ? 'Cơ bản' : 'Tốc độ'}</span>
);

export const EmptyState: FC<{ title: string; children?: ReactNode; action?: ReactNode }> = ({
  title,
  children,
  action,
}) => (
  <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
    <p className="font-semibold text-ink">{title}</p>
    {children && <p className="max-w-sm text-sm text-muted">{children}</p>}
    {action && <div className="mt-2">{action}</div>}
  </div>
);

/** Native modal dialog: focus trap, Esc and inert background come from the browser. */
export const Dialog: FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  hideTitle?: boolean;
  className?: string;
  children: ReactNode;
}> = ({ open, onClose, title, hideTitle = false, className = 'max-w-2xl', children }) => {
  const ref = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={`m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink ${className}`}
    >
      {open && (
        <div className="flex max-h-[92dvh] flex-col">
          {!hideTitle && (
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line py-3 pl-5 pr-3">
              <h2 className="text-base font-semibold">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                className="btn btn-icon btn-ghost"
              >
                <X size={18} />
              </button>
            </div>
          )}
          {children}
        </div>
      )}
    </dialog>
  );
};
