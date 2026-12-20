import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { TwistyPlayer, type PuzzleID, type VisualizationFormat } from 'cubing/twisty';
import { ErrorBoundary } from './ErrorBoundary';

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
      backView = 'none',
      blindMode = false,
      playMode = 'jumpToStart',
      jumpToEndOnAlgChange = false,
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const playerRef = useRef<TwistyPlayer | null>(null);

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

      try {
        const player = new TwistyPlayer({
          puzzle: puzzle as PuzzleID,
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
          player.puzzle = puzzle as PuzzleID;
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
              playerRef.current.experimentalAddMove(move);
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
        getTwistyPlayer: () => playerRef.current,
      }),
      []
    );

    return (
      <div className={`relative flex items-center justify-center overflow-hidden ${className}`}>
        <div
          ref={containerRef}
          className={`w-full h-full transition-all duration-300 ${
            blindMode ? 'filter blur-md opacity-20 pointer-events-none' : ''
          }`}
        />
        {blindMode && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm pointer-events-none">
            <span className="text-sm font-bold tracking-wider text-amber-400 uppercase bg-amber-950/80 px-3 py-1 rounded border border-amber-500/30">
              Blind Mode Active
            </span>
            <span className="text-xs text-slate-400 mt-1">Sử dụng trí nhớ cơ bắp (Muscle Memory)</span>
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
