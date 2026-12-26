import { useCallback, useEffect, useRef, useState, type FC } from 'react';
import { AlgPlayer } from '../AlgPlayer';
import { ScrambleCard } from '../ScrambleCard';
import { Segmented } from '../ui';
import { generateCrossChallenge } from '../../utils/cubeScrambler';
import { formatTime } from '../../utils/format';
import { ignoresShortcut } from '../../utils/keyboard';
import { saveSolve } from '../../utils/storage';
import { sound } from '../../utils/audio';
import { useCubeSettings } from '../../context/CubeSettingsContext';

type Phase = 'idle' | 'inspecting' | 'solving' | 'done';

const INSPECTION_SECONDS = 15;
const TARGET_SECONDS = 2;

export const CrossTrainer: FC = () => {
  const { bottomColor, getSetupWithBottomColor } = useCubeSettings();
  const [length, setLength] = useState(6);
  const [blind, setBlind] = useState(true);
  const [challenge, setChallenge] = useState(() => generateCrossChallenge(6));
  const [showSolution, setShowSolution] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [inspectionLeft, setInspectionLeft] = useState(INSPECTION_SECONDS);
  const [time, setTime] = useState(0);
  const startRef = useRef(0);

  const startSolving = useCallback(() => {
    startRef.current = performance.now();
    setTime(0);
    setPhase('solving');
    sound.playTimerStart();
  }, []);

  // One clock per phase; leaving the phase stops it.
  useEffect(() => {
    if (phase === 'inspecting') {
      const start = performance.now();
      let last = INSPECTION_SECONDS;
      const interval = window.setInterval(() => {
        const left = INSPECTION_SECONDS - Math.floor((performance.now() - start) / 1000);
        if (left === last) return;
        last = left;
        setInspectionLeft(Math.max(0, left));
        if (left === 7) sound.playInspection8s();
        if (left === 3) sound.playInspection12s();
        if (left <= 0) startSolving();
      }, 100);
      return () => clearInterval(interval);
    }
    if (phase === 'solving') {
      let frame = 0;
      const tick = () => {
        setTime((performance.now() - startRef.current) / 1000);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    }
  }, [phase, startSolving]);

  const newChallenge = useCallback((moves: number) => {
    setChallenge(generateCrossChallenge(moves));
    setShowSolution(false);
    setTime(0);
    setPhase('idle');
  }, []);

  const advance = () => {
    if (phase === 'idle') {
      setShowSolution(false);
      setInspectionLeft(INSPECTION_SECONDS);
      setPhase('inspecting');
      sound.playSplitClick();
    } else if (phase === 'inspecting') {
      startSolving();
    } else if (phase === 'solving') {
      const total = Number(((performance.now() - startRef.current) / 1000).toFixed(3));
      setTime(total);
      setPhase('done');
      setShowSolution(true);
      sound.playTimerStop(total <= TARGET_SECONDS);
      saveSolve({
        id: `cross-${Date.now()}`,
        timestamp: Date.now(),
        totalTime: total,
        splits: { cross: total },
        scramble: challenge.scramble,
        isBlindCross: blind,
        notes: `Cross (${challenge.moveCount} moves, ${bottomColor} bottom)`,
      });
    } else {
      newChallenge(length);
    }
  };

  const advanceRef = useRef(advance);
  useEffect(() => {
    advanceRef.current = advance;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (ignoresShortcut(e)) return;
      if (e.code === 'Escape') setPhase((p) => (p === 'done' ? p : 'idle'));
      if (e.code !== 'Space') return;
      e.preventDefault();
      if (!e.repeat) advanceRef.current();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !ignoresShortcut(e)) e.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const busy = phase === 'inspecting' || phase === 'solving';
  const digitColor =
    phase === 'inspecting'
      ? inspectionLeft <= 3
        ? 'text-bad'
        : inspectionLeft <= 7
          ? 'text-warn'
          : 'text-ink'
      : phase === 'done' && time <= TARGET_SECONDS
        ? 'text-good'
        : 'text-ink';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-2.5">
          <span className="text-[13px] text-muted">Số bước</span>
          <Segmented
            label="Số bước của Cross"
            value={length}
            onChange={(moves) => {
              setLength(moves);
              newChallenge(moves);
            }}
            options={[4, 5, 6, 7, 8].map((n) => ({ id: n, label: n }))}
          />
        </div>
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={blind}
            onChange={(e) => {
              setBlind(e.target.checked);
              e.target.blur();
            }}
            className="h-4 w-4 accent-accent"
          />
          <span>
            Blind Cross<span className="text-muted">, ẩn khối khi bắt đầu giải</span>
          </span>
        </label>
      </div>

      <ScrambleCard
        scramble={challenge.scramble}
        note={`Cầm khối đã giải với mặt ${bottomColor === 'white' ? 'trắng' : 'vàng'} ở đáy, rồi xoay theo chuỗi này.`}
        onNew={() => newChallenge(length)}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="card p-4 sm:p-5 lg:order-1">
          <AlgPlayer
            puzzle="3x3x3"
            alg={challenge.solution}
            setup={getSetupWithBottomColor(challenge.scramble)}
            stickering={bottomColor === 'white' ? 'full' : 'Cross'}
            cameraLatitude={-25}
            cameraLongitude={45}
            blindMode={blind && phase === 'solving'}
            hideSolution={!showSolution || busy}
          />
          {!showSolution && !busy && (
            <button
              type="button"
              onClick={() => setShowSolution(true)}
              className="btn btn-secondary mt-4 w-full"
            >
              Xem lời giải {challenge.moveCount} bước
            </button>
          )}
        </section>

        <section className="card -order-1 p-5 text-center lg:order-2 lg:p-8">
          <p aria-live="polite" className="text-sm text-muted">
            {phase === 'idle' && 'Bạn có 15 giây để tính trước lời giải'}
            {phase === 'inspecting' && 'Đang quan sát'}
            {phase === 'solving' && 'Đang giải'}
            {phase === 'done' &&
              (time <= TARGET_SECONDS ? 'Đạt mục tiêu dưới 2 giây' : 'Mục tiêu là dưới 2 giây')}
          </p>
          <div role="timer" className={`digits my-6 text-7xl leading-none ${digitColor}`}>
            {phase === 'inspecting' ? inspectionLeft : formatTime(time)}
          </div>
          <button type="button" onClick={advance} className="btn btn-primary min-h-14 w-full">
            {phase === 'idle' && 'Bắt đầu quan sát'}
            {phase === 'inspecting' && 'Giải ngay'}
            {phase === 'solving' && 'Đã xong Cross'}
            {phase === 'done' && 'Scramble tiếp theo'}
            <span className="kbd hidden !border-on-accent/30 !bg-transparent !text-on-accent lg:inline-flex">
              Space
            </span>
          </button>
          {busy && (
            <button
              type="button"
              onClick={() => setPhase('idle')}
              className="btn btn-sm btn-ghost mt-2 w-full"
            >
              Hủy (Esc)
            </button>
          )}
        </section>
      </div>
    </div>
  );
};
