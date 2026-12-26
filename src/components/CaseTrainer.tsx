import { useMemo, useRef, useState, type FC, type ReactNode } from 'react';
import { Check, LayoutGrid, List, Shuffle, Target } from 'lucide-react';
import type { SlotPosition } from '../types/cfop';
import { AlgPlayer } from './AlgPlayer';
import { CopyButton, EmptyState, Segmented, StatusMark, StatusPicker } from './ui';
import type { Rubik3DViewerProps } from './Rubik3DViewer';
import { useCubeSettings } from '../context/CubeSettingsContext';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { useDrill } from '../hooks/useDrill';
import { AUF_OPTIONS, getRandomAUF, invertAlgorithm, prependUTurn, type AUFOption } from '../utils/scrambleGenerator';
import { formatOptionalTime, formatTime } from '../utils/format';
import { saveSolve } from '../utils/storage';
import { sound } from '../utils/audio';

export interface TrainerCase {
  id: string;
  name: string;
  /** Name without the set prefix, for tight spaces. */
  shortName: string;
  group: string;
  alg: string;
  hint?: string;
  diagram: (size: number) => ReactNode;
}

interface CaseTrainerProps {
  kind: 'f2l' | 'oll' | 'pll';
  /** All cases of the set, in order. */
  cases: TrainerCase[];
  /** Extra filter from the parent (e.g. F2L corner direction). */
  matches?: (id: string) => boolean;
  extraFilters?: ReactNode;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Seconds to beat in a drill. */
  target: number;
  defaultDrillIds: string[];
  defaultLayout: 'list' | 'grid';
  slot?: SlotPosition;
  cameraLatitude: number;
  cameraLongitude: number;
  stickering?: Rubik3DViewerProps['experimentalStickering'];
  toolbar?: ReactNode;
  /** Offers hiding the cube shortly after a drill starts, to force looking ahead. */
  antiPause?: boolean;
  renderDetails: (id: string) => ReactNode;
}

const ANTI_PAUSE_SECONDS = 0.6;

function readDrillIds(kind: string, fallback: string[]): string[] {
  try {
    const raw = localStorage.getItem(`cfop_drill_${kind}`);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed.map(String) : fallback;
  } catch {
    return fallback;
  }
}

/** Library plus drill for one CFOP set. F2L, OLL and PLL only differ in their data. */
export const CaseTrainer: FC<CaseTrainerProps> = ({
  kind,
  cases,
  matches,
  extraFilters,
  selectedId,
  onSelect,
  target,
  defaultDrillIds,
  defaultLayout,
  slot,
  cameraLatitude,
  cameraLongitude,
  stickering,
  toolbar,
  antiPause = false,
  renderDetails,
}) => {
  const { bottomColor, getSetupWithBottomColor } = useCubeSettings();
  const { getKeyStatus, setKeyStatus } = useLearningProgress();
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [group, setGroup] = useState('all');
  const [status, setStatus] = useState<'all' | 'unmastered' | 'learning' | 'mastered'>('all');
  const [layout, setLayout] = useState(defaultLayout);
  const [auf, setAuf] = useState<AUFOption>('');

  const [drillMode, setDrillMode] = useState(false);
  const [drillIds, setDrillIdsState] = useState(() => readDrillIds(kind, defaultDrillIds));
  const [drillCaseId, setDrillCaseId] = useState<string | null>(null);
  const [antiPauseOn, setAntiPauseOn] = useState(false);

  const setDrillIds = (ids: string[]) => {
    setDrillIdsState(ids);
    localStorage.setItem(`cfop_drill_${kind}`, JSON.stringify(ids));
  };

  const activeId = drillMode && drillCaseId ? drillCaseId : selectedId;
  const current = cases.find((c) => c.id === activeId) ?? cases[0];

  // The solution first turns U into the angle the algorithm starts from; the setup undoes all of it.
  const solution = prependUTurn(auf, current.alg);
  const setup = invertAlgorithm(solution);

  const drill = useDrill({
    enabled: drillMode,
    target,
    onNextCase: () => {
      const pool = cases.filter((c) => drillIds.includes(c.id));
      if (pool.length === 0) return false;
      const others = pool.filter((c) => c.id !== drillCaseId);
      const from = others.length > 0 ? others : pool;
      setDrillCaseId(from[Math.floor(Math.random() * from.length)].id);
      setAuf(getRandomAUF());
      return true;
    },
    onFinish: (time) =>
      saveSolve({
        id: `${kind}-${Date.now()}`,
        timestamp: Date.now(),
        totalTime: time,
        splits: { [kind]: time },
        scramble: setup,
        notes: `${current.name}${slot ? ` (${slot})` : ''}`,
      }),
  });

  const groups = useMemo(() => Array.from(new Set(cases.map((c) => c.group))), [cases]);
  const visible = cases.filter((c) => {
    if (group !== 'all' && c.group !== group) return false;
    if (matches && !matches(c.id)) return false;
    const st = getKeyStatus(`${kind}-${c.id}`);
    if (status === 'unmastered') return st !== 'mastered';
    return status === 'all' || st === status;
  });
  const drillPool = cases.filter((c) => drillIds.includes(c.id)).length;

  const statusKey = `${kind}-${current.id}`;
  // While drilling, nothing on the page may give the answer away until the solve is done.
  const answerHidden = drillMode && drill.phase !== 'done';

  const toggleDrill = () => {
    setDrillMode(!drillMode);
    setDrillCaseId(null);
    setAuf('');
    sound.playSplitClick();
    if (window.innerWidth < 1024) stageRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const drillToggle = (className: string) => (
    <button
      type="button"
      aria-pressed={drillMode}
      onClick={toggleDrill}
      className={`btn w-full ${drillMode ? 'btn-secondary' : 'btn-primary'} ${className}`}
    >
      <Target size={16} /> {drillMode ? 'Dừng luyện, về thư viện' : 'Luyện ngẫu nhiên'}
    </button>
  );

  const pressCase = (id: string) => {
    if (drillMode) {
      setDrillIds(drillIds.includes(id) ? drillIds.filter((d) => d !== id) : [...drillIds, id]);
      return;
    }
    setAuf('');
    onSelect(id);
    // On narrow screens the list sits below the cube, so bring the result into view.
    if (window.innerWidth < 1024) stageRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div ref={stageRef} className="scroll-mt-20 space-y-6">
        <section className="card p-4 sm:p-5">
          {/* The list sits far below on narrow screens, so the drill starts from here. */}
          {drillToggle('mb-4 lg:hidden')}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              {!answerHidden && <span className="shrink-0">{current.diagram(56)}</span>}
              <div className="min-w-0">
                <h2 className="text-lg font-semibold leading-snug">
                  {answerHidden ? 'Luyện ngẫu nhiên' : current.name}
                </h2>
                <p className="text-[13px] text-muted">
                  {answerHidden ? `${drillPool} case trong bộ luyện` : current.group}
                </p>
              </div>
            </div>
            {!answerHidden && (
              <StatusPicker
                value={getKeyStatus(statusKey)}
                onChange={(st) => setKeyStatus(statusKey, st)}
              />
            )}
          </div>

          {/* Keeps its space while running, so the cube does not jump when the clock starts. */}
          {drillMode && (drill.phase === 'prepare' || drill.phase === 'running') && (
            <div className={`mb-4 ${drill.phase === 'running' ? 'invisible' : ''}`}>
              <p className="text-[13px] text-muted">Tạo thế này trên khối thật, rồi bắt đầu:</p>
              <p className="alg mt-1 select-all text-lg">{setup}</p>
            </div>
          )}

          <AlgPlayer
            puzzle="3x3x3"
            alg={solution}
            setup={getSetupWithBottomColor(setup)}
            stickering={stickering}
            cameraLatitude={cameraLatitude}
            cameraLongitude={cameraLongitude}
            hideSolution={answerHidden}
            blindMode={antiPauseOn && drill.phase === 'running' && drill.time > ANTI_PAUSE_SECONDS}
            stageClassName={answerHidden ? 'h-[220px] sm:h-[340px]' : undefined}
            toolbar={toolbar}
          />

          {drillMode && (
            <div className="mt-4 border-t border-line pt-4">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <div
                  role="timer"
                  className={`digits text-5xl leading-none ${
                    drill.phase === 'done'
                      ? drill.time <= target
                        ? 'text-good'
                        : 'text-warn'
                      : 'text-ink'
                  }`}
                >
                  {formatTime(drill.time)}
                </div>
                <dl className="flex gap-6 text-right">
                  {[
                    ['Mục tiêu', formatTime(target)],
                    ['Đã giải', drill.count],
                    ['Chuỗi đạt', drill.streak],
                    ['Tốt nhất', formatOptionalTime(drill.best)],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-xs text-faint">{label}</dt>
                      <dd className="font-mono text-sm font-bold tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <button
                type="button"
                onClick={drill.advance}
                disabled={drillPool === 0}
                className="btn btn-primary mt-4 min-h-12 w-full"
              >
                {drill.phase === 'idle' && 'Lấy case đầu tiên'}
                {drill.phase === 'prepare' && 'Bắt đầu tính giờ'}
                {drill.phase === 'running' && 'Đã xong'}
                {drill.phase === 'done' && 'Case tiếp theo'}
                <span className="kbd hidden !border-on-accent/30 !bg-transparent !text-on-accent lg:inline-flex">
                  Space
                </span>
              </button>
              {antiPause && (
                <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={antiPauseOn}
                    onChange={(e) => {
                      setAntiPauseOn(e.target.checked);
                      e.target.blur();
                    }}
                    className="h-4 w-4 accent-accent"
                  />
                  <span>
                    Anti-Pause
                    <span className="text-muted">, ẩn khối sau 0,6 giây để tập nhìn cặp tiếp theo</span>
                  </span>
                </label>
              )}
            </div>
          )}
        </section>

        {!drillMode && (
          <section className="card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold">Tạo thế này trên khối thật</h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const others = AUF_OPTIONS.filter((option) => option !== auf);
                    setAuf(others[Math.floor(Math.random() * others.length)]);
                  }}
                  title="Thêm một bước U ngẫu nhiên để tập nhận diện từ nhiều hướng"
                  className="btn btn-sm btn-secondary"
                >
                  <Shuffle size={15} /> Đổi góc
                </button>
                <CopyButton text={setup} />
              </div>
            </div>
            <p className="alg mt-2 select-all text-lg">{setup}</p>
            <p className="mt-1.5 text-[13px] leading-5 text-muted">
              Cầm khối đã giải, mặt {bottomColor === 'white' ? 'trắng' : 'vàng'} ở đáy, xanh lá phía
              trước, rồi xoay theo chuỗi này.
            </p>
          </section>
        )}

        {!answerHidden && renderDetails(current.id)}
      </div>

      <section className="card flex flex-col lg:sticky lg:top-24 lg:max-h-[calc(100dvh-8rem)]">
        <div className="space-y-3 border-b border-line p-4">
          {drillToggle('hidden lg:inline-flex')}
          <div className="flex gap-2">
            <select
              aria-label="Nhóm"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              className="field min-w-0"
            >
              <option value="all">Mọi nhóm</option>
              {groups.map((g) => (
                <option key={g} value={g}>
                  {g} ({cases.filter((c) => c.group === g).length})
                </option>
              ))}
            </select>
            <select
              aria-label="Trạng thái học"
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
              className="field min-w-0"
            >
              <option value="all">Mọi trạng thái</option>
              <option value="unmastered">Chưa thuộc</option>
              <option value="learning">Đang luyện</option>
              <option value="mastered">Đã thuộc</option>
            </select>
            <Segmented
              label="Kiểu danh sách"
              className="shrink-0"
              value={layout}
              onChange={setLayout}
              options={[
                { id: 'list' as const, label: <List size={16} />, title: 'Danh sách' },
                { id: 'grid' as const, label: <LayoutGrid size={16} />, title: 'Lưới' },
              ]}
            />
          </div>
          {extraFilters}
          {drillMode && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <span className="text-muted">
                Chạm để chọn. Đã chọn{' '}
                <strong className="font-semibold text-ink">
                  {drillPool}/{cases.length}
                </strong>
              </span>
              <span className="flex gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setDrillIds(Array.from(new Set([...drillIds, ...visible.map((c) => c.id)])))
                  }
                  className="btn btn-sm btn-ghost !px-2"
                >
                  Chọn hết
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDrillIds(drillIds.filter((id) => !visible.some((c) => c.id === id)))
                  }
                  className="btn btn-sm btn-ghost !px-2"
                >
                  Bỏ chọn
                </button>
              </span>
            </div>
          )}
        </div>

        {visible.length === 0 ? (
          <EmptyState title="Không có case nào khớp">Đổi nhóm hoặc trạng thái để xem thêm.</EmptyState>
        ) : (
          <ul
            className={`min-h-0 flex-1 overflow-y-auto p-2 ${
              layout === 'grid' ? 'grid grid-cols-3 content-start gap-1 sm:grid-cols-4 lg:grid-cols-3' : ''
            }`}
          >
            {visible.map((c) => {
              const checked = drillIds.includes(c.id);
              const pressed = drillMode ? checked : c.id === current.id;
              const mark = drillMode ? (
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    checked ? 'border-accent bg-accent text-on-accent' : 'border-line-strong'
                  }`}
                >
                  {checked && <Check size={14} strokeWidth={3} />}
                </span>
              ) : (
                <StatusMark status={getKeyStatus(`${kind}-${c.id}`)} />
              );
              const tone = pressed && !drillMode ? 'bg-raised' : 'hover:bg-raised/60';

              return (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => pressCase(c.id)}
                    className={`relative w-full rounded-xl text-left transition-colors ${tone} ${
                      layout === 'grid'
                        ? 'flex h-full flex-col items-center gap-1.5 px-1.5 pb-2.5 pt-3 text-center'
                        : 'flex items-center gap-3 p-2.5'
                    }`}
                  >
                    <span className="shrink-0">{c.diagram(layout === 'grid' ? 60 : 56)}</span>
                    {layout === 'grid' ? (
                      <>
                        <span className="absolute right-1.5 top-1.5">{mark}</span>
                        <span className="line-clamp-2 text-xs font-medium leading-4 text-muted">
                          {c.shortName}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{c.name}</span>
                          <span className="block text-[13px] leading-5 text-muted">
                            {c.hint ?? c.group}
                          </span>
                        </span>
                        {mark}
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};

export default CaseTrainer;
