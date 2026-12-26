import { puzzles } from 'cubing/puzzles';
import type { TwistyPlayer } from 'cubing/twisty';
import type { PlayerPuzzleObject } from './modelMesh';

/**
 * `cubing` forces the `square1` and `clock` IDs to 2D, and its 3D renderer only recolours fixed
 * stickers. `registerOwnModelPuzzle` adds the same puzzle under another ID with an empty 3D object,
 * and `showOwnModel` puts our own model in that object. Camera, timeline and the 2D view stay the
 * library's.
 */
type PuzzleLoader = (typeof puzzles)[string];
type PuzzleGeometry = Awaited<ReturnType<NonNullable<PuzzleLoader['pg']>>>;
type StickerDat = ReturnType<PuzzleGeometry['get3d']>;

/** Must match the orbits of the puzzle's `kpuzzle` definition. */
interface Orbit {
  orbit: string;
  pieces: number;
  orientations: number;
}

const SPECK = 1e-3;
const SPECK_TRIANGLE = [0, 0, SPECK, SPECK, 0, 0, 0, SPECK, 0];

export function registerOwnModelPuzzle(id: string, source: PuzzleLoader, orbits: Orbit[]) {
  /** The renderer needs one sticker per piece and orientation. These are specks inside the model. */
  const get3d = (): StickerDat => ({
    // The renderer empties this array after use, so it has to be rebuilt on every call.
    stickers: orbits.flatMap(({ orbit, pieces, orientations }) =>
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
    axis: [],
    // Until our model is attached, the renderer must not animate moves: it knows no axis for them.
    unswizzle: () => null,
    notationMapper: {
      notationToInternal: (move) => move,
      notationToExternal: () => null, // no turning by clicking the puzzle
    },
    textureMapper: { getuv: () => [0, 0] },
  });

  puzzles[id] ??= {
    ...source,
    id,
    // The default mask covers 5 orientations per piece and the renderer fails on the others.
    // `null` pieces are shown normally.
    stickeringMask: async () => ({
      orbits: Object.fromEntries(
        orbits.map(({ orbit, pieces }) => [orbit, { pieces: Array<null>(pieces).fill(null) }])
      ),
    }),
    // The player only calls `get3d` on this object.
    pg: async () => ({ get3d }) as unknown as PuzzleGeometry,
  };
}

/** The parts of the player's (untyped) 3D scene element that lead to the puzzle object. */
type SceneElement = Element & {
  experimentalTwisty3DPuzzleWrapper(): Promise<{ twisty3DPuzzle(): Promise<PlayerPuzzleObject> }>;
};

/**
 * Fills every 3D scene the player creates with the model that `loadModel` resolves to. The player
 * builds a new scene each time it switches from 2D to 3D. Returns a function that stops watching.
 */
export function showOwnModel(
  player: TwistyPlayer,
  loadModel: () => Promise<(puzzle: PlayerPuzzleObject) => void>
): () => void {
  const seen = new WeakSet<Element>();
  const attach = async () => {
    const scene = player.contentWrapper.querySelector<SceneElement>('twisty-3d-scene-wrapper');
    if (!scene || seen.has(scene)) return;
    seen.add(scene);
    try {
      const [attachModel, puzzle] = await Promise.all([
        loadModel(),
        scene.experimentalTwisty3DPuzzleWrapper().then((wrapper) => wrapper.twisty3DPuzzle()),
      ]);
      attachModel(puzzle);
    } catch (err) {
      console.error('Failed to build the 3D model:', err);
    }
  };
  const observer = new MutationObserver(() => void attach());
  observer.observe(player.contentWrapper, { childList: true, subtree: true });
  void attach();
  return () => observer.disconnect();
}
