import { useState, useEffect, useRef, type FC } from 'react';
import {
  Play,
  Pause,
  StepForward,
  StepBack,
  RotateCcw,
  Check,
  Sparkles,
  Filter,
  EyeOff,
  Eye,
  FastForward,
  Copy,
  CheckCheck,
  Shuffle,
  Layers,
  LayoutGrid,
  List,
  Search,
} from 'lucide-react';
import Rubik3DViewer, { type Rubik3DViewerHandle } from '../Rubik3DViewer';
import F2LCaseDiagram from '../F2LCaseDiagram';
import { F2L_CASES } from '../../data/f2l';
import type { F2LCase, SlotPosition, LearningState } from '../../types/cfop';
import { transformAlgForSlot } from '../../utils/algTransform';
import { invertAlgorithm, getRandomAUF, type AUFOption } from '../../utils/scrambleGenerator';
import { getStoredLearningMap, saveCaseLearningState, saveSolve } from '../../utils/storage';
import { sound } from '../../utils/audio';
import { useCubeSettings } from '../../context/CubeSettingsContext';

const F2L_GROUPS = [
  'Tất cả (41 Cases)',
  'Basic Inserts',
  'Split Pair',
  'Connected Pair',
  'Corner in Slot',
  'Edge in Slot',
  'Both in Slot',
] as const;

export const F2LTrainer: FC = () => {
  const { bottomColor, getSetupWithBottomColor } = useCubeSettings();
  const [selectedGroup, setSelectedGroup] = useState<string>('Tất cả (41 Cases)');
  const [selectedCase, setSelectedCase] = useState<F2LCase>(F2L_CASES[0]);
  const [targetSlot, setTargetSlot] = useState<SlotPosition>('FR');
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [learningMap, setLearningMap] = useState<Record<string, LearningState>>(() => getStoredLearningMap());

  // Setup Scramble AUF & Copy Feedback States
  const [caseAuf, setCaseAuf] = useState<AUFOption>('');
  const [copiedSetup, setCopiedSetup] = useState<boolean>(false);
  const [isSolving3D, setIsSolving3D] = useState<boolean>(false);
  const [caseViewMode, setCaseViewMode] = useState<'list' | 'grid'>('list');
  const [cornerStickerFilter, setCornerStickerFilter] = useState<
    'all' | 'up' | 'front' | 'right' | 'bottom'
  >('all');

  // ---------------------------------------------------------------------------
  // Custom Case Drill & Anti-Pause Mode States
  // ---------------------------------------------------------------------------
  const [drillMode, setDrillMode] = useState<boolean>(false);
  const [selectedDrillCases, setSelectedDrillCases] = useState<number[]>([1, 2, 3, 4, 5, 7, 10, 15, 23]);
  const [antiPauseEnabled, setAntiPauseEnabled] = useState<boolean>(false);
  const [isAntiPauseBlurred, setIsAntiPauseBlurred] = useState<boolean>(false);
  const [drillTimerActive, setDrillTimerActive] = useState<boolean>(false);
  const [drillTime, setDrillTime] = useState<number>(0);
  const [showDrillSolution, setShowDrillSolution] = useState<boolean>(false);
  const [drillStreak, setDrillStreak] = useState<number>(0);
  const [drillCount, setDrillCount] = useState<number>(0);
  const [bestDrillTime, setBestDrillTime] = useState<number | null>(null);

  const viewerRef = useRef<Rubik3DViewerHandle | null>(null);
  const drillTimerRef = useRef<number | null>(null);
  const drillStartRef = useRef<number>(0);
  const antiPauseTimeoutRef = useRef<number | null>(null);

  // Filtered cases (by F2L group + quick visual corner orientation matcher)
  const filteredCases = F2L_CASES.filter((c) => {
    const groupOk = selectedGroup === 'Tất cả (41 Cases)' || c.group === selectedGroup;
    if (!groupOk) return false;
    if (cornerStickerFilter === 'all') return true;
    const hint = c.recognitionHint || '';
    if (cornerStickerFilter === 'up') return hint.includes('Đáy hướng LÊN');
    if (cornerStickerFilter === 'front') return hint.includes('Đáy hướng F');
    if (cornerStickerFilter === 'right') return hint.includes('Đáy hướng R');
    if (cornerStickerFilter === 'bottom') return hint.includes('Góc ĐÃ ĐÚNG') || hint.includes('Góc ĐÚNG');
    return true;
  });

  // Calculate transformed solve algorithm for current slot
  const currentAlg = transformAlgForSlot(selectedCase.alg, targetSlot);

  // Invert algorithm to generate the real-cube Setup Scramble
  const baseSetupScramble = invertAlgorithm(currentAlg);
  const activeSetupScramble = caseAuf
    ? `${baseSetupScramble} ${caseAuf}`.trim()
    : baseSetupScramble;

  // Update learning status
  const handleStatusChange = (caseId: number, state: LearningState) => {
    const updated = saveCaseLearningState(`f2l-${caseId}`, state);
    setLearningMap({ ...updated });
    if (state === 'mastered') {
      sound.playCorrect();
    }
  };

  // Copy Setup Scramble to Clipboard
  const handleCopySetup = () => {
    navigator.clipboard.writeText(activeSetupScramble);
    setCopiedSetup(true);
    sound.playSplitClick();
    setTimeout(() => setCopiedSetup(false), 2000);
  };

  // Change / Reroll AUF for setup scramble
  const handleRerollAUF = () => {
    const newAuf = getRandomAUF();
    setCaseAuf(newAuf);
    sound.playSplitClick();
  };

  // Reset solve animation when case, slot, or bottom color changes
  useEffect(() => {
    setIsSolving3D(false);
    viewerRef.current?.pause();
    viewerRef.current?.jumpToStart();
  }, [selectedCase.id, targetSlot, bottomColor, caseAuf]);

  // 3D Playback Handlers
  const handlePlaySolve3D = () => {
    viewerRef.current?.play();
    setIsSolving3D(true);
    sound.playSplitClick();
  };

  const handlePauseSolve3D = () => {
    viewerRef.current?.pause();
    setIsSolving3D(false);
    sound.playSplitClick();
  };

  const handleReplaySolve3D = () => {
    viewerRef.current?.restartAndPlay();
    setIsSolving3D(true);
    sound.playSplitClick();
  };

  const handleStepForward3D = () => {
    viewerRef.current?.pause();
    setIsSolving3D(false);
    viewerRef.current?.stepForward();
    sound.playSplitClick();
  };

  const handleStepBackward3D = () => {
    viewerRef.current?.pause();
    setIsSolving3D(false);
    viewerRef.current?.stepBackward();
    sound.playSplitClick();
  };

  const handleResetScramble3D = () => {
    viewerRef.current?.pause();
    viewerRef.current?.jumpToStart();
    setIsSolving3D(false);
    sound.playSplitClick();
  };

  // Drill Start
  const handleStartDrill = () => {
    if (selectedDrillCases.length === 0) return;
    const randomId = selectedDrillCases[Math.floor(Math.random() * selectedDrillCases.length)];
    const randomCase = F2L_CASES.find((c) => c.id === randomId) || F2L_CASES[0];
    setSelectedCase(randomCase);
    setShowDrillSolution(false);
    setIsAntiPauseBlurred(false);
    setCaseAuf(getRandomAUF());
    setDrillTime(0);
    setDrillTimerActive(true);
    drillStartRef.current = performance.now();
    sound.playTimerStart();

    if (drillTimerRef.current) clearInterval(drillTimerRef.current);
    drillTimerRef.current = window.setInterval(() => {
      setDrillTime((performance.now() - drillStartRef.current) / 1000);
    }, 10);

    // Anti-Pause: blur cube after 0.6s to force eyes away from the current pair!
    if (antiPauseEnabled) {
      if (antiPauseTimeoutRef.current) clearTimeout(antiPauseTimeoutRef.current);
      antiPauseTimeoutRef.current = window.setTimeout(() => {
        setIsAntiPauseBlurred(true);
      }, 600);
    }
  };

  // Drill Finish
  const handleFinishDrill = () => {
    if (!drillTimerActive) return;
    if (drillTimerRef.current) clearInterval(drillTimerRef.current);
    if (antiPauseTimeoutRef.current) clearTimeout(antiPauseTimeoutRef.current);
    setDrillTimerActive(false);
    setIsAntiPauseBlurred(false);
    const final = Number(((performance.now() - drillStartRef.current) / 1000).toFixed(3));
    setDrillTime(final);
    setShowDrillSolution(true);

    const isSub15Pace = final <= 1.8; // Sub-15 split target for a single F2L pair
    sound.playTimerStop(isSub15Pace);

    setDrillCount((c) => c + 1);
    setDrillStreak((s) => (isSub15Pace ? s + 1 : s));
    setBestDrillTime((b) => (b === null || final < b ? final : b));

    saveSolve({
      id: `f2l-${Date.now()}`,
      timestamp: Date.now(),
      totalTime: final,
      splits: { f2l: final },
      scramble: activeSetupScramble,
      notes: `F2L Case #${selectedCase.id} (${targetSlot})`,
    });
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (drillTimerRef.current) clearInterval(drillTimerRef.current);
      if (antiPauseTimeoutRef.current) clearTimeout(antiPauseTimeoutRef.current);
    };
  }, []);

  // Keyboard space for drill
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (drillMode && e.code === 'Space' && (e.target as HTMLElement).tagName !== 'INPUT') {
        e.preventDefault();
        if (!drillTimerActive) {
          handleStartDrill();
        } else {
          handleFinishDrill();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drillMode, drillTimerActive, selectedDrillCases, antiPauseEnabled, activeSetupScramble, selectedCase]);

  // Bulk selection helpers
  const handleSelectAllGroup = () => {
    const groupIds = filteredCases.map((c) => c.id);
    const merged = Array.from(new Set([...selectedDrillCases, ...groupIds]));
    setSelectedDrillCases(merged);
  };

  const handleDeselectAllGroup = () => {
    const groupIds = new Set(filteredCases.map((c) => c.id));
    setSelectedDrillCases(selectedDrillCases.filter((id) => !groupIds.has(id)));
  };

  const currentStatus = learningMap[`f2l-${selectedCase.id}`] || 'unlearned';

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-800/40 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              TRỌNG TÂM SUB-15: &lt; 7.5s (50% SOLVE)
            </span>
            <span className="text-xs text-slate-400">Sinh Setup Scramble cho Rubik Thật</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white mt-1">
            F2L Thực Chiến &amp; Lookahead Trainer
          </h2>
          <p className="text-sm text-slate-400">
            Tạo thế Scramble trên khối thật, luyện Rotationless, Back-Slot Inserts và bài tập Anti-Pause
            triệt tiêu độ khựng khi tìm cặp F2L.
          </p>
        </div>

        {/* Drill Mode Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setDrillMode(!drillMode);
              setIsSolving3D(false);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all border ${
              drillMode
                ? 'bg-emerald-500 text-black border-emerald-400 shadow-lg shadow-emerald-500/25'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <Sparkles size={15} />
            {drillMode ? 'Đang Luyện Custom Cases' : 'Bật Custom Case Drill'}
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: 3D Stage, Setup Scramble Box & Details */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
            {/* Slot Switcher & Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              {/* Slot Switcher (FR, FL, BR, BL) */}
              <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                <span className="text-slate-400 px-2 font-medium">Slot cắm:</span>
                {(['FR', 'FL', 'BR', 'BL'] as SlotPosition[]).map((slot) => (
                  <button
                    key={slot}
                    onClick={() => {
                      setTargetSlot(slot);
                      setIsSolving3D(false);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      targetSlot === slot
                        ? 'bg-emerald-500 text-black shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>

              {/* Speed Slider */}
              <div className="flex items-center gap-2 bg-slate-950 p-1.5 px-3 rounded-xl border border-slate-800 text-xs text-slate-300">
                <FastForward size={14} className="text-emerald-400" />
                <span>Tốc độ: {playbackSpeed}x</span>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.25"
                  value={playbackSpeed}
                  onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                  className="w-16 accent-emerald-500 cursor-pointer"
                />
              </div>
            </div>

            {/* 3D Rubik Viewport: Syncs with Scrambled State & Solve animation */}
            <div className="relative min-h-[300px] flex items-center justify-center bg-slate-950/40 rounded-xl overflow-hidden border border-slate-800/60">
              <Rubik3DViewer
                ref={viewerRef}
                key={`${selectedCase.id}-${targetSlot}-${drillMode ? 'drill' : 'view'}-${caseAuf}-${bottomColor}`}
                alg={currentAlg}
                playMode="jumpToStart"
                experimentalSetupAlg={getSetupWithBottomColor(activeSetupScramble)}
                experimentalStickering={bottomColor === 'white' ? 'full' : 'F2L'}
                tempoScale={playbackSpeed}
                cameraLatitude={25}
                cameraLongitude={
                  targetSlot === 'BR' ? 135 : targetSlot === 'BL' ? 225 : targetSlot === 'FL' ? 315 : 45
                }
                blindMode={isAntiPauseBlurred}
                className="w-full h-[300px]"
              />

              {/* Anti-Pause Notification Overlay */}
              {isAntiPauseBlurred && (
                <div className="absolute inset-0 bg-black/75 backdrop-blur-md flex flex-col items-center justify-center p-4 text-center">
                  <EyeOff size={32} className="text-emerald-400 mb-2 animate-bounce" />
                  <div className="text-base font-bold text-white">Lookahead Trigger (Anti-Pause)</div>
                  <p className="text-xs text-slate-300 max-w-xs mt-1">
                    Đã ẩn khối sau 0.6s! Hoàn thành nốt cặp F2L bằng cảm giác cơ bắp và đưa mắt tìm kiếm
                    cặp tiếp theo.
                  </p>
                </div>
              )}
            </div>

            {/* 3D Action Controls */}
            {!drillMode && (
              <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-t border-slate-800">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {isSolving3D ? (
                    <button
                      onClick={handlePauseSolve3D}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30"
                      title="Tạm dừng chuyển động"
                    >
                      <Pause size={14} /> Tạm dừng
                    </button>
                  ) : (
                    <button
                      onClick={handlePlaySolve3D}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all bg-emerald-500 text-black shadow-md shadow-emerald-500/20 hover:bg-emerald-400"
                      title="Chạy mô phỏng giải từ thế Scramble"
                    >
                      <Play size={14} /> Chạy giải (Solve)
                    </button>
                  )}

                  <button
                    onClick={handleReplaySolve3D}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700"
                    title="Chạy lại từ đầu"
                  >
                    <RotateCcw size={13} /> Chạy lại
                  </button>

                  <button
                    onClick={handleStepBackward3D}
                    className="p-1.5 rounded-lg text-xs font-semibold transition-all bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 hover:text-white"
                    title="Lùi 1 bước"
                  >
                    <StepBack size={14} />
                  </button>

                  <button
                    onClick={handleStepForward3D}
                    className="p-1.5 rounded-lg text-xs font-semibold transition-all bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 hover:text-white"
                    title="Tiến 1 bước"
                  >
                    <StepForward size={14} />
                  </button>

                  <button
                    onClick={handleResetScramble3D}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all bg-amber-950/40 text-amber-300 border border-amber-700/50 hover:bg-amber-900/50"
                    title="Đưa khối về lại đúng thế Scramble ban đầu"
                  >
                    Reset thế
                  </button>
                </div>

                {/* Learning State Selector */}
                <div className="flex items-center gap-1 text-xs">
                  {(['unlearned', 'learning', 'mastered'] as LearningState[]).map((st) => (
                    <button
                      key={st}
                      onClick={() => handleStatusChange(selectedCase.id, st)}
                      className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                        currentStatus === st
                          ? st === 'mastered'
                            ? 'bg-emerald-500 text-black font-bold'
                            : st === 'learning'
                            ? 'bg-amber-500 text-black font-bold'
                            : 'bg-slate-700 text-white font-bold'
                          : 'text-slate-400 hover:text-slate-200 bg-slate-900'
                      }`}
                    >
                      {st === 'mastered' ? '✓ Mastered' : st === 'learning' ? 'Learning' : 'New'}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Setup Scramble Box (Tạo thế trên Rubik thật) */}
          <div className="bg-slate-900/90 border border-emerald-500/40 rounded-2xl p-5 shadow-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layers size={15} /> Setup Scramble (Tạo thế trên Rubik thật)
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleRerollAUF}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                  title="Đổi góc AUF ngẫu nhiên để luyện nhận diện đa hướng"
                >
                  <Shuffle size={13} /> {caseAuf ? `AUF: ${caseAuf}` : 'Đổi góc AUF'}
                </button>
                <button
                  onClick={handleCopySetup}
                  className="px-3 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-bold flex items-center gap-1 transition-all"
                  title="Sao chép công thức setup vào Clipboard"
                >
                  {copiedSetup ? <CheckCheck size={14} /> : <Copy size={14} />}
                  {copiedSetup ? 'Đã copy!' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <p className="text-base sm:text-lg font-mono font-bold text-cyan-300 tracking-wide select-all">
                {activeSetupScramble}
              </p>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Cầm Rubik đã giải hoàn chỉnh với <strong>mặt {bottomColor === 'white' ? 'Trắng' : 'Vàng'} ở đáy</strong>, mặt Xanh lá phía trước (F), xoay theo chuỗi trên để tạo đúng thế F2L #{selectedCase.id} vào slot {targetSlot}.
              </span>
            </div>
          </div>

          {/* Drill Mode Controller Card (When Active) */}
          {drillMode && (
            <div className="bg-slate-900/90 border border-emerald-500/40 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-emerald-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Luyện Tập F2L ({selectedDrillCases.length} Cases Đã Chọn)
                  </span>
                </div>
                {/* Anti-Pause Toggle */}
                <button
                  onClick={() => setAntiPauseEnabled(!antiPauseEnabled)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border transition-all ${
                    antiPauseEnabled
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  <EyeOff size={14} /> Anti-Pause {antiPauseEnabled ? 'BẬT (0.6s)' : 'TẮT'}
                </button>
              </div>

              {/* Timer Big Digits */}
              <div className="text-center py-2 bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div
                  className={`text-5xl font-mono font-black ${
                    drillTimerActive ? 'text-emerald-400 animate-pulse' : 'text-slate-100'
                  }`}
                >
                  {drillTime.toFixed(3)}
                  <span className="text-xl ml-1 text-slate-500 font-normal">s</span>
                </div>
                <div className="text-xs text-slate-400 mt-1 flex items-center justify-center gap-4">
                  <span>Solves: {drillCount}</span>
                  <span>Streak &lt;1.8s: {drillStreak} 🔥</span>
                  {bestDrillTime && <span>PB Session: {bestDrillTime.toFixed(3)}s</span>}
                </div>
              </div>

              {/* Solution Toggle in Drill Mode (Hidden by Default) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Công thức giải:</span>
                  <button
                    onClick={() => setShowDrillSolution(!showDrillSolution)}
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1"
                  >
                    {showDrillSolution ? <EyeOff size={14} /> : <Eye size={14} />}
                    {showDrillSolution ? 'Ẩn công thức' : 'Xem công thức giải'}
                  </button>
                </div>

                {showDrillSolution ? (
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-base font-bold text-emerald-400">
                    {currentAlg}
                  </div>
                ) : (
                  <div className="p-3 bg-slate-950/40 border border-dashed border-slate-800 rounded-xl text-center text-xs text-slate-500">
                    Công thức đang ẩn để ép người dùng tự nhớ và tự giải trên Rubik thật.
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                {!drillTimerActive ? (
                  <button
                    onClick={handleStartDrill}
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
                  >
                    <Play size={16} /> Bắt đầu Case ngẫu nhiên (Space)
                  </button>
                ) : (
                  <button
                    onClick={handleFinishDrill}
                    className="w-full py-3 bg-red-500 hover:bg-red-400 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 transition-all"
                  >
                    <Check size={16} /> Đã cắm xong slot (Space)
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Formulas & Speedcubing Insights */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 gap-3">
              <div className="flex items-center gap-3">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-1 shrink-0">
                  <F2LCaseDiagram alg={currentAlg} slot={targetSlot} size={58} />
                </div>
                <div>
                  <span className="text-xs text-emerald-400 font-semibold">{selectedCase.group}</span>
                  <h3 className="text-lg font-bold text-white">{selectedCase.name}</h3>
                  {selectedCase.recognitionHint && (
                    <span className="text-xs text-slate-400 block mt-0.5">
                      👁️ Dấu hiệu: {selectedCase.recognitionHint}
                    </span>
                  )}
                </div>
              </div>
              <span className="text-xs font-mono px-2 py-1 bg-slate-800 rounded text-slate-300 shrink-0">
                Slot: {targetSlot}
              </span>
            </div>

            {/* Formula Varieties */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  1. Công thức chuẩn (Standard):
                </span>
                <span className="text-base font-mono font-bold text-emerald-400 mt-1 block">
                  {currentAlg}
                </span>
                <span className="text-xs text-slate-500 mt-1 block">
                  Trigger: {selectedCase.triggerNotes}
                </span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">
                  2. Rotationless (Không xoay khối):
                </span>
                <span className="text-base font-mono font-bold text-cyan-300 mt-1 block">
                  {selectedCase.rotationlessAlg || currentAlg}
                </span>
                <span className="text-xs text-slate-500 mt-1 block">
                  Tránh mất 0.3s đổi góc nhìn
                </span>
              </div>
            </div>

            {selectedCase.backSlotAlg && (
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                  3. Ưu tiên Back-Slot (BR/BL):
                </span>
                <span className="text-sm font-mono font-bold text-amber-300 mt-0.5 block">
                  {selectedCase.backSlotAlg}
                </span>
                <span className="text-xs text-slate-400 mt-1 block">
                  Cắm vào các slot sau trước sẽ giữ 2 slot trước luôn trong tầm mắt, tối đa hóa Lookahead!
                </span>
              </div>
            )}

            <div className="bg-emerald-950/30 border border-emerald-800/40 p-3 rounded-xl text-xs text-slate-300">
              <strong className="text-emerald-400">⚡ Chiến thuật Sub-15:</strong> {selectedCase.sub15Tip}
            </div>
          </div>
        </div>

        {/* Right Column: Complete 41-Case Selector & Custom Drill Selector */}
        <div className="lg:col-span-5 space-y-4">
          {/* Group Filter Pills */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-medium">
              <span className="flex items-center gap-1.5">
                <Filter size={14} /> Lọc theo nhóm F2L:
              </span>
              {drillMode && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSelectAllGroup}
                    className="text-emerald-400 hover:text-emerald-300 font-bold"
                  >
                    Chọn nhóm
                  </button>
                  <span>&bull;</span>
                  <button
                    onClick={handleDeselectAllGroup}
                    className="text-slate-400 hover:text-white"
                  >
                    Bỏ chọn
                  </button>
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {F2L_GROUPS.map((grp) => (
                <button
                  key={grp}
                  onClick={() => setSelectedGroup(grp)}
                  className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                    selectedGroup === grp
                      ? 'bg-emerald-500 text-black font-bold shadow'
                      : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>

            {/* Quick Visual Recognition Filter: Match physical cube in hand! */}
            <div className="mt-3 pt-3 border-t border-slate-800/80">
              <span className="text-[11px] text-slate-400 font-semibold flex items-center gap-1.5 mb-1.5">
                <Search size={12} className="text-emerald-400" /> Tìm nhanh theo hướng màu đáy ({bottomColor === 'white' ? 'Trắng' : 'Vàng'}) của viên Góc:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: 'Tất cả hướng' },
                  { id: 'front', label: 'Hướng Trước (F)' },
                  { id: 'right', label: 'Hướng Phải (R)' },
                  { id: 'up', label: 'Hướng Lên (U)' },
                  { id: 'bottom', label: 'Đã khớp Đáy (D)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setCornerStickerFilter(opt.id as typeof cornerStickerFilter)}
                    className={`px-2 py-1 text-[11px] rounded-lg font-semibold transition-all border ${
                      cornerStickerFilter === opt.id
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cases List with Live Isometric 3D Visual Previews */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl max-h-[640px] overflow-y-auto space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-400 pb-2.5 border-b border-slate-800 font-medium gap-2">
              <span>Danh sách ({filteredCases.length} trường hợp — Nhìn hình đối chiếu ngay)</span>
              <div className="flex items-center gap-2 shrink-0">
                {drillMode && (
                  <span className="text-emerald-400 font-bold">
                    {selectedDrillCases.length}/41
                  </span>
                )}
                <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800">
                  <button
                    onClick={() => setCaseViewMode('list')}
                    className={`p-1 rounded-md transition-all ${
                      caseViewMode === 'list'
                        ? 'bg-emerald-500 text-black'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Xem danh sách kèm hình 3D & dấu hiệu"
                  >
                    <List size={13} />
                  </button>
                  <button
                    onClick={() => setCaseViewMode('grid')}
                    className={`p-1 rounded-md transition-all ${
                      caseViewMode === 'grid'
                        ? 'bg-emerald-500 text-black'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Xem lưới hình khối lớn để quét nhanh"
                  >
                    <LayoutGrid size={13} />
                  </button>
                </div>
              </div>
            </div>

            {caseViewMode === 'list' ? (
              <div className="space-y-2">
                {filteredCases.map((f2l) => {
                  const status = learningMap[`f2l-${f2l.id}`] || 'unlearned';
                  const isSelected = selectedCase.id === f2l.id;
                  const isCheckedForDrill = selectedDrillCases.includes(f2l.id);
                  const slotAlg = transformAlgForSlot(f2l.alg, targetSlot);

                  return (
                    <div
                      key={f2l.id}
                      onClick={() => {
                        setSelectedCase(f2l);
                        setIsSolving3D(false);
                      }}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                        isSelected
                          ? 'bg-emerald-950/40 border-emerald-500/80 shadow-md'
                          : 'bg-slate-950/60 border-slate-800/70 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        {/* Drill mode checkbox */}
                        {drillMode && (
                          <input
                            type="checkbox"
                            checked={isCheckedForDrill}
                            onChange={(e) => {
                              e.stopPropagation();
                              if (isCheckedForDrill) {
                                setSelectedDrillCases(selectedDrillCases.filter((id) => id !== f2l.id));
                              } else {
                                setSelectedDrillCases([...selectedDrillCases, f2l.id]);
                              }
                            }}
                            className="w-4 h-4 accent-emerald-500 rounded cursor-pointer shrink-0"
                          />
                        )}

                        {/* Live Isometric 3D Case Diagram Preview! */}
                        <div className="relative w-16 h-16 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-center shrink-0">
                          <F2LCaseDiagram alg={slotAlg} slot={targetSlot} size={60} />
                          <span className="absolute -top-1.5 -left-1.5 px-1.5 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[10px] font-extrabold text-white leading-none shadow">
                            #{f2l.id}
                          </span>
                        </div>

                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{f2l.name}</div>
                          {f2l.recognitionHint && (
                            <div className="text-[11px] text-slate-400 truncate mt-0.5">
                              {f2l.recognitionHint}
                            </div>
                          )}
                          <div className="text-[11px] font-mono text-emerald-400 truncate mt-0.5">
                            {slotAlg}
                          </div>
                        </div>
                      </div>

                      {/* Status Indicator */}
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          status === 'mastered'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : status === 'learning'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {status === 'mastered' ? 'Mastered' : status === 'learning' ? 'Learning' : 'New'}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {filteredCases.map((f2l) => {
                  const status = learningMap[`f2l-${f2l.id}`] || 'unlearned';
                  const isSelected = selectedCase.id === f2l.id;
                  const isCheckedForDrill = selectedDrillCases.includes(f2l.id);
                  const slotAlg = transformAlgForSlot(f2l.alg, targetSlot);

                  return (
                    <div
                      key={f2l.id}
                      onClick={() => {
                        setSelectedCase(f2l);
                        setIsSolving3D(false);
                      }}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col items-center text-center ${
                        isSelected
                          ? 'bg-emerald-950/40 border-emerald-400 shadow-md scale-[1.02]'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between text-[11px] mb-0.5">
                        <div className="flex items-center gap-1">
                          {drillMode && (
                            <input
                              type="checkbox"
                              checked={isCheckedForDrill}
                              onChange={(e) => {
                                e.stopPropagation();
                                if (isCheckedForDrill) {
                                  setSelectedDrillCases(selectedDrillCases.filter((id) => id !== f2l.id));
                                } else {
                                  setSelectedDrillCases([...selectedDrillCases, f2l.id]);
                                }
                              }}
                              className="w-3.5 h-3.5 accent-emerald-500 rounded cursor-pointer"
                            />
                          )}
                          <span className="font-bold text-white">#{f2l.id}</span>
                        </div>
                        <span
                          className={`w-2 h-2 rounded-full ${
                            status === 'mastered'
                              ? 'bg-emerald-400'
                              : status === 'learning'
                              ? 'bg-amber-400'
                              : 'bg-slate-600'
                          }`}
                        />
                      </div>

                      <F2LCaseDiagram alg={slotAlg} slot={targetSlot} size={76} />

                      <div className="text-[11px] font-bold text-slate-200 line-clamp-1 w-full mt-0.5">
                        {f2l.name.replace(/^F2L \d+ - /, '')}
                      </div>
                      <div className="text-[10px] font-mono text-emerald-400 truncate w-full mt-0.5">
                        {slotAlg}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
