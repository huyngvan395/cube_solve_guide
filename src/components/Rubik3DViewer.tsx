import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { Alg } from 'cubing/alg';
import { TwistyPlayer, type PuzzleID, type VisualizationFormat } from 'cubing/twisty';
import { ErrorBoundary } from './ErrorBoundary';
import { CLOCK_3D_ID, showClockModel } from '../utils/clockPuzzle';
import { REDI_CUBE_3D_ID } from '../utils/rediCube3D';
import { SQUARE1_3D_ID, showSquare1Model } from '../utils/square1Puzzle';

export type SupportedPuzzleId =
  | '2x2x2'
  | '3x3x3'
  | '4x4x4'
  | '5x5x5'
  | 'pyraminx'
  | 'megaminx'
  | 'skewb'
  | 'square1'
  | 'clock'
  | 'fto'
  | 'kilominx'
  | 'redi_cube'
  | 'master_tetraminx';

/** Puzzles that need our own definition because the library's has no 3D model. */
const PUZZLES_WITH_OWN_3D: Partial<Record<SupportedPuzzleId, string>> = {
  redi_cube: REDI_CUBE_3D_ID,
  square1: SQUARE1_3D_ID,
  clock: CLOCK_3D_ID,
};
/** Puzzles whose 3D model we draw ourselves inside the player's scene. */
const OWN_MODELS: Partial<Record<SupportedPuzzleId, (player: TwistyPlayer) => () => void>> = {
  square1: showSquare1Model,
  clock: showClockModel,
};
const toPlayerPuzzle = (puzzle: SupportedPuzzleId) =>
  (PUZZLES_WITH_OWN_3D[puzzle] ?? puzzle) as PuzzleID;

/** Adds a Square-1 "(u, d)" pair, which the player only takes as a finished group, and animates it. */
async function addSquare1Turn(player: TwistyPlayer, turn: string) {
  const [pair] = Alg.fromString(turn).childAlgNodes();
  player.experimentalAddAlgLeaf(pair as Parameters<TwistyPlayer['experimentalAddAlgLeaf']>[0]);
  const indexer = await player.experimentalModel.indexer.get();
  const start = Math.max(0, indexer.numAnimatedLeaves() - 2);
  player.timestamp = indexer.indexToMoveStartTimestamp(
    start as Parameters<typeof indexer.indexToMoveStartTimestamp>[0]
  );
  player.play();
}

/** Moves played so far. `started` is one more than `finished` while a move is turning. */
export interface LeafProgress {
  started: number;
  finished: number;
}

export interface Rubik3DViewerProps {
  puzzle?: SupportedPuzzleId;
  visualization?: VisualizationFormat | 'auto';
  experimentalDragInput?: 'auto' | 'none';
  experimentalMovePressInput?: 'auto' | 'none' | 'basic';
  alg?: string;
  experimentalSetupAlg?: string;
  controlPanel?: 'none' | 'bottom-row' | 'auto';
  cameraLatitude?: number;
  cameraLongitude?: number;
  tempoScale?: number;
  experimentalStickering?: 'full' | 'Cross' | 'F2L' | 'OLL' | 'PLL' | 'dim';
  className?: string;
  hintFacelets?: 'none' | 'floating' | 'auto';
  backView?: 'none' | 'top-right' | 'side-by-side';
  blindMode?: boolean; // dims/blurs cube for blind practice
  playMode?: 'jumpToEnd' | 'play' | 'jumpToStart'; // Control playhead behavior
  jumpToEndOnAlgChange?: boolean; // When true, fast-forwards playhead to end of alg
  onPlayingChange?: (playing: boolean) => void; // Fires when playback starts, pauses or reaches the end
  onLeafChange?: (progress: LeafProgress) => void;
  onAlgChange?: (alg: string) => void; // Fires when moves are added on the cube itself (drag, click, addMove)
}

export interface Rubik3DViewerHandle {
  addMove: (move: string) => void;
  resetMoves: () => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  jumpToStart: () => void;
  jumpToEnd: () => void;
  restartAndPlay: () => void;
  setTimestamp: (timestamp: number | 'start' | 'end') => void;
  setAlg: (newAlg: string, autoJumpToEnd?: boolean) => void;
  playAlg: (newAlg: string) => void;
  jumpToLeaf: (leaf: number) => void;
  removeLastMove: () => void;
  getTwistyPlayer: () => TwistyPlayer | null;
}

const Rubik3DViewerInner = forwardRef<Rubik3DViewerHandle, Rubik3DViewerProps>(
  (
    {
      puzzle = '3x3x3',
      visualization = 'auto',
      experimentalDragInput = 'auto',
      experimentalMovePressInput = 'auto',
      alg = '',
      experimentalSetupAlg = '',
      controlPanel = 'none',
      cameraLatitude,
      cameraLongitude,
      tempoScale = 1.0,
      experimentalStickering = 'full',
      className = 'w-full h-64',
      hintFacelets = 'none',
      // Both layers of a Square-1 and both sides of a Clock matter, so these also show the far side
      backView = puzzle === 'square1' || puzzle === 'clock' ? 'top-right' : 'none',
      blindMode = false,
      playMode = 'jumpToStart',
      jumpToEndOnAlgChange = false,
      onPlayingChange,
      onLeafChange,
      onAlgChange,
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const playerRef = useRef<TwistyPlayer | null>(null);
    const callbacksRef = useRef({ onPlayingChange, onLeafChange, onAlgChange });

    useEffect(() => {
      callbacksRef.current = { onPlayingChange, onLeafChange, onAlgChange };
    });

    // Keep track of previous props internally — NEVER read getters from player!
    const prevPropsRef = useRef({
      puzzle,
      visualization,
      experimentalDragInput,
      experimentalMovePressInput,
      alg,
      experimentalSetupAlg,
      tempoScale,
      experimentalStickering,
      cameraLatitude,
      cameraLongitude,
      controlPanel,
      playMode,
    });

    // Initialize TwistyPlayer once on mount, clean up on unmount
    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      container.innerHTML = '';
      let detachListeners = () => {};

      try {
        const player = new TwistyPlayer({
          puzzle: toPlayerPuzzle(puzzle),
          visualization,
          experimentalDragInput,
          experimentalMovePressInput,
          alg,
          experimentalSetupAlg,
          experimentalSetupAnchor: 'start',
          controlPanel,
          tempoScale,
          experimentalStickering: puzzle === '3x3x3' ? experimentalStickering : 'full',
          background: 'none',
          hintFacelets,
          backView,
        });

        if (cameraLatitude !== undefined) {
          player.cameraLatitude = cameraLatitude;
        }
        if (cameraLongitude !== undefined) {
          player.cameraLongitude = cameraLongitude;
        }

        player.style.width = '100%';
        player.style.height = '100%';

        container.appendChild(player);
        playerRef.current = player;
        const stopModel = OWN_MODELS[puzzle]?.(player);

        // The player owns the playhead, so UI state is derived from its model instead of guessed timers.
        const { playingInfo, currentMoveInfo, alg: algProp } = player.experimentalModel;
        const handlePlaying = (info: { playing: boolean }) =>
          callbacksRef.current.onPlayingChange?.(info.playing);
        let progress: LeafProgress = { started: 0, finished: 0 };
        // Fires on every frame, so only report changes
        const handleLeaves = (info: {
          patternIndex: number;
          currentMoves: { fraction: number }[];
          movesFinishing: unknown[];
          movesFinished: unknown[];
        }) => {
          const turning = info.currentMoves.filter(({ fraction }) => fraction > 0).length;
          // The 0 in a Square-1 "(3, 0)" is a move without duration: its fraction is NaN
          const empty = info.currentMoves.filter(({ fraction }) => Number.isNaN(fraction)).length;
          const finished =
            info.patternIndex + info.movesFinishing.length + info.movesFinished.length + empty;
          const started = finished + turning;
          if (started === progress.started && finished === progress.finished) return;
          progress = { started, finished };
          callbacksRef.current.onLeafChange?.(progress);
        };
        const handleAlg = (value: { alg: { toString(): string } }) =>
          callbacksRef.current.onAlgChange?.(value.alg.toString());
        playingInfo.addFreshListener(handlePlaying);
        currentMoveInfo.addFreshListener(handleLeaves);
        algProp.addFreshListener(handleAlg);
        detachListeners = () => {
          stopModel?.();
          playingInfo.removeFreshListener(handlePlaying);
          currentMoveInfo.removeFreshListener(handleLeaves);
          algProp.removeFreshListener(handleAlg);
        };

        // Position playhead on initial mount according to playMode
        if (alg && alg.trim().length > 0) {
          if (playMode === 'play') {
            player.jumpToStart();
            player.play();
          } else if (playMode === 'jumpToStart') {
            player.jumpToStart();
          } else if (jumpToEndOnAlgChange) {
            player.jumpToEnd();
          }
        } else {
          player.jumpToStart();
        }
      } catch (err) {
        console.error('Failed to initialize TwistyPlayer:', err);
      }

      return () => {
        detachListeners();
        container.innerHTML = '';
        playerRef.current = null;
      };
    }, []); // Run on mount

    // Update dynamic properties when props change (SETTERS ONLY, ZERO GETTERS)
    useEffect(() => {
      const player = playerRef.current;
      if (!player) return;

      const prev = prevPropsRef.current;

      // 0. Puzzle or Visualization update
      if (prev.puzzle !== puzzle) {
        try {
          player.puzzle = toPlayerPuzzle(puzzle);
        } catch (err) {
          console.warn('Failed to set player.puzzle', err);
        }
      }

      if (prev.visualization !== visualization) {
        try {
          player.visualization = visualization;
        } catch (err) {
          console.warn('Failed to set player.visualization', err);
        }
      }

      if (prev.experimentalDragInput !== experimentalDragInput) {
        try {
          player.experimentalDragInput = experimentalDragInput;
        } catch (err) {
          console.warn('Failed to set player.experimentalDragInput', err);
        }
      }

      if (prev.experimentalMovePressInput !== experimentalMovePressInput) {
        try {
          player.experimentalMovePressInput = experimentalMovePressInput;
        } catch (err) {
          console.warn('Failed to set player.experimentalMovePressInput', err);
        }
      }

      // 1. Setup Alg update
      if (prev.experimentalSetupAlg !== experimentalSetupAlg) {
        try {
          player.experimentalSetupAlg = experimentalSetupAlg;
          if (!alg || alg.trim().length === 0) {
            player.jumpToStart();
          }
        } catch (err) {
          console.warn('Failed to set player.experimentalSetupAlg', err);
        }
      }

      // 2. Alg or PlayMode update
      const algChanged = prev.alg !== alg;
      const playModeChanged = prev.playMode !== playMode;

      if (algChanged || playModeChanged) {
        try {
          if (algChanged) {
            player.alg = alg;
          }

          if (alg && alg.trim().length > 0) {
            if (playMode === 'play') {
              player.jumpToStart();
              player.play();
            } else if (playMode === 'jumpToStart') {
              player.pause();
              player.jumpToStart();
            } else if (jumpToEndOnAlgChange) {
              player.jumpToEnd();
            }
          } else {
            player.pause();
            player.jumpToStart();
          }
        } catch (err) {
          console.warn('Failed to update player.alg or playhead', err);
        }
      }

      // 3. TempoScale update
      if (prev.tempoScale !== tempoScale) {
        try {
          player.tempoScale = tempoScale;
        } catch (err) {
          console.warn('Failed to set player.tempoScale', err);
        }
      }

      // 4. Stickering update
      if (prev.experimentalStickering !== experimentalStickering || prev.puzzle !== puzzle) {
        try {
          player.experimentalStickering = puzzle === '3x3x3' ? experimentalStickering : 'full';
        } catch (err) {
          console.warn('Failed to set player.experimentalStickering', err);
        }
      }

      // 5. Camera Angles
      if (cameraLatitude !== undefined && prev.cameraLatitude !== cameraLatitude) {
        try {
          player.cameraLatitude = cameraLatitude;
        } catch (err) {
          console.warn('Failed to set player.cameraLatitude', err);
        }
      }

      if (cameraLongitude !== undefined && prev.cameraLongitude !== cameraLongitude) {
        try {
          player.cameraLongitude = cameraLongitude;
        } catch (err) {
          console.warn('Failed to set player.cameraLongitude', err);
        }
      }

      // 6. Control Panel
      if (prev.controlPanel !== controlPanel) {
        try {
          player.controlPanel = controlPanel;
        } catch (err) {
          console.warn('Failed to set player.controlPanel', err);
        }
      }

      // Update internal tracker
      prevPropsRef.current = {
        puzzle,
        visualization,
        experimentalDragInput,
        experimentalMovePressInput,
        alg,
        experimentalSetupAlg,
        tempoScale,
        experimentalStickering,
        cameraLatitude,
        cameraLongitude,
        controlPanel,
        playMode,
      };
    }, [
      puzzle,
      visualization,
      experimentalDragInput,
      experimentalMovePressInput,
      alg,
      experimentalSetupAlg,
      tempoScale,
      experimentalStickering,
      cameraLatitude,
      cameraLongitude,
      controlPanel,
      playMode,
      jumpToEndOnAlgChange,
    ]);

    // Forward ref methods safely with try/catch
    useImperativeHandle(
      ref,
      () => ({
        addMove: (move: string) => {
          if (playerRef.current && typeof playerRef.current.experimentalAddMove === 'function') {
            try {
              if (move.startsWith('(')) {
                addSquare1Turn(playerRef.current, move).catch((err) =>
                  console.warn('Move failed:', move, err)
                );
              } else {
                playerRef.current.experimentalAddMove(move);
              }
            } catch (err) {
              console.warn('Move failed:', move, err);
            }
          }
        },
        resetMoves: () => {
          if (playerRef.current) {
            try {
              playerRef.current.alg = '';
              playerRef.current.jumpToStart();
            } catch (err) {
              console.warn('resetMoves failed:', err);
            }
          }
        },
        play: () => {
          try {
            playerRef.current?.play();
          } catch (err) {
            console.warn('Play failed:', err);
          }
        },
        pause: () => {
          try {
            playerRef.current?.pause();
          } catch (err) {
            console.warn('Pause failed:', err);
          }
        },
        togglePlay: () => {
          try {
            const p = playerRef.current as unknown as {
              togglePlay?: () => void;
              play?: () => void;
            } | null;
            if (typeof p?.togglePlay === 'function') {
              p.togglePlay();
            } else {
              p?.play?.();
            }
          } catch (err) {
            console.warn('togglePlay failed:', err);
          }
        },
        stepForward: () => {
          try {
            const p = playerRef.current as unknown as {
              controller?: {
                animationController?: {
                  play?: (opts: { direction: number; untilBoundary: string }) => void;
                };
              };
              play?: () => void;
            } | null;
            if (p?.controller?.animationController?.play) {
              p.controller.animationController.play({
                direction: 1,
                untilBoundary: 'move',
              });
            } else if (typeof p?.play === 'function') {
              p.play();
            }
          } catch (err) {
            console.warn('stepForward failed:', err);
          }
        },
        stepBackward: () => {
          try {
            const p = playerRef.current as unknown as {
              controller?: {
                animationController?: {
                  play?: (opts: { direction: number; untilBoundary: string }) => void;
                };
              };
              jumpToStart?: () => void;
            } | null;
            if (p?.controller?.animationController?.play) {
              p.controller.animationController.play({
                direction: -1,
                untilBoundary: 'move',
              });
            } else if (typeof p?.jumpToStart === 'function') {
              p.jumpToStart();
            }
          } catch (err) {
            console.warn('stepBackward failed:', err);
          }
        },
        jumpToStart: () => {
          try {
            playerRef.current?.jumpToStart();
          } catch (err) {
            console.warn('jumpToStart failed:', err);
          }
        },
        jumpToEnd: () => {
          try {
            playerRef.current?.jumpToEnd();
          } catch (err) {
            console.warn('jumpToEnd failed:', err);
          }
        },
        restartAndPlay: () => {
          try {
            playerRef.current?.jumpToStart();
            playerRef.current?.play();
          } catch (err) {
            console.warn('restartAndPlay failed:', err);
          }
        },
        setTimestamp: (ts: number | 'start' | 'end') => {
          try {
            const p = playerRef.current as unknown as {
              timestamp: number | 'start' | 'end';
            } | null;
            if (p) {
              p.timestamp = ts;
            }
          } catch (err) {
            console.warn('setTimestamp failed:', err);
          }
        },
        setAlg: (newAlg: string, autoJumpToEnd = true) => {
          if (playerRef.current) {
            try {
              playerRef.current.alg = newAlg;
              if (autoJumpToEnd && newAlg.trim().length > 0) {
                playerRef.current.jumpToEnd();
              } else {
                playerRef.current.jumpToStart();
              }
            } catch (err) {
              console.warn('setAlg failed:', err);
            }
          }
        },
        playAlg: (newAlg: string) => {
          if (playerRef.current) {
            try {
              playerRef.current.alg = newAlg;
              playerRef.current.jumpToStart();
              playerRef.current.play();
            } catch (err) {
              console.warn('playAlg failed:', err);
            }
          }
        },
        jumpToLeaf: (leaf: number) => {
          const player = playerRef.current;
          if (!player) return;
          player.pause();
          player.experimentalModel.indexer
            .get()
            .then((indexer) => {
              player.timestamp =
                leaf >= indexer.numAnimatedLeaves()
                  ? 'end'
                  : indexer.indexToMoveStartTimestamp(
                      Math.max(0, leaf) as Parameters<typeof indexer.indexToMoveStartTimestamp>[0]
                    );
            })
            .catch((err) => console.warn('jumpToLeaf failed:', err));
        },
        removeLastMove: () => {
          try {
            playerRef.current?.experimentalRemoveFinalChild();
          } catch (err) {
            console.warn('removeLastMove failed:', err);
          }
        },
        getTwistyPlayer: () => playerRef.current,
      }),
      []
    );

    return (
      <div className={`relative flex items-center justify-center overflow-hidden ${className}`}>
        <div
          ref={containerRef}
          className={`w-full h-full transition-all duration-300 ${
            blindMode ? 'pointer-events-none opacity-[0.04] blur-lg' : ''
          }`}
        />
        {blindMode && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center">
            <span className="text-sm font-semibold text-ink">Khối đang được ẩn</span>
            <span className="text-[13px] text-muted">Giải bằng những gì bạn đã nhớ</span>
          </div>
        )}
      </div>
    );
  }
);

Rubik3DViewerInner.displayName = 'Rubik3DViewerInner';

export const Rubik3DViewer = forwardRef<Rubik3DViewerHandle, Rubik3DViewerProps>((props, ref) => {
  return (
    <ErrorBoundary fallbackTitle="Không thể tải mô hình Rubik">
      <Rubik3DViewerInner {...props} ref={ref} />
    </ErrorBoundary>
  );
});

Rubik3DViewer.displayName = 'Rubik3DViewer';
export default Rubik3DViewer;
