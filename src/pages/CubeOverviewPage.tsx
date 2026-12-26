import type { FC } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getPuzzleById } from '../data/cubes';
import Rubik3DViewer from '../components/Rubik3DViewer';
import { CubeHeader } from '../components/CubeHeader';
import { LevelTag, ProgressBar } from '../components/ui';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { useCubeSettings } from '../context/CubeSettingsContext';
import { NotFoundPage } from './NotFoundPage';

export const CubeOverviewPage: FC = () => {
  const { cubeId } = useParams<{ cubeId: string }>();
  const cube = getPuzzleById(cubeId);
  const { getStatus } = useLearningProgress();
  const { orientSetup } = useCubeSettings();
  useDocumentTitle(cube?.shortName);

  if (!cube) return <NotFoundPage />;

  const countMastered = (cases: typeof cube.cases) =>
    cases.filter((c) => getStatus(c.id) === 'mastered').length;
  const mastered = countMastered(cube.cases);
  const nextCase = cube.cases.find((c) => getStatus(c.id) !== 'mastered');
  const groups = Array.from(new Set(cube.cases.map((c) => c.group))).map((name) => {
    const cases = cube.cases.filter((c) => c.group === name);
    return { name, total: cases.length, mastered: countMastered(cases), level: cases[0].level };
  });
  const setup = orientSetup(cube.id);

  return (
    <div className="space-y-10">
      <CubeHeader cube={cube} active="overview" />

      <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <div>
          <p className="max-w-prose text-base leading-7 text-ink">{cube.description}</p>
          <dl className="mt-6 grid grid-cols-1 gap-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-[13px] text-faint">Cấu tạo</dt>
              <dd className="mt-0.5 leading-6">{cube.piecesSummary}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-faint">Parity</dt>
              <dd className={`mt-0.5 leading-6 ${cube.hasParity ? 'text-warn' : ''}`}>
                {cube.parityNote}
              </dd>
            </div>
          </dl>
          <div className="mt-7 max-w-md">
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-muted">Tiến độ</span>
              <span className="font-mono font-bold tabular-nums">
                {mastered}/{cube.cases.length}
              </span>
            </div>
            <ProgressBar
              value={mastered}
              total={cube.cases.length}
              label={`Tiến độ ${cube.shortName}`}
            />
            <div className="mt-5 flex flex-wrap gap-2">
              {nextCase ? (
                <Link to={`/cubes/${cube.id}/cases/${nextCase.id}`} className="btn btn-primary">
                  {mastered > 0 ? 'Học case tiếp theo' : 'Học case đầu tiên'}
                </Link>
              ) : (
                <Link to={`/cubes/${cube.id}/timer`} className="btn btn-primary">
                  Đã thuộc hết, bấm giờ thôi
                </Link>
              )}
              <Link to={`/cubes/${cube.id}/cases`} className="btn btn-secondary">
                Xem tất cả công thức
              </Link>
            </div>
          </div>
        </div>
        <Rubik3DViewer
          key={`${cube.id}-${setup}`}
          puzzle={cube.id}
          visualization={cube.defaultVisualization}
          experimentalSetupAlg={setup}
          cameraLatitude={cube.cameraLatitude}
          cameraLongitude={cube.cameraLongitude}
          className="card h-[260px] w-full sm:h-[320px]"
        />
      </section>

      {cube.id === '3x3x3' && (
        <Link
          to="/cfop/f2l"
          className="card group flex items-center justify-between gap-4 p-5 transition-colors hover:border-line-strong"
        >
          <span>
            <span className="block font-semibold">Đã thuộc 2-Look? Chuyển sang CFOP đầy đủ</span>
            <span className="mt-0.5 block text-sm text-muted">
              Cross, 41 F2L, 57 OLL, 21 PLL và bấm giờ chia chặng.
            </span>
          </span>
          <ArrowRight size={18} className="shrink-0 text-faint group-hover:text-accent" />
        </Link>
      )}

      <section>
        <h2 className="text-lg font-semibold">Lộ trình học</h2>
        <ol className="mt-4 grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-3">
          {cube.roadmap.map((step) => (
            <li key={step.phase} className="border-t-2 border-line pt-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] text-faint">{step.phase}</span>
                <LevelTag level={step.level} />
              </div>
              <h3 className="mt-1.5 font-semibold leading-snug">{step.title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted">{step.summary}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Nhóm công thức</h2>
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((grp) => (
            <li key={grp.name}>
              <Link
                to={`/cubes/${cube.id}/cases?group=${encodeURIComponent(grp.name)}`}
                className="card block p-4 transition-colors hover:border-line-strong"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold">{grp.name}</span>
                  <LevelTag level={grp.level} />
                </span>
                <span className="mb-2 mt-1 block text-[13px] text-muted">
                  Đã thuộc {grp.mastered}/{grp.total}
                </span>
                <ProgressBar value={grp.mastered} total={grp.total} label={`Tiến độ ${grp.name}`} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default CubeOverviewPage;
