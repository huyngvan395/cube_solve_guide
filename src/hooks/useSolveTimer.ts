import { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../utils/audio';
import { ignoresShortcut } from '../utils/keyboard';

export type TimerState = 'idle' | 'holding' | 'ready' | 'running' | 'stopped';

const HOLD_MS = 300;

/**
 * Hold-to-start timer shared by every solve timer. Space, touch and mouse all go
 * through `press`/`release`; Esc cancels a hold or discards a running solve.
 */
export function useSolveTimer({
  phaseCount,
  onFinish,
}: {
  /** Number of splits; 1 means the first press stops the timer. */
  phaseCount: number;
  onFinish: (total: number, splits: number[]) => void;
}) {
  const [state, setStateValue] = useState<TimerState>('idle');
  const [time, setTime] = useState(0);
  const [splits, setSplits] = useState<number[]>([]);

  const stateRef = useRef<TimerState>('idle');
  const restRef = useRef<TimerState>('idle');
  const splitsRef = useRef<number[]>([]);
  const startRef = useRef(0);
  const lastSplitRef = useRef(0);
  const holdRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);
  const optionsRef = useRef({ phaseCount, onFinish });

  useEffect(() => {
    optionsRef.current = { phaseCount, onFinish };
  });

  const setState = useCallback((next: TimerState) => {
    stateRef.current = next;
    setStateValue(next);
  }, []);

  const stopClock = useCallback(() => {
    if (holdRef.current) clearTimeout(holdRef.current);
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    holdRef.current = null;
    frameRef.current = null;
  }, []);

  const press = useCallback(() => {
    const now = performance.now();
    if (stateRef.current === 'running') {
      const next = [
        ...splitsRef.current,
        Number(((now - lastSplitRef.current) / 1000).toFixed(3)),
      ];
      lastSplitRef.current = now;
      splitsRef.current = next;
      setSplits(next);
      if (next.length < optionsRef.current.phaseCount) {
        sound.playSplitClick();
        return;
      }
      stopClock();
      const total = Number(((now - startRef.current) / 1000).toFixed(3));
      setTime(total);
      setState('stopped');
      optionsRef.current.onFinish(total, next);
      return;
    }
    if (stateRef.current === 'idle' || stateRef.current === 'stopped') {
      restRef.current = stateRef.current;
      setState('holding');
      holdRef.current = window.setTimeout(() => {
        setState('ready');
        sound.playTimerReady();
      }, HOLD_MS);
    }
  }, [setState, stopClock]);

  const release = useCallback(() => {
    if (stateRef.current === 'holding') {
      stopClock();
      setState(restRef.current);
    } else if (stateRef.current === 'ready') {
      sound.playTimerStart();
      splitsRef.current = [];
      setSplits([]);
      setTime(0);
      startRef.current = performance.now();
      lastSplitRef.current = startRef.current;
      setState('running');
      const tick = () => {
        setTime((performance.now() - startRef.current) / 1000);
        frameRef.current = requestAnimationFrame(tick);
      };
      frameRef.current = requestAnimationFrame(tick);
    }
  }, [setState, stopClock]);

  const cancel = useCallback(() => {
    stopClock();
    if (stateRef.current === 'holding' || stateRef.current === 'ready') {
      setState(restRef.current);
    } else if (stateRef.current === 'running') {
      splitsRef.current = [];
      setSplits([]);
      setTime(0);
      setState('idle');
    }
  }, [setState, stopClock]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (ignoresShortcut(e)) return;
      if (e.code === 'Escape') cancel();
      if (e.code !== 'Space') return;
      e.preventDefault();
      if (!e.repeat) press();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || ignoresShortcut(e)) return;
      e.preventDefault();
      release();
    };
    // Losing focus mid-hold means the key-up never arrives.
    const onBlur = () => {
      if (stateRef.current !== 'running') cancel();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      stopClock();
    };
  }, [press, release, cancel, stopClock]);

  return { state, time, splits, press, release, cancel };
}

export type SolveTimer = ReturnType<typeof useSolveTimer>;
