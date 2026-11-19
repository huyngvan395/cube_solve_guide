import { useState, useEffect, useRef, type FC } from 'react';
import {
  Sparkles,
  Check,
  X,
  Award,
  RotateCcw,
  Clock,
  Copy,
  CheckCheck,
  Shuffle,
  Play,
  Pause,
  StepForward,
  StepBack,
  Eye,
  EyeOff,
  Layers,
  FastForward,
} from 'lucide-react';
import { OLLDiagram, PLLDiagram } from '../TopDownDiagram';
import Rubik3DViewer, { type Rubik3DViewerHandle } from '../Rubik3DViewer';
import { OLL_CASES } from '../../data/oll';
import { PLL_CASES } from '../../data/pll';
import type { OLLCase, PLLCase, LearningState } from '../../types/cfop';
import { invertAlgorithm, getRandomAUF, type AUFOption } from '../../utils/scrambleGenerator';
import { getStoredLearningMap, saveCaseLearningState, saveSolve } from '../../utils/storage';
import { sound } from '../../utils/audio';
import { useCubeSettings } from '../../context/CubeSettingsContext';

const OLL_GROUPS = [
  'Tất cả (57)',
  'Dot',
  'Square',
  'Lightning',
  'Fish',
  'Knight',
  'OCLL',
  'Awkward',
  'P-Shape',
  'T-Shape',
  'C-Shape',
  'W-Shape',
  'L-Shape',
  'Line',
] as const;

const PLL_GROUPS = ['Tất cả (21)', 'EPLL', 'Adjacent Swap', 'Diagonal Swap', 'G-Perms'] as const;

const PLAYBACK_SPEEDS = [0.5, 0.75, 1.0, 1.5, 2.0] as const;

export const OLLPLLTrainer: FC = () => {
  const { bottomColor, getSetupWithBottomColor } = useCubeSettings();
  // Navigation: 'oll' | 'pll' | 'quiz'
  const [subTab, setSubTab] = useState<'oll' | 'pll' | 'quiz'>('oll');

  // Shared 3D Playback Speed (preserved across Replay, Reset, AUF, and switching OLL/PLL cases)
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);

  // OLL tab state
  const [ollGroup, setOLLGroup] = useState<string>('Tất cả (57)');
  const [selectedOLL, setSelectedOLL] = useState<OLLCase>(OLL_CASES[0]);
  const [ollAuf, setOllAuf] = useState<AUFOption>('');
  const [copiedOLLSetup, setCopiedOLLSetup] = useState<boolean>(false);
  const [isSolvingOLL3D, setIsSolvingOLL3D] = useState<boolean>(false);

  // PLL tab state
  const [pllGroup, setPLLGroup] = useState<string>('Tất cả (21)');
  const [selectedPLL, setSelectedPLL] = useState<PLLCase>(PLL_CASES[0]);
  const [pllAuf, setPllAuf] = useState<AUFOption>('');
  const [copiedPLLSetup, setCopiedPLLSetup] = useState<boolean>(false);
  const [isSolvingPLL3D, setIsSolvingPLL3D] = useState<boolean>(false);

  // Learning storage map
  const [learningMap, setLearningMap] = useState<Record<string, LearningState>>(() => getStoredLearningMap());

  // ---------------------------------------------------------------------------
  // Custom Case Drill States (for both OLL and PLL)
  // ---------------------------------------------------------------------------
  const [customDrillActive, setCustomDrillActive] = useState<boolean>(false);
  const [selectedOLLDrill, setSelectedOLLDrill] = useState<number[]>([21, 22, 23, 24, 25, 26, 27]); // Cross cases default
  const [selectedPLLDrill, setSelectedPLLDrill] = useState<string[]>(['T', 'Ua', 'Ub', 'H', 'Z', 'Jb']); // Fast cases default
  const [drillTimerRunning, setDrillTimerRunning] = useState<boolean>(false);
  const [drillTimeElapsed, setDrillTimeElapsed] = useState<number>(0);
  const [showDrillAnswer, setShowDrillAnswer] = useState<boolean>(false);
  const [drillSolvesCount, setDrillSolvesCount] = useState<number>(0);
  const [drillStreakCount, setDrillStreakCount] = useState<number>(0);
  const [bestDrillTime, setBestDrillTime] = useState<number | null>(null);

  const drillTimerRef = useRef<number | null>(null);
  const drillStartRef = useRef<number>(0);
  const ollViewerRef = useRef<Rubik3DViewerHandle | null>(null);
  const pllViewerRef = useRef<Rubik3DViewerHandle | null>(null);

  // --------------------------------------------------------------------------
  // 2-Sided PLL Recognition Quiz State
  // --------------------------------------------------------------------------
  const [quizTimeLimit, setQuizTimeLimit] = useState<number>(1.5); // 1.0, 1.5, 2.0, 0 (unlimited)
  const [quizState, setQuizState] = useState<'ready' | 'memorizing' | 'answering' | 'result'>('ready');
  const [currentQuizCase, setCurrentQuizCase] = useState<PLLCase>(PLL_CASES[0]);
  const [randomAUF, setRandomAUF] = useState<string>('');
  const [quizOptions, setQuizOptions] = useState<PLLCase[]>([]);
  const [quizTimerCountdown, setQuizTimerCountdown] = useState<number>(1.5);
  const [selectedAnswer, setSelectedAnswer] = useState<PLLCase | null>(null);
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number; streak: number }>({
    correct: 0,
    total: 0,
    streak: 0,
  });

  const quizTimerRef = useRef<number | null>(null);

  // Status handler
  const handleStatusChange = (prefix: 'oll' | 'pll', id: string | number, state: LearningState) => {
    const key = `${prefix}-${id}`;
    const updated = saveCaseLearningState(key, state);
    setLearningMap({ ...updated });
    if (state === 'mastered') {
      sound.playCorrect();
    }
  };

  // Reset 3D playback on case/AUF/bottomColor change
  useEffect(() => {
    setIsSolvingOLL3D(false);
    ollViewerRef.current?.pause();
    ollViewerRef.current?.jumpToStart();
  }, [selectedOLL.id, ollAuf, bottomColor]);

  useEffect(() => {
    setIsSolvingPLL3D(false);
    pllViewerRef.current?.pause();
    pllViewerRef.current?.jumpToStart();
  }, [selectedPLL.id, pllAuf, bottomColor]);

  // OLL 3D Playback Handlers
  const handlePlayOLL3D = () => {
    ollViewerRef.current?.play();
    setIsSolvingOLL3D(true);
    sound.playSplitClick();
  };

  const handlePauseOLL3D = () => {
    ollViewerRef.current?.pause();
    setIsSolvingOLL3D(false);
    sound.playSplitClick();
  };

  const handleReplayOLL3D = () => {
    ollViewerRef.current?.restartAndPlay();
    setIsSolvingOLL3D(true);
    sound.playSplitClick();
  };

  const handleStepForwardOLL3D = () => {
    ollViewerRef.current?.pause();
    setIsSolvingOLL3D(false);
    ollViewerRef.current?.stepForward();
    sound.playSplitClick();
  };

  const handleStepBackwardOLL3D = () => {
    ollViewerRef.current?.pause();
    setIsSolvingOLL3D(false);
    ollViewerRef.current?.stepBackward();
    sound.playSplitClick();
  };

  const handleResetOLL3D = () => {
    ollViewerRef.current?.pause();
    ollViewerRef.current?.jumpToStart();
    setIsSolvingOLL3D(false);
    sound.playSplitClick();
  };

  // PLL 3D Playback Handlers
  const handlePlayPLL3D = () => {
    pllViewerRef.current?.play();
    setIsSolvingPLL3D(true);
    sound.playSplitClick();
  };

  const handlePausePLL3D = () => {
    pllViewerRef.current?.pause();
    setIsSolvingPLL3D(false);
    sound.playSplitClick();
  };

  const handleReplayPLL3D = () => {
    pllViewerRef.current?.restartAndPlay();
    setIsSolvingPLL3D(true);
    sound.playSplitClick();
  };

  const handleStepForwardPLL3D = () => {
    pllViewerRef.current?.pause();
    setIsSolvingPLL3D(false);
    pllViewerRef.current?.stepForward();
    sound.playSplitClick();
  };

  const handleStepBackwardPLL3D = () => {
    pllViewerRef.current?.pause();
    setIsSolvingPLL3D(false);
    pllViewerRef.current?.stepBackward();
    sound.playSplitClick();
  };

  const handleResetPLL3D = () => {
    pllViewerRef.current?.pause();
    pllViewerRef.current?.jumpToStart();
    setIsSolvingPLL3D(false);
    sound.playSplitClick();
  };

  // Setup Scramble calculations
  const baseOLLSetup = invertAlgorithm(selectedOLL.alg);
  const activeOLLSetup = ollAuf ? `${baseOLLSetup} ${ollAuf}`.trim() : baseOLLSetup;

  const basePLLSetup = invertAlgorithm(selectedPLL.alg);
  const activePLLSetup = pllAuf ? `${basePLLSetup} ${pllAuf}`.trim() : basePLLSetup;

  const handleCopyOLLSetup = () => {
    navigator.clipboard.writeText(activeOLLSetup);
    setCopiedOLLSetup(true);
    sound.playSplitClick();
    setTimeout(() => setCopiedOLLSetup(false), 2000);
  };

  const handleCopyPLLSetup = () => {
    navigator.clipboard.writeText(activePLLSetup);
    setCopiedPLLSetup(true);
    sound.playSplitClick();
    setTimeout(() => setCopiedPLLSetup(false), 2000);
  };

  // ---------------------------------------------------------------------------
  // Custom Case Drill Handlers
  // ---------------------------------------------------------------------------
  const handleStartCustomDrill = () => {
    if (subTab === 'oll') {
      if (selectedOLLDrill.length === 0) return;
      const randId = selectedOLLDrill[Math.floor(Math.random() * selectedOLLDrill.length)];
      const item = OLL_CASES.find((o) => o.id === randId) || OLL_CASES[0];
      setSelectedOLL(item);
      setOllAuf(getRandomAUF());
    } else if (subTab === 'pll') {
      if (selectedPLLDrill.length === 0) return;
      const randId = selectedPLLDrill[Math.floor(Math.random() * selectedPLLDrill.length)];
      const item = PLL_CASES.find((p) => p.id === randId) || PLL_CASES[0];
      setSelectedPLL(item);
      setPllAuf(getRandomAUF());
    }

    setShowDrillAnswer(false);
    setDrillTimeElapsed(0);
    setDrillTimerRunning(true);
    drillStartRef.current = performance.now();
    sound.playTimerStart();

    if (drillTimerRef.current) clearInterval(drillTimerRef.current);
    drillTimerRef.current = window.setInterval(() => {
      setDrillTimeElapsed((performance.now() - drillStartRef.current) / 1000);
    }, 10);
  };

  const handleFinishCustomDrill = () => {
    if (!drillTimerRunning) return;
    if (drillTimerRef.current) clearInterval(drillTimerRef.current);
    setDrillTimerRunning(false);
    const final = Number(((performance.now() - drillStartRef.current) / 1000).toFixed(3));
    setDrillTimeElapsed(final);
    setShowDrillAnswer(true);

    const isSub15Target = subTab === 'oll' ? final <= 2.5 : final <= 3.2;
    sound.playTimerStop(isSub15Target);

    setDrillSolvesCount((c) => c + 1);
    setDrillStreakCount((s) => (isSub15Target ? s + 1 : s));
    setBestDrillTime((b) => (b === null || final < b ? final : b));

    saveSolve({
      id: `${subTab}-${Date.now()}`,
      timestamp: Date.now(),
      totalTime: final,
      splits: subTab === 'oll' ? { oll: final } : { pll: final },
      scramble: subTab === 'oll' ? activeOLLSetup : activePLLSetup,
      notes: `${subTab.toUpperCase()} Case: ${subTab === 'oll' ? selectedOLL.name : selectedPLL.name}`,
    });
  };

  // Keyboard Space listener for custom drill
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (customDrillActive && e.code === 'Space' && (e.target as HTMLElement).tagName !== 'INPUT') {
        e.preventDefault();
        if (!drillTimerRunning) {
          handleStartCustomDrill();
        } else {
          handleFinishCustomDrill();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [customDrillActive, drillTimerRunning, subTab, selectedOLLDrill, selectedPLLDrill, selectedOLL, selectedPLL]);

  // Clean drill timer on unmount
  useEffect(() => {
    return () => {
      if (drillTimerRef.current) clearInterval(drillTimerRef.current);
      if (quizTimerRef.current) clearInterval(quizTimerRef.current);
    };
  }, []);

  // ---------------------------------------------------------------------------
  // 2-Sided PLL Quiz Generator
  // ---------------------------------------------------------------------------
  const startNewQuizQuestion = () => {
    if (quizTimerRef.current) clearInterval(quizTimerRef.current);

    const target = PLL_CASES[Math.floor(Math.random() * PLL_CASES.length)];
    const aufList = ['', 'U', "U'", 'U2'];
    const chosenAuf = aufList[Math.floor(Math.random() * aufList.length)];

    const distractors = PLL_CASES.filter((p) => p.id !== target.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    const options = [target, ...distractors].sort(() => 0.5 - Math.random());

    setCurrentQuizCase(target);
    setRandomAUF(chosenAuf);
    setQuizOptions(options);
    setSelectedAnswer(null);

    if (quizTimeLimit > 0) {
      setQuizState('memorizing');
      setQuizTimerCountdown(quizTimeLimit);

      const startTime = performance.now();
      quizTimerRef.current = window.setInterval(() => {
        const elapsed = (performance.now() - startTime) / 1000;
        const left = Math.max(0, quizTimeLimit - elapsed);
        setQuizTimerCountdown(Number(left.toFixed(2)));

        if (left <= 0) {
          if (quizTimerRef.current) clearInterval(quizTimerRef.current);
          setQuizState('answering');
        }
      }, 50);
    } else {
      setQuizState('answering');
    }
  };

  const handleSelectAnswer = (option: PLLCase) => {
    if (quizState !== 'answering') return;
    setSelectedAnswer(option);
    setQuizState('result');

    const isCorrect = option.id === currentQuizCase.id;
    if (isCorrect) {
      sound.playCorrect();
      setQuizScore((prev) => ({
        correct: prev.correct + 1,
        total: prev.total + 1,
        streak: prev.streak + 1,
      }));
    } else {
      sound.playWrong();
      setQuizScore((prev) => ({
        ...prev,
        total: prev.total + 1,
        streak: 0,
      }));
    }
  };

  // Filtered lists
  const filteredOLL = OLL_CASES.filter((o) => {
    if (ollGroup === 'Tất cả (57)') return true;
    return o.group === ollGroup;
  });

  const filteredPLL = PLL_CASES.filter((p) => {
    if (pllGroup === 'Tất cả (21)') return true;
    return p.group === pllGroup;
  });

  return (
    <div className="space-y-6">
      {/* Module Header & Sub-Tab Bar */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
              LAST LAYER MASTERY
            </span>
            <span className="text-xs text-slate-400">Sinh Setup Scramble &bull; Custom Drill &bull; 2-Sided PLL</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white mt-1">
            Thư Viện OLL &amp; 2-Sided PLL Recognition
          </h2>
          <p className="text-sm text-slate-400">
            Tạo thế Scramble trên khối thật để luyện phản xạ 1-Look OLL/PLL và kỹ năng nhận diện 2 mặt chuẩn Sub-15.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs font-bold gap-1">
          <button
            onClick={() => {
              setSubTab('oll');
              setIsSolvingOLL3D(false);
            }}
            className={`px-3.5 py-2 rounded-lg transition-all ${
              subTab === 'oll'
                ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Thư Viện OLL (57)
          </button>
          <button
            onClick={() => {
              setSubTab('pll');
              setIsSolvingPLL3D(false);
            }}
            className={`px-3.5 py-2 rounded-lg transition-all ${
              subTab === 'pll'
                ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Thư Viện PLL (21)
          </button>
          <button
            onClick={() => {
              setSubTab('quiz');
              startNewQuizQuestion();
            }}
            className={`px-3.5 py-2 rounded-lg transition-all flex items-center gap-1.5 ${
              subTab === 'quiz'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'text-amber-400 hover:text-white'
            }`}
          >
            <Sparkles size={14} /> 2-Sided PLL Quiz
          </button>
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* SUB-TAB 1: THƯ VIỆN OLL (57 CASES)                                    */}
      {/* --------------------------------------------------------------------- */}
      {subTab === 'oll' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: 3D + 2D SVG & Setup Scramble */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-slate-950 rounded-xl flex items-center justify-center p-1 border border-slate-800">
                    <OLLDiagram oll={selectedOLL} size={42} />
                  </div>
                  <div>
                    <span className="text-xs text-yellow-400 font-bold uppercase">{selectedOLL.group}</span>
                    <h3 className="text-lg font-bold text-white">{selectedOLL.name}</h3>
                  </div>
                </div>

                {/* Learning status selector */}
                <div className="flex items-center gap-1 text-xs">
                  {(['unlearned', 'learning', 'mastered'] as LearningState[]).map((st) => {
                    const active = (learningMap[`oll-${selectedOLL.id}`] || 'unlearned') === st;
                    return (
                      <button
                        key={st}
                        onClick={() => handleStatusChange('oll', selectedOLL.id, st)}
                        className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                          active
                            ? st === 'mastered'
                              ? 'bg-emerald-500 text-black font-bold'
                              : st === 'learning'
                              ? 'bg-amber-500 text-black font-bold'
                              : 'bg-slate-700 text-white font-bold'
                            : 'text-slate-400 hover:text-white bg-slate-950'
                        }`}
                      >
                        {st === 'mastered' ? '✓ Mastered' : st === 'learning' ? 'Learning' : 'New'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3D Rubik Viewport: Scrambled Setup vs Solve Animation */}
              <div className="min-h-[280px] bg-slate-950/40 rounded-xl border border-slate-800 flex items-center justify-center relative overflow-hidden">
                <Rubik3DViewer
                  ref={ollViewerRef}
                  key={`oll-${selectedOLL.id}-${ollAuf}-${bottomColor}`}
                  alg={selectedOLL.alg}
                  playMode="jumpToStart"
                  experimentalSetupAlg={getSetupWithBottomColor(activeOLLSetup)}
                  experimentalStickering={bottomColor === 'white' ? 'full' : 'OLL'}
                  tempoScale={playbackSpeed}
                  cameraLatitude={40}
                  cameraLongitude={45}
                  className="w-full h-[280px]"
                />
              </div>

              {/* OLL 3D Playback & Speed Toolbar */}
              <div className="mt-3 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {isSolvingOLL3D ? (
                    <button
                      onClick={handlePauseOLL3D}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-all bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30"
                      title="Tạm dừng mô phỏng"
                    >
                      <Pause size={13} /> Tạm dừng
                    </button>
                  ) : (
                    <button
                      onClick={handlePlayOLL3D}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-all bg-yellow-400 text-black border-yellow-300 shadow-md hover:bg-yellow-300"
                      title="Chạy mô phỏng giải từ thế OLL"
                    >
                      <Play size={13} /> Chạy giải (Solve)
                    </button>
                  )}

                  <button
                    onClick={handleReplayOLL3D}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
                    title="Chạy lại từ đầu"
                  >
                    <RotateCcw size={13} /> Chạy lại
                  </button>

                  <button
                    onClick={handleStepBackwardOLL3D}
                    className="p-1.5 rounded-lg text-xs font-semibold border transition-all bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                    title="Lùi 1 bước"
                  >
                    <StepBack size={13} />
                  </button>

                  <button
                    onClick={handleStepForwardOLL3D}
                    className="p-1.5 rounded-lg text-xs font-semibold border transition-all bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                    title="Tiến 1 bước"
                  >
                    <StepForward size={13} />
                  </button>

                  <button
                    onClick={handleResetOLL3D}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all bg-amber-950/40 text-amber-300 border-amber-700/50 hover:bg-amber-900/50"
                    title="Đưa khối về lại đúng thế Scramble OLL ban đầu"
                  >
                    Reset thế
                  </button>
                </div>

                {/* Speed Selector */}
                <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800 text-xs">
                  <FastForward size={13} className="text-yellow-400 shrink-0" />
                  <span className="text-slate-400 font-medium hidden sm:inline">Tốc độ:</span>
                  <div className="flex items-center gap-1">
                    {PLAYBACK_SPEEDS.map((spd) => (
                      <button
                        key={spd}
                        onClick={() => setPlaybackSpeed(spd)}
                        className={`px-2 py-0.5 rounded-md font-mono font-bold transition-all ${
                          playbackSpeed === spd
                            ? 'bg-yellow-400 text-black shadow'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Setup Scramble Box */}
              <div className="mt-4 bg-slate-950 p-4 rounded-xl border border-yellow-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-yellow-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers size={14} /> Setup Scramble (Tạo thế OLL #{selectedOLL.id} trên Rubik thật):
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setOllAuf(getRandomAUF())}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1"
                      title="Đổi góc AUF ngẫu nhiên"
                    >
                      <Shuffle size={13} /> {ollAuf ? `AUF: ${ollAuf}` : 'Đổi AUF'}
                    </button>
                    <button
                      onClick={handleCopyOLLSetup}
                      className="px-3 py-1 bg-yellow-400/20 text-yellow-300 border border-yellow-400/30 rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      {copiedOLLSetup ? <CheckCheck size={14} /> : <Copy size={14} />}
                      {copiedOLLSetup ? 'Đã copy!' : 'Copy'}
                    </button>
                  </div>
                </div>
                <p className="text-base font-mono font-bold text-cyan-300 select-all tracking-wide">
                  {activeOLLSetup}
                </p>
              </div>

              {/* Formula Display */}
              <div className="mt-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 uppercase tracking-wider block font-bold">
                  Công thức chuẩn:
                </span>
                <p className="text-lg font-mono font-bold text-yellow-400 mt-1">{selectedOLL.alg}</p>
                {selectedOLL.alternativeAlgs && selectedOLL.alternativeAlgs.length > 0 && (
                  <p className="text-xs font-mono text-slate-400 mt-1">
                    Biến thể: {selectedOLL.alternativeAlgs.join(' | ')}
                  </p>
                )}
              </div>
            </div>

            {/* Custom Case Drill Mode Panel for OLL */}
            {customDrillActive && (
              <div className="bg-slate-900 border border-yellow-500/40 rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-yellow-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Luyện Tập OLL ({selectedOLLDrill.length} Cases Đã Chọn)
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">Mục tiêu: &lt; 2.5s</div>
                </div>

                {/* Big Timer */}
                <div className="text-center py-2 bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div
                    className={`text-5xl font-mono font-black ${
                      drillTimerRunning ? 'text-yellow-400 animate-pulse' : 'text-slate-100'
                    }`}
                  >
                    {drillTimeElapsed.toFixed(3)}
                    <span className="text-xl ml-1 text-slate-500 font-normal">s</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1 flex items-center justify-center gap-4">
                    <span>Solves: {drillSolvesCount}</span>
                    <span>Streak &lt;2.5s: {drillStreakCount} 🔥</span>
                    {bestDrillTime && <span>PB: {bestDrillTime.toFixed(3)}s</span>}
                  </div>
                </div>

                {/* Secret Solution reveal */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Đáp án công thức:</span>
                    <button
                      onClick={() => setShowDrillAnswer(!showDrillAnswer)}
                      className="text-xs text-yellow-400 hover:text-yellow-300 font-bold flex items-center gap-1"
                    >
                      {showDrillAnswer ? <EyeOff size={14} /> : <Eye size={14} />}
                      {showDrillAnswer ? 'Ẩn công thức' : 'Xem công thức giải'}
                    </button>
                  </div>
                  {showDrillAnswer ? (
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-base font-bold text-yellow-400">
                      {selectedOLL.alg}
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-950/40 border border-dashed border-slate-800 rounded-xl text-center text-xs text-slate-500">
                      Công thức đang ẩn để ép bạn tự nhận diện và giải trên Rubik thật.
                    </div>
                  )}
                </div>

                {/* Drill Trigger Buttons */}
                <div className="flex gap-3">
                  {!drillTimerRunning ? (
                    <button
                      onClick={handleStartCustomDrill}
                      className="w-full py-3 bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-yellow-400/20 transition-all"
                    >
                      <Play size={16} /> Bắt đầu Case OLL ngẫu nhiên (Space)
                    </button>
                  ) : (
                    <button
                      onClick={handleFinishCustomDrill}
                      className="w-full py-3 bg-red-500 hover:bg-red-400 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 transition-all"
                    >
                      <Check size={16} /> Đã giải xong (Space)
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Groups & 57 Grid */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 font-bold uppercase">Lọc nhóm OLL:</span>
                <button
                  onClick={() => setCustomDrillActive(!customDrillActive)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all ${
                    customDrillActive
                      ? 'bg-yellow-400 text-black border-yellow-300'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  {customDrillActive ? 'Tắt Custom Drill' : 'Bật Custom Case Drill'}
                </button>
              </div>

              {customDrillActive && (
                <div className="flex items-center justify-between text-xs text-slate-400 py-1 mb-2 border-b border-slate-800">
                  <span className="text-yellow-400 font-bold">
                    Đã chọn {selectedOLLDrill.length} / 57 cases
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const ids = filteredOLL.map((o) => o.id);
                        setSelectedOLLDrill(Array.from(new Set([...selectedOLLDrill, ...ids])));
                      }}
                      className="text-yellow-400 hover:underline font-bold"
                    >
                      Chọn nhóm
                    </button>
                    <span>&bull;</span>
                    <button
                      onClick={() => {
                        const ids = new Set(filteredOLL.map((o) => o.id));
                        setSelectedOLLDrill(selectedOLLDrill.filter((id) => !ids.has(id)));
                      }}
                      className="hover:underline"
                    >
                      Bỏ chọn
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {OLL_GROUPS.map((grp) => (
                  <button
                    key={grp}
                    onClick={() => setOLLGroup(grp)}
                    className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                      ollGroup === grp
                        ? 'bg-yellow-400 text-black font-bold shadow'
                        : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {grp}
                  </button>
                ))}
              </div>
            </div>

            {/* 57 Cases Grid with Checkboxes */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl max-h-[580px] overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {filteredOLL.map((oll) => {
                const status = learningMap[`oll-${oll.id}`] || 'unlearned';
                const isSelected = selectedOLL.id === oll.id;
                const isChecked = selectedOLLDrill.includes(oll.id);

                return (
                  <div
                    key={oll.id}
                    onClick={() => {
                      setSelectedOLL(oll);
                      setIsSolvingOLL3D(false);
                    }}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-between cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-yellow-950/30 border-yellow-400 shadow-md scale-[1.02]'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[11px] mb-1">
                      <div className="flex items-center gap-1.5">
                        {customDrillActive && (
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              e.stopPropagation();
                              if (isChecked) {
                                setSelectedOLLDrill(selectedOLLDrill.filter((id) => id !== oll.id));
                              } else {
                                setSelectedOLLDrill([...selectedOLLDrill, oll.id]);
                              }
                            }}
                            className="w-3.5 h-3.5 accent-yellow-400 rounded cursor-pointer"
                          />
                        )}
                        <span className="font-bold text-white">#{oll.id}</span>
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
                    <OLLDiagram oll={oll} size={54} />
                    <span className="text-[10px] text-slate-400 truncate w-full text-center mt-1">
                      {oll.name.split('-')[1]?.trim() || oll.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* SUB-TAB 2: THƯ VIỆN PLL (21 CASES)                                    */}
      {/* --------------------------------------------------------------------- */}
      {subTab === 'pll' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: 3D + 2D SVG & Setup Scramble */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-slate-950 rounded-xl flex items-center justify-center p-1 border border-slate-800">
                    <PLLDiagram pll={selectedPLL} size={42} />
                  </div>
                  <div>
                    <span className="text-xs text-cyan-400 font-bold uppercase">{selectedPLL.group}</span>
                    <h3 className="text-lg font-bold text-white">{selectedPLL.name}</h3>
                  </div>
                </div>

                {/* Learning status selector */}
                <div className="flex items-center gap-1 text-xs">
                  {(['unlearned', 'learning', 'mastered'] as LearningState[]).map((st) => {
                    const active = (learningMap[`pll-${selectedPLL.id}`] || 'unlearned') === st;
                    return (
                      <button
                        key={st}
                        onClick={() => handleStatusChange('pll', selectedPLL.id, st)}
                        className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                          active
                            ? st === 'mastered'
                              ? 'bg-emerald-500 text-black font-bold'
                              : st === 'learning'
                              ? 'bg-amber-500 text-black font-bold'
                              : 'bg-slate-700 text-white font-bold'
                            : 'text-slate-400 hover:text-white bg-slate-950'
                        }`}
                      >
                        {st === 'mastered' ? '✓ Mastered' : st === 'learning' ? 'Learning' : 'New'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3D Rubik Viewport: Scrambled Setup vs Solve Animation */}
              <div className="min-h-[280px] bg-slate-950/40 rounded-xl border border-slate-800 flex items-center justify-center relative overflow-hidden">
                <Rubik3DViewer
                  ref={pllViewerRef}
                  key={`pll-${selectedPLL.id}-${pllAuf}-${bottomColor}`}
                  alg={selectedPLL.alg}
                  playMode="jumpToStart"
                  experimentalSetupAlg={getSetupWithBottomColor(activePLLSetup)}
                  experimentalStickering="full"
                  tempoScale={playbackSpeed}
                  cameraLatitude={30}
                  cameraLongitude={45}
                  className="w-full h-[280px]"
                />
              </div>

              {/* PLL 3D Playback & Speed Toolbar */}
              <div className="mt-3 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {isSolvingPLL3D ? (
                    <button
                      onClick={handlePausePLL3D}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-all bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30"
                      title="Tạm dừng mô phỏng"
                    >
                      <Pause size={13} /> Tạm dừng
                    </button>
                  ) : (
                    <button
                      onClick={handlePlayPLL3D}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-all bg-cyan-500 text-black border-cyan-300 shadow-md hover:bg-cyan-400"
                      title="Chạy mô phỏng giải từ thế PLL"
                    >
                      <Play size={13} /> Chạy giải (Solve)
                    </button>
                  )}

                  <button
                    onClick={handleReplayPLL3D}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
                    title="Chạy lại từ đầu"
                  >
                    <RotateCcw size={13} /> Chạy lại
                  </button>

                  <button
                    onClick={handleStepBackwardPLL3D}
                    className="p-1.5 rounded-lg text-xs font-semibold border transition-all bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                    title="Lùi 1 bước"
                  >
                    <StepBack size={13} />
                  </button>

                  <button
                    onClick={handleStepForwardPLL3D}
                    className="p-1.5 rounded-lg text-xs font-semibold border transition-all bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                    title="Tiến 1 bước"
                  >
                    <StepForward size={13} />
                  </button>

                  <button
                    onClick={handleResetPLL3D}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all bg-amber-950/40 text-amber-300 border-amber-700/50 hover:bg-amber-900/50"
                    title="Đưa khối về lại đúng thế Scramble PLL ban đầu"
                  >
                    Reset thế
                  </button>
                </div>

                {/* Speed Selector */}
                <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800 text-xs">
                  <FastForward size={13} className="text-cyan-400 shrink-0" />
                  <span className="text-slate-400 font-medium hidden sm:inline">Tốc độ:</span>
                  <div className="flex items-center gap-1">
                    {PLAYBACK_SPEEDS.map((spd) => (
                      <button
                        key={spd}
                        onClick={() => setPlaybackSpeed(spd)}
                        className={`px-2 py-0.5 rounded-md font-mono font-bold transition-all ${
                          playbackSpeed === spd
                            ? 'bg-cyan-500 text-black shadow'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Setup Scramble Box */}
              <div className="mt-4 bg-slate-950 p-4 rounded-xl border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers size={14} /> Setup Scramble (Tạo thế {selectedPLL.name} trên Rubik thật):
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPllAuf(getRandomAUF())}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1"
                      title="Đổi góc AUF ngẫu nhiên"
                    >
                      <Shuffle size={13} /> {pllAuf ? `AUF: ${pllAuf}` : 'Đổi AUF'}
                    </button>
                    <button
                      onClick={handleCopyPLLSetup}
                      className="px-3 py-1 bg-cyan-400/20 text-cyan-300 border border-cyan-400/30 rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      {copiedPLLSetup ? <CheckCheck size={14} /> : <Copy size={14} />}
                      {copiedPLLSetup ? 'Đã copy!' : 'Copy'}
                    </button>
                  </div>
                </div>
                <p className="text-base font-mono font-bold text-cyan-300 select-all tracking-wide">
                  {activePLLSetup}
                </p>
              </div>

              {/* Formula & 2-Sided Recognition Clues */}
              <div className="mt-3 space-y-3">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400 uppercase tracking-wider block font-bold">
                    Công thức giải:
                  </span>
                  <p className="text-lg font-mono font-bold text-cyan-400 mt-1">{selectedPLL.alg}</p>
                </div>

                <div className="bg-cyan-950/30 p-3.5 rounded-xl border border-cyan-800/40 space-y-1">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                    ⚡ Nhận diện 2 Mặt (2-Sided Front &amp; Right Clues):
                  </span>
                  <p className="text-xs text-slate-200">
                    <strong className="text-cyan-300">Front-Right:</strong>{' '}
                    {selectedPLL.twoSidedClues.frontRight}
                  </p>
                  <p className="text-xs text-slate-400">{selectedPLL.twoSidedClues.description}</p>
                </div>
              </div>
            </div>

            {/* Custom Case Drill Mode Panel for PLL */}
            {customDrillActive && (
              <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-cyan-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Luyện Tập PLL ({selectedPLLDrill.length} Cases Đã Chọn)
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">Mục tiêu: &lt; 3.2s</div>
                </div>

                {/* Big Timer */}
                <div className="text-center py-2 bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div
                    className={`text-5xl font-mono font-black ${
                      drillTimerRunning ? 'text-cyan-400 animate-pulse' : 'text-slate-100'
                    }`}
                  >
                    {drillTimeElapsed.toFixed(3)}
                    <span className="text-xl ml-1 text-slate-500 font-normal">s</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1 flex items-center justify-center gap-4">
                    <span>Solves: {drillSolvesCount}</span>
                    <span>Streak &lt;3.2s: {drillStreakCount} 🔥</span>
                    {bestDrillTime && <span>PB: {bestDrillTime.toFixed(3)}s</span>}
                  </div>
                </div>

                {/* Secret Solution reveal */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Đáp án công thức:</span>
                    <button
                      onClick={() => setShowDrillAnswer(!showDrillAnswer)}
                      className="text-xs text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1"
                    >
                      {showDrillAnswer ? <EyeOff size={14} /> : <Eye size={14} />}
                      {showDrillAnswer ? 'Ẩn công thức' : 'Xem công thức giải'}
                    </button>
                  </div>
                  {showDrillAnswer ? (
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-base font-bold text-cyan-400">
                      {selectedPLL.alg}
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-950/40 border border-dashed border-slate-800 rounded-xl text-center text-xs text-slate-500">
                      Công thức đang ẩn để ép bạn tự nhận diện và giải trên Rubik thật.
                    </div>
                  )}
                </div>

                {/* Drill Trigger Buttons */}
                <div className="flex gap-3">
                  {!drillTimerRunning ? (
                    <button
                      onClick={handleStartCustomDrill}
                      className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition-all"
                    >
                      <Play size={16} /> Bắt đầu Case PLL ngẫu nhiên (Space)
                    </button>
                  ) : (
                    <button
                      onClick={handleFinishCustomDrill}
                      className="w-full py-3 bg-red-500 hover:bg-red-400 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 transition-all"
                    >
                      <Check size={16} /> Đã giải xong (Space)
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Groups & 21 PLL Grid with Checkboxes */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 font-bold uppercase">Lọc nhóm PLL:</span>
                <button
                  onClick={() => setCustomDrillActive(!customDrillActive)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all ${
                    customDrillActive
                      ? 'bg-cyan-500 text-black border-cyan-300'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  {customDrillActive ? 'Tắt Custom Drill' : 'Bật Custom Case Drill'}
                </button>
              </div>

              {customDrillActive && (
                <div className="flex items-center justify-between text-xs text-slate-400 py-1 mb-2 border-b border-slate-800">
                  <span className="text-cyan-400 font-bold">
                    Đã chọn {selectedPLLDrill.length} / 21 cases
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const ids = filteredPLL.map((p) => p.id);
                        setSelectedPLLDrill(Array.from(new Set([...selectedPLLDrill, ...ids])));
                      }}
                      className="text-cyan-400 hover:underline font-bold"
                    >
                      Chọn nhóm
                    </button>
                    <span>&bull;</span>
                    <button
                      onClick={() => {
                        const ids = new Set(filteredPLL.map((p) => p.id));
                        setSelectedPLLDrill(selectedPLLDrill.filter((id) => !ids.has(id)));
                      }}
                      className="hover:underline"
                    >
                      Bỏ chọn
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {PLL_GROUPS.map((grp) => (
                  <button
                    key={grp}
                    onClick={() => setPLLGroup(grp)}
                    className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                      pllGroup === grp
                        ? 'bg-cyan-500 text-black font-bold shadow'
                        : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {grp}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl max-h-[580px] overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {filteredPLL.map((pll) => {
                const status = learningMap[`pll-${pll.id}`] || 'unlearned';
                const isSelected = selectedPLL.id === pll.id;
                const isChecked = selectedPLLDrill.includes(pll.id);

                return (
                  <div
                    key={pll.id}
                    onClick={() => {
                      setSelectedPLL(pll);
                      setIsSolvingPLL3D(false);
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-between cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-cyan-950/40 border-cyan-400 shadow-md scale-[1.02]'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[11px] mb-1">
                      <div className="flex items-center gap-1.5">
                        {customDrillActive && (
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              e.stopPropagation();
                              if (isChecked) {
                                setSelectedPLLDrill(selectedPLLDrill.filter((id) => id !== pll.id));
                              } else {
                                setSelectedPLLDrill([...selectedPLLDrill, pll.id]);
                              }
                            }}
                            className="w-3.5 h-3.5 accent-cyan-500 rounded cursor-pointer"
                          />
                        )}
                        <span className="font-bold text-white">{pll.id}</span>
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
                    <PLLDiagram pll={pll} size={54} />
                    <span className="text-xs font-semibold text-slate-300 text-center mt-1">
                      {pll.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* SUB-TAB 3: 2-SIDED PLL RECOGNITION QUIZ (SPEED DRILL)                  */}
      {/* --------------------------------------------------------------------- */}
      {subTab === 'quiz' && (
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Quiz Control Banner */}
          <div className="bg-slate-900/90 border border-amber-500/40 p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                Phản Xạ Thực Chiến Sub-15
              </span>
              <h3 className="text-xl font-bold text-white">2-Sided PLL Recognition Quiz</h3>
              <p className="text-xs text-slate-400">
                Góc nhìn bị khóa chặt ở 2 mặt Front-Right. Hãy nhận diện đúng tên PLL trong tích tắc!
              </p>
            </div>

            {/* Time Limit Setting */}
            <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
              <Clock size={14} className="text-amber-400 ml-1" />
              <span className="text-slate-400">Giới hạn nhìn:</span>
              {[1.0, 1.5, 2.0, 0].map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setQuizTimeLimit(t);
                    startNewQuizQuestion();
                  }}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    quizTimeLimit === t
                      ? 'bg-amber-500 text-black shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t === 0 ? 'Không giới hạn' : `${t}s`}
                </button>
              ))}
            </div>

            {/* Scoreboard */}
            <div className="flex items-center gap-4 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 text-xs">
              <div className="text-center">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Điểm</span>
                <span className="text-base font-bold text-white">
                  {quizScore.correct} / {quizScore.total}
                </span>
              </div>
              <div className="w-[1px] h-6 bg-slate-800" />
              <div className="text-center">
                <span className="text-amber-400 block text-[10px] uppercase font-bold">Streak</span>
                <span className="text-base font-bold text-amber-400">{quizScore.streak} 🔥</span>
              </div>
            </div>
          </div>

          {/* Quiz Stage: 3D Locked View */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col items-center">
            {/* Countdown / Memorizing Status */}
            <div className="mb-3 text-center">
              {quizState === 'memorizing' && (
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold animate-pulse">
                  <span>Thời gian quan sát 2 mặt:</span>
                  <span className="text-base font-mono font-black">{quizTimerCountdown.toFixed(1)}s</span>
                </div>
              )}
              {quizState === 'answering' && (
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-bold">
                  Chọn đáp án chính xác bên dưới!
                </span>
              )}
              {quizState === 'result' && (
                <span
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold ${
                    selectedAnswer?.id === currentQuizCase.id
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-red-500/20 text-red-300 border border-red-500/40'
                  }`}
                >
                  {selectedAnswer?.id === currentQuizCase.id
                    ? '✓ CHÍNH XÁC! Phản xạ xuất sắc!'
                    : `✕ Sai rồi! Đây là ${currentQuizCase.name}`}
                </span>
              )}
            </div>

            {/* 3D Locked Camera Viewport */}
            <div className="w-full max-w-md h-[280px] bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-center overflow-hidden relative">
              <Rubik3DViewer
                key={`quiz-${currentQuizCase.id}-${randomAUF}-${bottomColor}`}
                experimentalSetupAlg={getSetupWithBottomColor(
                  randomAUF
                    ? `${invertAlgorithm(currentQuizCase.alg)} ${randomAUF}`.trim()
                    : invertAlgorithm(currentQuizCase.alg)
                )}
                experimentalStickering="full"
                cameraLatitude={30}
                cameraLongitude={45}
                controlPanel="none"
                blindMode={quizState === 'answering' && quizTimeLimit > 0}
                className="w-full h-full"
              />

              {quizState === 'answering' && quizTimeLimit > 0 && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-4 text-center">
                  <Award size={36} className="text-amber-400 mb-2" />
                  <div className="text-sm font-bold text-white">Hết thời gian quan sát!</div>
                  <div className="text-xs text-slate-400 mt-1">
                    Dựa vào ấn tượng 2 mặt bạn vừa nhìn, hãy chọn đáp án!
                  </div>
                </div>
              )}
            </div>

            {/* 4 Multiple Choice Options */}
            <div className="w-full max-w-md grid grid-cols-2 gap-3 mt-5">
              {quizOptions.map((opt) => {
                const isCorrect = opt.id === currentQuizCase.id;
                const isUserPick = selectedAnswer?.id === opt.id;

                let btnStyle =
                  'bg-slate-950 border-slate-800 text-slate-200 hover:border-cyan-500 hover:text-white';
                if (quizState === 'result') {
                  if (isCorrect) {
                    btnStyle =
                      'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-500/20 font-bold';
                  } else if (isUserPick) {
                    btnStyle = 'bg-red-500/20 border-red-500 text-red-300 font-bold';
                  } else {
                    btnStyle = 'bg-slate-950/40 border-slate-900 text-slate-600 opacity-50';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    disabled={quizState === 'result'}
                    onClick={() => handleSelectAnswer(opt)}
                    className={`py-3.5 px-4 rounded-xl border text-sm font-bold transition-all flex items-center justify-center gap-2 ${btnStyle}`}
                  >
                    {opt.name}
                    {quizState === 'result' && isCorrect && <Check size={16} className="text-emerald-400" />}
                    {quizState === 'result' && isUserPick && !isCorrect && (
                      <X size={16} className="text-red-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Result Review & Next Question */}
            {quizState === 'result' && (
              <div className="mt-5 w-full max-w-md space-y-3">
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs">
                  <span className="text-slate-400 block font-semibold mb-1">Dấu hiệu nhận diện chuẩn:</span>
                  <p className="text-cyan-300 font-medium">{currentQuizCase.twoSidedClues.frontRight}</p>
                  <p className="text-slate-400 mt-1">{currentQuizCase.twoSidedClues.description}</p>
                </div>

                <button
                  onClick={startNewQuizQuestion}
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
                >
                  <RotateCcw size={16} /> Câu hỏi tiếp theo
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
