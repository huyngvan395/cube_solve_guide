import { useState, type FC } from 'react';
import { useParams } from 'react-router-dom';
import { Trash2, X } from 'lucide-react';
import { getPuzzleById, type PuzzleCatalogItem } from '../data/cubes';
import Rubik3DViewer from '../components/Rubik3DViewer';
import { CubeHeader } from '../components/CubeHeader';
import { SolveStats } from '../components/SolveStats';
import { TimerScramble } from '../components/TimerScramble';
import { TimerStage } from '../components/TimerStage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useFreeScramble } from '../hooks/useFreeScramble';
import { useSolveTimer } from '../hooks/useSolveTimer';
import {
  clearMultiPuzzleSolves,
  computeMultiPuzzleStats,
  deleteMultiPuzzleSolve,
  generatePuzzleScramble,
  getMultiPuzzleSolves,
  saveMultiPuzzleSolve,
} from '../utils/multiPuzzleScrambler';
import { useCubeSettings } from '../context/CubeSettingsContext';
import { formatTime } from '../utils/format';
import { sound } from '../utils/audio';
import { NotFoundPage } from './NotFoundPage';

export const CubeTimerPage: FC = () => {
  const { cubeId } = useParams<{ cubeId: string }>();
  const cube = getPuzzleById(cubeId);
  useDocumentTitle(cube && `Bấm giờ ${cube.shortName}`);
  // Keyed so scramble, times and history never carry over to another puzzle.
  return cube ? <CubeTimer key={cube.id} cube={cube} /> : <NotFoundPage />;
};

const CubeTimer: FC<{ cube: PuzzleCatalogItem }> = ({ cube }) => {
  const { orientSetup } = useCubeSettings();
  const [scramble, setScramble] = useState(() => generatePuzzleScramble(cube.id));
  const [isFree, setIsFree] = useFreeScramble();
  const [solves, setSolves] = useState(() => getMultiPuzzleSolves(cube.id));
  const [splitEnabled, setSplitEnabled] = useState(false);

  const phases = splitEnabled
    ? cube.splitPhases.map((p) => ({ name: p.name, target: cube.targetSeconds * p.targetRatio }))
    : [];

  const timer = useSolveTimer({
    phaseCount: Math.max(1, phases.length),
    onFinish: (total, splits) => {
      sound.playTimerStop(total <= cube.targetSeconds);
      setSolves(
        saveMultiPuzzleSolve({
          id: `${cube.id}-${Date.now()}`,
          puzzleId: cube.id,
          timestamp: Date.now(),
          totalTime: total,
          splits: splitEnabled ? splits : undefined,
          scramble: isFree ? undefined : scramble,
        })
      );
      if (!isFree) setScramble(generatePuzzleScramble(cube.id));
    },
  });

  const stats = computeMultiPuzzleStats(solves);
  const setup = orientSetup(cube.id, scramble);

  return (
    <div className="space-y-6">
      <CubeHeader cube={cube} active="timer" />
      <TimerScramble
        scramble={scramble}
        isFree={isFree}
        onFreeChange={setIsFree}
        onNew={() => setScramble(generatePuzzleScramble(cube.id))}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <TimerStage
          timer={timer}
          phases={phases}
          targetSeconds={cube.targetSeconds}
          targetLabel={cube.targetBenchmark}
        >
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={splitEnabled}
              onChange={(e) => {
                setSplitEnabled(e.target.checked);
                e.target.blur();
              }}
              className="h-4 w-4 accent-accent"
            />
            <span>
              Chia {cube.splitPhases.length} chặng
              <span className="text-muted">, chốt từng chặng khi đang giải</span>
            </span>
          </label>
        </TimerStage>

        <aside className="space-y-6">
          {!isFree && (
            <section className="card p-4">
              <h2 className="text-sm font-semibold">Khối sau khi scramble</h2>
              <Rubik3DViewer
                key={`${cube.id}-${setup}`}
                puzzle={cube.id}
                visualization={cube.defaultVisualization}
                experimentalSetupAlg={setup}
                cameraLatitude={cube.cameraLatitude}
                cameraLongitude={cube.cameraLongitude}
                className="mt-2 h-44 w-full"
              />
            </section>
          )}

          <section className="card p-5">
            <h2 className="mb-4 text-sm font-semibold">
              Thành tích{stats.count > 0 && `, ${stats.count} lần giải`}
            </h2>
            <SolveStats {...stats} />
            {solves.length > 0 && (
              <>
                <ol className="mt-5 max-h-56 overflow-y-auto border-t border-line pt-2">
                  {solves.slice(0, 50).map((s, idx) => (
                    <li key={s.id} className="flex items-center gap-3 text-sm">
                      <span className="w-9 font-mono text-[13px] text-faint">
                        {solves.length - idx}
                      </span>
                      <span
                        title={s.scramble}
                        className={`flex-1 font-mono font-bold tabular-nums ${
                          s.totalTime <= cube.targetSeconds ? 'text-good' : 'text-ink'
                        }`}
                      >
                        {formatTime(s.totalTime)}
                      </span>
                      {!s.scramble && <span className="text-xs text-faint">Tự xáo</span>}
                      <button
                        type="button"
                        aria-label={`Xóa lần giải ${formatTime(s.totalTime)}`}
                        onClick={() => {
                          deleteMultiPuzzleSolve(s.id);
                          setSolves(getMultiPuzzleSolves(cube.id));
                        }}
                        className="btn btn-icon btn-ghost !min-h-9 !w-9"
                      >
                        <X size={15} />
                      </button>
                    </li>
                  ))}
                </ol>
                <button
                  type="button"
                  onClick={() => {
                    if (!window.confirm(`Xóa cả ${solves.length} lần giải ${cube.shortName}?`)) return;
                    clearMultiPuzzleSolves(cube.id);
                    setSolves([]);
                  }}
                  className="btn btn-sm btn-danger mt-2 w-full"
                >
                  <Trash2 size={15} /> Xóa toàn bộ
                </button>
              </>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
};

export default CubeTimerPage;
