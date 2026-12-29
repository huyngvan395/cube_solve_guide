import { useState } from 'react';

const FREE_SCRAMBLE_KEY = 'timer_free_scramble_v1';

/** Whether the player scrambles by hand instead of following a scramble. Remembered across every timer. */
export function useFreeScramble() {
  const [isFree, setIsFreeValue] = useState(() => {
    try {
      return localStorage.getItem(FREE_SCRAMBLE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const setIsFree = (next: boolean) => {
    setIsFreeValue(next);
    try {
      localStorage.setItem(FREE_SCRAMBLE_KEY, next ? '1' : '0');
    } catch {
      // The choice still applies to this visit.
    }
  };

  return [isFree, setIsFree] as const;
}
