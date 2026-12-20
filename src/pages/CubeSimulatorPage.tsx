import { useState, useRef, useEffect, type FC } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Play,
  Pause,
  RotateCcw,
  StepBack,
  StepForward,
  Shuffle,
  Undo2,
  BookOpen,
  Timer,
  FastForward,
  Info,
} from 'lucide-react';
import { getPuzzleById, getCategoryMeta } from '../data/cubes';
import Rubik3DViewer, { type Rubik3DViewerHandle } from '../components/Rubik3DViewer';
import { PuzzleEmblemIcon } from '../components/MultiPuzzleDiagram';
import { InteractiveAlgorithm } from '../components/InteractiveAlgorithm';
import { tokenizeAlgorithm, explainMoveToken } from '../utils/notationExplainer';
import { Breadcrumb } from '../components/Breadcrumb';
import {
  invertPuzzleAlg,
  generatePuzzleScramble,
} from '../utils/multiPuzzleScrambler';
import { useCubeSettings } from '../context/CubeSettingsContext';
import { sound } from '../utils/audio';
import { NotFoundPage } from './NotFoundPage';

const CUBIC_IDS = ['2x2x2', '3x3x3', '4x4x4', '5x5x5'];

export const CubeSimulatorPage: FC = () => {
  const { cubeId } = useParams<{ cubeId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const cube = getPuzzleById(cubeId);
  const { bottomColor, getSetupWithBottomColor } = useCubeSettings();

  const urlAlg = searchParams.get('alg') || '';
  const urlCaseId = searchParams.get('case') || '';
  const matchedCase = cube?.cases.find((c) => c.id === urlCaseId);
  const loadedAlg = urlAlg || matchedCase?.algorithm || '';

  const [visFormat, setVisFormat] = useState<'auto' | '2D'>(
    cube?.defaultVisualization || 'auto'
  );
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(0);

  // Free-play sandbox state (when no algorithm is loaded, or user runs manual moves)
  const [sandboxSetup, setSandboxSetup] = useState<string>('');
  const [sandboxMoves, setSandboxMoves] = useState<string[]>([]);
  const [customAlgInput, setCustomAlgInput] = useState<string>(loadedAlg);
  const [resetTick, setResetTick] = useState<number>(0);

  const viewerRef = useRef<Rubik3DViewerHandle | null>(null);
  const playTimerRef = useRef<number | null>(null);

  const tokens = cube && loadedAlg ? tokenizeAlgorithm(cube.id, loadedAlg) : [];

  // Auto-advance step highlight badge in sync with TwistyPlayer animation
  useEffect(() => {
    if (isPlaying && tokens.length > 0) {
      const intervalMs = Math.max(300, 1000 / playbackSpeed);
      playTimerRef.current = window.setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= tokens.length) {
            setIsPlaying(false);
            if (playTimerRef.current) clearInterval(playTimerRef.current);
            return prev;
          }
          return prev + 1;
        });
      }, intervalMs);
    } else if (playTimerRef.current) {
      clearInterval(playTimerRef.current);
    }

    return () => {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    };
  }, [isPlaying, playbackSpeed, tokens.length]);

  if (!cube) return <NotFoundPage />;

  const catMeta = getCategoryMeta(cube.category);
  const isCubic = CUBIC_IDS.includes(cube.id);
  const orient = (setupStr: string) =>
    isCubic ? getSetupWithBottomColor(setupStr) : setupStr;

  const activeSetup = loadedAlg
    ? matchedCase?.setup || invertPuzzleAlg(cube.id, loadedAlg)
    : sandboxSetup;

  // Guided Alg Playback Handlers
  const handlePlay = () => {
    if (!loadedAlg) return;
    if (currentStep >= tokens.length) {
      viewerRef.current?.jumpToStart();
      setCurrentStep(0);
    }
    viewerRef.current?.play();
    setIsPlaying(true);
    sound.playSplitClick();
  };

  const handlePause = () => {
    viewerRef.current?.pause();
    setIsPlaying(false);
    sound.playSplitClick();
  };

  const handleStepForward = () => {
    viewerRef.current?.pause();
    setIsPlaying(false);
    viewerRef.current?.stepForward();
    setCurrentStep((s) => Math.min(tokens.length, s + 1));
    sound.playSplitClick();
  };

  const handleStepBackward = () => {
    viewerRef.current?.pause();
    setIsPlaying(false);
    viewerRef.current?.stepBackward();
    setCurrentStep((s) => Math.max(0, s - 1));
    sound.playSplitClick();
  };

  const handleResetCase = () => {
    viewerRef.current?.pause();
    viewerRef.current?.jumpToStart();
    setIsPlaying(false);
    setCurrentStep(0);
    sound.playSplitClick();
  };

  const handleLoadCustomAlg = () => {
    const trimmed = customAlgInput.trim();
    if (!trimmed) return;
    const next = new URLSearchParams();
    next.set('alg', trimmed);
    setSearchParams(next, { replace: true });
    setCurrentStep(0);
    setIsPlaying(false);
    setResetTick((t) => t + 1);
    sound.playSplitClick();
  };

  const handleClearToSandbox = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
    setSandboxSetup('');
    setSandboxMoves([]);
    setCurrentStep(0);
    setIsPlaying(false);
    setResetTick((t) => t + 1);
    sound.playSplitClick();
  };

  const handleManualMove = (mv: string) => {
    if (loadedAlg) {
      // Switch smoothly into sandbox mode if user clicks manual move pad
      setSearchParams(new URLSearchParams(), { replace: true });
      setSandboxSetup('');
      setSandboxMoves([mv]);
      setResetTick((t) => t + 1);
      setTimeout(() => viewerRef.current?.addMove(mv), 50);
    } else {
      viewerRef.current?.addMove(mv);
      setSandboxMoves((prev) => [...prev, mv]);
    }
    sound.playSplitClick();
  };

  const handleSandboxUndo = () => {
    if (sandboxMoves.length === 0) return;
    const last = sandboxMoves[sandboxMoves.length - 1];
    const inv = invertPuzzleAlg(cube.id, last);
    if (inv) viewerRef.current?.addMove(inv);
    setSandboxMoves((prev) => prev.slice(0, -1));
    sound.playSplitClick();
  };

  const handleSandboxScramble = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
    setSandboxSetup(generatePuzzleScramble(cube.id));
    setSandboxMoves([]);
    setCurrentStep(0);
    setIsPlaying(false);
    setResetTick((t) => t + 1);
    sound.playSplitClick();
  };

  const activeToken =
    tokens.length > 0
      ? tokens[Math.min(Math.max(0, currentStep === 0 ? 0 : currentStep - 1), tokens.length - 1)]
      : null;
  const activeExplanation = activeToken ? explainMoveToken(cube.id, activeToken) : null;

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: catMeta.shortTitle, to: '/' },
          { label: cube.shortName, to: `/cubes/${cube.id}` },
          { label: 'Mô phỏng' },
        ]}
      />

      {/* Top Header */}
      <div className="bg-slate-900/85 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
            <PuzzleEmblemIcon puzzleId={cube.id} size={46} />
          </div>
          <div>
            <span className="text-[11px] font-extrabold text-purple-400 uppercase tracking-wider">
              Phòng Mô Phỏng Tương Tác &amp; Từng Bước ({cube.shortName})
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
              {matchedCase ? `Đang mô phỏng: ${matchedCase.name}` : `Mô Phỏng ${cube.name}`}
            </h1>
            <p className="text-xs text-slate-400">
              Hỗ trợ chạy từng bước có giải thích tiếng Việt, kéo xoay 3D/2D và bấm bảng điều khiển xoay tự do.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to={`/cubes/${cube.id}/cases`}
            className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5"
          >
            <BookOpen size={14} /> Thư viện Cases ({cube.cases.length})
          </Link>
          <Link
            to={`/cubes/${cube.id}/timer`}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5"
          >
            <Timer size={14} className="text-amber-400" /> Bấm giờ WCA
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: 3D/2D Stage + Step-by-Step Guided Controls */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900/85 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-300">
                {loadedAlg
                  ? `Chế độ chạy công thức (${currentStep}/${tokens.length} bước)`
                  : 'Chế độ tự xoay tự do (Sandbox)'}
              </span>

              <div className="flex items-center gap-2">
                <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                  <button
                    type="button"
                    onClick={() => setVisFormat('auto')}
                    className={`px-2.5 py-1 rounded-lg font-bold ${
                      visFormat === 'auto' ? 'bg-purple-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    3D Tương Tác
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisFormat('2D')}
                    className={`px-2.5 py-1 rounded-lg font-bold ${
                      visFormat === '2D' ? 'bg-purple-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    2D Trải Phẳng
                  </button>
                </div>
              </div>
            </div>

            {/* TwistyPlayer Stage */}
            <div className="min-h-[350px] bg-slate-950/75 rounded-2xl border border-slate-800 flex items-center justify-center overflow-hidden">
              <Rubik3DViewer
                ref={viewerRef}
                key={`sim-${cube.id}-${visFormat}-${loadedAlg}-${sandboxSetup}-${resetTick}-${bottomColor}`}
                puzzle={cube.id}
                visualization={visFormat}
                experimentalDragInput="auto"
                experimentalMovePressInput="basic"
                alg={loadedAlg}
                experimentalSetupAlg={orient(activeSetup)}
                playMode="jumpToStart"
                tempoScale={playbackSpeed}
                controlPanel="bottom-row"
                cameraLatitude={cube.cameraLatitude}
                cameraLongitude={cube.cameraLongitude}
                className="w-full h-[350px]"
              />
            </div>

            {/* Step-by-Step Controls when an Algorithm is loaded */}
            {loadedAlg ? (
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {isPlaying ? (
                      <button
                        type="button"
                        onClick={handlePause}
                        className="px-3.5 py-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1.5"
                      >
                        <Pause size={14} /> Tạm dừng
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handlePlay}
                        className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-md"
                      >
                        <Play size={14} /> Phát (Play)
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleStepBackward}
                      disabled={currentStep === 0}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1"
                    >
                      <StepBack size={13} /> Bước trước
                    </button>
                    <button
                      type="button"
                      onClick={handleStepForward}
                      disabled={currentStep >= tokens.length}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1"
                    >
                      Bước sau <StepForward size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={handleResetCase}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-xs font-bold flex items-center gap-1"
                    >
                      <RotateCcw size={13} /> Đặt lại
                    </button>
                  </div>

                  {/* Speed Picker */}
                  <div className="flex items-center gap-1 bg-slate-950 px-2.5 py-1.5 rounded-xl border border-slate-800 text-xs">
                    <FastForward size={12} className="text-cyan-400" />
                    {[0.5, 1.0, 1.5, 2.0].map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => setPlaybackSpeed(spd)}
                        className={`px-2 py-0.5 rounded font-mono font-bold ${
                          playbackSpeed === spd
                            ? 'bg-cyan-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interactive Algorithm Token Strip */}
                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-400 uppercase">
                      Chuỗi công thức đang mô phỏng:
                    </span>
                    <button
                      type="button"
                      onClick={handleClearToSandbox}
                      className="text-purple-400 hover:text-purple-300 font-bold"
                    >
                      Chuyển sang chế độ tự xoay
                    </button>
                  </div>
                  <InteractiveAlgorithm
                    puzzleId={cube.id}
                    algorithm={loadedAlg}
                    activeTokenIndex={currentStep > 0 ? currentStep - 1 : 0}
                    showCopy
                    tone="emerald"
                    size="md"
                  />

                  {/* Live Vietnamese Step Explanation Box */}
                  {activeExplanation && (
                    <div className="p-2.5 rounded-xl bg-cyan-950/30 border border-cyan-500/30 flex items-start gap-2 text-xs">
                      <Info size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-cyan-300">
                          Bước {Math.max(1, currentStep)}/{tokens.length} — {activeExplanation.title}:
                        </strong>{' '}
                        <span className="text-slate-200">{activeExplanation.detail}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSandboxScramble}
                    className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 shadow"
                  >
                    <Shuffle size={14} /> Trộn Scramble Chuẩn
                  </button>
                  <button
                    type="button"
                    onClick={handleSandboxUndo}
                    disabled={sandboxMoves.length === 0}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-bold flex items-center gap-1.5 border border-slate-700"
                  >
                    <Undo2 size={14} /> Hoàn tác ({sandboxMoves.length})
                  </button>
                  <button
                    type="button"
                    onClick={handleClearToSandbox}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 text-xs font-bold flex items-center gap-1.5 border border-slate-700"
                  >
                    <RotateCcw size={14} /> Về đã giải
                  </button>
                </div>
                <span className="text-[11px] text-slate-400">
                  Kéo chuột xoay góc nhìn 3D hoặc bấm bảng nút ký hiệu bên phải.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Move Pad + Custom Formula Loader + Quick Case Picker */}
        <div className="lg:col-span-5 space-y-4">
          {/* Custom Formula Runner */}
          <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <span className="text-xs font-extrabold text-cyan-400 uppercase tracking-wider block">
              Nạp &amp; Chạy Thử Công Thức Bất Kỳ ({cube.shortName})
            </span>
            <input
              type="text"
              value={customAlgInput}
              onChange={(e) => setCustomAlgInput(e.target.value)}
              placeholder={`Nhập chuỗi xoay ${cube.shortName} để chạy mô phỏng từng bước...`}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 outline-none font-mono text-xs text-white"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadCustomAlg}
                className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5"
              >
                <Play size={14} /> Nạp mô phỏng
              </button>
              <button
                type="button"
                onClick={() => setCustomAlgInput(invertPuzzleAlg(cube.id, customAlgInput))}
                className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700"
              >
                Đảo ngược
              </button>
            </div>
          </div>

          {/* Dedicated Puzzle Move Pad */}
          <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div>
              <span className="text-xs font-extrabold text-purple-400 uppercase tracking-wider block">
                Bảng Nút Xoay Thủ Công ({cube.shortName})
              </span>
              <p className="text-xs text-slate-400 mt-0.5">
                Bấm từng bước để tự xoay trực tiếp trên mô hình khối thật.
              </p>
            </div>

            <div className="space-y-3">
              {cube.movePad.map((grp) => (
                <div key={grp.label} className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-400 block">{grp.label}:</span>
                  <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5">
                    {grp.moves.map((mv) => (
                      <button
                        key={mv}
                        type="button"
                        onClick={() => handleManualMove(mv)}
                        className="py-2 px-1 rounded-lg bg-slate-950 hover:bg-purple-500/25 border border-slate-800 hover:border-purple-400 text-xs font-mono font-bold text-white transition-all active:scale-95"
                      >
                        {mv}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {sandboxMoves.length > 0 && (
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 block">
                  Chuỗi vừa xoay ({sandboxMoves.length}):
                </span>
                <p className="text-xs font-mono text-cyan-300 break-words">
                  {sandboxMoves.join(' ')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CubeSimulatorPage;
