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
      bottleneckReport: 'Chưa có đủ dữ liệu giải để chẩn đoán điểm nghẽn. Hãy bấm giờ ít nhất 5 lần giải!',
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

  // Sub-15 Bottleneck Diagnosis
  let bottleneckReport = '';
  if (avgF2L && avgCross && avgOLL && avgPLL) {
    const totalSplit = avgCross + avgF2L + avgOLL + avgPLL;
    const f2lRatio = (avgF2L / totalSplit) * 100;
    const crossRatio = (avgCross / totalSplit) * 100;
    const ollRatio = (avgOLL / totalSplit) * 100;
    const pllRatio = (avgPLL / totalSplit) * 100;

    const crossOver = avgCross - SUB_15_BENCHMARKS.cross;
    const f2lOver = avgF2L - SUB_15_BENCHMARKS.f2l;
    const ollOver = avgOLL - SUB_15_BENCHMARKS.oll;
    const pllOver = avgPLL - SUB_15_BENCHMARKS.pll;

    if (f2lRatio > 55 || f2lOver > 1.5) {
      bottleneckReport = `🔴 Điểm nghẽn nghiêm trọng: F2L đang chiếm ${f2lRatio.toFixed(1)}% tổng thời gian (chuẩn Sub-15 là 50% / 7.5s). Hãy luyện tập Anti-Pause Lookahead và các công thức Back-slot ở Tab 2 để giảm thời gian dừng giữa các cặp!`;
    } else if (crossRatio > 16 || crossOver > 0.6) {
      bottleneckReport = `🟠 Điểm nghẽn ở Cross: Cross đang tốn trung bình ${avgCross}s (${crossRatio.toFixed(1)}% thời gian). Hãy chuyển sang Tab 1 luyện Blind Cross để quy hoạch 100% Cross trong 15s inspection!`;
    } else if (pllRatio > 25 || pllOver > 0.8) {
      bottleneckReport = `🟡 Điểm nghẽn ở PLL: PLL trung bình ${avgPLL}s. Hãy luyện "2-Sided PLL Recognition Quiz" ở Tab 3 để nhận diện và bắt đầu xoay trong < 0.8s mà không cần xoay thân khối!`;
    } else if (ollOver > 0.8) {
      bottleneckReport = `🟡 Điểm nghẽn ở OLL: Thời gian OLL ${avgOLL}s vượt ngưỡng 2.5s. Hãy kiểm tra các trường hợp Dot và Lightning để tối ưu fingertricks không regrip!`;
    } else if (totalSplit <= 15.0) {
      bottleneckReport = `🎉 CHÚC MỪNG! Tỷ lệ split của bạn đang hoàn toàn đạt chuẩn SUB-15 WCA (Cross: ${avgCross}s, F2L: ${avgF2L}s, OLL: ${avgOLL}s, PLL: ${avgPLL}s). Hãy tiếp tục duy trì độ ổn định!`;
    } else {
      bottleneckReport = `⚡ Tổng split hiện tại: ${totalSplit.toFixed(2)}s. F2L chiếm ${f2lRatio.toFixed(1)}%, Cross ${crossRatio.toFixed(1)}%, OLL ${ollRatio.toFixed(1)}%, PLL ${pllRatio.toFixed(1)}%. Cải thiện thêm 0.5s ở F2L sẽ đưa bạn vào hàng ngũ Sub-15!`;
    }
  } else {
    bottleneckReport = 'Bật chế độ "Split Mode" trên Timer để ghi nhận thời gian từng bước (Cross -> F2L -> OLL -> PLL) và nhận phân tích tỷ lệ vàng Sub-15 chi tiết.';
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
