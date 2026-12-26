import { useState, type FC, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { SolveTimer } from '../hooks/useSolveTimer';
import { formatTime } from '../utils/format';

export interface TimerPhase {
  name: string;
  target: number;
}

interface TimerStageProps {
  timer: SolveTimer;
  /** Empty when splits are off. */
  phases: TimerPhase[];
  targetSeconds: number;
  targetLabel: string;
  children?: ReactNode;
}

/**
 * Hold anywhere on the stage to start. While running, a full-screen layer takes
 * over so any tap splits or stops without having to aim at a button.
 */
export const TimerStage: FC<TimerStageProps> = ({
  timer,
  phases,
  targetSeconds,
  targetLabel,
  children,
}) => {
  const { state, time, splits } = timer;
  // Keeps the layer up until the finger lifts, so the stopping tap cannot hit something below.
  const [layerHeld, setLayerHeld] = useState(false);
  const isRunning = state === 'running';

  const hint = {
    idle: 'Giữ Space hoặc giữ ngón tay ở đây, thả ra để bắt đầu',
    holding: 'Giữ thêm chút nữa…',
    ready: 'Thả ra để bắt đầu',
    running: '',
    stopped:
      time <= targetSeconds
        ? `Đạt mục tiêu ${targetLabel}. Giữ để giải tiếp`
        : 'Đã lưu. Giữ để giải tiếp',
  }[state];

  const digitColor =
    state === 'holding'
      ? 'text-bad'
      : state === 'ready' || (state === 'stopped' && time <= targetSeconds)
        ? 'text-good'
        : 'text-ink';

  const holdHandlers = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      timer.press();
    },
    onPointerUp: timer.release,
    onPointerCancel: timer.cancel,
  };

  const splitCells = phases.length > 0 && (
    <SplitCells phases={phases} splits={splits} running={isRunning} />
  );

  return (
    <div className="card overflow-hidden">
      <div
        {...holdHandlers}
        onContextMenu={(e) => e.preventDefault()}
        className="flex min-h-[260px] cursor-pointer touch-none select-none flex-col items-center justify-center gap-3 px-4 py-10 sm:min-h-[320px]"
      >
        <div
          role="timer"
          className={`digits text-7xl leading-none transition-colors sm:text-8xl xl:text-9xl ${digitColor}`}
        >
          {formatTime(time)}
        </div>
        <p aria-live="polite" className="min-h-5 text-center text-sm text-muted">
          {hint}
        </p>
      </div>
      {(splitCells || children) && (
        <div className="space-y-4 border-t border-line p-4 sm:p-5">
          {splitCells}
          {children}
        </div>
      )}

      {(isRunning || layerHeld) &&
        createPortal(
          <div
            onPointerDown={(e) => {
              if (e.button !== 0 || !isRunning) return;
              setLayerHeld(true);
              timer.press();
            }}
            onPointerUp={() => setLayerHeld(false)}
            onPointerCancel={() => setLayerHeld(false)}
            onContextMenu={(e) => e.preventDefault()}
            className="fixed inset-0 z-[60] flex cursor-pointer touch-none select-none flex-col items-center justify-center gap-6 bg-page px-4"
          >
            {phases.length > 0 && isRunning && (
              <p className="text-lg font-semibold text-accent">{phases[splits.length]?.name}</p>
            )}
            <div className="digits text-8xl leading-none sm:text-9xl">{formatTime(time)}</div>
            <p className="text-center text-sm text-faint">
              {splits.length < phases.length - 1
                ? 'Chạm hoặc nhấn Space khi xong chặng này'
                : 'Chạm hoặc nhấn Space để dừng'}
            </p>
            {splitCells && <div className="w-full max-w-xl">{splitCells}</div>}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={timer.cancel}
              className="btn btn-ghost"
            >
              Hủy lần giải này (Esc)
            </button>
          </div>,
          document.body
        )}
    </div>
  );
};

const SplitCells: FC<{ phases: TimerPhase[]; splits: number[]; running: boolean }> = ({
  phases,
  splits,
  running,
}) => (
  <ol
    className="grid gap-x-3 gap-y-4"
    style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(7rem, 1fr))' }}
  >
    {phases.map((phase, idx) => {
      const value = splits[idx];
      const isCurrent = running && splits.length === idx;
      return (
        <li
          key={phase.name}
          className={`border-t-2 pt-2 ${
            isCurrent
              ? 'border-accent'
              : value === undefined
                ? 'border-line'
                : value <= phase.target
                  ? 'border-good'
                  : 'border-warn'
          }`}
        >
          <div className="text-[13px] leading-5 text-muted">{phase.name}</div>
          <div
            className={`font-mono text-lg font-bold tabular-nums ${
              value === undefined ? 'text-faint' : value <= phase.target ? 'text-good' : 'text-warn'
            }`}
          >
            {value === undefined ? '–' : formatTime(value)}
          </div>
          <div className="text-xs text-faint">Mục tiêu {formatTime(phase.target)}</div>
        </li>
      );
    })}
  </ol>
);

export default TimerStage;
