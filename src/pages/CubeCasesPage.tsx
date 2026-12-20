import { useState, useMemo, type FC } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Gamepad2,
  Timer,
  Copy,
  CheckCheck,
  Search,
  Filter,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  Circle,
  Clock,
} from 'lucide-react';
import { getPuzzleById, getCategoryMeta } from '../data/cubes';
import { PuzzleCaseDiagram, PuzzleEmblemIcon } from '../components/MultiPuzzleDiagram';
import { InteractiveAlgorithm } from '../components/InteractiveAlgorithm';
import { Breadcrumb } from '../components/Breadcrumb';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { sound } from '../utils/audio';
import { NotFoundPage } from './NotFoundPage';
import type { LearningState } from '../types/cfop';

type LevelFilter = 'all' | 'beginner' | 'speed';
type StatusFilter = 'all' | 'unmastered' | 'learning' | 'mastered';

export const CubeCasesPage: FC<{ onOpenNotation?: () => void }> = ({ onOpenNotation }) => {
  const { cubeId } = useParams<{ cubeId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const cube = getPuzzleById(cubeId);
  const { getStatus, setStatus } = useLearningProgress();
  const [copiedSetupId, setCopiedSetupId] = useState<string | null>(null);

  // URL-driven filter state (shareable + survives F5!)
  const levelParam = (searchParams.get('level') as LevelFilter) || 'all';
  const levelFilter: LevelFilter = ['all', 'beginner', 'speed'].includes(levelParam)
    ? levelParam
    : 'all';
  const groupFilter = searchParams.get('group') || 'all';
  const statusParam = (searchParams.get('status') as StatusFilter) || 'all';
  const statusFilter: StatusFilter = ['all', 'unmastered', 'learning', 'mastered'].includes(
    statusParam
  )
    ? statusParam
    : 'all';
  const searchQuery = searchParams.get('q') || '';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key === 'level') {
      next.delete('group');
    }
    setSearchParams(next, { replace: true });
  };

  // Available groups with per-group counts under current level filter
  const availableGroups = useMemo(() => {
    if (!cube) return [] as Array<{ name: string; count: number }>;
    const base =
      levelFilter === 'all'
        ? cube.cases
        : cube.cases.filter((c) => c.level === levelFilter);
    const counts = new Map<string, number>();
    for (const c of base) {
      counts.set(c.group, (counts.get(c.group) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [cube, levelFilter]);

  const filteredCases = useMemo(() => {
    if (!cube) return [];
    const q = searchQuery.trim().toLowerCase();
    return cube.cases.filter((c) => {
      if (levelFilter !== 'all' && c.level !== levelFilter) return false;
      if (groupFilter !== 'all' && c.group !== groupFilter) return false;

      const st = getStatus(c.id);
      if (statusFilter === 'unmastered' && st === 'mastered') return false;
      if (statusFilter === 'learning' && st !== 'learning') return false;
      if (statusFilter === 'mastered' && st !== 'mastered') return false;

      if (q) {
        const hay = `${c.name} ${c.group} ${c.recognition} ${c.algorithm} ${c.tips || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cube, levelFilter, groupFilter, statusFilter, searchQuery, getStatus]);

  if (!cube) return <NotFoundPage />;

  const catMeta = getCategoryMeta(cube.category);
  const beginnerCount = cube.cases.filter((c) => c.level === 'beginner').length;
  const speedCount = cube.cases.filter((c) => c.level === 'speed').length;
  const masteredCount = cube.cases.filter((c) => getStatus(c.id) === 'mastered').length;
  const pct = cube.cases.length > 0 ? Math.round((masteredCount / cube.cases.length) * 100) : 0;

  const handleCopySetup = (caseId: string, setup: string) => {
    navigator.clipboard.writeText(setup);
    setCopiedSetupId(caseId);
    sound.playSplitClick();
    setTimeout(() => setCopiedSetupId((prev) => (prev === caseId ? null : prev)), 1600);
  };

  const handleSetLearning = (caseId: string, nextState: LearningState) => {
    setStatus(caseId, nextState);
    if (nextState === 'mastered') sound.playCorrect();
    else sound.playSplitClick();
  };

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: catMeta.shortTitle, to: '/' },
          { label: cube.shortName, to: `/cubes/${cube.id}` },
          { label: 'Cases' },
        ]}
      />

      {/* Top Header */}
      <div className="bg-slate-900/85 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
            <PuzzleEmblemIcon puzzleId={cube.id} size={46} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {cube.cases.length} Cases Chuẩn • Đã thuộc {masteredCount}/{cube.cases.length} ({pct}%)
              </span>
              <span className="text-xs text-slate-400">Mục tiêu: {cube.targetBenchmark}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
              Thư Viện Công Thức {cube.name}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Di chuột hoặc chạm vào bất kỳ ký hiệu xoay nào trong công thức để xem hướng dẫn tiếng Việt ngay lập tức.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenNotation ? (
            <button
              type="button"
              onClick={onOpenNotation}
              className="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <BookOpen size={14} /> Bảng ký hiệu
            </button>
          ) : (
            <Link
              to="/notation"
              className="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <BookOpen size={14} /> Bảng ký hiệu
            </Link>
          )}
          <Link
            to={`/cubes/${cube.id}/simulator`}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Gamepad2 size={14} className="text-purple-400" /> Mô phỏng
          </Link>
          <Link
            to={`/cubes/${cube.id}/timer`}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Timer size={14} className="text-amber-400" /> Bấm giờ
          </Link>
        </div>
      </div>

      {cube.id === '3x3x3' && (
        <div className="bg-emerald-950/35 border border-emerald-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-200">
            <strong className="text-emerald-300">Đang xem bộ 2-Look OLL/PLL (16 cases cơ bản).</strong>{' '}
            Muốn luyện trọn bộ Sub-15 CFOP đầy đủ (Blind Cross + 41 F2L hình 3D + 57 OLL + 21 PLL)?
          </div>
          <Link
            to="/cfop/f2l"
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5 shrink-0"
          >
            <Sparkles size={14} /> Mở Bộ Sub-15 CFOP (119 Cases)
          </Link>
        </div>
      )}

      {/* Active Learning Filter Toolbar */}
      <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-3.5 shadow-lg">
        {/* Level Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => updateParam('level', 'beginner')}
              className={`px-3 py-2 rounded-lg transition-all ${
                levelFilter === 'beginner'
                  ? 'bg-sky-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Cơ bản — Để giải được ({beginnerCount})
            </button>
            <button
              type="button"
              onClick={() => updateParam('level', 'speed')}
              className={`px-3 py-2 rounded-lg transition-all ${
                levelFilter === 'speed'
                  ? 'bg-emerald-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Tốc độ — Tối ưu {cube.targetBenchmark} ({speedCount})
            </button>
            <button
              type="button"
              onClick={() => updateParam('level', 'all')}
              className={`px-3 py-2 rounded-lg transition-all ${
                levelFilter === 'all'
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Tất cả ({cube.cases.length})
            </button>
          </div>

          {/* Local Search + Unmastered Quick Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex items-center flex-1 sm:w-56">
              <Search size={14} className="absolute left-3 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => updateParam('q', e.target.value)}
                placeholder="Lọc nhanh tên case..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 text-xs text-slate-100 outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                updateParam('status', statusFilter === 'unmastered' ? 'all' : 'unmastered')
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                statusFilter === 'unmastered'
                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              <Filter size={13} /> Chỉ hiện case chưa thuộc
            </button>
          </div>
        </div>

        {/* Group Chips (horizontally scrollable on mobile for cubes with many groups like 2x2 CLL / 4x4 PLL) & Status Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-800/80">
          <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap pb-1.5 sm:pb-0 sm:flex-wrap sm:overflow-visible">
            <button
              type="button"
              onClick={() => updateParam('group', 'all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all shrink-0 whitespace-nowrap ${
                groupFilter === 'all'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              Mọi nhóm
            </button>
            {availableGroups.map((grp) => (
              <button
                key={grp.name}
                type="button"
                onClick={() => updateParam('group', grp.name)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 whitespace-nowrap ${
                  groupFilter === grp.name
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {grp.name} <span className="opacity-70">({grp.count})</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 text-[11px] shrink-0">
            {(
              [
                { id: 'all', label: 'Mọi trạng thái' },
                { id: 'learning', label: 'Đang luyện' },
                { id: 'mastered', label: 'Đã thuộc' },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => updateParam('status', st.id)}
                className={`px-2 py-1 rounded-lg font-semibold transition-colors ${
                  statusFilter === st.id
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Hiển thị <strong className="text-white">{filteredCases.length}</strong> / {cube.cases.length} trường hợp
        </span>
        {(levelFilter !== 'all' || groupFilter !== 'all' || statusFilter !== 'all' || searchQuery) && (
          <button
            type="button"
            onClick={() => setSearchParams(new URLSearchParams(), { replace: true })}
            className="text-cyan-400 hover:text-cyan-300 font-bold"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Case Cards Grid */}
      {filteredCases.length === 0 ? (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm font-bold text-white">Không có trường hợp nào khớp bộ lọc hiện tại.</p>
          <p className="text-xs text-slate-400">
            Hãy chuyển sang tab "Tất cả" hoặc tắt bộ lọc "Chỉ hiện case chưa thuộc".
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredCases.map((item) => {
            const st = getStatus(item.id);
            const simUrl = `/cubes/${cube.id}/simulator?alg=${encodeURIComponent(
              item.algorithm
            )}&case=${encodeURIComponent(item.id)}`;

            return (
              <article
                key={item.id}
                className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all shadow-lg ${
                  st === 'mastered'
                    ? 'bg-emerald-950/15 border-emerald-500/35'
                    : st === 'learning'
                    ? 'bg-amber-950/15 border-amber-500/35'
                    : 'bg-slate-900/85 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-3.5">
                  {/* Card Top: Diagram + Name + Badges + Detail Link */}
                  <div className="flex items-start gap-3.5">
                    <Link
                      to={`/cubes/${cube.id}/cases/${item.id}`}
                      className="w-[78px] h-[78px] rounded-2xl bg-slate-950 border border-slate-800 hover:border-cyan-400/60 flex items-center justify-center shrink-0 transition-colors"
                    >
                      <PuzzleCaseDiagram visual={item.visual} size={70} />
                    </Link>

                    <div className="min-w-0 flex-1 space-y-1">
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
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                          {item.group}
                        </span>
                      </div>

                      <Link
                        to={`/cubes/${cube.id}/cases/${item.id}`}
                        className="text-sm sm:text-base font-extrabold text-white hover:text-cyan-300 transition-colors block leading-snug"
                      >
                        {item.name}
                      </Link>

                      <p className="text-xs text-slate-300 leading-relaxed">{item.recognition}</p>
                    </div>
                  </div>

                  {/* Interactive Algorithm with Vietnamese Tooltips + Copy */}
                  <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 space-y-1.5">
                    <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider block">
                      Công thức chính (Chạm/di chuột vào từng ký hiệu để xem giải thích):
                    </span>
                    <InteractiveAlgorithm
                      puzzleId={cube.id}
                      algorithm={item.algorithm}
                      showCopy
                      tone="emerald"
                      size="md"
                    />
                  </div>

                  {/* Setup Scramble + 1-Click Copy */}
                  <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">
                        Setup (Tạo thế luyện trên khối thật):
                      </span>
                      <p className="text-xs font-mono font-semibold text-cyan-300 truncate select-all">
                        {item.setup}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopySetup(item.id, item.setup)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-[11px] font-bold flex items-center gap-1 shrink-0"
                    >
                      {copiedSetupId === item.id ? <CheckCheck size={12} /> : <Copy size={12} />}
                      {copiedSetupId === item.id ? 'Đã copy' : 'Copy Setup'}
                    </button>
                  </div>
                </div>

                {/* Footer: Learning Progress Buttons + Watch Simulation + Detail */}
                <div className="pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  {/* Status Selector */}
                  <div className="flex items-center gap-1 text-[11px]">
                    <button
                      type="button"
                      onClick={() => handleSetLearning(item.id, 'unlearned')}
                      className={`px-2 py-1 rounded-lg font-semibold inline-flex items-center gap-1 transition-colors ${
                        st === 'unlearned'
                          ? 'bg-slate-700 text-white'
                          : 'text-slate-400 hover:text-white bg-slate-950'
                      }`}
                    >
                      <Circle size={11} /> Chưa học
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetLearning(item.id, 'learning')}
                      className={`px-2 py-1 rounded-lg font-semibold inline-flex items-center gap-1 transition-colors ${
                        st === 'learning'
                          ? 'bg-amber-400 text-slate-950 font-bold'
                          : 'text-slate-400 hover:text-amber-300 bg-slate-950'
                      }`}
                    >
                      <Clock size={11} /> Đang luyện
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetLearning(item.id, 'mastered')}
                      className={`px-2 py-1 rounded-lg font-semibold inline-flex items-center gap-1 transition-colors ${
                        st === 'mastered'
                          ? 'bg-emerald-500 text-slate-950 font-bold'
                          : 'text-slate-400 hover:text-emerald-300 bg-slate-950'
                      }`}
                    >
                      <CheckCircle2 size={11} /> Đã thuộc
                    </button>
                  </div>

                  {/* Quick Links: Detail & Watch Simulation */}
                  <div className="flex items-center gap-1.5">
                    <Link
                      to={`/cubes/${cube.id}/cases/${item.id}`}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                    >
                      Chi tiết <ExternalLink size={12} />
                    </Link>
                    <Link
                      to={simUrl}
                      className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold inline-flex items-center gap-1 shadow-sm transition-colors"
                    >
                      <Gamepad2 size={13} /> Xem mô phỏng
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CubeCasesPage;
