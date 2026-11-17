import { useState, useEffect, useRef, type FC } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  EyeOff,
  Eye,
  CheckCircle2,
  Award,
  Zap,
  Volume2,
  SkipBack,
  SkipForward,
  FastForward,
} from 'lucide-react';
import Rubik3DViewer, { type Rubik3DViewerHandle } from '../Rubik3DViewer';
import { generateCrossChallenge, type CrossChallenge } from '../../utils/cubeScrambler';
import { sound } from '../../utils/audio';
import { saveSolve } from '../../utils/storage';
import { useCubeSettings } from '../../context/CubeSettingsContext';

export const CrossTrainer: FC = () => {
  const { bottomColor, setBottomColor, getSetupWithBottomColor } = useCubeSettings();
  const [crossLength, setCrossLength] = useState<number>(6);
  const [blindMode, setBlindMode] = useState<boolean>(true);
  const [challenge, setChallenge] = useState<CrossChallenge>(() => generateCrossChallenge(6));
  const [showSolution, setShowSolution] = useState<boolean>(false);

  // Inspection & Timer States: 'idle' | 'inspecting' | 'solving' | 'completed'
  const [state, setState] = useState<'idle' | 'inspecting' | 'solving' | 'completed'>('idle');
  const [inspectionRemaining, setInspectionRemaining] = useState<number>(15);
  const [solveTime, setSolveTime] = useState<number>(0);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  // ---------------------------------------------------------------------------
  // Solution Playback & Step-by-Step Simulation States
  // ---------------------------------------------------------------------------
  const [playbackStep, setPlaybackStep] = useState<number>(0); // 0 = scramble, k = after move k
  const [isPlayingSolution, setIsPlayingSolution] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0); // 0.5x, 1.0x, 1.5x
  const [blindPreviewOverride, setBlindPreviewOverride] = useState<boolean>(false); // Unmasks cube during playback simulation

  const viewerRef = useRef<Rubik3DViewerHandle | null>(null);
  const playbackTimerRef = useRef<number | null>(null);

  const activeSolution =
    challenge.solution ||
    (bottomColor === 'white' ? challenge.whiteCrossSolution : challenge.yellowCrossSolution);
  const solutionMoves = activeSolution.trim().split(/\s+/).filter(Boolean);

  // Reset playback when challenge or solution changes
  const resetPlayback = () => {
    if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
    setIsPlayingSolution(false);
    setPlaybackStep(0);
    viewerRef.current?.pause();
    viewerRef.current?.jumpToStart();
  };

  // Reset playback and playhead to timestamp 0 whenever scramble or bottom color changes
  useEffect(() => {
    resetPlayback();
  }, [challenge.scramble, bottomColor]);

  // New challenge handler
  const handleNewChallenge = (length = crossLength) => {
    if (timerRef.current) clearInterval(timerRef.current);
    resetPlayback();
    setState('idle');
    setSolveTime(0);
    setInspectionRemaining(15);
    setShowSolution(false);
    setBlindPreviewOverride(false);
    setChallenge(generateCrossChallenge(length));
  };

  // Playback Auto-play tick to sync badges with native TwistyPlayer animation
  useEffect(() => {
    if (isPlayingSolution) {
      const intervalMs = 1000 / playbackSpeed;
      playbackTimerRef.current = window.setInterval(() => {
        setPlaybackStep((prev) => {
          if (prev >= solutionMoves.length) {
            setIsPlayingSolution(false);
            if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
            return prev;
          }
          sound.playSplitClick();
          return prev + 1;
        });
      }, intervalMs);
    } else {
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
    }

    return () => {
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
    };
  }, [isPlayingSolution, playbackSpeed, solutionMoves.length]);

  // Step Forward using native TwistyPlayer animation
  const handleStepForward = () => {
    if (isPlayingSolution) {
      viewerRef.current?.pause();
      setIsPlayingSolution(false);
    }
    viewerRef.current?.stepForward();
    setPlaybackStep((p) => Math.min(solutionMoves.length, p + 1));
    sound.playSplitClick();
  };

  // Step Backward using native TwistyPlayer animation
  const handleStepBackward = () => {
    if (isPlayingSolution) {
      viewerRef.current?.pause();
      setIsPlayingSolution(false);
    }
    viewerRef.current?.stepBackward();
    setPlaybackStep((p) => Math.max(0, p - 1));
    sound.playSplitClick();
  };

  // Toggle Play / Pause using native TwistyPlayer playback
  const handleTogglePlayPlayback = () => {
    setShowSolution(true);
    if (blindMode) {
      setBlindPreviewOverride(true);
    }

    if (isPlayingSolution) {
      viewerRef.current?.pause();
      setIsPlayingSolution(false);
    } else {
      if (playbackStep >= solutionMoves.length) {
        viewerRef.current?.jumpToStart();
        setPlaybackStep(0);
      }
      viewerRef.current?.play();
      setIsPlayingSolution(true);
    }
  };

  // Jump to specific move
  const handleJumpToMove = (idx: number) => {
    if (isPlayingSolution) {
      viewerRef.current?.pause();
      setIsPlayingSolution(false);
    }
    const targetStep = idx + 1;
    setPlaybackStep(targetStep);
    sound.playSplitClick();
    if (targetStep >= solutionMoves.length) {
      viewerRef.current?.jumpToEnd();
    } else {
      viewerRef.current?.setTimestamp(targetStep * 1000);
    }
  };

  // Start Inspection
  const handleStartInspection = () => {
    resetPlayback();
    setState('inspecting');
    setInspectionRemaining(15);
    setShowSolution(false);
    setBlindPreviewOverride(false);
    let remaining = 15;

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      remaining -= 1;
      setInspectionRemaining(remaining);

      if (remaining === 7) {
        sound.playInspection8s();
      } else if (remaining === 3) {
        sound.playInspection12s();
      } else if (remaining <= 0) {
        startSolving();
      }
    }, 1000);
  };

  // Start Solving
  const startSolving = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    resetPlayback();
    sound.playTimerStart();
    setState('solving');
    setBlindPreviewOverride(false);
    startTimeRef.current = performance.now();

    timerRef.current = window.setInterval(() => {
      const elapsed = (performance.now() - startTimeRef.current) / 1000;
      setSolveTime(elapsed);
    }, 10);
  };

  // Finish Solving
  const handleFinishSolve = () => {
    if (state !== 'solving') return;
    if (timerRef.current) clearInterval(timerRef.current);
    const finalTime = Number(((performance.now() - startTimeRef.current) / 1000).toFixed(3));
    setSolveTime(finalTime);
    setState('completed');
    setShowSolution(true);

    const isSub2 = finalTime <= 2.0;
    sound.playTimerStop(isSub2);

    saveSolve({
      id: `cross-${Date.now()}`,
      timestamp: Date.now(),
      totalTime: finalTime,
      splits: { cross: finalTime },
      scramble: challenge.scramble,
      isBlindCross: blindMode,
      notes: `Cross (${challenge.moveCount} moves, ${bottomColor} bottom)`,
    });
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
    };
  }, []);

  // Keyboard shortcut listener (Spacebar)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.target as HTMLElement).tagName !== 'INPUT') {
        e.preventDefault();
        if (state === 'idle') {
          handleStartInspection();
        } else if (state === 'inspecting') {
          startSolving();
        } else if (state === 'solving') {
          handleFinishSolve();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state, challenge, blindMode, bottomColor]);

  // Is cube currently visually dimmed?
  const isCubeBlind =
    blindMode && state === 'solving' && !blindPreviewOverride && !showSolution && !isPlayingSolution;

  return (
    <div className="space-y-6">
      {/* Top Header & Strategy Banner */}
      <div className="bg-gradient-to-r from-cyan-950/60 to-slate-900 border border-cyan-800/40 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              MỤC TIÊU SUB-15: &lt; 2.0s
            </span>
            <span className="text-xs text-slate-400">Chuẩn WCA Inspection &amp; Playback 3D</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white mt-1">Cross &amp; Blind Cross Trainer</h2>
          <p className="text-sm text-slate-400">
            Quy hoạch 100% lời giải Cross trong 15s inspection. Chạy mô phỏng từng bước để so khớp đường đi
            4 viên cạnh với trí nhớ cơ bắp.
          </p>
        </div>

        {/* Move Count Selector */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-900/80 p-2 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 font-medium px-2">Độ khó (Moves):</span>
          {[4, 5, 6, 7, 8].map((num) => (
            <button
              key={num}
              onClick={() => {
                setCrossLength(num);
                handleNewChallenge(num);
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                crossLength === num
                  ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 3D Rubik Viewport & Scramble Display */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between relative shadow-xl">
          {/* Top Toolbar in viewport */}
          <div className="flex items-center justify-between z-10 mb-2">
            {/* Dual Color Neutral Toggle */}
            <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-lg border border-slate-800 text-xs">
              <span className="text-slate-400 px-1.5 font-medium">Mặt đáy:</span>
              <button
                onClick={() => {
                  setBottomColor('white');
                  resetPlayback();
                }}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  bottomColor === 'white'
                    ? 'bg-white text-black shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Trắng (White)
              </button>
              <button
                onClick={() => {
                  setBottomColor('yellow');
                  resetPlayback();
                }}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  bottomColor === 'yellow'
                    ? 'bg-yellow-400 text-black shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Vàng (Yellow)
              </button>
            </div>

            {/* Blind Cross Mode Toggle */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setBlindMode(!blindMode);
                  setBlindPreviewOverride(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all border ${
                  blindMode
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-500/20'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                {blindMode ? <EyeOff size={14} /> : <Eye size={14} />}
                Blind Cross {blindMode ? 'BẬT' : 'TẮT'}
              </button>
            </div>
          </div>

          {/* 3D TwistyPlayer Container */}
          <div className="relative min-h-[340px] flex items-center justify-center">
            <Rubik3DViewer
              ref={viewerRef}
              key={`${challenge.scramble}-${bottomColor}`}
              alg={activeSolution}
              playMode="jumpToStart"
              experimentalSetupAlg={getSetupWithBottomColor(challenge.scramble)}
              experimentalStickering={
                isCubeBlind ? 'dim' : bottomColor === 'white' ? 'full' : 'Cross'
              }
              blindMode={isCubeBlind}
              tempoScale={playbackSpeed}
              controlPanel={showSolution ? 'bottom-row' : 'none'}
              cameraLatitude={-25}
              cameraLongitude={45}
              className="w-full h-[340px]"
            />
          </div>

          {/* Scramble Display */}
          <div className="mt-3 bg-slate-950/70 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
            <div className="overflow-hidden">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Scramble ({challenge.moveCount} moves Cross):
              </span>
              <p className="text-sm md:text-base font-mono text-cyan-300 font-semibold mt-0.5 truncate">
                {challenge.scramble}
              </p>
            </div>
            <button
              onClick={() => handleNewChallenge()}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors ml-2 shrink-0"
              title="Sinh Scramble mới"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        {/* Right Panel: WCA Inspection, Timer & Solution Playback */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Inspection / Timer Card */}
          <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-6 flex flex-col items-center justify-center shadow-xl">
            {/* Status Pill */}
            <div className="mb-2">
              {state === 'idle' && (
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-800 text-slate-300">
                  Sẵn sàng quan sát (Ấn Spacebar để bắt đầu)
                </span>
              )}
              {state === 'inspecting' && (
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full animate-pulse ${
                    inspectionRemaining <= 3
                      ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                      : inspectionRemaining <= 7
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                      : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                  }`}
                >
                  Inspection: Cảnh báo ở 8s &amp; 12s
                </span>
              )}
              {state === 'solving' && (
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-pulse">
                  Đang bấm giờ giải Cross...
                </span>
              )}
              {state === 'completed' && (
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full ${
                    solveTime <= 2.0
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {solveTime <= 2.0 ? '⚡ ĐẠT CHUẨN SUB-15 (<2.0s)!' : 'Chưa đạt mốc < 2.0s'}
                </span>
              )}
            </div>

            {/* Huge Digits Display */}
            <div className="py-4">
              {state === 'inspecting' ? (
                <div
                  className={`text-6xl md:text-7xl font-mono font-black tracking-tight ${
                    inspectionRemaining <= 3
                      ? 'text-red-500'
                      : inspectionRemaining <= 7
                      ? 'text-amber-400'
                      : 'text-cyan-400'
                  }`}
                >
                  {inspectionRemaining}
                  <span className="text-2xl ml-1 font-normal text-slate-500">s</span>
                </div>
              ) : (
                <div
                  className={`text-6xl md:text-7xl font-mono font-black tracking-tight ${
                    state === 'solving'
                      ? 'text-emerald-400'
                      : solveTime > 0 && solveTime <= 2.0
                      ? 'text-cyan-300'
                      : 'text-slate-100'
                  }`}
                >
                  {solveTime.toFixed(3)}
                  <span className="text-2xl ml-1 font-normal text-slate-500">s</span>
                </div>
              )}
            </div>

            {/* Action Trigger Buttons */}
            <div className="w-full flex items-center gap-3 mt-2">
              {state === 'idle' && (
                <button
                  onClick={handleStartInspection}
                  className="w-full py-3.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-base rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition-all"
                >
                  <Play size={18} /> Bắt đầu 15s Inspection
                </button>
              )}
              {state === 'inspecting' && (
                <button
                  onClick={startSolving}
                  className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-base rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all animate-pulse"
                >
                  <Zap size={18} /> Bắt đầu giải ngay!
                </button>
              )}
              {state === 'solving' && (
                <button
                  onClick={handleFinishSolve}
                  className="w-full py-3.5 bg-red-500 hover:bg-red-400 text-white font-bold text-base rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-red-500/25 transition-all"
                >
                  <CheckCircle2 size={18} /> Đã hoàn thành Cross (Space)
                </button>
              )}
              {state === 'completed' && (
                <button
                  onClick={() => handleNewChallenge()}
                  className="w-full py-3.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-base rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition-all"
                >
                  <RotateCcw size={18} /> Luyện Scramble tiếp theo
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-3 text-center">
              Mẹo: Nhấn <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300">Spacebar</kbd> để
              điều khiển nhanh không cần rê chuột.
            </p>
          </div>

          {/* Optimal Solution & Interactive Playback Controller Card */}
          <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 shadow-xl flex-1 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Award size={15} className="text-amber-400" />
                  Lời giải tối ưu (&le; {challenge.moveCount} moves)
                </span>
                <button
                  onClick={() => {
                    const next = !showSolution;
                    setShowSolution(next);
                    if (next && blindMode) {
                      setBlindPreviewOverride(true);
                    }
                  }}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
                >
                  {showSolution ? 'Ẩn lời giải' : 'Hiện lời giải & Mô phỏng'}
                </button>
              </div>

              {showSolution ? (
                <div className="bg-slate-950 p-4 rounded-xl border border-cyan-900/50 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>
                      Chuỗi giải cho {bottomColor === 'white' ? 'Đáy Trắng' : 'Đáy Vàng'}:
                    </span>
                    <span className="font-mono text-cyan-400">
                      Bước {playbackStep} / {solutionMoves.length}
                    </span>
                  </div>

                  {/* Move Badges with Active Highlight */}
                  <div className="flex flex-wrap items-center gap-2 py-1">
                    {solutionMoves.map((m, idx) => {
                      const isExecuted = idx < playbackStep;
                      const isCurrent = idx === playbackStep - 1 && playbackStep > 0;

                      return (
                        <button
                          key={`${m}-${idx}`}
                          onClick={() => handleJumpToMove(idx)}
                          className={`px-3 py-1.5 rounded-lg font-mono text-base font-bold transition-all border ${
                            isCurrent
                              ? 'bg-cyan-500 text-black border-cyan-300 shadow-lg shadow-cyan-500/30 scale-110 z-10'
                              : isExecuted
                              ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/40'
                              : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>

                  {/* Playback Controls Toolbar */}
                  <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    {/* Step Navigation */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={resetPlayback}
                        className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg border border-slate-800 transition-colors"
                        title="Về trạng thái Scramble ban đầu"
                      >
                        <RotateCcw size={14} />
                      </button>
                      <button
                        onClick={handleStepBackward}
                        disabled={playbackStep === 0}
                        className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-40 rounded-lg border border-slate-800 transition-colors"
                        title="Bước lùi 1 move"
                      >
                        <SkipBack size={14} />
                      </button>
                      <button
                        onClick={handleTogglePlayPlayback}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                          isPlayingSolution
                            ? 'bg-amber-500 text-black shadow'
                            : 'bg-cyan-500 text-black shadow-md shadow-cyan-500/20'
                        }`}
                      >
                        {isPlayingSolution ? <Pause size={14} /> : <Play size={14} />}
                        {isPlayingSolution ? 'Tạm dừng' : 'Chạy tự động'}
                      </button>
                      <button
                        onClick={handleStepForward}
                        disabled={playbackStep === solutionMoves.length}
                        className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-40 rounded-lg border border-slate-800 transition-colors"
                        title="Bước tiến 1 move (Animation mượt mà)"
                      >
                        <SkipForward size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (isPlayingSolution) {
                            viewerRef.current?.pause();
                            setIsPlayingSolution(false);
                          }
                          viewerRef.current?.jumpToEnd();
                          setPlaybackStep(solutionMoves.length);
                          sound.playSplitClick();
                        }}
                        disabled={playbackStep === solutionMoves.length}
                        className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-40 rounded-lg border border-slate-800 transition-colors"
                        title="Nhảy đến hoàn thành Cross"
                      >
                        <FastForward size={14} />
                      </button>
                    </div>

                    {/* Speed Selector */}
                    <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs">
                      <FastForward size={12} className="text-cyan-400 ml-1" />
                      {[0.5, 1.0, 1.5].map((s) => (
                        <button
                          key={s}
                          onClick={() => setPlaybackSpeed(s)}
                          className={`px-2 py-0.5 rounded font-bold transition-all ${
                            playbackSpeed === s
                              ? 'bg-cyan-500 text-black shadow'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {s}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Blind Override notice */}
                  {blindMode && (
                    <div className="text-[11px] text-amber-300/90 bg-amber-950/20 border border-amber-500/30 p-2 rounded-lg flex items-center justify-between">
                      <span>Đang mở chế độ mô phỏng trực quan để đối chiếu trí nhớ nhẩm.</span>
                      <button
                        onClick={() => setBlindPreviewOverride(false)}
                        className="text-xs font-bold text-amber-400 underline hover:text-amber-300 ml-2"
                      >
                        Khóa lại Blind
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  onClick={() => {
                    setShowSolution(true);
                    if (blindMode) setBlindPreviewOverride(true);
                  }}
                  className="bg-slate-950/60 p-5 rounded-xl border border-dashed border-slate-800 flex flex-col items-center justify-center cursor-pointer hover:border-cyan-500/50 transition-colors text-center"
                >
                  <Volume2 size={22} className="text-cyan-400 mb-1" />
                  <span className="text-xs text-slate-300 font-semibold">
                    Bấm để xem chuỗi giải tối ưu &amp; chạy mô phỏng 3D từng bước
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5">
                    Hỗ trợ chạy Play/Pause, Step-by-Step và kiểm tra bộ nhớ Blind Cross
                  </span>
                </div>
              )}
            </div>

            {/* Pro Speedcubing Advice */}
            <div className="pt-3 border-t border-slate-800 text-xs text-slate-400">
              <strong className="text-cyan-400">💡 Lời khuyên Sub-15:</strong> Nhìn kỹ từng viên cạnh Cross di
              chuyển khi bấm Step Forward. Hãy quan sát xem cạnh nào vào slot trước để không làm xáo trộn các
              cạnh còn lại!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
