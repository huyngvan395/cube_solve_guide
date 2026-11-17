import { useState, useEffect, useRef, type FC } from 'react';
import {
  RotateCcw,
  Trash2,
  TrendingDown,
  Split,
  Keyboard,
  Award,
} from 'lucide-react';
import Rubik3DViewer, { type Rubik3DViewerHandle } from '../Rubik3DViewer';
import { generateWcaScramble } from '../../utils/cubeScrambler';
import { sound } from '../../utils/audio';
import {
  getStoredSolves,
  saveSolve,
  clearAllSolves,
  computeStats,
} from '../../utils/storage';
import { SUB_15_BENCHMARKS, type SolveRecord, type SplitTimes } from '../../types/cfop';
import { useCubeSettings } from '../../context/CubeSettingsContext';

const KEYBOARD_MOVES: Record<string, string> = {
  j: 'U',
  f: "U'",
  i: 'R',
  k: "R'",
  d: 'L',
  e: "L'",
  h: 'F',
  g: "F'",
  s: 'D',
  l: "D'",
  w: 'B',
  o: "B'",
  ';': 'y',
  a: "y'",
  t: 'x',
  y: "x'",
  n: 'z',
  b: "z'",
};

export const SplitTimer: FC = () => {
  const { bottomColor, getSetupWithBottomColor } = useCubeSettings();
  // Solves state
  const [solves, setSolves] = useState<SolveRecord[]>(() => getStoredSolves());
  const [scramble, setScramble] = useState<string>(() => generateWcaScramble(21));

  // Timer Modes
  const [splitModeEnabled, setSplitModeEnabled] = useState<boolean>(true);
  const [virtualKeyboardEnabled, setVirtualKeyboardEnabled] = useState<boolean>(false);

  // Timer States: 'idle' | 'holding' | 'ready' | 'running' | 'stopped'
  const [timerState, setTimerState] = useState<'idle' | 'holding' | 'ready' | 'running' | 'stopped'>('idle');
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [currentSplits, setCurrentSplits] = useState<SplitTimes>({});
  const [currentSplitStep, setCurrentSplitStep] = useState<number>(0); // 0=Cross, 1=F2L, 2=OLL, 3=PLL

  // Holding duration timer ref
  const holdStartRef = useRef<number>(0);
  const holdTimerRef = useRef<number | null>(null);
  const runningTimerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const lastSplitTimeRef = useRef<number>(0);
  const viewerRef = useRef<Rubik3DViewerHandle | null>(null);

  const stats = computeStats(solves);

  // New Scramble
  const handleNewScramble = () => {
    setScramble(generateWcaScramble(21));
  };

  // Clear all solves
  const handleClearHistory = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử các lần giải?')) {
      clearAllSolves();
      setSolves([]);
    }
  };

  // Keyboard controls for timer & virtual cube
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If typing in input, ignore
      if ((e.target as HTMLElement).tagName === 'INPUT') return;

      // Virtual Keyboard Cube Mode (csTimer keybinds)
      if (virtualKeyboardEnabled) {
        const key = e.key.toLowerCase();
        if (KEYBOARD_MOVES[key]) {
          e.preventDefault();
          const move = KEYBOARD_MOVES[key];
          viewerRef.current?.addMove(move);
          return;
        }
      }

      // Spacebar Timer Controls
      if (e.code === 'Space') {
        e.preventDefault();
        if (e.repeat) return;

        if (timerState === 'running') {
          // In running state, space press handles split or stop
          if (splitModeEnabled) {
            handleNextSplit();
          } else {
            handleStopTimer();
          }
        } else if (timerState === 'idle' || timerState === 'stopped') {
          // Start holding space
          setTimerState('holding');
          holdStartRef.current = performance.now();

          // Wait 0.3s for green ready state
          if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
          holdTimerRef.current = window.setTimeout(() => {
            setTimerState('ready');
            sound.playTimerReady();
          }, 300);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (timerState === 'holding') {
          // Released too early (< 0.3s)
          if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
          setTimerState('idle');
        } else if (timerState === 'ready') {
          // Release after ready -> START RUNNING!
          startTimer();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [timerState, splitModeEnabled, virtualKeyboardEnabled, currentSplitStep, currentSplits, currentTime]);

  // Start Running
  const startTimer = () => {
    sound.playTimerStart();
    setTimerState('running');
    setCurrentTime(0);
    setCurrentSplits({});
    setCurrentSplitStep(0);
    startTimeRef.current = performance.now();
    lastSplitTimeRef.current = startTimeRef.current;

    if (runningTimerRef.current) clearInterval(runningTimerRef.current);
    runningTimerRef.current = window.setInterval(() => {
      const now = performance.now();
      setCurrentTime((now - startTimeRef.current) / 1000);
    }, 10);
  };

  // Advance to next split (1. Cross -> 2. F2L -> 3. OLL -> 4. PLL)
  const handleNextSplit = () => {
    const now = performance.now();
    const splitDuration = Number(((now - lastSplitTimeRef.current) / 1000).toFixed(3));
    lastSplitTimeRef.current = now;
    sound.playSplitClick();

    if (currentSplitStep === 0) {
      // Finished Cross
      setCurrentSplits((prev) => ({ ...prev, cross: splitDuration }));
      setCurrentSplitStep(1);
    } else if (currentSplitStep === 1) {
      // Finished F2L
      setCurrentSplits((prev) => ({ ...prev, f2l: splitDuration }));
      setCurrentSplitStep(2);
    } else if (currentSplitStep === 2) {
      // Finished OLL
      setCurrentSplits((prev) => ({ ...prev, oll: splitDuration }));
      setCurrentSplitStep(3);
    } else if (currentSplitStep === 3) {
      // Finished PLL -> FINISH SOLVE!
      const finalSplits = {
        ...currentSplits,
        pll: splitDuration,
      };
      setCurrentSplits(finalSplits);
      handleStopTimer(finalSplits);
    }
  };

  // Stop Timer
  const handleStopTimer = (splitsToSave?: SplitTimes) => {
    if (runningTimerRef.current) clearInterval(runningTimerRef.current);
    const total = Number(((performance.now() - startTimeRef.current) / 1000).toFixed(3));
    setCurrentTime(total);
    setTimerState('stopped');

    const isSub15 = total < 15.0;
    sound.playTimerStop(isSub15);

    // Save solve
    const newSolve: SolveRecord = {
      id: `solve-${Date.now()}`,
      timestamp: Date.now(),
      totalTime: total,
      splits: splitsToSave || (splitModeEnabled ? currentSplits : undefined),
      scramble,
      notes: isSub15 ? 'Sub-15 Achieved!' : undefined,
    };

    const updated = saveSolve(newSolve);
    setSolves(updated);
    handleNewScramble();
  };

  // Clean timer on unmount
  useEffect(() => {
    return () => {
      if (runningTimerRef.current) clearInterval(runningTimerRef.current);
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Banner & Mode Switches */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              SMART SPLIT TIMER
            </span>
            <span className="text-xs text-slate-400">Độ chính xác 0.001s</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white mt-1">
            Timer &amp; Phân Tích Tỷ Lệ Vàng Sub-15
          </h2>
          <p className="text-sm text-slate-400">
            Ghi nhận chính xác split 4 chặng (Cross &bull; F2L &bull; OLL &bull; PLL) và tự động chỉ ra điểm
            nghẽn cản trở bạn đạt Sub-15.
          </p>
        </div>

        {/* Feature Switches */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Split Mode Toggle */}
          <button
            onClick={() => setSplitModeEnabled(!splitModeEnabled)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all border ${
              splitModeEnabled
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-sm'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            <Split size={14} />
            Split Mode {splitModeEnabled ? 'BẬT' : 'TẮT'}
          </button>

          {/* Virtual Keyboard Cube Mode */}
          <button
            onClick={() => setVirtualKeyboardEnabled(!virtualKeyboardEnabled)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all border ${
              virtualKeyboardEnabled
                ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 shadow-sm'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            <Keyboard size={14} />
            Virtual Cube {virtualKeyboardEnabled ? 'BẬT' : 'TẮT'}
          </button>
        </div>
      </div>

      {/* Scramble Display */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl flex items-center justify-between shadow-lg">
        <div className="overflow-hidden">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            WCA 3x3 Scramble:
          </span>
          <p className="text-base md:text-lg font-mono text-cyan-300 font-bold tracking-wide mt-0.5 truncate">
            {scramble}
          </p>
        </div>
        <button
          onClick={handleNewScramble}
          className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition-colors ml-3 shrink-0"
          title="Scramble mới"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      {/* Main Timer Display Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Huge Timer Display */}
        <div className="lg:col-span-8 bg-slate-900/90 border border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center min-h-[380px] shadow-2xl relative select-none">
          {/* Virtual Keyboard Keybind Helper */}
          {virtualKeyboardEnabled && (
            <div className="absolute top-4 inset-x-4 bg-purple-950/40 border border-purple-800/40 p-2.5 rounded-xl text-xs text-purple-200 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span className="font-bold text-purple-400">csTimer Keys:</span>
              <span>J=U, F=U'</span>
              <span>I=R, K=R'</span>
              <span>D=L, E=L'</span>
              <span>H=F, G=F'</span>
              <span>S=D, L=D'</span>
              <span>;=y, A=y'</span>
            </div>
          )}

          {/* Status Label */}
          <div className="mb-4">
            {timerState === 'idle' && (
              <span className="text-xs font-semibold px-4 py-1.5 rounded-full bg-slate-800 text-slate-300">
                Nhấn giữ Spacebar (hoặc chạm vào màn hình) để sẵn sàng
              </span>
            )}
            {timerState === 'holding' && (
              <span className="text-xs font-bold px-4 py-1.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/40">
                Giữ thêm 0.3s nữa...
              </span>
            )}
            {timerState === 'ready' && (
              <span className="text-xs font-bold px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-pulse">
                SẴN SÀNG! THẢ RA ĐỂ CHẠY GIỜ!
              </span>
            )}
            {timerState === 'running' && (
              <span className="text-xs font-bold px-4 py-1.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 animate-pulse">
                {splitModeEnabled
                  ? `Chặng ${currentSplitStep + 1}/4: ${
                      ['1. Cross', '2. F2L', '3. OLL', '4. PLL'][currentSplitStep]
                    } (Bấm Space để chốt chặng)`
                  : 'Đang giải... (Bấm Space để dừng)'}
              </span>
            )}
            {timerState === 'stopped' && (
              <span
                className={`text-xs font-bold px-4 py-1.5 rounded-full ${
                  currentTime < 15.0
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {currentTime < 15.0 ? '🎉 ĐẠT CHUẨN SUB-15 WCA!' : 'Hoàn thành lần giải'}
              </span>
            )}
          </div>

          {/* Huge Digits */}
          <div
            className={`text-7xl sm:text-8xl md:text-9xl font-mono font-black tracking-tight my-2 transition-colors ${
              timerState === 'holding'
                ? 'text-red-500'
                : timerState === 'ready'
                ? 'text-emerald-400'
                : timerState === 'running'
                ? 'text-white'
                : currentTime > 0 && currentTime < 15.0
                ? 'text-cyan-300'
                : 'text-slate-100'
            }`}
          >
            {currentTime.toFixed(3)}
          </div>

          {/* Split Mode Progress Trackers */}
          {splitModeEnabled && (
            <div className="w-full max-w-xl grid grid-cols-4 gap-2 mt-6">
              {[
                { name: '1. Cross', val: currentSplits.cross, step: 0, target: 1.8 },
                { name: '2. F2L', val: currentSplits.f2l, step: 1, target: 7.5 },
                { name: '3. OLL', val: currentSplits.oll, step: 2, target: 2.5 },
                { name: '4. PLL', val: currentSplits.pll, step: 3, target: 3.2 },
              ].map((sp) => {
                const isCurrent = timerState === 'running' && currentSplitStep === sp.step;
                const isDone = sp.val !== undefined;

                return (
                  <div
                    key={sp.step}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      isCurrent
                        ? 'bg-cyan-950/60 border-cyan-500 shadow-md animate-pulse'
                        : isDone
                        ? 'bg-slate-950 border-slate-700'
                        : 'bg-slate-950/40 border-slate-800 text-slate-600'
                    }`}
                  >
                    <span className="text-[11px] font-bold block text-slate-400">{sp.name}</span>
                    <span
                      className={`text-base font-mono font-bold block mt-0.5 ${
                        isDone
                          ? sp.val! <= sp.target
                            ? 'text-emerald-400'
                            : 'text-amber-400'
                          : isCurrent
                          ? 'text-cyan-300'
                          : 'text-slate-600'
                      }`}
                    >
                      {sp.val !== undefined ? `${sp.val.toFixed(2)}s` : '--'}
                    </span>
                    <span className="text-[9px] text-slate-500 block">Mục tiêu: {sp.target}s</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Virtual 3D Cube Viewer (if Keyboard Cube Mode is active) */}
          {virtualKeyboardEnabled && (
            <div className="w-full max-w-md h-48 mt-4 bg-slate-950/60 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
              <Rubik3DViewer
                ref={viewerRef}
                key={`virtual-${scramble}-${bottomColor}`}
                experimentalSetupAlg={getSetupWithBottomColor(scramble)}
                cameraLatitude={25}
                cameraLongitude={45}
                className="w-full h-full"
              />
            </div>
          )}
        </div>

        {/* Right: Golden Ratio Diagnostics & Statistics */}
        <div className="lg:col-span-4 space-y-4">
          {/* Sub-15 Golden Ratio Comparison Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <Award size={15} /> Tỷ Lệ Vàng Sub-15 (Standard)
              </span>
              <span className="text-xs font-mono text-slate-400">Total: 15.00s</span>
            </div>

            {/* Split Comparison Bars */}
            <div className="space-y-3 text-xs">
              {/* Cross */}
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Cross (12%):</span>
                  <span className="font-mono">
                    Bạn: {stats.splitAverages.cross ? `${stats.splitAverages.cross}s` : '--'} / Chuẩn: 1.8s
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-cyan-500 h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        ((stats.splitAverages.cross || 1.8) / SUB_15_BENCHMARKS.cross) * 50
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* F2L */}
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>F2L (50% - Cốt lõi):</span>
                  <span className="font-mono">
                    Bạn: {stats.splitAverages.f2l ? `${stats.splitAverages.f2l}s` : '--'} / Chuẩn: 7.5s
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        ((stats.splitAverages.f2l || 7.5) / SUB_15_BENCHMARKS.f2l) * 50
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* OLL */}
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>OLL (17%):</span>
                  <span className="font-mono">
                    Bạn: {stats.splitAverages.oll ? `${stats.splitAverages.oll}s` : '--'} / Chuẩn: 2.5s
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-yellow-400 h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        ((stats.splitAverages.oll || 2.5) / SUB_15_BENCHMARKS.oll) * 50
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* PLL */}
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>PLL (21%):</span>
                  <span className="font-mono">
                    Bạn: {stats.splitAverages.pll ? `${stats.splitAverages.pll}s` : '--'} / Chuẩn: 3.2s
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-purple-400 h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        ((stats.splitAverages.pll || 3.2) / SUB_15_BENCHMARKS.pll) * 50
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Sub-15 Bottleneck Diagnostic Report */}
            <div className="mt-4 p-3.5 bg-slate-950 rounded-xl border border-slate-800 text-xs">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block mb-1">
                🔍 Chẩn đoán điểm nghẽn của bạn:
              </span>
              <p className="text-slate-300 leading-relaxed">{stats.bottleneckReport}</p>
            </div>
          </div>

          {/* Session Overview Stats Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">
              Thống kê Session ({stats.count} lần giải)
            </span>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Best (PB)</span>
                <span className="text-base font-mono font-bold text-emerald-400">
                  {stats.best !== null ? `${stats.best.toFixed(3)}s` : '--'}
                </span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Mean</span>
                <span className="text-base font-mono font-bold text-cyan-300">
                  {stats.mean !== null ? `${stats.mean.toFixed(3)}s` : '--'}
                </span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Current Ao5</span>
                <span className="text-base font-mono font-bold text-white">
                  {stats.ao5 !== null ? `${stats.ao5.toFixed(3)}s` : '--'}
                </span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Current Ao12</span>
                <span className="text-base font-mono font-bold text-white">
                  {stats.ao12 !== null ? `${stats.ao12.toFixed(3)}s` : '--'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Solves History Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
          <div className="flex items-center gap-2">
            <TrendingDown size={16} className="text-cyan-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Lịch sử các lần giải gần đây ({solves.length})
            </h3>
          </div>
          {solves.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center gap-1"
            >
              <Trash2 size={13} /> Xóa lịch sử
            </button>
          )}
        </div>

        {solves.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            Chưa có lần giải nào được ghi lại. Hãy bấm giờ lần đầu tiên!
          </div>
        ) : (
          <div className="overflow-x-auto max-h-60 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800/80">
                  <th className="py-2 px-3 font-semibold">#</th>
                  <th className="py-2 px-3 font-semibold">Tổng thời gian</th>
                  <th className="py-2 px-3 font-semibold">Cross</th>
                  <th className="py-2 px-3 font-semibold">F2L</th>
                  <th className="py-2 px-3 font-semibold">OLL</th>
                  <th className="py-2 px-3 font-semibold">PLL</th>
                  <th className="py-2 px-3 font-semibold">Scramble</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {solves.slice(0, 50).map((s, idx) => (
                  <tr key={s.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-2.5 px-3 text-slate-500 font-mono">
                      #{solves.length - idx}
                    </td>
                    <td
                      className={`py-2.5 px-3 font-mono font-bold ${
                        s.totalTime < 15.0 ? 'text-emerald-400' : 'text-slate-100'
                      }`}
                    >
                      {s.totalTime.toFixed(3)}s
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-400">
                      {s.splits?.cross ? `${s.splits.cross.toFixed(2)}s` : '--'}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-400">
                      {s.splits?.f2l ? `${s.splits.f2l.toFixed(2)}s` : '--'}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-400">
                      {s.splits?.oll ? `${s.splits.oll.toFixed(2)}s` : '--'}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-400">
                      {s.splits?.pll ? `${s.splits.pll.toFixed(2)}s` : '--'}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-500 truncate max-w-xs">
                      {s.scramble}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
