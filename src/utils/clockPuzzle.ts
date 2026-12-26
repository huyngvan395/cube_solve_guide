import { puzzles } from 'cubing/puzzles';
import type { TwistyPlayer } from 'cubing/twisty';
import { registerOwnModelPuzzle, showOwnModel } from './ownModelPuzzle';

export const CLOCK_3D_ID = 'clock_3d';

registerOwnModelPuzzle(CLOCK_3D_ID, puzzles.clock, [
  { orbit: 'DIALS', pieces: 18, orientations: 12 },
  { orbit: 'FACES', pieces: 18, orientations: 1 },
  { orbit: 'FRAME', pieces: 1, orientations: 2 },
  { orbit: 'HOUR_MARKS', pieces: 18, orientations: 4 },
]);

export const showClockModel = (player: TwistyPlayer) =>
  showOwnModel(player, () => import('./clockModel').then((m) => m.attachClockModel));
