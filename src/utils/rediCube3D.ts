import { Move } from 'cubing/alg';
import { puzzles } from 'cubing/puzzles';

/**
 * `cubing` ships moves and a 2D net for the Redi Cube but no 3D model, and it forces the
 * `redi_cube` ID to 2D. This registers the same puzzle under another ID with a 3D model added,
 * so both views run on the library's own move definitions.
 */
export const REDI_CUBE_3D_ID = 'redi_cube_3d';

type PuzzleLoader = (typeof puzzles)[string];
type PuzzleGeometry = Awaited<ReturnType<NonNullable<PuzzleLoader['pg']>>>;
type StickerDat = ReturnType<PuzzleGeometry['get3d']>;
type Vec = [number, number, number];

/** Half the edge length, matching the cubes `cubing` generates. */
const HALF = 1.11;

const FACES: Record<string, { normal: Vec; color: string }> = {
  U: { normal: [0, 1, 0], color: '#ffffff' },
  L: { normal: [-1, 0, 0], color: '#ff8000' },
  F: { normal: [0, 0, 1], color: '#44ee00' },
  R: { normal: [1, 0, 0], color: '#ff0000' },
  B: { normal: [0, 0, -1], color: '#2266ff' },
  D: { normal: [0, -1, 0], color: '#f4f400' },
};
const FACE_NAMES = Object.keys(FACES);

// Index = piece number in the library's definition; the letter at position k is the face that
// shows orientation k. The order must stay as is, otherwise 3D and 2D disagree.
const CORNERS = ['URF', 'UBR', 'ULB', 'UFL', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGES = ['UF', 'UR', 'UB', 'UL', 'DF', 'DR', 'DB', 'DL', 'FR', 'FL', 'BR', 'BL'];

/** The corner each move turns. */
const MOVE_CORNERS: Record<string, string> = {
  F: 'URF',
  UR: 'UBR',
  U: 'ULB',
  UL: 'UFL',
  D: 'DFR',
  L: 'DLF',
  R: 'DRB',
  B: 'DBL',
};
const ROTATIONS: Record<string, Vec> = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

const combine = (...terms: [number, Vec][]): Vec => [
  terms.reduce((sum, [k, v]) => sum + k * v[0], 0),
  terms.reduce((sum, [k, v]) => sum + k * v[1], 0),
  terms.reduce((sum, [k, v]) => sum + k * v[2], 0),
];
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * Polygon on the face with normal `n`. Points are [right, up] with `up` as the face's up
 * direction, listed counter-clockwise as seen from outside.
 */
const facePolygon = (n: Vec, up: Vec, points: [number, number][]): number[] => {
  const right = cross(up, n);
  return points.flatMap(([x, y]) => combine([HALF, n], [HALF * x, right], [HALF * y, up]));
};

const T = 1 / 3;
const SQUARE: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const CORNER_STICKER: [number, number][] = [[T, T], [1, T], [1, 1], [T, 1]];
const EDGE_STICKER: [number, number][] = [[0, 0], [T, T], [T, 1], [-T, 1], [-T, T]];

function pieceStickers(orbit: string, pieces: string[]) {
  return pieces.flatMap((piece, ord) =>
    [...piece].map((face, ori) => {
      const n = FACES[face].normal;
      const [a, b] = [...piece].filter((f) => f !== face).map((f) => FACES[f].normal);
      let coords: number[];
      if (!b) {
        coords = facePolygon(n, a, EDGE_STICKER);
      } else {
        // The corner sticker is drawn up-right, so `up` is the neighbour with the other on its right.
        const up = dot(cross(a, n), b) > 0 ? a : b;
        coords = facePolygon(n, up, CORNER_STICKER);
      }
      return { coords, color: FACES[face].color, orbit, ord, ori, face: FACE_NAMES.indexOf(face) };
    })
  );
}

function get3d(): StickerDat {
  return {
    // The renderer empties this array after use, so it has to be rebuilt on every call.
    stickers: [...pieceStickers('EDGES', EDGES), ...pieceStickers('CORNERS', CORNERS)],
    faces: FACE_NAMES.map((name) => {
      const n = FACES[name].normal;
      const up: Vec = n[1] === 0 ? [0, 1, 0] : [0, 0, 1];
      return { name, coords: facePolygon(n, up, SQUARE) };
    }),
    axis: [
      ...Object.entries(MOVE_CORNERS).map(([move, corner]) => ({
        coordinates: combine(
          ...[...corner].map((f): [number, Vec] => [1 / Math.sqrt(3), FACES[f].normal])
        ),
        quantumMove: new Move(move),
        order: 3,
      })),
      ...Object.entries(ROTATIONS).map(([move, coordinates]) => ({
        coordinates,
        quantumMove: new Move(move),
        order: 4,
      })),
    ],
    unswizzle: (move) => move,
    notationMapper: {
      notationToInternal: (move) => move,
      // Presses pick the nearest axis with an external name: only corners, never a whole-cube rotation.
      notationToExternal: (move) => (move.family in ROTATIONS ? null : move),
    },
    textureMapper: { getuv: () => [0, 0] },
  };
}

puzzles[REDI_CUBE_3D_ID] ??= {
  ...puzzles.redi_cube,
  id: REDI_CUBE_3D_ID,
  // The player only calls `get3d` on this object.
  pg: async () => ({ get3d }) as unknown as PuzzleGeometry,
};
