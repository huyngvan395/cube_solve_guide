import { useMemo, type FC } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { getPuzzleById, type PuzzleTrainingCase } from '../data/cubes';
import { PuzzleCaseDiagram } from '../components/MultiPuzzleDiagram';
import { CubeHeader } from '../components/CubeHeader';
import { CopyButton, EmptyState, Segmented, StatusPicker } from '../components/ui';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { normalizeText } from '../utils/format';
import { NotFoundPage } from './NotFoundPage';
import type { LearningState } from '../types/cfop';

const LEVELS = ['all', 'beginner', 'speed'] as const;
const STATUSES = ['all', 'unmastered', 'learning', 'mastered'] as const;

function pick<T extends string>(value: string | null, allowed: readonly T[]): T {
  return allowed.includes(value as T) ? (value as T) : allowed[0];
}

export const CubeCasesPage: FC = () => {
  const { cubeId } = useParams<{ cubeId: string }>();
  const { search } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const cube = getPuzzleById(cubeId);
  const { getStatus, setStatus } = useLearningProgress();
  useDocumentTitle(cube && `Công thức ${cube.shortName}`);

  // Filters live in the URL so they survive reload, sharing and the back button.
  const level = pick(searchParams.get('level'), LEVELS);
  const status = pick(searchParams.get('status'), STATUSES);
  const group = searchParams.get('group') || 'all';
  const query = searchParams.get('q') || '';

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    if (key === 'level') next.delete('group');
    setSearchParams(next, { replace: true });
  };

  const inLevel = useMemo(
    () => (cube?.cases ?? []).filter((c) => level === 'all' || c.level === level),
    [cube, level]
  );
  const groups = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of inLevel) counts.set(c.group, (counts.get(c.group) || 0) + 1);
    return Array.from(counts, ([name, count]) => ({ name, count }));
  }, [inLevel]);

  const cases = useMemo(() => {
    const words = normalizeText(query).split(/\s+/).filter(Boolean);
    return inLevel.filter((c) => {
      if (group !== 'all' && c.group !== group) return false;
      const st = getStatus(c.id);
      if (status === 'unmastered' && st === 'mastered') return false;
      if (status !== 'all' && status !== 'unmastered' && st !== status) return false;
      if (words.length === 0) return true;
      const hay = normalizeText(`${c.name} ${c.group} ${c.recognition} ${c.algorithm} ${c.tips || ''}`);
      return words.every((w) => hay.includes(w));
    });
  }, [inLevel, group, status, query, getStatus]);

  if (!cube) return <NotFoundPage />;

  const hasFilter = level !== 'all' || status !== 'all' || group !== 'all' || query !== '';
  const clearFilters = () => setSearchParams(new URLSearchParams(), { replace: true });
  const countLevel = (id: 'beginner' | 'speed') => cube.cases.filter((c) => c.level === id).length;

  return (
    <div className="space-y-6">
      <CubeHeader cube={cube} active="cases" />

      <section aria-label="Bộ lọc" className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            label="Cấp độ"
            value={level}
            onChange={(v) => setParam('level', v)}
            options={[
              { id: 'all', label: 'Tất cả' },
              { id: 'beginner', label: `Cơ bản (${countLevel('beginner')})` },
              { id: 'speed', label: `Tốc độ (${countLevel('speed')})` },
            ]}
          />
          <select
            aria-label="Trạng thái học"
            value={status}
            onChange={(e) => setParam('status', e.target.value)}
            className="field !w-auto pr-8"
          >
            <option value="all">Mọi trạng thái</option>
            <option value="unmastered">Chưa thuộc</option>
            <option value="learning">Đang luyện</option>
            <option value="mastered">Đã thuộc</option>
          </select>
          <div className="relative w-full sm:ml-auto sm:w-64">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setParam('q', e.target.value)}
              placeholder="Lọc theo tên, công thức…"
              aria-label="Lọc công thức"
              className="field !pl-9"
            />
          </div>
        </div>
        {groups.length > 1 && (
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            <button
              type="button"
              aria-pressed={group === 'all'}
              onClick={() => setParam('group', 'all')}
              className="chip"
            >
              Mọi nhóm
            </button>
            {groups.map((grp) => (
              <button
                key={grp.name}
                type="button"
                aria-pressed={group === grp.name}
                onClick={() => setParam('group', grp.name)}
                className="chip"
              >
                {grp.name} <span className="text-faint">{grp.count}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="flex min-h-9 items-center justify-between text-sm text-muted">
        <span aria-live="polite">
          {cases.length === cube.cases.length
            ? `${cases.length} công thức`
            : `${cases.length} trong ${cube.cases.length} công thức`}
        </span>
        {hasFilter && (
          <button type="button" onClick={clearFilters} className="btn btn-sm btn-ghost">
            Xóa bộ lọc
          </button>
        )}
      </div>

      {cases.length === 0 ? (
        <div className="card">
          <EmptyState
            title="Không có công thức nào khớp"
            action={
              <button type="button" onClick={clearFilters} className="btn btn-secondary">
                Xóa bộ lọc
              </button>
            }
          >
            Thử bỏ bớt điều kiện lọc hoặc đổi từ khóa.
          </EmptyState>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {cases.map((item) => (
            <CaseCard
              key={item.id}
              item={item}
              to={`/cubes/${cube.id}/cases/${item.id}`}
              listSearch={search}
              status={getStatus(item.id)}
              onStatus={(st) => setStatus(item.id, st)}
            />
          ))}
        </ul>
      )}
    </div>
  );
};

const CaseCard: FC<{
  item: PuzzleTrainingCase;
  to: string;
  listSearch: string;
  status: LearningState;
  onStatus: (state: LearningState) => void;
}> = ({ item, to, listSearch, status, onStatus }) => (
  <li className="card relative flex flex-col p-4 transition-colors hover:border-line-strong">
    <div className="flex gap-3.5">
      <PuzzleCaseDiagram visual={item.visual} size={76} className="shrink-0" />
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold leading-snug">
          <Link
            to={to}
            state={{ listSearch }}
            className="after:absolute after:inset-0 after:rounded-2xl"
          >
            {item.name}
          </Link>
        </h2>
        <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-muted">{item.recognition}</p>
      </div>
    </div>
    <p className="alg mt-3 text-sm">{item.algorithm}</p>
    <div className="relative mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
      <StatusPicker value={status} onChange={onStatus} className="[&_button]:!px-2" />
      <CopyButton
        text={item.setup}
        label="Setup"
        className="btn btn-sm btn-ghost -mr-2 !px-2"
      />
    </div>
  </li>
);

export default CubeCasesPage;
