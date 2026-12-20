import type { FC } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BookOpen,
  Gamepad2,
  Timer,
  ShieldAlert,
  Layers,
  Target,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { getPuzzleById, getCategoryMeta } from '../data/cubes';
import { PuzzleEmblemIcon } from '../components/MultiPuzzleDiagram';
import Rubik3DViewer from '../components/Rubik3DViewer';
import { Breadcrumb } from '../components/Breadcrumb';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { useCubeSettings } from '../context/CubeSettingsContext';
import { NotFoundPage } from './NotFoundPage';

const CUBIC_IDS = ['2x2x2', '3x3x3', '4x4x4', '5x5x5'];

export const CubeOverviewPage: FC = () => {
  const { cubeId } = useParams<{ cubeId: string }>();
  const cube = getPuzzleById(cubeId);
  const { getStatus } = useLearningProgress();
  const { bottomColor, getSetupWithBottomColor } = useCubeSettings();

  if (!cube) return <NotFoundPage />;

  const catMeta = getCategoryMeta(cube.category);
  const totalCases = cube.cases.length;
  const beginnerCases = cube.cases.filter((c) => c.level === 'beginner');
  const speedCases = cube.cases.filter((c) => c.level === 'speed');
  const masteredCount = cube.cases.filter((c) => getStatus(c.id) === 'mastered').length;
  const pct = totalCases > 0 ? Math.round((masteredCount / totalCases) * 100) : 0;

  // Group breakdown
  const groups = Array.from(new Set(cube.cases.map((c) => c.group))).map((grp) => {
    const items = cube.cases.filter((c) => c.group === grp);
    const done = items.filter((c) => getStatus(c.id) === 'mastered').length;
    return { name: grp, total: items.length, done };
  });

  const isCubic = CUBIC_IDS.includes(cube.id);

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: catMeta.shortTitle, to: '/' },
          { label: cube.shortName },
        ]}
      />

      {/* Hero Overview Card */}
      <section className="bg-slate-900/85 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
              <PuzzleEmblemIcon puzzleId={cube.id} size={54} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                    cube.isWcaOfficial
                      ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                      : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                  }`}
                >
                  {cube.isWcaOfficial ? `WCA Official (${cube.wcaCode})` : 'Biến Thể Mở Rộng'}
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <Target size={11} /> Mục tiêu: {cube.targetBenchmark}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{cube.name}</h1>
              <p className="text-xs text-slate-400">{cube.vietnameseTitle}</p>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{cube.description}</p>

          {/* Technical Specs Moved Cleanly Here */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-950/90 border border-slate-800 p-3.5 rounded-2xl space-y-1">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase flex items-center gap-1.5">
                <Layers size={12} className="text-cyan-400" /> Cấu trúc phần tử
              </span>
              <p className="text-slate-200 font-semibold">{cube.piecesSummary}</p>
            </div>
            <div
              className={`border p-3.5 rounded-2xl space-y-1 ${
                cube.hasParity
                  ? 'bg-amber-950/25 border-amber-500/30'
                  : 'bg-slate-950/90 border-slate-800'
              }`}
            >
              <span className="text-[10px] font-extrabold text-slate-400 uppercase flex items-center gap-1.5">
                <ShieldAlert
                  size={12}
                  className={cube.hasParity ? 'text-amber-400' : 'text-slate-500'}
                />{' '}
                Đặc tính Parity
              </span>
              <p className={cube.hasParity ? 'text-amber-200 font-semibold' : 'text-slate-300'}>
                {cube.parityNote}
              </p>
            </div>
          </div>

          {/* Primary & Secondary Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              to={`/cubes/${cube.id}/cases`}
              className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
            >
              <BookOpen size={16} /> Học công thức ({totalCases} Cases)
            </Link>
            <Link
              to={`/cubes/${cube.id}/simulator`}
              className="px-4 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-100 border border-slate-700 font-bold text-sm flex items-center gap-2 transition-colors"
            >
              <Gamepad2 size={16} className="text-purple-400" /> Mô phỏng tương tác
            </Link>
            <Link
              to={`/cubes/${cube.id}/timer`}
              className="px-4 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-100 border border-slate-700 font-bold text-sm flex items-center gap-2 transition-colors"
            >
              <Timer size={16} className="text-amber-400" /> Bấm giờ WCA
            </Link>
          </div>

          {cube.id === '3x3x3' && (
            <Link
              to="/cfop/f2l"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-xs font-extrabold text-cyan-300 transition-colors"
            >
              <Sparkles size={14} /> Mở Bộ Chuyên Sâu Sub-15 CFOP (Cross + 41 F2L + 57 OLL + 21 PLL)
              <ArrowRight size={14} />
            </Link>
          )}
        </div>

        {/* Right: Interactive Live Preview + Progress */}
        <div className="lg:col-span-5 space-y-3">
          <div className="h-[250px] bg-slate-950/70 rounded-2xl border border-slate-800 overflow-hidden flex items-center justify-center">
            <Rubik3DViewer
              key={`overview-${cube.id}-${bottomColor}`}
              puzzle={cube.id}
              visualization={cube.defaultVisualization}
              experimentalSetupAlg={isCubic ? getSetupWithBottomColor('') : ''}
              cameraLatitude={cube.cameraLatitude}
              cameraLongitude={cube.cameraLongitude}
              className="w-full h-full"
            />
          </div>
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-400" /> Tiến độ {cube.shortName}
              </span>
              <span className="font-mono font-bold text-emerald-400">
                {masteredCount}/{totalCases} ({pct}%)
              </span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <Link
                to={`/cubes/${cube.id}/cases?level=beginner`}
                className="hover:text-cyan-300 transition-colors"
              >
                Cơ bản: <strong className="text-white">{beginnerCases.length} cases</strong>
              </Link>
              <Link
                to={`/cubes/${cube.id}/cases?level=speed`}
                className="hover:text-emerald-300 transition-colors"
              >
                Tốc độ: <strong className="text-emerald-300">{speedCases.length} cases</strong>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Method Roadmap: Beginner -> Speed */}
      <section className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-lg font-extrabold text-white">
              Lộ Trình Học {cube.shortName}: Từ Cơ Bản Đến Tốc Độ
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Cơ bản: {cube.beginnerMethod} &bull; Tốc độ: {cube.speedMethod}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {cube.roadmap.map((step) => (
            <div
              key={step.phase}
              className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-cyan-400 uppercase">{step.phase}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    step.level === 'beginner'
                      ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  {step.level === 'beginner' ? 'Cơ bản' : 'Tốc độ'}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white">{step.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{step.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Group Quick-Jump Grid */}
      <section className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-base sm:text-lg font-extrabold text-white">
            Các Nhóm Công Thức Trong {cube.shortName} ({groups.length} nhóm)
          </h2>
          <Link
            to={`/cubes/${cube.id}/cases`}
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
          >
            Xem toàn bộ <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {groups.map((grp) => (
            <Link
              key={grp.name}
              to={`/cubes/${cube.id}/cases?group=${encodeURIComponent(grp.name)}`}
              className="p-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/40 transition-all flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">{grp.name}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Đã thuộc {grp.done}/{grp.total} cases
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-cyan-300 shrink-0">
                {grp.total}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CubeOverviewPage;
