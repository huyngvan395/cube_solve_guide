import { puzzles } from 'cubing/puzzles';
import type { TwistyPlayer } from 'cubing/twisty';
import { registerOwnModelPuzzle, showOwnModel } from './ownModelPuzzle';

export const SQUARE1_3D_ID = 'square1_3d';

registerOwnModelPuzzle(SQUARE1_3D_ID, puzzles.square1, [
  { orbit: 'WEDGES', pieces: 24, orientations: 9 },
  { orbit: 'EQUATOR', pieces: 2, orientations: 6 },
]);

export const showSquare1Model = (player: TwistyPlayer) =>
  showOwnModel(player, () => import('./square1Model').then((m) => m.attachSquare1Model));
