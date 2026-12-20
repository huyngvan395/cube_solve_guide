import { useState, useRef, type FC } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Play,
  Pause,
  RotateCcw,
  StepBack,
  StepForward,
  Gamepad2,
  Copy,
  CheckCheck,
  ArrowLeft,
  ArrowRight,
  FastForward,
  Lightbulb,
  Eye,
  CheckCircle2,
  Clock,
  Circle,
} from 'lucide-react';
import { getCaseBySlug, getCategoryMeta } from '../data/cubes';
import { PuzzleCaseDiagram } from '../components/MultiPuzzleDiagram';
import Rubik3DViewer, { type Rubik3DViewerHandle } from '../components/Rubik3DViewer';
import { InteractiveAlgorithm } from '../components/InteractiveAlgorithm';
import { Breadcrumb } from '../components/Breadcrumb';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { useCubeSettings } from '../context/CubeSettingsContext';
import { sound } from '../utils/audio';
import { NotFoundPage } from './NotFoundPage';

const CUBIC_IDS = ['2x2x2', '3x3x3', '4x4x4', '5x5x5'];

export const CaseDetailPage: FC = () => {
  const { cubeId, caseId } = useParams<{ cubeId: string; caseId: string }>();
  const found = getCaseBySlug(cubeId, caseId);
  const { getStatus, setStatus } = useLearningProgress();
  const { bottomColor, getSetupWithBottomColor } = useCubeSettings();

  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [visFormat, setVisFormat] = useState<'auto' | '2D'>(
    found?.puzzle.defaultVisualization || 'auto'
  );
  const [copiedSetup, setCopiedSetup] = useState(false);
  const viewerRef = useRef<Rubik3DViewerHandle | null>(null);

  if (!found) return <NotFoundPage />;

  const { puzzle, item } = found;
  const catMeta = getCategoryMeta(puzzle.category);
  const status = getStatus(item.id);
  const isCubic = CUBIC_IDS.includes(puzzle.id);

  const idx = puzzle.cases.findIndex((c) => c.id === item.id);
  const prevCase = idx > 0 ? puzzle.cases[idx - 1] : null;
  const nextCase = idx < puzzle.cases.length - 1 ? puzzle.cases[idx + 1] : null;

  const simUrl = `/cubes/${puzzle.id}/simulator?alg=${encodeURIComponent(
    item.algorithm
  )}&case=${encodeURIComponent(item.id)}`;

  const handleCopySetup = () => {
    navigator.clipboard.writeText(item.setup);
    setCopiedSetup(true);
    sound.playSplitClick();
    setTimeout(() => setCopiedSetup(false), 1600);
  };

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: catMeta.shortTitle, to: '/' },
          { label: puzzle.shortName, to: `/cubes/${puzzle.id}` },
          { label: 'Cases', to: `/cubes/${puzzle.id}/cases` },
          { label: item.name },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Live 3D/2D Playback Stage */}
        <div className="lg:col-span-7 bg-slate-900/85 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-1 shrink-0">
                <PuzzleCaseDiagram visual={item.visual} size={58} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                      item.level === 'beginner'
                        ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    }`}
                  >
                    {item.level === 'beginner' ? 'Cơ bản' : 'Tốc độ'}
                  </span>
                  <span className="text-[11px] font-bold text-cyan-400">{item.group}</span>
                </div>
                <h1 className="text-lg sm:text-xl font-extrabold text-white mt-0.5">
                  {item.name}
                </h1>
              </div>
            </div>

            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setVisFormat('auto')}
                className={`px-2.5 py-1 rounded-lg font-bold ${
                  visFormat === 'auto' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                3D
              </button>
              <button
                type="button"
                onClick={() => setVisFormat('2D')}
                className={`px-2.5 py-1 rounded-lg font-bold ${
                  visFormat === '2D' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                2D Net
              </button>
            </div>
          </div>

          {/* 3D / 2D Viewport */}
          <div className="min-h-[320px] bg-slate-950/70 rounded-2xl border border-slate-800 flex items-center justify-center overflow-hidden">
            <Rubik3DViewer
              ref={viewerRef}
              key={`detail-${puzzle.id}-${item.id}-${visFormat}-${bottomColor}`}
              puzzle={puzzle.id}
              visualization={visFormat}
              alg={item.algorithm}
              experimentalSetupAlg={isCubic ? getSetupWithBottomColor(item.setup) : item.setup}
              playMode="jumpToStart"
              tempoScale={speed}
              cameraLatitude={puzzle.cameraLatitude}
              cameraLongitude={puzzle.cameraLongitude}
              className="w-full h-[320px]"
            />
          </div>

          {/* Playback Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {isPlaying ? (
                <button
                  type="button"
                  onClick={() => {
                    viewerRef.current?.pause();
                    setIsPlaying(false);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1.5"
                >
                  <Pause size={14} /> Tạm dừng
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    viewerRef.current?.play();
                    setIsPlaying(true);
                    sound.playSplitClick();
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-md"
                >
                  <Play size={14} /> Chạy giải (Solve)
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  viewerRef.current?.restartAndPlay();
                  setIsPlaying(true);
                  sound.playSplitClick();
                }}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1"
              >
                <RotateCcw size={13} /> Chạy lại
              </button>

              <button
                type="button"
                onClick={() => {
                  viewerRef.current?.pause();
                  setIsPlaying(false);
                  viewerRef.current?.stepBackward();
                }}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                title="Bước trước"
              >
                <StepBack size={14} />
              </button>
              <button
                type="button"
                onClick={() => {
                  viewerRef.current?.pause();
                  setIsPlaying(false);
                  viewerRef.current?.stepForward();
                }}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                title="Bước sau"
              >
                <StepForward size={14} />
              </button>
            </div>

            {/* Speed Selector */}
            <div className="flex items-center gap-1 bg-slate-950 px-2.5 py-1.5 rounded-xl border border-slate-800 text-xs">
              <FastForward size={13} className="text-emerald-400" />
              {[0.5, 1.0, 1.5, 2.0].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setSpeed(spd)}
                  className={`px-2 py-0.5 rounded font-mono font-bold ${
                    speed === spd ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Detailed Formula, Setup, Recognition, Tips & Simulator Link */}
        <div className="lg:col-span-5 space-y-4">
          {/* Main Formula */}
          <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
            <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider block">
              Công thức chuẩn ({puzzle.shortName})
            </span>
            <InteractiveAlgorithm
              puzzleId={puzzle.id}
              algorithm={item.algorithm}
              showCopy
              tone="emerald"
              size="lg"
            />

            {item.altAlgorithms && item.altAlgorithms.length > 0 && (
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase block">
                  Công thức thay thế:
                </span>
                {item.altAlgorithms.map((alt, i) => (
                  <InteractiveAlgorithm
                    key={i}
                    puzzleId={puzzle.id}
                    algorithm={alt}
                    showCopy
                    tone="cyan"
                    size="sm"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Setup Scramble */}
          <div className="bg-slate-900/85 border border-cyan-500/30 rounded-2xl p-5 space-y-2 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-cyan-400 uppercase">
                Setup Scramble (Tạo thế luyện trên khối thật)
              </span>
              <button
                type="button"
                onClick={handleCopySetup}
                className="px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1"
              >
                {copiedSetup ? <CheckCheck size={13} /> : <Copy size={13} />}
                {copiedSetup ? 'Đã copy!' : 'Copy Setup'}
              </button>
            </div>
            <p className="text-sm font-mono font-bold text-cyan-200 bg-slate-950 p-3 rounded-xl border border-slate-800 select-all">
              {item.setup}
            </p>
          </div>

          {/* Recognition & Tips */}
          <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl text-xs">
            <div className="space-y-1">
              <span className="font-extrabold text-cyan-300 uppercase flex items-center gap-1.5">
                <Eye size={14} /> Cách nhận diện nhanh bằng mắt thường
              </span>
              <p className="text-slate-200 leading-relaxed text-sm">{item.recognition}</p>
            </div>
            {item.tips && (
              <div className="pt-3 border-t border-slate-800 space-y-1">
                <span className="font-extrabold text-amber-300 uppercase flex items-center gap-1.5">
                  <Lightbulb size={14} /> Mẹo nhớ &amp; hướng cầm khối
                </span>
                <p className="text-slate-300 leading-relaxed text-sm">{item.tips}</p>
              </div>
            )}
          </div>

          {/* Status & Jump to Simulator */}
          <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
            <span className="text-xs font-bold text-slate-400 uppercase block">
              Trạng thái luyện tập của bạn:
            </span>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setStatus(item.id, 'unlearned');
                  sound.playSplitClick();
                }}
                className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1 border ${
                  status === 'unlearned'
                    ? 'bg-slate-700 text-white border-slate-500'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                <Circle size={12} /> Chưa học
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatus(item.id, 'learning');
                  sound.playSplitClick();
                }}
                className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1 border ${
                  status === 'learning'
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-amber-300'
                }`}
              >
                <Clock size={12} /> Đang luyện
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatus(item.id, 'mastered');
                  sound.playCorrect();
                }}
                className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1 border ${
                  status === 'mastered'
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-emerald-300'
                }`}
              >
                <CheckCircle2 size={12} /> Đã thuộc
              </button>
            </div>

            <Link
              to={simUrl}
              className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 transition-all"
            >
              <Gamepad2 size={16} /> Mở công thức này trong Phòng Mô Phỏng
            </Link>
          </div>
        </div>
      </div>

      {/* Prev / Next Case Navigation */}
      <div className="flex items-center justify-between gap-3 pt-2">
        {prevCase ? (
          <Link
            to={`/cubes/${puzzle.id}/cases/${prevCase.id}`}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-200 flex items-center gap-2 max-w-[46%]"
          >
            <ArrowLeft size={14} className="shrink-0" />
            <span className="truncate">{prevCase.name}</span>
          </Link>
        ) : (
          <span />
        )}

        {nextCase ? (
          <Link
            to={`/cubes/${puzzle.id}/cases/${nextCase.id}`}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-200 flex items-center gap-2 max-w-[46%]"
          >
            <span className="truncate">{nextCase.name}</span>
            <ArrowRight size={14} className="shrink-0" />
          </Link>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
};

export default CaseDetailPage;
