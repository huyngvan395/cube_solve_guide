import { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../utils/audio';
import { ignoresShortcut } from '../utils/keyboard';

/** idle -> prepare (set the case up on a real cube) -> running -> done -> prepare ... */
export type DrillPhase = 'idle' | 'prepare' | 'running' | 'done';

export function useDrill({
  enabled,
  target,
  onNextCase,
  onFinish,
}: {
  enabled: boolean;
  /** Seconds to beat for the streak to continue. */
  target: number;
  /** Picks the next case; returns false when none is selected. */
  onNextCase: () => boolean;
  onFinish: (time: number) => void;
}) {
  const [phase, setPhaseValue] = useState<DrillPhase>('idle');
  const [time, setTime] = useState(0);
  const [stats, setStats] = useState({ count: 0, streak: 0, best: null as number | null });

  const phaseRef = useRef<DrillPhase>('idle');
  const startRef = useRef(0);
  const frameRef = useRef<number | null>(null);
  const optionsRef = useRef({ target, onNextCase, onFinish });

  useEffect(() => {
    optionsRef.current = { target, onNextCase, onFinish };
  });

  const setPhase = useCallback((next: DrillPhase) => {
    phaseRef.current = next;
    setPhaseValue(next);
  }, []);

  const stopClock = useCallback(() => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
  }, []);

  const advance = useCallback(() => {
    if (phaseRef.current === 'idle' || phaseRef.current === 'done') {
      if (!optionsRef.current.onNextCase()) return;
      setTime(0);
      setPhase('prepare');
      sound.playSplitClick();
    } else if (phaseRef.current === 'prepare') {
      startRef.current = performance.now();
      setPhase('running');
      sound.playTimerStart();
      const tick = () => {
        setTime((performance.now() - startRef.current) / 1000);
        frameRef.current = requestAnimationFrame(tick);
      };
      frameRef.current = requestAnimationFrame(tick);
    } else {
      stopClock();
      const total = Number(((performance.now() - startRef.current) / 1000).toFixed(3));
      const onTarget = total <= optionsRef.current.target;
      setTime(total);
      setPhase('done');
      setStats((s) => ({
        count: s.count + 1,
        streak: onTarget ? s.streak + 1 : 0,
        best: s.best === null ? total : Math.min(s.best, total),
      }));
      sound.playTimerStop(onTarget);
      optionsRef.current.onFinish(total);
    }
  }, [setPhase, stopClock]);

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || ignoresShortcut(e)) return;
      e.preventDefault();
      if (!e.repeat) advance();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !ignoresShortcut(e)) e.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      stopClock();
      setPhase('idle');
      setTime(0);
    };
  }, [enabled, advance, setPhase, stopClock]);

  return { phase, time, ...stats, advance };
}
