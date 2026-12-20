import { useState, useEffect, useRef, type FC } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  RotateCcw,
  Split,
  Play,
  Check,
  Trophy,
  Trash2,
  BookOpen,
  Gamepad2,
} from 'lucide-react';
import { getPuzzleById, getCategoryMeta } from '../data/cubes';
import Rubik3DViewer from '../components/Rubik3DViewer';
import { PuzzleEmblemIcon } from '../components/MultiPuzzleDiagram';
import { Breadcrumb } from '../components/Breadcrumb';
import {
  generatePuzzleScramble,
  getMultiPuzzleSolves,
  saveMultiPuzzleSolve,
  clearMultiPuzzleSolves,
  computeMultiPuzzleStats,
  type MultiPuzzleSolveRecord,
} from '../utils/multiPuzzleScrambler';
import { useCubeSettings } from '../context/CubeSettingsContext';
import { sound } from '../utils/audio';
import { NotFoundPage } from './NotFoundPage';

const CUBIC_IDS = ['2x2x2', '3x3x3', '4x4x4', '5x5x5'];

export const CubeTimerPage: FC = () => {
  const { cubeId } = useParams<{ cubeId: string }>();
  const cube = getPuzzleById(cubeId);
  const { bottomColor, getSetupWithBottomColor } = useCubeSettings();

  const [scramble, setScramble] = useState<string>(() =>
    cube ? generatePuzzleScramble(cube.id) : ''
  );
  const [solves, setSolves] = useState<MultiPuzzleSolveRecord[]>(() =>
    cube ? getMultiPuzzleSolves(cube.id) : []
  );
  const [splitEnabled, setSplitEnabled] = useState<boolean>(true);
  const [timerState, setTimerState] = useState<'idle' | 'holding' | 'ready' | 'running' | 'stopped'>(
    'idle'
  );
  const [timerValue, setTimerValue] = useState<number>(0);
  const [phaseSplits, setPhaseSplits] = useState<number[]>([]);
  const [phaseIndex, setPhaseIndex] = useState<number>(0);

  const holdTimeoutRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const timerStartRef = useRef<number>(0);
  const lastPhaseRef = useRef<number>(0);

  const finishSolve = (finalSplits?: number[]) => {
    if (!cube) return;
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    const total = Number(((performance.now() - timerStartRef.current) / 1000).toFixed(3));
    setTimerValue(total);
    setTimerState('stopped');

    sound.playTimerStop(total <= cube.targetSeconds);

    const updated = saveMultiPuzzleSolve({
      id: `${cube.id}-${Date.now()}`,
      puzzleId: cube.id,
      timestamp: Date.now(),
      totalTime: total,
      splits: finalSplits || (splitEnabled ? phaseSplits : undefined),
      scramble,
    });
    setSolves(updated);
    setScramble(generatePuzzleScramble(cube.id));
  };

  const startSolve = () => {
    sound.playTimerStart();
    setTimerState('running');
    setTimerValue(0);
    setPhaseSplits([]);
    setPhaseIndex(0);
    timerStartRef.current = performance.now();
    lastPhaseRef.current = timerStartRef.current;

    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = window.setInterval(() => {
      setTimerValue((performance.now() - timerStartRef.current) / 1000);
    }, 10);
  };

  const nextSplit = () => {
    if (!cube) return;
    const now = performance.now();
    const dur = Number(((now - lastPhaseRef.current) / 1000).toFixed(3));
    lastPhaseRef.current = now;
    sound.playSplitClick();

    const nextSplits = [...phaseSplits, dur];
    setPhaseSplits(nextSplits);

    if (phaseIndex + 1 >= cube.splitPhases.length) {
      finishSolve(nextSplits);
    } else {
      setPhaseIndex(phaseIndex + 1);
    }
  };

  // Spacebar WCA timer hold & release controls
  useEffect(() => {
    if (!cube) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code !== 'Space') return;
      e.preventDefault();
      if (e.repeat) return;

      if (timerState === 'running') {
        if (splitEnabled && cube.splitPhases.length > 1) {
          nextSplit();
        } else {
          finishSolve();
        }
      } else if (timerState === 'idle' || timerState === 'stopped') {
        setTimerState('holding');
        if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
        holdTimeoutRef.current = window.setTimeout(() => {
          setTimerState('ready');
          sound.playTimerReady();
        }, 280);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      e.preventDefault();
      if (timerState === 'holding') {
        if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
        setTimerState('idle');
      } else if (timerState === 'ready') {
        startSolve();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  });

  useEffect(() => {
    return () => {
      if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  if (!cube) return <NotFoundPage />;

  const catMeta = getCategoryMeta(cube.category);
  const stats = computeMultiPuzzleStats(solves);
  const isCubic = CUBIC_IDS.includes(cube.id);

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: catMeta.shortTitle, to: '/' },
          { label: cube.shortName, to: `/cubes/${cube.id}` },
          { label: 'Bấm giờ WCA' },
        ]}
      />

      {/* Header */}
      <div className="bg-slate-900/85 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
            <PuzzleEmblemIcon puzzleId={cube.id} size={46} />
          </div>
          <div>
            <span className="text-[11px] font-extrabold text-amber-400 uppercase tracking-wider">
              WCA Scramble &amp; Split Timer ({cube.shortName})
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
              Bấm Giờ Luyện Tập {cube.name}
            </h1>
            <p className="text-xs text-slate-400">
              Mục tiêu chuẩn: <strong className="text-emerald-400">{cube.targetBenchmark}</strong> • Giữ Spacebar 0.3s hoặc bấm nút để chạy giờ.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to={`/cubes/${cube.id}/cases`}
            className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5"
          >
            <BookOpen size={14} /> Cases ({cube.cases.length})
          </Link>
          <Link
            to={`/cubes/${cube.id}/simulator`}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5"
          >
            <Gamepad2 size={14} className="text-purple-400" /> Mô phỏng
          </Link>
        </div>
      </div>

      {/* Scramble Box */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl flex items-center justify-between gap-3 shadow-lg">
        <div className="min-w-0">
          <span className="text-[11px] font-extrabold text-amber-400 uppercase tracking-wider block">
            WCA Scramble ({cube.shortName}):
          </span>
          <p className="text-sm sm:text-base font-mono font-bold text-cyan-300 mt-0.5 break-words select-all">
            {scramble}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setScramble(generatePuzzleScramble(cube.id))}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 shrink-0"
          title="Sinh Scramble mới"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      {/* Main Timer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center min-h-[370px] shadow-2xl select-none">
          <div className="w-full flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-400">
              Mục tiêu: <strong className="text-emerald-400">{cube.targetBenchmark}</strong>
            </span>
            <button
              type="button"
              onClick={() => setSplitEnabled(!splitEnabled)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                splitEnabled
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              <Split size={13} /> Chia Chặng ({cube.splitPhases.length} bước){' '}
              {splitEnabled ? 'BẬT' : 'TẮT'}
            </button>
          </div>

          <div className="mb-3 text-center">
            {timerState === 'idle' && (
              <span className="text-xs font-semibold px-4 py-1.5 rounded-full bg-slate-800 text-slate-300">
                Giữ Spacebar 0.3s (hoặc chạm nút Bắt đầu bên dưới)
              </span>
            )}
            {timerState === 'holding' && (
              <span className="text-xs font-bold px-4 py-1.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/40">
                Giữ thêm một chút...
              </span>
            )}
            {timerState === 'ready' && (
              <span className="text-xs font-bold px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-pulse">
                SẴN SÀNG! Thả Spacebar để tính giờ!
              </span>
            )}
            {timerState === 'running' && (
              <span className="text-xs font-bold px-4 py-1.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 animate-pulse">
                {splitEnabled
                  ? `Chặng ${phaseIndex + 1}/${cube.splitPhases.length}: ${cube.splitPhases[phaseIndex]?.name}`
                  : 'Đang giải... (Bấm Space để dừng)'}
              </span>
            )}
            {timerState === 'stopped' && (
              <span
                className={`text-xs font-bold px-4 py-1.5 rounded-full ${
                  timerValue <= cube.targetSeconds
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {timerValue <= cube.targetSeconds
                  ? `🎉 Đạt mốc mục tiêu ${cube.targetBenchmark}!`
                  : 'Đã lưu kết quả lần giải'}
              </span>
            )}
          </div>

          <div
            className={`text-6xl sm:text-8xl font-mono font-black tracking-tight my-2 ${
              timerState === 'holding'
                ? 'text-red-500'
                : timerState === 'ready'
                ? 'text-emerald-400'
                : timerState === 'running'
                ? 'text-white'
                : timerValue > 0 && timerValue <= cube.targetSeconds
                ? 'text-cyan-300'
                : 'text-slate-100'
            }`}
          >
            {timerValue.toFixed(3)}
          </div>

          <div className="mt-3">
            {timerState !== 'running' ? (
              <button
                type="button"
                onClick={startSolve}
                className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-lg"
              >
                <Play size={14} /> Bắt đầu bấm giờ ngay
              </button>
            ) : splitEnabled && phaseIndex + 1 < cube.splitPhases.length ? (
              <button
                type="button"
                onClick={nextSplit}
                className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-lg"
              >
                <Split size={14} /> Chốt chặng: {cube.splitPhases[phaseIndex]?.name}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => (splitEnabled ? nextSplit() : finishSolve())}
                className="px-6 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg"
              >
                <Check size={14} /> Hoàn thành bài giải
              </button>
            )}
          </div>

          {splitEnabled && (
            <div
              className="w-full grid gap-2 mt-6"
              style={{
                gridTemplateColumns: `repeat(${cube.splitPhases.length}, minmax(0, 1fr))`,
              }}
            >
              {cube.splitPhases.map((ph, idx) => {
                const val = phaseSplits[idx];
                const targetSec = Number((cube.targetSeconds * ph.targetRatio).toFixed(1));
                const isCurrent = timerState === 'running' && phaseIndex === idx;
                return (
                  <div
                    key={ph.name}
                    className={`p-2.5 rounded-xl border text-center ${
                      isCurrent
                        ? 'bg-cyan-950/60 border-cyan-400 animate-pulse'
                        : val !== undefined
                        ? 'bg-slate-950 border-slate-700'
                        : 'bg-slate-950/40 border-slate-800'
                    }`}
                  >
                    <span className="text-[10px] font-bold text-slate-400 block truncate">
                      {ph.name}
                    </span>
                    <span
                      className={`text-sm font-mono font-bold block mt-0.5 ${
                        val !== undefined
                          ? val <= targetSec
                            ? 'text-emerald-400'
                            : 'text-amber-400'
                          : 'text-slate-600'
                      }`}
                    >
                      {val !== undefined ? `${val.toFixed(2)}s` : '--'}
                    </span>
                    <span className="text-[9px] text-slate-500 block">Chuẩn: {targetSec}s</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Scramble Preview & Session Stats */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <span className="text-xs font-bold text-slate-400 uppercase block mb-2">
              Hình kiểm tra trạng thái Scramble:
            </span>
            <div className="h-48 bg-slate-950/70 rounded-xl border border-slate-800 overflow-hidden">
              <Rubik3DViewer
                key={`timer-prev-${cube.id}-${scramble}-${bottomColor}`}
                puzzle={cube.id}
                visualization={cube.defaultVisualization}
                experimentalSetupAlg={isCubic ? getSetupWithBottomColor(scramble) : scramble}
                cameraLatitude={cube.cameraLatitude}
                cameraLongitude={cube.cameraLongitude}
                className="w-full h-full"
              />
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-amber-400 uppercase flex items-center gap-1.5">
                <Trophy size={14} /> Thành tích {cube.shortName} ({stats.count})
              </span>
              {solves.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearMultiPuzzleSolves(cube.id);
                    setSolves([]);
                  }}
                  className="text-[11px] text-red-400 hover:text-red-300 flex items-center gap-1"
                >
                  <Trash2 size={12} /> Xóa
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Best Single</span>
                <span className="text-base font-mono font-bold text-emerald-400">
                  {stats.best !== null ? `${stats.best.toFixed(3)}s` : '--'}
                </span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Mean</span>
                <span className="text-base font-mono font-bold text-cyan-300">
                  {stats.mean !== null ? `${stats.mean.toFixed(3)}s` : '--'}
                </span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Ao5</span>
                <span className="text-base font-mono font-bold text-white">
                  {stats.ao5 !== null ? `${stats.ao5.toFixed(3)}s` : '--'}
                </span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Ao12</span>
                <span className="text-base font-mono font-bold text-white">
                  {stats.ao12 !== null ? `${stats.ao12.toFixed(3)}s` : '--'}
                </span>
              </div>
            </div>

            {solves.length > 0 && (
              <div className="pt-2 border-t border-slate-800 max-h-44 overflow-y-auto space-y-1">
                {solves.slice(0, 15).map((s, idx) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between text-xs px-2 py-1 rounded-lg bg-slate-950/60"
                  >
                    <span className="text-slate-500 font-mono">#{solves.length - idx}</span>
                    <span
                      className={`font-mono font-bold ${
                        s.totalTime <= cube.targetSeconds ? 'text-emerald-400' : 'text-slate-200'
                      }`}
                    >
                      {s.totalTime.toFixed(3)}s
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CubeTimerPage;
