import { useRef, useState, type FC, type ReactNode } from 'react';
import { Pause, Play, SkipBack, StepBack, StepForward } from 'lucide-react';
import Rubik3DViewer, {
  type Rubik3DViewerHandle,
  type Rubik3DViewerProps,
  type SupportedPuzzleId,
} from './Rubik3DViewer';
import { InteractiveAlgorithm } from './InteractiveAlgorithm';
import { Segmented } from './ui';
import { leavesBeforeToken, tokenIndexForLeaf } from '../utils/algTokens';
import { tokenizeAlgorithm } from '../utils/notationExplainer';

const SPEEDS = [0.5, 1, 1.5, 2] as const;
const SPEED_KEY = 'cube_playback_speed';

function readSpeed(): number {
  const stored = Number(localStorage.getItem(SPEED_KEY));
  return SPEEDS.includes(stored as (typeof SPEEDS)[number]) ? stored : 1;
}

interface AlgPlayerProps {
  puzzle: SupportedPuzzleId;
  alg: string;
  /** Setup already oriented for the user's bottom colour. */
  setup: string;
  cameraLatitude?: number;
  cameraLongitude?: number;
  stickering?: Rubik3DViewerProps['experimentalStickering'];
  visualization?: Rubik3DViewerProps['visualization'];
  blindMode?: boolean;
  /** Hides moves and playback, e.g. while drilling or before a solution is revealed. */
  hideSolution?: boolean;
  stageClassName?: string;
  /** Extra controls on the right of the toolbar above the stage. */
  toolbar?: ReactNode;
}

/** Cube stage with playback controls and a move strip that follows the real playhead. */
export const AlgPlayer: FC<AlgPlayerProps> = (props) => (
  // Remount per position so playback state never leaks from one case to the next.
  <AlgPlayerInner
    key={`${props.puzzle}|${props.setup}|${props.alg}|${props.visualization ?? 'auto'}`}
    {...props}
  />
);

const AlgPlayerInner: FC<AlgPlayerProps> = ({
  puzzle,
  alg,
  setup,
  cameraLatitude,
  cameraLongitude,
  stickering = 'full',
  visualization = 'auto',
  blindMode = false,
  hideSolution = false,
  stageClassName = 'h-[300px] sm:h-[340px]',
  toolbar,
}) => {
  const viewerRef = useRef<Rubik3DViewerHandle | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState({ started: 0, finished: 0 });
  const [speed, setSpeed] = useState(readSpeed);

  const tokens = tokenizeAlgorithm(puzzle, alg);
  const activeToken = tokenIndexForLeaf(puzzle, tokens, progress.started);
  const isFinished = (idx: number) =>
    progress.finished >= leavesBeforeToken(puzzle, tokens, idx + 1);
  const atEnd = tokens.length > 0 && isFinished(tokens.length - 1);

  const seekToken = (idx: number) =>
    viewerRef.current?.jumpToLeaf(leavesBeforeToken(puzzle, tokens, idx + 1));

  return (
    <div>
      {toolbar && <div className="mb-3 flex flex-wrap items-center gap-2">{toolbar}</div>}
      <Rubik3DViewer
        ref={viewerRef}
        puzzle={puzzle}
        visualization={visualization}
        alg={alg}
        experimentalSetupAlg={setup}
        experimentalStickering={stickering}
        playMode="jumpToStart"
        tempoScale={speed}
        cameraLatitude={cameraLatitude}
        cameraLongitude={cameraLongitude}
        blindMode={blindMode}
        onPlayingChange={setPlaying}
        onLeafChange={setProgress}
        className={`w-full rounded-xl bg-page ${stageClassName}`}
      />

      {!hideSolution && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  playing ? viewerRef.current?.pause() : viewerRef.current?.play()
                }
                className="btn btn-primary min-w-[7.5rem]"
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
                {playing ? 'Tạm dừng' : atEnd ? 'Xem lại' : 'Chạy giải'}
              </button>
              <button
                type="button"
                onClick={() => {
                  viewerRef.current?.pause();
                  viewerRef.current?.jumpToStart();
                }}
                disabled={activeToken < 0}
                aria-label="Về thế ban đầu"
                title="Về thế ban đầu"
                className="btn btn-icon btn-secondary"
              >
                <SkipBack size={16} />
              </button>
              <button
                type="button"
                onClick={() => seekToken(activeToken - 1)}
                disabled={activeToken < 0}
                aria-label="Lùi một bước"
                title="Lùi một bước"
                className="btn btn-icon btn-secondary"
              >
                <StepBack size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (puzzle === 'square1') seekToken(isFinished(activeToken) ? activeToken + 1 : activeToken);
                  else viewerRef.current?.stepForward();
                }}
                disabled={atEnd}
                aria-label="Tiến một bước"
                title="Tiến một bước"
                className="btn btn-icon btn-secondary"
              >
                <StepForward size={16} />
              </button>
            </div>
            <Segmented
              label="Tốc độ phát"
              value={speed}
              onChange={(next) => {
                setSpeed(next);
                localStorage.setItem(SPEED_KEY, String(next));
              }}
              options={SPEEDS.map((s) => ({ id: s as number, label: `${s}x` }))}
            />
          </div>
          <InteractiveAlgorithm
            puzzleId={puzzle}
            algorithm={alg}
            activeTokenIndex={activeToken}
            onTokenClick={seekToken}
          />
        </div>
      )}
    </div>
  );
};

export default AlgPlayer;
