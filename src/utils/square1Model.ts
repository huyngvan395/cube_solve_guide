import { Quaternion } from 'three/src/math/Quaternion.js';
import { Vector3 } from 'three/src/math/Vector3.js';
import {
  Shape,
  driveModel,
  ease,
  turn,
  type PlayerPuzzleObject,
  type Pt,
  type Vec,
} from './modelMesh';
import { wedgeKind } from './square1State';

// Points (`Pt`) are on a horizontal plane: x to the right, z to the front.

/** Half the edge length of the solved puzzle, and the height where the outer layers begin. */
const HALF = 0.53;
const EQUATOR = HALF / 3;
const GAP = 0.016;
const LIFT = 0.002;

const COLORS: Record<string, string> = {
  U: '#f4f400',
  D: '#ffffff',
  F: '#ff0000',
  R: '#44ee00',
  B: '#ff8000',
  L: '#2266ff',
};
/** Plastic: cut surfaces show whenever the puzzle is out of cube shape, so they are not pure black. */
const FLAT = '#2b313d';
const WALL = '#171b23';

const DEG = Math.PI / 180;
const Y_AXIS = new Vector3(0, 1, 0);
/** The slice plane runs 15° left of the front centre; this is its normal, pointing right. */
const SLICE_AXIS = new Vector3(Math.cos(15 * DEG), 0, Math.sin(15 * DEG));

/** Point at `degrees` clockwise from the front, as seen from above. */
const polar = (degrees: number, radius: number): Pt => [
  -Math.sin(degrees * DEG) * radius,
  Math.cos(degrees * DEG) * radius,
];
/** Distance from the centre to where a slice line meets a face, and to the cube's vertical edges. */
const NEAR = HALF / Math.cos(15 * DEG);
const TIP = HALF * Math.SQRT2;

/** Moves every side of a convex polygon inwards by its own distance. */
function inset(points: Pt[], distances: number[]): Pt[] {
  const n = points.length;
  const cx = points.reduce((sum, p) => sum + p[0], 0) / n;
  const cy = points.reduce((sum, p) => sum + p[1], 0) / n;
  const lines = points.map((p, i) => {
    const q = points[(i + 1) % n];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let normal: Pt = [-(q[1] - p[1]) / len, (q[0] - p[0]) / len];
    if ((cx - p[0]) * normal[0] + (cy - p[1]) * normal[1] < 0) normal = [-normal[0], -normal[1]];
    return { normal, c: normal[0] * p[0] + normal[1] * p[1] + distances[i] };
  });
  return points.map((_, i) => {
    const a = lines[(i + n - 1) % n];
    const b = lines[i];
    const det = a.normal[0] * b.normal[1] - a.normal[1] * b.normal[0];
    return [
      (a.c * b.normal[1] - b.c * a.normal[1]) / det,
      (a.normal[0] * b.c - b.normal[0] * a.c) / det,
    ];
  });
}

class Square1Shape extends Shape {
  /** Upright prism of bare plastic. */
  addPrism(base: Pt[], bottom: number, top: number) {
    for (const y of [bottom, top]) this.add(base.map(([x, z]): Vec => [x, y, z]), FLAT);
    base.forEach(([x0, z0], i) => {
      const [x1, z1] = base[(i + 1) % base.length];
      this.add([[x0, bottom, z0], [x1, bottom, z1], [x1, top, z1], [x0, top, z0]], WALL);
    });
  }

  /** Sticker on the vertical face above the line p-q, which must not pass through the centre. */
  addSideSticker(p: Pt, q: Pt, bottom: number, top: number, color: string) {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const u: Pt = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
    let out: Pt = [u[1], -u[0]];
    if (out[0] * p[0] + out[1] * p[1] < 0) out = [-out[0], -out[1]];
    const at = (s: number, y: number): Vec => [
      p[0] + u[0] * s + out[0] * LIFT,
      y,
      p[1] + u[1] * s + out[1] * LIFT,
    ];
    const [left, right, low, high] = [GAP, len - GAP, bottom + GAP, top - GAP];
    this.add([at(left, low), at(right, low), at(right, high), at(left, high)], color);
  }
}

/** Side colour of each wedge, indexed like the wedges. */
const WEDGE_SIDES = 'FLLLBBBRRRFF' + 'FFRRRBBBLLLF';

/** A wedge drawn as if it sat at the front of the top layer. `wedgeRotation` takes it to a slot. */
function buildWedge(wedge: number) {
  const kind = wedgeKind(wedge);
  const right = polar(-15, kind === 'b' ? TIP : NEAR);
  const left = polar(15, kind === 'a' ? TIP : NEAR);
  const base: Pt[] = [[0, 0], right, left];
  const shape = new Square1Shape();
  shape.addPrism(base, EQUATOR, HALF);
  // The two halves of a corner share one sticker, so there is no gap between them
  const face = inset(base, [kind === 'b' ? 0 : GAP, GAP, kind === 'a' ? 0 : GAP]);
  shape.add(face.map(([x, z]): Vec => [x, HALF + LIFT, z]), COLORS[wedge < 12 ? 'U' : 'D']);
  shape.addSideSticker(right, left, EQUATOR, HALF, COLORS[WEDGE_SIDES[wedge]]);
  return shape.build();
}

function buildEquatorHalf(points: Pt[], colors: string) {
  const shape = new Square1Shape();
  shape.addPrism(points, -EQUATOR, EQUATOR);
  [...colors].forEach((color, i) =>
    shape.addSideSticker(points[i], points[i + 1], -EQUATOR, EQUATOR, COLORS[color])
  );
  return shape.build();
}

const UPSIDE_DOWN = turn(new Vector3(0, 0, 1), 180);
const HALF_TURN = turn(SLICE_AXIS, 180);

const SLOT_ROTATIONS = Array.from({ length: 24 }, (_, slot) =>
  slot < 12
    ? turn(Y_AXIS, -30 * (slot + 1))
    : turn(Y_AXIS, 30 * (slot - 12)).multiply(UPSIDE_DOWN)
);

/** Draws the Square-1 inside the player's puzzle object and lets the player's timeline drive it. */
export function attachSquare1Model(puzzle: PlayerPuzzleObject) {
  const wedges = Array.from({ length: 24 }, (_, wedge) => buildWedge(wedge));
  const front = polar(15, NEAR);
  const back = polar(195, NEAR);
  const leftHalf = buildEquatorHalf([front, polar(45, TIP), polar(135, TIP), back], 'FLB');
  const rightHalf = buildEquatorHalf([front, polar(-45, TIP), polar(-135, TIP), back], 'FRB');
  puzzle.add(...wedges, leftHalf, rightHalf);

  driveModel(puzzle, ({ pattern, movesInProgress }) => {
    const { WEDGES, EQUATOR: equator } = pattern.patternData;
    const slots = SLOT_ROTATIONS.map((rotation) => rotation.clone());
    const right = equator.orientation[1] === 0 ? new Quaternion() : HALF_TURN.clone();

    for (const { move, direction, fraction } of movesInProgress) {
      const turns = ease(fraction) * direction * move.amount;
      if (move.family === '_SLASH_') {
        const rotation = turn(SLICE_AXIS, -180 * turns);
        for (let slot = 6; slot < 18; slot++) slots[slot].premultiply(rotation);
        right.premultiply(rotation);
      } else {
        const top = move.family === 'U_SQ_';
        const rotation = turn(Y_AXIS, (top ? -30 : 30) * turns);
        for (let i = 0; i < 12; i++) slots[top ? i : i + 12].premultiply(rotation);
      }
    }
    slots.forEach((rotation, slot) => wedges[WEDGES.pieces[slot]].quaternion.copy(rotation));
    rightHalf.quaternion.copy(right);
  });
}
