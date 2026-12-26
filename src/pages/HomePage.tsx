import type { FC, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gamepad2, Timer } from 'lucide-react';
import { PUZZLE_CATALOG, PUZZLE_CATEGORIES, type PuzzleCatalogItem } from '../data/cubes';
import { PuzzleCaseDiagram, PuzzleEmblemIcon } from '../components/MultiPuzzleDiagram';
import F2LCaseDiagram from '../components/F2LCaseDiagram';
import { OLLDiagram, PLLDiagram } from '../components/TopDownDiagram';
import { ProgressBar } from '../components/ui';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getCaseStorageKey, useLearningProgress } from '../hooks/useLearningProgress';
import { F2L_CASES } from '../data/f2l';
import { OLL_CASES } from '../data/oll';
import { PLL_CASES } from '../data/pll';
import { computeStats, getFullSolves } from '../utils/storage';
import { formatOptionalTime } from '../utils/format';

interface CaseEntry {
  key: string;
  name: string;
  to: string;
  diagram: () => ReactNode;
}

const ALL_CASES: CaseEntry[] = [
  ...F2L_CASES.map((c) => ({
    key: `f2l-${c.id}`,
    name: c.name,
    to: `/cfop/f2l?case=${c.id}`,
    diagram: () => <F2LCaseDiagram alg={c.alg} size={52} />,
  })),
  ...OLL_CASES.map((c) => ({
    key: `oll-${c.id}`,
    name: c.name,
    to: `/cfop/oll-pll?case=${c.id}`,
    diagram: () => <OLLDiagram oll={c} size={48} />,
  })),
  ...PLL_CASES.map((c) => ({
    key: `pll-${c.id}`,
    name: c.name,
    to: `/cfop/oll-pll?tab=pll&case=${c.id}`,
    diagram: () => <PLLDiagram pll={c} size={48} />,
  })),
  ...PUZZLE_CATALOG.flatMap((cube) =>
    cube.cases.map((c) => ({
      key: getCaseStorageKey(c.id),
      name: `${cube.shortName}: ${c.name}`,
      to: `/cubes/${cube.id}/cases/${c.id}`,
      diagram: () => <PuzzleCaseDiagram visual={c.visual} size={52} />,
    }))
  ),
];

const CFOP_KEYS = ALL_CASES.filter((c) => !c.key.startsWith('multi-')).map((c) => c.key);

const CFOP_LINKS = [
  { to: '/cfop/cross', title: 'Cross', text: 'Tính trước lời giải trong 15 giây quan sát' },
  { to: '/cfop/f2l', title: 'F2L', text: '41 case, chọn được slot cắm' },
  { to: '/cfop/oll-pll', title: 'OLL & PLL', text: '78 case và quiz nhận diện 2 mặt' },
  { to: '/cfop/timer', title: 'Bấm giờ', text: 'Chia 4 chặng, chỉ ra chặng đang chậm' },
];

const MAX_RESUME = 4;

export const HomePage: FC = () => {
  useDocumentTitle();
  const { getKeyStatus } = useLearningProgress();

  const learning = ALL_CASES.filter((c) => getKeyStatus(c.key) === 'learning');
  const mastered = ALL_CASES.filter((c) => getKeyStatus(c.key) === 'mastered').length;
  const cfopMastered = CFOP_KEYS.filter((key) => getKeyStatus(key) === 'mastered').length;
  const best = computeStats(getFullSolves()).best;

  return (
    <div className="space-y-12">
      <section className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Bạn đang cầm khối nào?
          </h1>
          <p className="mt-3 text-base leading-7 text-muted">
            Chọn khối để học công thức có hình minh họa, xem mô phỏng từng bước và bấm giờ.
          </p>
        </div>
        <dl className="flex gap-8">
          <div>
            <dt className="text-[13px] text-muted">Đã thuộc</dt>
            <dd className="font-mono text-2xl font-bold tabular-nums">
              {mastered}
              <span className="text-base font-medium text-faint">/{ALL_CASES.length}</span>
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted">Đang luyện</dt>
            <dd className="font-mono text-2xl font-bold tabular-nums">{learning.length}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted">Kỷ lục 3x3</dt>
            <dd className="font-mono text-2xl font-bold tabular-nums">{formatOptionalTime(best)}</dd>
          </div>
        </dl>
      </section>

      {learning.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold">Luyện tiếp</h2>
          <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {learning.slice(0, MAX_RESUME).map((item) => (
              <li key={item.key}>
                <Link
                  to={item.to}
                  className="card flex h-full items-center gap-3 p-3 transition-colors hover:border-line-strong"
                >
                  <span className="shrink-0">{item.diagram()}</span>
                  <span className="line-clamp-2 text-sm font-medium">{item.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          {learning.length > MAX_RESUME && (
            <p className="mt-2 text-[13px] text-muted">
              Và {learning.length - MAX_RESUME} case khác đang luyện.
            </p>
          )}
        </section>
      )}

      {PUZZLE_CATEGORIES.map((cat, idx) => {
        const cubes = PUZZLE_CATALOG.filter((p) => p.category === cat.id);
        return (
        <section key={cat.id}>
          <h2 className="text-lg font-semibold">{cat.shortTitle}</h2>
          <ul
            className={`mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 ${
              cubes.length % 4 === 0 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'
            }`}
          >
            {cubes.map((cube) => (
              <CubeCard
                key={cube.id}
                cube={cube}
                mastered={
                  cube.cases.filter((c) => getKeyStatus(getCaseStorageKey(c.id)) === 'mastered')
                    .length
                }
              />
            ))}
          </ul>

          {idx === 0 && (
            <div className="card mt-3 p-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h3 className="font-semibold">Luyện CFOP cho 3x3</h3>
                  <p className="mt-0.5 text-sm text-muted">
                    Lộ trình đầy đủ để xuống dưới 15 giây, đã thuộc {cfopMastered}/
                    {CFOP_KEYS.length} case.
                  </p>
                </div>
              </div>
              <ul className="mt-4 grid grid-cols-1 gap-x-6 sm:grid-cols-2 xl:grid-cols-4">
                {CFOP_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="group flex h-full items-start justify-between gap-3 border-t border-line py-3.5"
                    >
                      <span>
                        <span className="block text-sm font-semibold group-hover:text-accent">
                          {link.title}
                        </span>
                        <span className="mt-0.5 block text-[13px] leading-5 text-muted">
                          {link.text}
                        </span>
                      </span>
                      <ArrowRight
                        size={16}
                        className="mt-0.5 shrink-0 text-faint group-hover:text-accent"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
        );
      })}
    </div>
  );
};

const CubeCard: FC<{ cube: PuzzleCatalogItem; mastered: number }> = ({ cube, mastered }) => (
  <li className="card relative flex flex-col gap-4 p-4 transition-colors hover:border-line-strong">
    <div className="flex items-center gap-3.5">
      <PuzzleEmblemIcon puzzleId={cube.id} size={56} className="shrink-0" />
      <div className="min-w-0">
        <h3 className="font-semibold">
          <Link to={`/cubes/${cube.id}`} className="after:absolute after:inset-0 after:rounded-2xl">
            {cube.shortName}
          </Link>
        </h3>
        <p className="text-[13px] text-muted">
          {cube.cases.length} công thức, mục tiêu {cube.targetBenchmark}
        </p>
      </div>
    </div>
    <div className="mt-auto flex items-center gap-3">
      <div className="flex-1">
        <ProgressBar
          value={mastered}
          total={cube.cases.length}
          label={`Tiến độ ${cube.shortName}`}
        />
        <p className="mt-1.5 text-xs text-faint">
          Đã thuộc {mastered}/{cube.cases.length}
        </p>
      </div>
      <Link
        to={`/cubes/${cube.id}/simulator`}
        aria-label={`Mô phỏng ${cube.shortName}`}
        title="Mô phỏng"
        className="btn btn-icon btn-secondary relative"
      >
        <Gamepad2 size={17} />
      </Link>
      <Link
        to={`/cubes/${cube.id}/timer`}
        aria-label={`Bấm giờ ${cube.shortName}`}
        title="Bấm giờ"
        className="btn btn-icon btn-secondary relative"
      >
        <Timer size={17} />
      </Link>
    </div>
  </li>
);

export default HomePage;
