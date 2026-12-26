import { useEffect, useState, type FC } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Gamepad2 } from 'lucide-react';
import { getCaseBySlug } from '../data/cubes';
import { PuzzleCaseDiagram } from '../components/MultiPuzzleDiagram';
import { AlgPlayer } from '../components/AlgPlayer';
import { CopyButton, LevelTag, Segmented, StatusPicker } from '../components/ui';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { useCubeSettings } from '../context/CubeSettingsContext';
import { ignoresShortcut } from '../utils/keyboard';
import { NotFoundPage } from './NotFoundPage';

export const CaseDetailPage: FC = () => {
  const { cubeId, caseId } = useParams<{ cubeId: string; caseId: string }>();
  const navigate = useNavigate();
  const { state } = useLocation();
  const found = getCaseBySlug(cubeId, caseId);
  const { getStatus, setStatus } = useLearningProgress();
  const { orientSetup } = useCubeSettings();
  const [visFormat, setVisFormat] = useState<'auto' | '2D'>(
    found?.puzzle.defaultVisualization || 'auto'
  );
  useDocumentTitle(found && `${found.item.name}, ${found.puzzle.shortName}`);

  const cases = found?.puzzle.cases ?? [];
  const idx = found ? cases.indexOf(found.item) : -1;
  const prevCase = cases[idx - 1];
  const nextCase = cases[idx + 1];
  const pathFor = (id: string) => `/cubes/${cubeId}/cases/${id}`;

  // Left/right arrows move between cases, unless a control is using them.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (ignoresShortcut(e)) return;
      const target = e.key === 'ArrowLeft' ? prevCase : e.key === 'ArrowRight' ? nextCase : null;
      if (target) navigate(`/cubes/${cubeId}/cases/${target.id}`, { state });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cubeId, navigate, nextCase, prevCase, state]);

  if (!found) return <NotFoundPage />;
  const { puzzle, item } = found;
  const listSearch: string = state?.listSearch ?? '';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          to={`/cubes/${puzzle.id}/cases${listSearch}`}
          className="btn btn-sm btn-ghost -ml-3 min-w-0"
        >
          <ArrowLeft size={16} className="shrink-0" />
          <span className="truncate">Công thức {puzzle.shortName}</span>
        </Link>
        <nav aria-label="Chuyển case" className="flex shrink-0 items-center gap-1.5">
          <span className="mr-1 font-mono text-[13px] tabular-nums text-faint">
            {idx + 1}/{cases.length}
          </span>
          {prevCase ? (
            <Link
              to={pathFor(prevCase.id)}
              state={state}
              aria-label={`Case trước: ${prevCase.name}`}
              title={prevCase.name}
              className="btn btn-icon btn-secondary"
            >
              <ChevronLeft size={18} />
            </Link>
          ) : (
            <span className="btn btn-icon btn-secondary opacity-40">
              <ChevronLeft size={18} />
            </span>
          )}
          {nextCase ? (
            <Link
              to={pathFor(nextCase.id)}
              state={state}
              aria-label={`Case sau: ${nextCase.name}`}
              title={nextCase.name}
              className="btn btn-icon btn-secondary"
            >
              <ChevronRight size={18} />
            </Link>
          ) : (
            <span className="btn btn-icon btn-secondary opacity-40">
              <ChevronRight size={18} />
            </span>
          )}
        </nav>
      </div>

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <PuzzleCaseDiagram visual={item.visual} size={72} className="shrink-0" />
          <div className="min-w-0">
            <h1 className="text-xl font-bold leading-tight sm:text-2xl">{item.name}</h1>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <LevelTag level={item.level} />
              <span className="tag">{item.group}</span>
            </div>
          </div>
        </div>
        <StatusPicker value={getStatus(item.id)} onChange={(st) => setStatus(item.id, st)} />
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className="card p-4 sm:p-5">
          <AlgPlayer
            puzzle={puzzle.id}
            alg={item.algorithm}
            setup={orientSetup(puzzle.id, item.setup)}
            visualization={visFormat}
            cameraLatitude={puzzle.cameraLatitude}
            cameraLongitude={puzzle.cameraLongitude}
            toolbar={
              <Segmented
                label="Kiểu hiển thị"
                className="ml-auto"
                value={visFormat}
                onChange={setVisFormat}
                options={[
                  { id: 'auto' as const, label: '3D' },
                  { id: '2D' as const, label: '2D' },
                ]}
              />
            }
          />
        </section>

        <div className="space-y-6">
          <section>
            <h2 className="text-sm font-semibold">Cách nhận diện</h2>
            <p className="mt-1.5 text-[15px] leading-7 text-muted">{item.recognition}</p>
          </section>
          {item.tips && (
            <section>
              <h2 className="text-sm font-semibold">Mẹo</h2>
              <p className="mt-1.5 text-[15px] leading-7 text-muted">{item.tips}</p>
            </section>
          )}
          <section className="border-t border-line pt-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold">Công thức</h2>
              <CopyButton text={item.algorithm} />
            </div>
            <p className="alg mt-1.5 text-[15px]">{item.algorithm}</p>
            {item.altAlgorithms?.map((alt) => (
              <p key={alt} className="alg mt-1.5 text-[15px] !text-muted">
                <span className="font-sans text-[13px] text-faint">Cách khác: </span>
                {alt}
              </p>
            ))}
          </section>
          <section className="border-t border-line pt-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold">Tạo thế này trên khối thật</h2>
              <CopyButton text={item.setup} />
            </div>
            <p className="alg mt-1.5 select-all text-[15px]">{item.setup}</p>
            <p className="mt-1 text-[13px] text-faint">Bắt đầu từ khối đã giải xong.</p>
          </section>
          <Link
            to={`/cubes/${puzzle.id}/simulator?case=${encodeURIComponent(item.id)}`}
            className="btn btn-secondary w-full"
          >
            <Gamepad2 size={17} /> Tự xoay thế này trong mô phỏng
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CaseDetailPage;
