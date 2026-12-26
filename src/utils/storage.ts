import { SUB_15_BENCHMARKS, type SolveRecord, type LearningState } from '../types/cfop';

const SOLVES_KEY = 'sub15_cfop_solves_v1';
const LEARNING_KEY = 'sub15_cfop_learning_v1';

export function getStoredSolves(): SolveRecord[] {
  try {
    const raw = localStorage.getItem(SOLVES_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load solves from localStorage', e);
    return [];
  }
}

export function saveSolve(solve: SolveRecord): SolveRecord[] {
  try {
    const existing = getStoredSolves();
    const updated = [solve, ...existing];
    localStorage.setItem(SOLVES_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Failed to save solve to localStorage', e);
    return [];
  }
}

const DRILL_ID = /^(cross|f2l|oll|pll)-/;

/** Drills share the history key with full solves, so averages and records must skip them. */
export function getFullSolves(): SolveRecord[] {
  return getStoredSolves().filter((s) => !DRILL_ID.test(s.id));
}

export function deleteSolve(id: string): void {
  try {
    localStorage.setItem(SOLVES_KEY, JSON.stringify(getStoredSolves().filter((s) => s.id !== id)));
  } catch (e) {
    console.error('Failed to delete solve', e);
  }
}

export function clearAllSolves(): void {
  try {
    localStorage.removeItem(SOLVES_KEY);
  } catch (e) {
    console.error('Failed to clear solves', e);
  }
}

export function getStoredLearningMap(): Record<string, LearningState> {
  try {
    const raw = localStorage.getItem(LEARNING_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load learning state', e);
    return {};
  }
}

export const LEARNING_UPDATED_EVENT = 'cube_learning_map_updated';

export function saveCaseLearningState(caseKey: string, state: LearningState): Record<string, LearningState> {
  try {
    const existing = getStoredLearningMap();
    existing[caseKey] = state;
    localStorage.setItem(LEARNING_KEY, JSON.stringify(existing));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(LEARNING_UPDATED_EVENT, { detail: existing }));
    }
    return existing;
  } catch (e) {
    console.error('Failed to save learning state', e);
    return {};
  }
}

// Stats Calculation (Ao5, Ao12, Mean, Best)
export interface SessionStats {
  count: number;
  best: number | null;
  mean: number | null;
  ao5: number | null;
  ao12: number | null;
  splitAverages: {
    cross: number | null;
    f2l: number | null;
    oll: number | null;
    pll: number | null;
  };
  bottleneckReport: string;
}

// Calculate standard WCA Trimmed Average (drops best and worst, averages the rest)
function calculateTrimmedAverage(times: number[]): number | null {
  if (times.length < 3) return null;
  const sorted = [...times].sort((a, b) => a - b);
  // Drop 1 fastest and 1 slowest
  const trimmed = sorted.slice(1, -1);
  const sum = trimmed.reduce((acc, t) => acc + t, 0);
  return Number((sum / trimmed.length).toFixed(3));
}

export function computeStats(solves: SolveRecord[]): SessionStats {
  if (solves.length === 0) {
    return {
      count: 0,
      best: null,
      mean: null,
      ao5: null,
      ao12: null,
      splitAverages: { cross: null, f2l: null, oll: null, pll: null },
      bottleneckReport: 'Chưa có dữ liệu. Bật chia chặng và bấm giờ vài lần giải để xem chặng nào đang chậm.',
    };
  }

  const times = solves.map((s) => s.totalTime);
  const best = Math.min(...times);
  const sum = times.reduce((a, b) => a + b, 0);
  const mean = Number((sum / times.length).toFixed(3));

  // Ao5 from the most recent 5 solves
  let ao5: number | null = null;
  if (solves.length >= 5) {
    ao5 = calculateTrimmedAverage(solves.slice(0, 5).map((s) => s.totalTime));
  }

  // Ao12 from the most recent 12 solves
  let ao12: number | null = null;
  if (solves.length >= 12) {
    ao12 = calculateTrimmedAverage(solves.slice(0, 12).map((s) => s.totalTime));
  }

  // Calculate split averages from solves that have splits
  const solvesWithSplits = solves.filter(
    (s) => s.splits && s.splits.cross && s.splits.f2l && s.splits.oll && s.splits.pll
  );

  let avgCross: number | null = null;
  let avgF2L: number | null = null;
  let avgOLL: number | null = null;
  let avgPLL: number | null = null;

  if (solvesWithSplits.length > 0) {
    const totalCross = solvesWithSplits.reduce((acc, s) => acc + (s.splits?.cross || 0), 0);
    const totalF2L = solvesWithSplits.reduce((acc, s) => acc + (s.splits?.f2l || 0), 0);
    const totalOLL = solvesWithSplits.reduce((acc, s) => acc + (s.splits?.oll || 0), 0);
    const totalPLL = solvesWithSplits.reduce((acc, s) => acc + (s.splits?.pll || 0), 0);

    avgCross = Number((totalCross / solvesWithSplits.length).toFixed(2));
    avgF2L = Number((totalF2L / solvesWithSplits.length).toFixed(2));
    avgOLL = Number((totalOLL / solvesWithSplits.length).toFixed(2));
    avgPLL = Number((totalPLL / solvesWithSplits.length).toFixed(2));
  }

  // Sub-15 bottleneck: the split that overshoots its own target the most, relative to that target.
  let bottleneckReport =
    'Chưa có lần giải nào đủ 4 chặng. Bật chia chặng khi bấm giờ để xem chặng nào đang chậm.';
  if (avgF2L && avgCross && avgOLL && avgPLL) {
    const [worst] = [
      {
        name: 'Cross',
        average: avgCross,
        target: SUB_15_BENCHMARKS.cross,
        advice: 'Luyện Blind Cross ở tab Cross để tính trọn Cross trong 15 giây quan sát.',
      },
      {
        name: 'F2L',
        average: avgF2L,
        target: SUB_15_BENCHMARKS.f2l,
        advice: 'Luyện Anti-Pause và các công thức slot sau ở tab F2L để bớt khựng giữa các cặp.',
      },
      {
        name: 'OLL',
        average: avgOLL,
        target: SUB_15_BENCHMARKS.oll,
        advice: 'Ôn lại các nhóm Dot và Lightning để bớt phải đổi thế cầm.',
      },
      {
        name: 'PLL',
        average: avgPLL,
        target: SUB_15_BENCHMARKS.pll,
        advice: 'Luyện Quiz PLL 2 mặt ở tab OLL & PLL để nhận diện mà không cần xoay khối.',
      },
    ].sort((a, b) => b.average / b.target - a.average / a.target);

    bottleneckReport =
      worst.average <= worst.target
        ? 'Cả 4 chặng đều đạt mức Sub-15.'
        : `${worst.name} chậm nhất so với mục tiêu: ${worst.average.toFixed(2)}s, cần ${worst.target.toFixed(2)}s. ${worst.advice}`;
  }

  return {
    count: solves.length,
    best,
    mean,
    ao5,
    ao12,
    splitAverages: {
      cross: avgCross,
      f2l: avgF2L,
      oll: avgOLL,
      pll: avgPLL,
    },
    bottleneckReport,
  };
}
