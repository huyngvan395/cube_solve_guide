import { useEffect, useRef, useState, type FC } from 'react';
import { Trash2, X } from 'lucide-react';
import Rubik3DViewer, { type Rubik3DViewerHandle } from '../Rubik3DViewer';
import { SolveStats } from '../SolveStats';
import { TimerScramble } from '../TimerScramble';
import { TimerStage } from '../TimerStage';
import { EmptyState } from '../ui';
import { useFreeScramble } from '../../hooks/useFreeScramble';
import { useSolveTimer } from '../../hooks/useSolveTimer';
import { generateWcaScramble } from '../../utils/cubeScrambler';
import { formatOptionalTime, formatTime } from '../../utils/format';
import { ignoresShortcut } from '../../utils/keyboard';
import { sound } from '../../utils/audio';
import {
  clearAllSolves,
  computeStats,
  deleteSolve,
  getFullSolves,
  saveSolve,
} from '../../utils/storage';
import { SUB_15_BENCHMARKS, type SplitTimes } from '../../types/cfop';
import { useCubeSettings } from '../../context/CubeSettingsContext';

const PHASES: Array<{ id: keyof SplitTimes; name: string; target: number }> = [
  { id: 'cross', name: 'Cross', target: SUB_15_BENCHMARKS.cross },
  { id: 'f2l', name: 'F2L', target: SUB_15_BENCHMARKS.f2l },
  { id: 'oll', name: 'OLL', target: SUB_15_BENCHMARKS.oll },
  { id: 'pll', name: 'PLL', target: SUB_15_BENCHMARKS.pll },
];

// csTimer key bindings.
const KEYBOARD_MOVES: Record<string, string> = {
  j: 'U', f: "U'", i: 'R', k: "R'", d: 'L', e: "L'",
  h: 'F', g: "F'", s: 'D', l: "D'", w: 'B', o: "B'",
  ';': 'y', a: "y'", t: 'x', y: "x'", n: 'z', b: "z'",
};

export const SplitTimer: FC = () => {
  const { bottomColor, getSetupWithBottomColor } = useCubeSettings();
  const [solves, setSolves] = useState(getFullSolves);
  const [scramble, setScramble] = useState(() => generateWcaScramble(21));
  const [isFree, setIsFree] = useFreeScramble();
  const [splitEnabled, setSplitEnabled] = useState(true);
  const [virtualCube, setVirtualCube] = useState(false);
  const viewerRef = useRef<Rubik3DViewerHandle | null>(null);

  const timer = useSolveTimer({
    phaseCount: splitEnabled ? PHASES.length : 1,
    onFinish: (total, splits) => {
      sound.playTimerStop(total < SUB_15_BENCHMARKS.total);
      saveSolve({
        id: `solve-${Date.now()}`,
        timestamp: Date.now(),
        totalTime: total,
        splits: splitEnabled
          ? Object.fromEntries(PHASES.map((p, i) => [p.id, splits[i]]))
          : undefined,
        scramble: isFree ? undefined : scramble,
      });
      setSolves(getFullSolves());
      if (!isFree) setScramble(generateWcaScramble(21));
    },
  });

  useEffect(() => {
    if (!virtualCube) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const move = KEYBOARD_MOVES[e.key.toLowerCase()];
      if (!move || ignoresShortcut(e)) return;
      e.preventDefault();
      viewerRef.current?.addMove(move);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [virtualCube]);

  const stats = computeStats(solves);
  // Free mode starts the virtual cube solved, so the player scrambles it with the keyboard.
  const virtualSetup = isFree ? '' : scramble;

  return (
    <div className="space-y-6">
      <TimerScramble
        scramble={scramble}
        isFree={isFree}
        onFreeChange={setIsFree}
        onNew={() => setScramble(generateWcaScramble(21))}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <TimerStage
          timer={timer}
          phases={splitEnabled ? PHASES : []}
          targetSeconds={SUB_15_BENCHMARKS.total}
          targetLabel="Sub-15"
        >
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={splitEnabled}
                onChange={(e) => {
                  setSplitEnabled(e.target.checked);
                  e.target.blur();
                }}
                className="h-4 w-4 accent-accent"
              />
              Chia 4 chặng
            </label>
            <label className="hidden cursor-pointer items-center gap-3 lg:flex">
              <input
                type="checkbox"
                checked={virtualCube}
                onChange={(e) => {
                  setVirtualCube(e.target.checked);
                  e.target.blur();
                }}
                className="h-4 w-4 accent-accent"
              />
              Khối ảo điều khiển bằng bàn phím
            </label>
          </div>
          {virtualCube && (
            <div className="hidden gap-5 lg:grid lg:grid-cols-2">
              <Rubik3DViewer
                ref={viewerRef}
                key={`virtual-${virtualSetup}-${bottomColor}`}
                experimentalSetupAlg={getSetupWithBottomColor(virtualSetup)}
                cameraLatitude={25}
                cameraLongitude={45}
                className="h-52 w-full rounded-xl bg-page"
              />
              <dl className="grid grid-cols-3 content-center gap-x-4 gap-y-2 text-sm">
                {Object.entries(KEYBOARD_MOVES).map(([key, move]) => (
                  <div key={key} className="flex items-center gap-2">
                    <dt className="kbd uppercase">{key}</dt>
                    <dd className="font-mono font-bold">{move}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </TimerStage>

        <aside className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-4 text-sm font-semibold">
              Thành tích{stats.count > 0 && `, ${stats.count} lần giải`}
            </h2>
            <SolveStats {...stats} />
          </section>
          <section className="card p-5">
            <h2 className="text-sm font-semibold">Chặng nào đang chậm?</h2>
            <p className="mt-1.5 text-sm leading-6 text-muted">{stats.bottleneckReport}</p>
            <ul className="mt-4 space-y-3.5">
              {PHASES.map((p) => (
                <SplitBar
                  key={p.id}
                  name={p.name}
                  average={stats.splitAverages[p.id]}
                  target={p.target}
                />
              ))}
            </ul>
            <p className="mt-4 text-xs text-faint">Vạch đứng là mức cần đạt để giải dưới 15 giây.</p>
          </section>
        </aside>
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line py-3 pl-5 pr-3">
          <h2 className="text-sm font-semibold">Lịch sử giải</h2>
          {solves.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (
                  !window.confirm(
                    `Xóa cả ${solves.length} lần giải, kèm kết quả các lượt luyện Cross, F2L, OLL, PLL?`
                  )
                )
                  return;
                clearAllSolves();
                setSolves([]);
              }}
              className="btn btn-sm btn-danger"
            >
              <Trash2 size={15} /> Xóa toàn bộ
            </button>
          )}
        </div>
        {solves.length === 0 ? (
          <EmptyState title="Chưa có lần giải nào">
            {isFree ? 'Xáo khối tùy ý' : 'Xáo khối theo scramble ở trên'}, giữ Space hoặc giữ ngón tay
            lên đồng hồ để bắt đầu.
          </EmptyState>
        ) : (
          <div className="max-h-96 overflow-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="sticky top-0 bg-surface text-[13px] text-faint">
                <tr>
                  <th className="py-2.5 pl-5 pr-3 font-medium">#</th>
                  <th className="px-3 py-2.5 font-medium">Tổng</th>
                  {PHASES.map((p) => (
                    <th key={p.id} className="px-3 py-2.5 font-medium">
                      {p.name}
                    </th>
                  ))}
                  <th className="px-3 py-2.5 font-medium">Scramble</th>
                  <th className="py-2.5 pl-3 pr-3">
                    <span className="sr-only">Xóa</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line font-mono tabular-nums">
                {solves.slice(0, 50).map((s, idx) => (
                  <tr key={s.id}>
                    <td className="py-1.5 pl-5 pr-3 text-faint">{solves.length - idx}</td>
                    <td
                      className={`px-3 py-1.5 font-bold ${
                        s.totalTime < SUB_15_BENCHMARKS.total ? 'text-good' : 'text-ink'
                      }`}
                    >
                      {formatTime(s.totalTime)}
                    </td>
                    {PHASES.map((p) => (
                      <td key={p.id} className="px-3 py-1.5 text-muted">
                        {formatOptionalTime(s.splits?.[p.id])}
                      </td>
                    ))}
                    <td className="w-full max-w-0 truncate px-3 py-1.5 text-faint" title={s.scramble}>
                      {s.scramble ?? 'Tự xáo'}
                    </td>
                    <td className="py-1.5 pl-3 pr-3">
                      <button
                        type="button"
                        aria-label={`Xóa lần giải ${formatTime(s.totalTime)}`}
                        onClick={() => {
                          deleteSolve(s.id);
                          setSolves(getFullSolves());
                        }}
                        className="btn btn-icon btn-ghost !min-h-9 !w-9"
                      >
                        <X size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

/** Bar runs to twice the target, so the target mark always sits in the middle. */
const SplitBar: FC<{ name: string; average: number | null; target: number }> = ({
  name,
  average,
  target,
}) => (
  <li>
    <div className="mb-1.5 flex justify-between text-[13px]">
      <span className="font-medium">{name}</span>
      <span className="font-mono tabular-nums text-muted">
        {formatOptionalTime(average)} / {formatTime(target)}
      </span>
    </div>
    <div className="relative h-1.5 rounded-full bg-raised">
      {average !== null && (
        <div
          className={`h-full rounded-full ${average <= target ? 'bg-good' : 'bg-warn'}`}
          style={{ width: `${Math.min(100, (average / target) * 50)}%` }}
        />
      )}
      <span className="absolute -inset-y-1 left-1/2 w-0.5 bg-muted" />
    </div>
  </li>
);
