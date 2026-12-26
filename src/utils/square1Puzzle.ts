import { Move } from 'cubing/alg';
import { puzzles } from 'cubing/puzzles';
import type { TwistyPlayer } from 'cubing/twisty';
import type { PlayerPuzzleObject } from './square1Model';

/**
 * `cubing` forces the `square1` ID to 2D and its 3D renderer only recolours fixed stickers, so it
 * cannot show a puzzle that changes shape. This registers the same puzzle under another ID with an
 * empty 3D object, and `showSquare1Model` puts our own model in that object. Camera, timeline and
 * the 2D view stay the library's.
 */
export const SQUARE1_3D_ID = 'square1_3d';

type PuzzleLoader = (typeof puzzles)[string];
type PuzzleGeometry = Awaited<ReturnType<NonNullable<PuzzleLoader['pg']>>>;
type StickerDat = ReturnType<PuzzleGeometry['get3d']>;

const SPECK = 1e-3;
const SPECK_TRIANGLE = [0, 0, SPECK, SPECK, 0, 0, 0, SPECK, 0];
const ORBITS = [
  { orbit: 'WEDGES', pieces: 24, orientations: 9 },
  { orbit: 'EQUATOR', pieces: 2, orientations: 6 },
];

/** The renderer needs one sticker per piece and orientation. These are specks inside the model. */
function get3d(): StickerDat {
  return {
    // The renderer empties this array after use, so it has to be rebuilt on every call.
    stickers: ORBITS.flatMap(({ orbit, pieces, orientations }) =>
      Array.from({ length: pieces * orientations }, (_, i) => ({
        coords: [...SPECK_TRIANGLE],
        color: '#000000',
        orbit,
        ord: i % pieces,
        ori: Math.floor(i / pieces),
        face: 0,
      }))
    ),
    faces: [{ name: 'U', coords: [...SPECK_TRIANGLE] }],
    axis: [
      { coordinates: [0, 1, 0], quantumMove: new Move('U_SQ_'), order: 12 },
      { coordinates: [0, -1, 0], quantumMove: new Move('D_SQ_'), order: 12 },
      { coordinates: [1, 0, 0], quantumMove: new Move('_SLASH_'), order: 2 },
    ],
    unswizzle: (move) => move,
    notationMapper: {
      notationToInternal: (move) => move,
      notationToExternal: () => null, // no turning by clicking the puzzle
    },
    textureMapper: { getuv: () => [0, 0] },
  };
}

puzzles[SQUARE1_3D_ID] ??= {
  ...puzzles.square1,
  id: SQUARE1_3D_ID,
  // The default mask covers 5 orientations per piece and the renderer fails on the other 4.
  // `null` pieces are shown normally.
  stickeringMask: async () => ({
    orbits: Object.fromEntries(
      ORBITS.map(({ orbit, pieces }) => [orbit, { pieces: Array<null>(pieces).fill(null) }])
    ),
  }),
  // The player only calls `get3d` on this object.
  pg: async () => ({ get3d }) as unknown as PuzzleGeometry,
};

/** The parts of the player's (untyped) 3D scene element that lead to the puzzle object. */
type SceneElement = Element & {
  experimentalTwisty3DPuzzleWrapper(): Promise<{ twisty3DPuzzle(): Promise<PlayerPuzzleObject> }>;
};

/**
 * Fills every 3D scene the player creates with the Square-1 model. The player builds a new scene
 * each time it switches from 2D to 3D. Returns a function that stops watching.
 */
export function showSquare1Model(player: TwistyPlayer): () => void {
  const seen = new WeakSet<Element>();
  const attach = async () => {
    const scene = player.contentWrapper.querySelector<SceneElement>('twisty-3d-scene-wrapper');
    if (!scene || seen.has(scene)) return;
    seen.add(scene);
    try {
      const [{ attachSquare1Model }, puzzle] = await Promise.all([
        import('./square1Model'),
        scene.experimentalTwisty3DPuzzleWrapper().then((wrapper) => wrapper.twisty3DPuzzle()),
      ]);
      attachSquare1Model(puzzle);
    } catch (err) {
      console.error('Failed to build the Square-1 model:', err);
    }
  };
  const observer = new MutationObserver(() => void attach());
  observer.observe(player.contentWrapper, { childList: true, subtree: true });
  void attach();
  return () => observer.disconnect();
}
