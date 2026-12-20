import { useState, useEffect, useRef, type FC } from 'react';
import {
  Boxes,
  Play,
  Pause,
  RotateCcw,
  StepBack,
  StepForward,
  Copy,
  CheckCheck,
  Sparkles,
  Gamepad2,
  Timer,
  BookOpen,
  Layers,
  Check,
  Eye,
  EyeOff,
  Trash2,
  Split,
  Undo2,
  Shuffle,
  LayoutGrid,
  List,
  ArrowRight,
  ShieldAlert,
  Trophy,
  FastForward,
} from 'lucide-react';
import Rubik3DViewer, {
  type Rubik3DViewerHandle,
  type SupportedPuzzleId,
} from '../Rubik3DViewer';
import { PuzzleEmblemIcon, PuzzleCaseDiagram } from '../MultiPuzzleDiagram';
import {
  PUZZLE_CATALOG,
  PUZZLE_CATEGORIES,
  type PuzzleCatalogItem,
  type PuzzleCategory,
  type PuzzleTrainingCase,
} from '../../data/puzzles';
import {
  invertPuzzleAlg,
  generatePuzzleScramble,
  getMultiPuzzleSolves,
  saveMultiPuzzleSolve,
  clearMultiPuzzleSolves,
  computeMultiPuzzleStats,
  type MultiPuzzleSolveRecord,
} from '../../utils/multiPuzzleScrambler';
import { getStoredLearningMap, saveCaseLearningState } from '../../utils/storage';
import type { LearningState } from '../../types/cfop';
import { useCubeSettings } from '../../context/CubeSettingsContext';
import { sound } from '../../utils/audio';

export type HubSectionMode = 'catalog' | 'cases' | 'simulator' | 'timer';

interface MultiRubikHubProps {
  initialMode?: HubSectionMode;
  onJumpTo3x3Module?: (tab: 'cross' | 'f2l' | 'ollpll' | 'timer') => void;
}

const CUBIC_PUZZLES: SupportedPuzzleId[] = ['2x2x2', '3x3x3', '4x4x4', '5x5x5'];

export const MultiRubikHub: FC<MultiRubikHubProps> = ({
  initialMode = 'catalog',
  onJumpTo3x3Module,
}) => {
  const { bottomColor, getSetupWithBottomColor } = useCubeSettings();

  const [mode, setMode] = useState<HubSectionMode>(initialMode);
  const [categoryFilter, setCategoryFilter] = useState<PuzzleCategory | 'all'>('all');
  const [activePuzzleId, setActivePuzzleId] = useState<SupportedPuzzleId>('2x2x2');

  const activePuzzle: PuzzleCatalogItem =
    PUZZLE_CATALOG.find((p) => p.id === activePuzzleId) || PUZZLE_CATALOG[0];

  // ===========================================================================
  // SUB-MODE 1: CASE LIBRARY & CUSTOM DRILL STATES
  // ===========================================================================
  const [selectedGroup, setSelectedGroup] = useState<string>('Tất cả');
  const [selectedCase, setSelectedCase] = useState<PuzzleTrainingCase>(activePuzzle.cases[0]);
  const [caseListView, setCaseListView] = useState<'list' | 'grid'>('list');
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [isPlayingCase, setIsPlayingCase] = useState<boolean>(false);
  const [copiedCaseSetup, setCopiedCaseSetup] = useState<boolean>(false);
  const [caseVisFormat, setCaseVisFormat] = useState<'auto' | '2D'>(activePuzzle.defaultVisualization);
  const [learningMap, setLearningMap] = useState<Record<string, LearningState>>(() =>
    getStoredLearningMap()
  );

  // Drill States
  const [drillEnabled, setDrillEnabled] = useState<boolean>(false);
  const [selectedDrillIds, setSelectedDrillIds] = useState<string[]>(() =>
    activePuzzle.cases.map((c) => c.id)
  );
  const [drillRunning, setDrillRunning] = useState<boolean>(false);
  const [drillElapsed, setDrillElapsed] = useState<number>(0);
  const [showDrillAlg, setShowDrillAlg] = useState<boolean>(false);
  const [drillCount, setDrillCount] = useState<number>(0);
  const [drillBest, setDrillBest] = useState<number | null>(null);

  const caseViewerRef = useRef<Rubik3DViewerHandle | null>(null);
  const drillIntervalRef = useRef<number | null>(null);
  const drillStartRef = useRef<number>(0);

  // ===========================================================================
  // SUB-MODE 2: INTERACTIVE 3D/2D SANDBOX SIMULATOR STATES
  // ===========================================================================
  const [sandboxSetup, setSandboxSetup] = useState<string>('');
  const [sandboxMoves, setSandboxMoves] = useState<string[]>([]);
  const [customAlgInput, setCustomAlgInput] = useState<string>('');
  const [sandboxVis, setSandboxVis] = useState<'auto' | '2D'>(activePuzzle.defaultVisualization);
  const [sandboxResetTick, setSandboxResetTick] = useState<number>(0);

  const sandboxViewerRef = useRef<Rubik3DViewerHandle | null>(null);

  // ===========================================================================
  // SUB-MODE 3: WCA SCRAMBLE + MULTI-PHASE SPLIT TIMER STATES
  // ===========================================================================
  const [scramble, setScramble] = useState<string>(() => generatePuzzleScramble(activePuzzle.id));
  const [solves, setSolves] = useState<MultiPuzzleSolveRecord[]>(() =>
    getMultiPuzzleSolves(activePuzzle.id)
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

  // Select puzzle & reset puzzle-dependent state cleanly in event handler
  const selectPuzzle = (puzzleId: SupportedPuzzleId) => {
    setActivePuzzleId(puzzleId);
    const p = PUZZLE_CATALOG.find((item) => item.id === puzzleId) || PUZZLE_CATALOG[0];
    setSelectedGroup('Tất cả');
    setSelectedCase(p.cases[0]);
    setSelectedDrillIds(p.cases.map((c) => c.id));
    setIsPlayingCase(false);
    setCaseVisFormat(p.defaultVisualization);
    setSandboxVis(p.defaultVisualization);
    setSandboxSetup('');
    setSandboxMoves([]);
    setCustomAlgInput(p.cases[0]?.alg || '');
    setSandboxResetTick((t) => t + 1);
    setScramble(generatePuzzleScramble(p.id));
    setSolves(getMultiPuzzleSolves(p.id));
    setTimerState('idle');
    setTimerValue(0);
    setPhaseSplits([]);
    setPhaseIndex(0);
    if (drillIntervalRef.current) clearInterval(drillIntervalRef.current);
    setDrillRunning(false);
  };

  // Helper to apply White/Yellow bottom orientation ONLY on NxN cubic puzzles
  const orientSetupForPuzzle = (puzzleId: SupportedPuzzleId, rawSetup: string): string => {
    if (CUBIC_PUZZLES.includes(puzzleId)) {
      return getSetupWithBottomColor(rawSetup);
    }
    return rawSetup;
  };

  // Select puzzle & open a specific workspace tab
  const openPuzzleWorkspace = (puzzleId: SupportedPuzzleId, targetMode: HubSectionMode) => {
    selectPuzzle(puzzleId);
    setMode(targetMode);
    sound.playSplitClick();
  };

  // Case groups for active puzzle
  const caseGroups = ['Tất cả', ...Array.from(new Set(activePuzzle.cases.map((c) => c.group)))];
  const filteredCases = activePuzzle.cases.filter(
    (c) => selectedGroup === 'Tất cả' || c.group === selectedGroup
  );

  const activeCaseSetup = invertPuzzleAlg(activePuzzle.id, selectedCase.alg);

  const handleLearningChange = (caseId: string, st: LearningState) => {
    const updated = saveCaseLearningState(`multi-${caseId}`, st);
    setLearningMap({ ...updated });
    if (st === 'mastered') sound.playCorrect();
  };

  const handleCopyCaseSetup = () => {
    navigator.clipboard.writeText(activeCaseSetup);
    setCopiedCaseSetup(true);
    sound.playSplitClick();
    setTimeout(() => setCopiedCaseSetup(false), 1800);
  };

  // Drill Start / Stop
  const startCaseDrill = () => {
    if (selectedDrillIds.length === 0) return;
    const randId = selectedDrillIds[Math.floor(Math.random() * selectedDrillIds.length)];
    const chosen = activePuzzle.cases.find((c) => c.id === randId) || activePuzzle.cases[0];
    setSelectedCase(chosen);
    setShowDrillAlg(false);
    setDrillElapsed(0);
    setDrillRunning(true);
    drillStartRef.current = performance.now();
    sound.playTimerStart();

    if (drillIntervalRef.current) clearInterval(drillIntervalRef.current);
    drillIntervalRef.current = window.setInterval(() => {
      setDrillElapsed((performance.now() - drillStartRef.current) / 1000);
    }, 10);
  };

  const stopCaseDrill = () => {
    if (!drillRunning) return;
    if (drillIntervalRef.current) clearInterval(drillIntervalRef.current);
    setDrillRunning(false);
    const finalTime = Number(((performance.now() - drillStartRef.current) / 1000).toFixed(3));
    setDrillElapsed(finalTime);
    setShowDrillAlg(true);
    sound.playTimerStop(true);
    setDrillCount((c) => c + 1);
    setDrillBest((b) => (b === null || finalTime < b ? finalTime : b));
  };

  // Sandbox handlers
  const handleSandboxMove = (mv: string) => {
    sandboxViewerRef.current?.addMove(mv);
    setSandboxMoves((prev) => [...prev, mv]);
    sound.playSplitClick();
  };

  const handleSandboxUndo = () => {
    if (sandboxMoves.length === 0) return;
    const last = sandboxMoves[sandboxMoves.length - 1];
    const inv = invertPuzzleAlg(activePuzzle.id, last);
    if (inv) {
      sandboxViewerRef.current?.addMove(inv);
    }
    setSandboxMoves((prev) => prev.slice(0, -1));
    sound.playSplitClick();
  };

  const handleSandboxReset = () => {
    setSandboxSetup('');
    setSandboxMoves([]);
    setSandboxResetTick((t) => t + 1);
    sound.playSplitClick();
  };

  const handleSandboxScramble = () => {
    const scr = generatePuzzleScramble(activePuzzle.id);
    setSandboxSetup(scr);
    setSandboxMoves([]);
    setSandboxResetTick((t) => t + 1);
    sound.playSplitClick();
  };

  const handleRunCustomAlg = () => {
    if (!customAlgInput.trim()) return;
    sandboxViewerRef.current?.playAlg(customAlgInput.trim());
    sound.playSplitClick();
  };

  const finishTimerSolve = (finalSplits?: number[]) => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    const total = Number(((performance.now() - timerStartRef.current) / 1000).toFixed(3));
    setTimerValue(total);
    setTimerState('stopped');

    const metTarget = total <= activePuzzle.targetSeconds;
    sound.playTimerStop(metTarget);

    const updated = saveMultiPuzzleSolve({
      id: `${activePuzzle.id}-${Date.now()}`,
      puzzleId: activePuzzle.id,
      timestamp: Date.now(),
      totalTime: total,
      splits: finalSplits || (splitEnabled ? phaseSplits : undefined),
      scramble,
    });
    setSolves(updated);
    setScramble(generatePuzzleScramble(activePuzzle.id));
  };

  const beginTimerSolve = () => {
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

  const advanceTimerPhase = () => {
    const now = performance.now();
    const dur = Number(((now - lastPhaseRef.current) / 1000).toFixed(3));
    lastPhaseRef.current = now;
    sound.playSplitClick();

    const nextSplits = [...phaseSplits, dur];
    setPhaseSplits(nextSplits);

    if (phaseIndex + 1 >= activePuzzle.splitPhases.length) {
      finishTimerSolve(nextSplits);
    } else {
      setPhaseIndex(phaseIndex + 1);
    }
  };

  // Timer keyboard Spacebar controls when in 'timer' or 'cases' drill mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (mode === 'cases' && drillEnabled && e.code === 'Space') {
        e.preventDefault();
        if (!drillRunning) startCaseDrill();
        else stopCaseDrill();
        return;
      }

      if (mode === 'timer' && e.code === 'Space') {
        e.preventDefault();
        if (e.repeat) return;

        if (timerState === 'running') {
          if (splitEnabled && activePuzzle.splitPhases.length > 1) {
            advanceTimerPhase();
          } else {
            finishTimerSolve();
          }
        } else if (timerState === 'idle' || timerState === 'stopped') {
          setTimerState('holding');
          if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
          holdTimeoutRef.current = window.setTimeout(() => {
            setTimerState('ready');
            sound.playTimerReady();
          }, 280);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (mode !== 'timer' || e.code !== 'Space') return;
      e.preventDefault();
      if (timerState === 'holding') {
        if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
        setTimerState('idle');
      } else if (timerState === 'ready') {
        beginTimerSolve();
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
      if (drillIntervalRef.current) clearInterval(drillIntervalRef.current);
      if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  const stats = computeMultiPuzzleStats(solves);

  return (
    <div className="space-y-6">
      {/* Top Hero Header & Main Mode Switcher */}
      <div className="bg-gradient-to-r from-indigo-950/70 via-slate-900 to-cyan-950/60 border border-cyan-800/40 p-5 rounded-2xl flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              HỆ SINH THÁI 13 LOẠI RUBIK (BIG CUBE TỚI 5x5x5)
            </span>
            <span className="text-xs text-slate-400">
              Danh Mục &bull; Nhận Diện Trường Hợp &bull; Mô Phỏng 3D/2D &bull; Bấm Giờ Chia Chặng
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-white mt-1">
            Danh Mục Các Loại Rubik, Mô Phỏng &amp; Luyện Tập Toàn Diện
          </h2>
          <p className="text-sm text-slate-400">
            Bao trọn nhóm lập phương chuẩn &amp; Big Cube (2x2x2 → 5x5x5), nhóm biến thể WCA chính thức
            (Pyraminx, Megaminx, Skewb, Square-1, Clock) và các biến thể mở rộng (FTO, Kilominx, Redi, Master Pyraminx).
          </p>
        </div>

        {/* 4 Workspace Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/90 p-1.5 rounded-xl border border-slate-800 text-xs font-bold shrink-0">
          <button
            onClick={() => setMode('catalog')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              mode === 'catalog'
                ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Boxes size={14} /> Danh Mục (13 Loại)
          </button>
          <button
            onClick={() => setMode('cases')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              mode === 'cases'
                ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen size={14} /> Trường Hợp &amp; Drill
          </button>
          <button
            onClick={() => setMode('simulator')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              mode === 'simulator'
                ? 'bg-purple-500 text-white shadow-md shadow-purple-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Gamepad2 size={14} /> Mô Phỏng Tự Xoay
          </button>
          <button
            onClick={() => setMode('timer')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              mode === 'timer'
                ? 'bg-amber-400 text-black shadow-md shadow-amber-400/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Timer size={14} /> Bấm Giờ WCA
          </button>
        </div>
      </div>

      {/* Persistent Quick Puzzle Selector Bar (when inside Cases / Simulator / Timer) */}
      {mode !== 'catalog' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 shadow-lg space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Chọn nhanh loại Rubik đang mô phỏng &amp; luyện tập:
            </span>
            <span className="text-xs text-cyan-400 font-semibold">
              Đang chọn: {activePuzzle.name} ({activePuzzle.targetBenchmark})
            </span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {PUZZLE_CATALOG.map((p) => {
              const active = p.id === activePuzzleId;
              return (
                <button
                  key={p.id}
                  onClick={() => selectPuzzle(p.id)}
                  className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 shrink-0 transition-all ${
                    active
                      ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-md shadow-cyan-950/50'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <PuzzleEmblemIcon puzzleId={p.id} size={22} />
                  <span>{p.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE 1: COMPLETE RUBIK CATALOG (BIG CUBES CAPPED AT 5x5x5)            */}
      {/* ===================================================================== */}
      {mode === 'catalog' && (
        <div className="space-y-6">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setCategoryFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  categoryFilter === 'all'
                    ? 'bg-cyan-500 text-black shadow'
                    : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                Tất cả 13 Loại Rubik
              </button>
              {PUZZLE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    categoryFilter === cat.id
                      ? 'bg-cyan-500 text-black shadow'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {cat.title.replace(/^\d+\.\s*/, '')}
                </button>
              ))}
            </div>
            <span className="text-xs text-emerald-400 font-semibold">
              ✓ Big Cube giới hạn gọn tới 5x5x5 đúng trọng tâm kỹ thuật
            </span>
          </div>

          {/* Grouped Sections */}
          {PUZZLE_CATEGORIES.filter(
            (cat) => categoryFilter === 'all' || cat.id === categoryFilter
          ).map((cat) => {
            const items = PUZZLE_CATALOG.filter((p) => p.category === cat.id);
            return (
              <section key={cat.id} className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <div>
                    <h3 className="text-base md:text-lg font-extrabold text-white">{cat.title}</h3>
                    <p className="text-xs text-slate-400">{cat.subtitle}</p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-cyan-400 self-start sm:self-auto">
                    {items.length} Khối
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {items.map((p) => (
                    <div
                      key={p.id}
                      className="bg-slate-900/85 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xl transition-all"
                    >
                      <div className="space-y-3">
                        {/* Card Top Header */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3.5">
                            <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 shadow-inner">
                              <PuzzleEmblemIcon puzzleId={p.id} size={54} />
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                                    p.isWcaOfficial
                                      ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                                      : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                                  }`}
                                >
                                  {p.isWcaOfficial ? `WCA Official (${p.wcaCode})` : 'Biến Thể Mở Rộng'}
                                </span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                  Mục tiêu: {p.targetBenchmark}
                                </span>
                              </div>
                              <h4 className="text-base font-extrabold text-white mt-1">{p.name}</h4>
                              <p className="text-xs text-slate-400">{p.vietnameseTitle}</p>
                            </div>
                          </div>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-slate-300 leading-relaxed">{p.description}</p>

                        {/* Technical Specs Mini Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                          <div className="bg-slate-950/80 border border-slate-800/80 p-2.5 rounded-xl">
                            <span className="text-slate-500 font-bold block uppercase text-[10px]">
                              Cấu trúc phần tử:
                            </span>
                            <span className="text-slate-200 font-medium">{p.piecesSummary}</span>
                          </div>
                          <div className="bg-slate-950/80 border border-slate-800/80 p-2.5 rounded-xl">
                            <span className="text-slate-500 font-bold block uppercase text-[10px]">
                              Phương pháp tối ưu:
                            </span>
                            <span className="text-cyan-300 font-semibold">{p.primaryMethod}</span>
                          </div>
                        </div>

                        {/* Parity Indicator */}
                        <div
                          className={`px-3 py-1.5 rounded-xl border text-[11px] flex items-center gap-2 ${
                            p.hasParity
                              ? 'bg-amber-950/30 border-amber-500/30 text-amber-300'
                              : 'bg-slate-950/50 border-slate-800 text-slate-400'
                          }`}
                        >
                          <ShieldAlert size={13} className={p.hasParity ? 'text-amber-400 shrink-0' : 'text-slate-500 shrink-0'} />
                          <span>
                            <strong>Đặc tính Parity:</strong> {p.parityNote}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-2 pt-2 border-t border-slate-800/80">
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            onClick={() => openPuzzleWorkspace(p.id, 'cases')}
                            className="py-2 px-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center justify-center gap-1 shadow-md shadow-emerald-500/15 transition-all"
                          >
                            <BookOpen size={13} /> {p.cases.length} Cases
                          </button>
                          <button
                            onClick={() => openPuzzleWorkspace(p.id, 'simulator')}
                            className="py-2 px-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-md shadow-purple-500/15 transition-all"
                          >
                            <Gamepad2 size={13} /> Mô phỏng
                          </button>
                          <button
                            onClick={() => openPuzzleWorkspace(p.id, 'timer')}
                            className="py-2 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-bold text-xs flex items-center justify-center gap-1 transition-all"
                          >
                            <Timer size={13} /> Bấm giờ
                          </button>
                        </div>

                        {p.id === '3x3x3' && onJumpTo3x3Module && (
                          <div className="flex flex-wrap items-center justify-between gap-1.5 bg-cyan-950/30 border border-cyan-500/30 px-3 py-1.5 rounded-xl text-[11px]">
                            <span className="text-cyan-300 font-bold">Chuyên sâu Sub-15 CFOP:</span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                onClick={() => onJumpTo3x3Module('cross')}
                                className="underline text-slate-200 hover:text-cyan-300 font-semibold"
                              >
                                Cross
                              </button>
                              <span>•</span>
                              <button
                                onClick={() => onJumpTo3x3Module('f2l')}
                                className="underline text-emerald-300 hover:text-emerald-200 font-semibold"
                              >
                                41 F2L
                              </button>
                              <span>•</span>
                              <button
                                onClick={() => onJumpTo3x3Module('ollpll')}
                                className="underline text-amber-300 hover:text-amber-200 font-semibold"
                              >
                                57 OLL &amp; 21 PLL
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE 2: VISUAL CASE LIBRARY & CUSTOM DRILL                            */}
      {/* ===================================================================== */}
      {mode === 'cases' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: 3D/2D Stage + Setup Scramble + Drill */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-1 shrink-0">
                    <PuzzleCaseDiagram visual={selectedCase.visual} size={56} />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-emerald-400 uppercase">
                      {activePuzzle.shortName} &bull; {selectedCase.group}
                    </span>
                    <h3 className="text-lg font-bold text-white">{selectedCase.name}</h3>
                  </div>
                </div>

                {/* 3D vs 2D Toggle */}
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                  <button
                    onClick={() => setCaseVisFormat('auto')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      caseVisFormat === 'auto'
                        ? 'bg-cyan-500 text-black'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    3D Chuẩn
                  </button>
                  <button
                    onClick={() => setCaseVisFormat('2D')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      caseVisFormat === '2D'
                        ? 'bg-cyan-500 text-black'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    2D Net
                  </button>
                </div>
              </div>

              {/* 3D / 2D TwistyPlayer Viewport */}
              <div className="min-h-[300px] bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-center overflow-hidden">
                <Rubik3DViewer
                  ref={caseViewerRef}
                  key={`case-${activePuzzle.id}-${selectedCase.id}-${caseVisFormat}-${bottomColor}`}
                  puzzle={activePuzzle.id}
                  visualization={caseVisFormat}
                  alg={selectedCase.alg}
                  experimentalSetupAlg={orientSetupForPuzzle(activePuzzle.id, activeCaseSetup)}
                  playMode="jumpToStart"
                  tempoScale={playbackSpeed}
                  cameraLatitude={activePuzzle.cameraLatitude}
                  cameraLongitude={activePuzzle.cameraLongitude}
                  className="w-full h-[300px]"
                />
              </div>

              {/* Playback Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                <div className="flex flex-wrap items-center gap-1.5">
                  {isPlayingCase ? (
                    <button
                      onClick={() => {
                        caseViewerRef.current?.pause();
                        setIsPlayingCase(false);
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1.5"
                    >
                      <Pause size={14} /> Tạm dừng
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        caseViewerRef.current?.play();
                        setIsPlayingCase(true);
                        sound.playSplitClick();
                      }}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black flex items-center gap-1.5 shadow-md"
                    >
                      <Play size={14} /> Chạy giải (Solve)
                    </button>
                  )}

                  <button
                    onClick={() => {
                      caseViewerRef.current?.restartAndPlay();
                      setIsPlayingCase(true);
                      sound.playSplitClick();
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1"
                  >
                    <RotateCcw size={13} /> Chạy lại
                  </button>

                  <button
                    onClick={() => {
                      caseViewerRef.current?.pause();
                      setIsPlayingCase(false);
                      caseViewerRef.current?.stepBackward();
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                    title="Lùi 1 bước"
                  >
                    <StepBack size={14} />
                  </button>

                  <button
                    onClick={() => {
                      caseViewerRef.current?.pause();
                      setIsPlayingCase(false);
                      caseViewerRef.current?.stepForward();
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                    title="Tiến 1 bước"
                  >
                    <StepForward size={14} />
                  </button>

                  <button
                    onClick={() => {
                      caseViewerRef.current?.pause();
                      caseViewerRef.current?.jumpToStart();
                      setIsPlayingCase(false);
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-950/40 text-amber-300 border border-amber-700/50"
                  >
                    Reset thế
                  </button>
                </div>

                {/* Speed & Learning Status */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-xl border border-slate-800 text-xs">
                    <FastForward size={12} className="text-emerald-400" />
                    {[0.5, 1.0, 1.5].map((spd) => (
                      <button
                        key={spd}
                        onClick={() => setPlaybackSpeed(spd)}
                        className={`px-1.5 py-0.5 rounded font-mono font-bold ${
                          playbackSpeed === spd ? 'bg-emerald-500 text-black' : 'text-slate-400'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 text-xs">
                    {(['unlearned', 'learning', 'mastered'] as LearningState[]).map((st) => {
                      const cur = learningMap[`multi-${selectedCase.id}`] || 'unlearned';
                      return (
                        <button
                          key={st}
                          onClick={() => handleLearningChange(selectedCase.id, st)}
                          className={`px-2 py-1 rounded-lg font-semibold ${
                            cur === st
                              ? st === 'mastered'
                                ? 'bg-emerald-500 text-black'
                                : st === 'learning'
                                ? 'bg-amber-500 text-black'
                                : 'bg-slate-700 text-white'
                              : 'bg-slate-950 text-slate-400'
                          }`}
                        >
                          {st === 'mastered' ? '✓ Mastered' : st === 'learning' ? 'Learning' : 'New'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Setup Scramble & Formula Cards */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-emerald-500/30 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 uppercase flex items-center gap-1.5">
                    <Layers size={13} /> Setup Scramble (Tạo thế trên {activePuzzle.shortName} thật):
                  </span>
                  <button
                    onClick={handleCopyCaseSetup}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1"
                  >
                    {copiedCaseSetup ? <CheckCheck size={13} /> : <Copy size={13} />}
                    {copiedCaseSetup ? 'Đã copy!' : 'Copy'}
                  </button>
                </div>
                <p className="text-sm sm:text-base font-mono font-bold text-cyan-300 select-all">
                  {activeCaseSetup}
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase block">
                    Công thức giải chuẩn ({activePuzzle.shortName}):
                  </span>
                  <p className="text-base sm:text-lg font-mono font-bold text-emerald-400 mt-0.5">
                    {selectedCase.alg}
                  </p>
                </div>
                <div className="text-xs text-slate-300 pt-2 border-t border-slate-800/80 space-y-1">
                  <p>
                    <strong className="text-cyan-300">👁️ Nhận diện trường hợp:</strong>{' '}
                    {selectedCase.recognitionCue}
                  </p>
                  <p>
                    <strong className="text-amber-300">⚡ Mẹo thực chiến:</strong> {selectedCase.tip}
                  </p>
                </div>
              </div>
            </div>

            {/* Custom Drill Panel */}
            {drillEnabled && (
              <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
                    <Sparkles size={15} className="text-emerald-400" />
                    Phòng Drill Phản Xạ {activePuzzle.shortName} ({selectedDrillIds.length} Cases)
                  </span>
                  <span className="text-xs text-slate-400">
                    Solves: {drillCount} {drillBest !== null ? `• PB: ${drillBest.toFixed(3)}s` : ''}
                  </span>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center">
                  <div
                    className={`text-5xl font-mono font-black ${
                      drillRunning ? 'text-emerald-400 animate-pulse' : 'text-white'
                    }`}
                  >
                    {drillElapsed.toFixed(3)}
                    <span className="text-xl text-slate-500 ml-1">s</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Công thức đáp án:</span>
                    <button
                      onClick={() => setShowDrillAlg(!showDrillAlg)}
                      className="text-emerald-400 font-bold flex items-center gap-1"
                    >
                      {showDrillAlg ? <EyeOff size={13} /> : <Eye size={13} />}
                      {showDrillAlg ? 'Ẩn đáp án' : 'Xem đáp án'}
                    </button>
                  </div>
                  {showDrillAlg ? (
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-sm font-bold text-emerald-400">
                      {selectedCase.alg}
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-950/40 rounded-xl border border-dashed border-slate-800 text-xs text-slate-500 text-center">
                      Đang ẩn công thức để luyện phản xạ nhớ hình khối thực tế.
                    </div>
                  )}
                </div>

                {!drillRunning ? (
                  <button
                    onClick={startCaseDrill}
                    className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm flex items-center justify-center gap-2 shadow-lg"
                  >
                    <Play size={16} /> Bắt đầu Case Ngẫu Nhiên (Spacebar)
                  </button>
                ) : (
                  <button
                    onClick={stopCaseDrill}
                    className="w-full py-3 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg"
                  >
                    <Check size={16} /> Hoàn thành Case (Spacebar)
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Visual Case List (see exact case pattern BEFORE clicking!) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase">
                  Nhóm trường hợp ({activePuzzle.shortName}):
                </span>
                <button
                  onClick={() => setDrillEnabled(!drillEnabled)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all ${
                    drillEnabled
                      ? 'bg-emerald-500 text-black border-emerald-400'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  {drillEnabled ? 'Đang Bật Drill' : 'Bật Custom Drill'}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {caseGroups.map((grp) => (
                  <button
                    key={grp}
                    onClick={() => setSelectedGroup(grp)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      selectedGroup === grp
                        ? 'bg-emerald-500 text-black font-bold'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {grp}
                  </button>
                ))}
              </div>

              {activePuzzle.id === '3x3x3' && onJumpTo3x3Module && (
                <div className="p-2.5 rounded-xl bg-cyan-950/30 border border-cyan-500/30 text-xs flex items-center justify-between">
                  <span className="text-cyan-300 font-semibold">
                    Mở bộ 41 F2L + 57 OLL + 21 PLL đầy đủ:
                  </span>
                  <button
                    onClick={() => onJumpTo3x3Module('f2l')}
                    className="px-2.5 py-1 bg-cyan-500 text-black font-bold rounded-lg flex items-center gap-1 shrink-0"
                  >
                    41 F2L <ArrowRight size={12} />
                  </button>
                </div>
              )}
            </div>

            {/* Visual Case List / Grid */}
            <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 shadow-xl max-h-[620px] overflow-y-auto space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800 font-medium">
                <span>
                  Danh sách ({filteredCases.length} trường hợp — Có hình nhận diện trực tiếp)
                </span>
                <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800">
                  <button
                    onClick={() => setCaseListView('list')}
                    className={`p-1 rounded-md ${
                      caseListView === 'list' ? 'bg-emerald-500 text-black' : 'text-slate-400'
                    }`}
                    title="Danh sách chi tiết kèm hình"
                  >
                    <List size={13} />
                  </button>
                  <button
                    onClick={() => setCaseListView('grid')}
                    className={`p-1 rounded-md ${
                      caseListView === 'grid' ? 'bg-emerald-500 text-black' : 'text-slate-400'
                    }`}
                    title="Lưới hình ảnh lớn"
                  >
                    <LayoutGrid size={13} />
                  </button>
                </div>
              </div>

              {caseListView === 'list' ? (
                <div className="space-y-2">
                  {filteredCases.map((c, idx) => {
                    const isSelected = selectedCase.id === c.id;
                    const status = learningMap[`multi-${c.id}`] || 'unlearned';
                    const checked = selectedDrillIds.includes(c.id);

                    return (
                      <div
                        key={c.id}
                        onClick={() => {
                          setSelectedCase(c);
                          setIsPlayingCase(false);
                        }}
                        className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-2.5 ${
                          isSelected
                            ? 'bg-emerald-950/40 border-emerald-500/80 shadow-md'
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          {drillEnabled && (
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                e.stopPropagation();
                                setSelectedDrillIds(
                                  checked
                                    ? selectedDrillIds.filter((id) => id !== c.id)
                                    : [...selectedDrillIds, c.id]
                                );
                              }}
                              className="w-4 h-4 accent-emerald-500 rounded cursor-pointer shrink-0"
                            />
                          )}

                          {/* Immediate Case Visual Preview! */}
                          <div className="relative w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                            <PuzzleCaseDiagram visual={c.visual} size={58} />
                            <span className="absolute -top-1.5 -left-1.5 px-1.5 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[10px] font-extrabold text-white leading-none">
                              #{idx + 1}
                            </span>
                          </div>

                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{c.name}</div>
                            <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                              {c.recognitionCue}
                            </div>
                            <div className="text-[11px] font-mono text-emerald-400 truncate mt-0.5">
                              {c.alg}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            status === 'mastered'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : status === 'learning'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {status === 'mastered'
                            ? 'Mastered'
                            : status === 'learning'
                            ? 'Learning'
                            : 'New'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {filteredCases.map((c, idx) => {
                    const isSelected = selectedCase.id === c.id;
                    return (
                      <div
                        key={c.id}
                        onClick={() => {
                          setSelectedCase(c);
                          setIsPlayingCase(false);
                        }}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col items-center text-center ${
                          isSelected
                            ? 'bg-emerald-950/40 border-emerald-400 shadow-md'
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="w-full flex items-center justify-between text-[10px] text-slate-400 mb-1">
                          <span className="font-bold text-white">#{idx + 1}</span>
                          <span className="truncate max-w-[110px]">{c.group}</span>
                        </div>
                        <PuzzleCaseDiagram visual={c.visual} size={74} />
                        <div className="text-xs font-bold text-white line-clamp-1 mt-1">
                          {c.name}
                        </div>
                        <div className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">
                          {c.recognitionCue}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE 3: INTERACTIVE 3D/2D FREE-PLAY SANDBOX SIMULATOR                 */}
      {/* ===================================================================== */}
      {mode === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Big Interactive 3D/2D Simulator Canvas */}
          <div className="lg:col-span-7 bg-slate-900/85 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <PuzzleEmblemIcon puzzleId={activePuzzle.id} size={36} />
                <div>
                  <span className="text-xs font-bold text-purple-400 uppercase block">
                    Phòng Mô Phỏng Tương Tác Trực Tiếp
                  </span>
                  <h3 className="text-lg font-bold text-white">{activePuzzle.name}</h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                  <button
                    onClick={() => setSandboxVis('auto')}
                    className={`px-2.5 py-1 rounded-lg font-bold ${
                      sandboxVis === 'auto' ? 'bg-purple-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    3D Tương Tác
                  </button>
                  <button
                    onClick={() => setSandboxVis('2D')}
                    className={`px-2.5 py-1 rounded-lg font-bold ${
                      sandboxVis === '2D' ? 'bg-purple-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    2D Trải Phẳng
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive TwistyPlayer with Drag & Bottom Control Bar */}
            <div className="min-h-[360px] bg-slate-950/70 rounded-2xl border border-slate-800 flex items-center justify-center overflow-hidden">
              <Rubik3DViewer
                ref={sandboxViewerRef}
                key={`sandbox-${activePuzzle.id}-${sandboxVis}-${sandboxResetTick}-${bottomColor}`}
                puzzle={activePuzzle.id}
                visualization={sandboxVis}
                experimentalDragInput="auto"
                experimentalMovePressInput="basic"
                experimentalSetupAlg={orientSetupForPuzzle(activePuzzle.id, sandboxSetup)}
                controlPanel="bottom-row"
                cameraLatitude={activePuzzle.cameraLatitude}
                cameraLongitude={activePuzzle.cameraLongitude}
                className="w-full h-[360px]"
              />
            </div>

            {/* Quick Sandbox Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleSandboxScramble}
                  className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md"
                >
                  <Shuffle size={14} /> Trộn Scramble Chuẩn
                </button>
                <button
                  onClick={handleSandboxUndo}
                  disabled={sandboxMoves.length === 0}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-bold flex items-center gap-1.5 border border-slate-700"
                >
                  <Undo2 size={14} /> Hoàn tác ({sandboxMoves.length})
                </button>
                <button
                  onClick={handleSandboxReset}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 text-xs font-bold flex items-center gap-1.5 border border-slate-700"
                >
                  <RotateCcw size={14} /> Về Đã Giải (Reset)
                </button>
              </div>
              <span className="text-[11px] text-slate-400">
                Mẹo: Kéo chuột xoay góc nhìn 3D hoặc bấm bảng nút ký hiệu bên phải.
              </span>
            </div>
          </div>

          {/* Right: Dedicated Puzzle Move Pad & Custom Formula Runner */}
          <div className="lg:col-span-5 space-y-4">
            {/* Interactive Move Pad */}
            <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div>
                <span className="text-xs font-bold text-purple-400 uppercase tracking-wider block">
                  Bảng Điều Khiển Xoay ({activePuzzle.shortName})
                </span>
                <p className="text-xs text-slate-400 mt-0.5">
                  Bấm từng nút để xoay lớp tương ứng theo thời gian thực trên mô hình.
                </p>
              </div>

              <div className="space-y-3">
                {activePuzzle.movePad.map((grp) => (
                  <div key={grp.label} className="space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-400 block">{grp.label}:</span>
                    <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5">
                      {grp.moves.map((mv) => (
                        <button
                          key={mv}
                          onClick={() => handleSandboxMove(mv)}
                          className="py-2 px-1.5 rounded-lg bg-slate-950 hover:bg-purple-500/25 border border-slate-800 hover:border-purple-400 text-xs font-mono font-bold text-white transition-all active:scale-95"
                        >
                          {mv}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Executed Moves Tape */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-bold">Lịch sử bước xoay vừa bấm ({sandboxMoves.length}):</span>
                  {sandboxMoves.length > 0 && (
                    <button
                      onClick={() => setSandboxMoves([])}
                      className="text-slate-400 hover:text-white underline"
                    >
                      Xóa chữ
                    </button>
                  )}
                </div>
                <p className="text-xs font-mono text-cyan-300 break-words min-h-[20px]">
                  {sandboxMoves.length > 0 ? sandboxMoves.join(' ') : 'Chưa có bước xoay thủ công...'}
                </p>
              </div>
            </div>

            {/* Custom Algorithm Simulator Box */}
            <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">
                Chạy Thử Công Thức Bất Kỳ Trên {activePuzzle.shortName}
              </span>
              <input
                type="text"
                value={customAlgInput}
                onChange={(e) => setCustomAlgInput(e.target.value)}
                placeholder="Nhập chuỗi ký hiệu để chạy mô phỏng..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 outline-none font-mono text-xs text-white"
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={handleRunCustomAlg}
                  className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Play size={14} /> Chạy Công Thức
                </button>
                <button
                  onClick={() =>
                    setCustomAlgInput(invertPuzzleAlg(activePuzzle.id, customAlgInput))
                  }
                  className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700"
                  title="Đảo ngược chuỗi công thức đang nhập"
                >
                  Đảo ngược (Invert)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE 4: WCA SCRAMBLE + MULTI-PHASE SPLIT PRACTICE TIMER               */}
      {/* ===================================================================== */}
      {mode === 'timer' && (
        <div className="space-y-6">
          {/* Scramble Banner */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl flex items-center justify-between gap-3 shadow-lg">
            <div className="min-w-0">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                Scramble Chuẩn Cho {activePuzzle.name}:
              </span>
              <p className="text-sm sm:text-base font-mono font-bold text-cyan-300 mt-0.5 break-words">
                {scramble}
              </p>
            </div>
            <button
              onClick={() => setScramble(generatePuzzleScramble(activePuzzle.id))}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 shrink-0"
              title="Sinh Scramble mới"
            >
              <RotateCcw size={16} />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Big Timer & Phase Splits */}
            <div className="lg:col-span-8 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center min-h-[360px] shadow-2xl select-none">
              <div className="w-full flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-400">
                  Mục tiêu {activePuzzle.shortName}:{' '}
                  <strong className="text-emerald-400">{activePuzzle.targetBenchmark}</strong>
                </span>
                <button
                  onClick={() => setSplitEnabled(!splitEnabled)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                    splitEnabled
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  <Split size={13} /> Chia Chặng ({activePuzzle.splitPhases.length} bước){' '}
                  {splitEnabled ? 'BẬT' : 'TẮT'}
                </button>
              </div>

              {/* Status Badge */}
              <div className="mb-3 text-center">
                {timerState === 'idle' && (
                  <span className="text-xs font-semibold px-4 py-1.5 rounded-full bg-slate-800 text-slate-300">
                    Nhấn giữ Spacebar 0.3s (hoặc bấm nút Bắt đầu bên dưới)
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
                      ? `Đang giải ${activePuzzle.splitPhases[phaseIndex]?.name} (Space để chốt chặng)`
                      : 'Đang giải... (Space để dừng)'}
                  </span>
                )}
                {timerState === 'stopped' && (
                  <span
                    className={`text-xs font-bold px-4 py-1.5 rounded-full ${
                      timerValue <= activePuzzle.targetSeconds
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {timerValue <= activePuzzle.targetSeconds
                      ? `🎉 Đạt mốc mục tiêu ${activePuzzle.targetBenchmark}!`
                      : 'Đã lưu kết quả lần giải'}
                  </span>
                )}
              </div>

              {/* Giant Digits */}
              <div
                className={`text-6xl sm:text-8xl font-mono font-black tracking-tight my-2 ${
                  timerState === 'holding'
                    ? 'text-red-500'
                    : timerState === 'ready'
                    ? 'text-emerald-400'
                    : timerState === 'running'
                    ? 'text-white'
                    : timerValue > 0 && timerValue <= activePuzzle.targetSeconds
                    ? 'text-cyan-300'
                    : 'text-slate-100'
                }`}
              >
                {timerValue.toFixed(3)}
              </div>

              {/* Touch / Mouse Trigger Button for Mobile & Convenience */}
              <div className="mt-3">
                {timerState !== 'running' ? (
                  <button
                    onClick={beginTimerSolve}
                    className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs flex items-center gap-2 shadow-lg"
                  >
                    <Play size={14} /> Bắt đầu bấm giờ ngay
                  </button>
                ) : splitEnabled && phaseIndex + 1 < activePuzzle.splitPhases.length ? (
                  <button
                    onClick={advanceTimerPhase}
                    className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs flex items-center gap-2 shadow-lg"
                  >
                    <Split size={14} /> Chốt chặng: {activePuzzle.splitPhases[phaseIndex]?.name}
                  </button>
                ) : (
                  <button
                    onClick={() =>
                      splitEnabled ? advanceTimerPhase() : finishTimerSolve()
                    }
                    className="px-6 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold text-xs flex items-center gap-2 shadow-lg"
                  >
                    <Check size={14} /> Hoàn thành bài giải
                  </button>
                )}
              </div>

              {/* Method Split Cards */}
              {splitEnabled && (
                <div
                  className="w-full grid gap-2 mt-6"
                  style={{
                    gridTemplateColumns: `repeat(${activePuzzle.splitPhases.length}, minmax(0, 1fr))`,
                  }}
                >
                  {activePuzzle.splitPhases.map((ph, idx) => {
                    const val = phaseSplits[idx];
                    const targetSec = Number(
                      (activePuzzle.targetSeconds * ph.targetRatio).toFixed(1)
                    );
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
                        <span className="text-[9px] text-slate-500 block">
                          Chuẩn: {targetSec}s
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right: Live Scramble Preview & Per-Puzzle Stats */}
            <div className="lg:col-span-4 space-y-4">
              {/* Scramble 3D/2D State Preview */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
                <span className="text-xs font-bold text-slate-400 uppercase block mb-2">
                  Hình kiểm tra trạng thái Scramble ({activePuzzle.shortName}):
                </span>
                <div className="h-48 bg-slate-950/70 rounded-xl border border-slate-800 overflow-hidden">
                  <Rubik3DViewer
                    key={`scr-prev-${activePuzzle.id}-${scramble}-${bottomColor}`}
                    puzzle={activePuzzle.id}
                    visualization={activePuzzle.defaultVisualization}
                    experimentalSetupAlg={orientSetupForPuzzle(activePuzzle.id, scramble)}
                    cameraLatitude={activePuzzle.cameraLatitude}
                    cameraLongitude={activePuzzle.cameraLongitude}
                    className="w-full h-full"
                  />
                </div>
              </div>

              {/* Per-Puzzle Stats */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400 uppercase flex items-center gap-1.5">
                    <Trophy size={14} /> Thành tích {activePuzzle.shortName} ({stats.count})
                  </span>
                  {solves.length > 0 && (
                    <button
                      onClick={() => {
                        clearMultiPuzzleSolves(activePuzzle.id);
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
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Best Single
                    </span>
                    <span className="text-base font-mono font-bold text-emerald-400">
                      {stats.best !== null ? `${stats.best.toFixed(3)}s` : '--'}
                    </span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Session Mean
                    </span>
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
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiRubikHub;
