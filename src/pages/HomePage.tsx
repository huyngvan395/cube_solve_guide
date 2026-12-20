import { useState, type FC } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Gamepad2,
  Timer,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Compass,
} from 'lucide-react';
import { PUZZLE_CATALOG, PUZZLE_CATEGORIES, type PuzzleCategory } from '../data/cubes';
import { PuzzleEmblemIcon } from '../components/MultiPuzzleDiagram';
import { GlobalSearchBar } from '../components/GlobalSearchBar';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { F2L_CASES } from '../data/f2l';
import { OLL_CASES } from '../data/oll';
import { PLL_CASES } from '../data/pll';

export const HomePage: FC = () => {
  const [categoryFilter, setCategoryFilter] = useState<PuzzleCategory | 'all'>('all');
  const { getStatus, learningMap } = useLearningProgress();

  // Compute overall learning progress across all 13 cubes + 3x3 CFOP dynamically
  const totalMultiCases = PUZZLE_CATALOG.reduce((sum, p) => sum + p.cases.length, 0);
  const masteredMultiCases = PUZZLE_CATALOG.reduce(
    (sum, p) => sum + p.cases.filter((c) => getStatus(c.id) === 'mastered').length,
    0
  );
  const learningMultiCases = PUZZLE_CATALOG.reduce(
    (sum, p) => sum + p.cases.filter((c) => getStatus(c.id) === 'learning').length,
    0
  );

  const cfopTotal = F2L_CASES.length + OLL_CASES.length + PLL_CASES.length;
  const cfopMastered =
    F2L_CASES.filter((c) => learningMap[`f2l-${c.id}`] === 'mastered').length +
    OLL_CASES.filter((c) => learningMap[`oll-${c.id}`] === 'mastered').length +
    PLL_CASES.filter((c) => learningMap[`pll-${c.id}`] === 'mastered').length;

  const overallPercent =
    totalMultiCases > 0 ? Math.round((masteredMultiCases / totalMultiCases) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Compact Hero Dashboard + Overall Progress */}
      <section className="bg-gradient-to-br from-slate-900 via-[#0d1526] to-cyan-950/50 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 text-[11px] font-extrabold rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                {PUZZLE_CATALOG.length} LOẠI RUBIK • {totalMultiCases + cfopTotal} CÔNG THỨC CHUẨN WCA
              </span>
              <span className="text-xs text-slate-400">Học trực quan • Mô phỏng 3D/2D • Bấm giờ WCA</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Hệ Thống Học &amp; Luyện Giải Rubik Toàn Diện
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Chọn khối Rubik bạn đang cầm trên tay để tra cứu đúng trường hợp kèm hình minh họa,
              tooltip giải thích từng ký hiệu tiếng Việt, mô phỏng từng bước và luyện bấm giờ chuẩn WCA.
            </p>
          </div>

          {/* Overall Personal Progress Card */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 min-w-[260px] space-y-2.5 shrink-0">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-400" /> Tiến độ học đa khối
              </span>
              <span className="font-mono font-extrabold text-emerald-400">{overallPercent}%</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-500"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>
                Đã thuộc: <strong className="text-white">{masteredMultiCases}/{totalMultiCases}</strong>
              </span>
              <span>
                Đang luyện: <strong className="text-amber-300">{learningMultiCases}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Global Search + 3x3 CFOP Sub-15 Shortcut Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
          <div className="lg:col-span-7">
            <GlobalSearchBar />
          </div>
          <Link
            to="/cfop/f2l"
            className="lg:col-span-5 px-4 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-between gap-3 transition-all group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-1.5 rounded-lg bg-emerald-500 text-slate-950 shrink-0">
                <Sparkles size={15} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-emerald-300 truncate">
                  Bộ Chuyên Sâu 3x3 Sub-15 CFOP ({cfopTotal} Cases)
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  Blind Cross • 41 F2L 3D • 57 OLL • 21 PLL ({cfopMastered}/{cfopTotal} đã thuộc)
                </div>
              </div>
            </div>
            <ArrowRight
              size={15}
              className="text-emerald-400 group-hover:translate-x-0.5 transition-transform shrink-0"
            />
          </Link>
        </div>
      </section>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
              categoryFilter === 'all'
                ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white hover:border-slate-700'
            }`}
          >
            Tất cả ({PUZZLE_CATALOG.length})
          </button>
          {PUZZLE_CATEGORIES.map((cat) => {
            const count = PUZZLE_CATALOG.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                  categoryFilter === cat.id
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white hover:border-slate-700'
                }`}
              >
                {cat.shortTitle} ({count})
              </button>
            );
          })}
        </div>

        <Link
          to="/notation"
          className="text-xs font-bold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 transition-colors"
        >
          <Compass size={14} /> Tra cứu bảng ký hiệu xoay
        </Link>
      </div>

      {/* Grouped Streamlined Cube Cards */}
      <div className="space-y-8">
        {PUZZLE_CATEGORIES.filter(
          (cat) => categoryFilter === 'all' || cat.id === categoryFilter
        ).map((cat) => {
          const cubes = PUZZLE_CATALOG.filter((p) => p.category === cat.id);
          return (
            <section key={cat.id} className="space-y-3.5">
              <div className="flex items-end justify-between border-b border-slate-800/80 pb-2.5">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-white">{cat.title}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{cat.subtitle}</p>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-cyan-300 shrink-0">
                  {cubes.length} khối
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {cubes.map((cube) => {
                  const total = cube.cases.length;
                  const mastered = cube.cases.filter((c) => getStatus(c.id) === 'mastered').length;
                  const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;

                  return (
                    <article
                      key={cube.id}
                      className="bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-lg transition-all"
                    >
                      <div className="space-y-3">
                        {/* Top: Icon + Name + WCA & Sub-X Badges */}
                        <div className="flex items-start justify-between gap-3">
                          <Link
                            to={`/cubes/${cube.id}`}
                            className="flex items-center gap-3 min-w-0 group"
                          >
                            <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 group-hover:border-cyan-500/40 flex items-center justify-center shrink-0 transition-colors">
                              <PuzzleEmblemIcon puzzleId={cube.id} size={46} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                <span
                                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                                    cube.isWcaOfficial
                                      ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                                      : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                                  }`}
                                >
                                  {cube.isWcaOfficial ? `WCA ${cube.wcaCode}` : 'Mở rộng'}
                                </span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                  {cube.targetBenchmark}
                                </span>
                              </div>
                              <h3 className="text-sm sm:text-base font-extrabold text-white group-hover:text-cyan-300 transition-colors truncate">
                                {cube.name}
                              </h3>
                            </div>
                          </Link>

                          <Link
                            to={`/cubes/${cube.id}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors shrink-0"
                            title="Xem lộ trình, cấu trúc & chi tiết khối"
                          >
                            <ChevronRight size={16} />
                          </Link>
                        </div>

                        {/* Crisp 2-line Summary */}
                        <p className="text-xs text-slate-300 leading-relaxed line-clamp-2 min-h-[36px]">
                          {cube.shortSummary}
                        </p>

                        {/* Personal Progress Bar */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-400">
                              Tiến độ: <strong className="text-slate-200">{mastered}/{total} cases đã thuộc</strong>
                            </span>
                            <span className="font-mono font-bold text-cyan-300">{pct}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Clear Visual Hierarchy Action Buttons */}
                      <div className="space-y-2 pt-2 border-t border-slate-800/80">
                        <Link
                          to={`/cubes/${cube.id}/cases`}
                          className="w-full py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/15 transition-all"
                        >
                          <BookOpen size={14} /> Học công thức ({total} Cases)
                        </Link>
                        <div className="grid grid-cols-2 gap-2">
                          <Link
                            to={`/cubes/${cube.id}/simulator`}
                            className="py-2 px-2.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 text-slate-200 border border-slate-700/80 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Gamepad2 size={13} className="text-purple-400" /> Mô phỏng
                          </Link>
                          <Link
                            to={`/cubes/${cube.id}/timer`}
                            className="py-2 px-2.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 text-slate-200 border border-slate-700/80 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Timer size={13} className="text-amber-400" /> Bấm giờ
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default HomePage;
