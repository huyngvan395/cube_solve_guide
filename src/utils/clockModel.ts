import { Quaternion } from 'three/src/math/Quaternion.js';
import { Vector3 } from 'three/src/math/Vector3.js';
import {
  Shape,
  driveModel,
  ease,
  toRgb,
  turn,
  type PlayerPuzzleObject,
  type Pt,
  type PuzzlePosition,
  type Vec,
} from './modelMesh';

/**
 * Lengths are in the units of the library's 2D drawing (dials 60 apart) and scaled at the end.
 * The clock faces the viewer: x to the right, y up, z towards the viewer.
 */
const UNIT = 0.0077;
const SPACING = 60;
const DIAL = 20;
const DISC = 92;
const LOBE = 31;
const WHEEL = 36;
/** Heights: each half of the case spans `SEAM` to `FACE`, and the corner wheels turn in between. */
const SEAM = 5;
const FACE = 13;
const LAYER = 0.4;
/** How far a pin sticks out on both sides when no move needs it up or down. */
const PIN_REST = 5;
const PIN_RADIUS = 8;

interface SideColors {
  frame: string;
  bevel: string;
  wall: string;
  dial: string;
  ring: string;
  tick: string;
  mark: string;
  hand: string;
  hub: string;
  pin: string;
}
/** The two sides, in the colours of the 2D drawing. The first one is in front when solved. */
const SIDES: SideColors[] = [
  {
    frame: '#1b4a8a',
    bevel: '#2c62ab',
    wall: '#12305c',
    dial: '#ccddee',
    ring: '#0c1f3d',
    tick: '#7f9cc4',
    mark: '#ffcc44',
    hand: '#cc0000',
    hub: '#7a0000',
    pin: '#5b84bb',
  },
  {
    frame: '#ccddee',
    bevel: '#e6eff8',
    wall: '#93a7bd',
    dial: '#113366',
    ring: '#7c92aa',
    tick: '#7d91a8',
    mark: '#cc6600',
    hand: '#ffcc44',
    hub: '#b3831a',
    pin: '#7fa3c9',
  },
];
const RAISED_PIN = '#ff8a1f';
const CORE = '#1a1f29';
const WHEEL_TOP = '#7b8798';
const WHEEL_EDGE = '#4d5868';

const X_AXIS = new Vector3(1, 0, 0);
const Y_AXIS = new Vector3(0, 1, 0);
const Z_AXIS = new Vector3(0, 0, 1);
const TO_BACK = turn(Y_AXIS, 180);
const ROTATION_AXES: Record<string, Vector3> = { x: X_AXIS, y: Y_AXIS, z: Z_AXIS };

/** Pins that are up, by move name. Other moves leave the pins where they rest. */
const RAISED_PINS: Record<string, string[]> = {
  UL: ['UL'],
  UR: ['UR'],
  DL: ['DL'],
  DR: ['DR'],
  U: ['UL', 'UR'],
  R: ['UR', 'DR'],
  D: ['DL', 'DR'],
  L: ['UL', 'DL'],
  ALL: ['UL', 'UR', 'DL', 'DR'],
  F: ['UL', 'UR', 'DL', 'DR'],
};
const CORNERS: Pt[] = [
  [-1, 1],
  [1, 1],
  [1, -1],
  [-1, -1],
];

/** Centre of a dial in reading order, as seen from its own side. */
const dialCentre = (dial: number): Pt => [
  ((dial % 3) - 1) * SPACING,
  (1 - Math.floor(dial / 3)) * SPACING,
];

/** Closed curve around a point; `radius` gets the angle clockwise from 12 o'clock. */
function curve([cx, cy]: Pt, radius: number | ((angle: number) => number), steps: number): Pt[] {
  return Array.from({ length: steps }, (_, i) => {
    const angle = (i / steps) * 2 * Math.PI;
    const r = typeof radius === 'number' ? radius : radius(angle);
    return [cx + Math.sin(angle) * r, cy + Math.cos(angle) * r];
  });
}

/** Outline of the case: a disc with a lobe around each corner dial. */
function caseRadius(angle: number): number {
  const distance = SPACING * Math.SQRT2;
  // Angle to the nearest corner
  const off = Math.abs((angle % (Math.PI / 2)) - Math.PI / 4);
  const across = distance * Math.sin(off);
  if (across >= LOBE) return DISC;
  return Math.max(DISC, distance * Math.cos(off) + Math.sqrt(LOBE ** 2 - across ** 2));
}

class ClockShape extends Shape {
  /** Flat area at height `z` on one side; on the back it is mirrored, to be seen from there. */
  addFlat(points: Pt[], z: number, color: string, side = 0) {
    this.add(points.map((p) => at(p, z, side)), color);
  }

  /** Band between two curves with the same number of points. */
  addBand(from: Pt[], z0: number, to: Pt[], z1: number, color: string, side = 0) {
    from.forEach((p, i) => {
      const j = (i + 1) % from.length;
      this.add([at(p, z0, side), at(from[j], z0, side), at(to[j], z1, side), at(to[i], z1, side)], color);
    });
  }

  /** Area around `centre`, which every point of the outline must be able to see. */
  addDisc(centre: Pt, outline: Pt[], z: number, color: string, side = 0) {
    this.addFlat([centre, ...outline, outline[0]], z, color, side);
  }
}

const at = ([x, y]: Pt, z: number, side: number): Vec =>
  side === 0 ? [x * UNIT, y * UNIT, z * UNIT] : [-x * UNIT, y * UNIT, -z * UNIT];

function buildCase() {
  const shape = new ClockShape();
  const outline = curve([0, 0], caseRadius, 240);
  const inner = curve([0, 0], (angle) => caseRadius(angle) - 2, 240);
  const core = curve([0, 0], DISC - 8, 72);
  shape.addBand(core, -SEAM, core, SEAM, CORE);

  SIDES.forEach((colors, side) => {
    shape.addDisc([0, 0], outline, SEAM, CORE, side);
    shape.addBand(outline, SEAM, outline, FACE - 2, colors.wall, side);
    shape.addBand(outline, FACE - 2, inner, FACE, colors.bevel, side);
    shape.addDisc([0, 0], inner, FACE, colors.frame, side);

    for (let dial = 0; dial < 9; dial++) {
      const centre = dialCentre(dial);
      shape.addDisc(centre, curve(centre, DIAL + 1.2, 48), FACE + LAYER, colors.ring, side);
      shape.addDisc(centre, curve(centre, DIAL, 48), FACE + 2 * LAYER, colors.dial, side);
      curve(centre, DIAL + 4.4, 12).forEach((tick, hour) =>
        shape.addDisc(
          tick,
          curve(tick, hour === 0 ? 3 : 1.4, hour === 0 ? 20 : 10),
          FACE + LAYER,
          hour === 0 ? colors.mark : colors.tick,
          side
        )
      );
    }
  });
  return shape.build();
}

/** Hand pointing to 12 o'clock on a front dial, centred on the dial. */
function buildHand(colors: SideColors) {
  const shape = new ClockShape();
  const hub = curve([0, 0], 4, 32).slice(5, 28);
  shape.addFlat([[0, DIAL - 2.2], ...hub], FACE + 3 * LAYER, colors.hand);
  shape.addDisc([0, 0], curve([0, 0], 1.6, 16), FACE + 4 * LAYER, colors.hub);
  return shape.build();
}

function buildWheel() {
  const shape = new ClockShape();
  const teeth = 24;
  const edge = curve([0, 0], (angle) => {
    const phase = (angle * teeth) / (2 * Math.PI);
    return phase - Math.floor(phase) < 0.5 ? WHEEL : WHEEL - 2.5;
  }, teeth * 6);
  const half = SEAM - 1.2;
  shape.addBand(edge, -half, edge, half, WHEEL_EDGE);
  for (const side of [0, 1]) shape.addDisc([0, 0], edge, half, WHEEL_TOP, side);
  return shape.build();
}

/** One end of a pin, reaching up to `PIN_REST` above the face. White, so that it can be tinted. */
function buildPinEnd() {
  const shape = new ClockShape();
  const top = FACE + PIN_REST;
  const edge = curve([0, 0], PIN_RADIUS, 32);
  const cap = curve([0, 0], PIN_RADIUS - 1.2, 32);
  shape.addBand(edge, 0, edge, top - 1.2, '#999999');
  shape.addBand(edge, top - 1.2, cap, top, '#cccccc');
  shape.addDisc([0, 0], cap, top, '#ffffff');
  return shape.build();
}

/** Draws the clock inside the player's puzzle object and lets the player's timeline drive it. */
export function attachClockModel(puzzle: PlayerPuzzleObject) {
  const clock = buildCase();
  puzzle.add(clock);

  // Indexed like the library's dials: 0-8 on the first side, 9-17 on the second
  const hands = Array.from({ length: 18 }, (_, dial) => {
    const side = dial < 9 ? 0 : 1;
    const hand = buildHand(SIDES[side]);
    hand.position.set(...at(dialCentre(dial % 9), 0, side));
    return hand;
  });
  const wheels = CORNERS.map(([x, y]) => {
    const wheel = buildWheel();
    wheel.position.set(...at([x * SPACING, y * SPACING], 0, 0));
    return { wheel, dial: (1 - y) * 3 + x + 1 };
  });
  const pins = CORNERS.map(([x, y]) => {
    const home = new Vector3(...at([(x * SPACING) / 2, (y * SPACING) / 2], 0, 0));
    const ends = SIDES.map((colors, side) => {
      const mesh = buildPinEnd();
      if (side === 1) mesh.quaternion.copy(TO_BACK);
      return { mesh, resting: toRgb(colors.pin) };
    });
    return { home, ends };
  });
  const raisedRgb = toRgb(RAISED_PIN);
  clock.add(
    ...hands,
    ...wheels.map(({ wheel }) => wheel),
    ...pins.flatMap(({ ends }) => ends.map(({ mesh }) => mesh))
  );

  /** Hours each dial position turns clockwise, as seen from its side, for one unit of a move. */
  const hoursByFamily = new Map<string, number[]>();
  const hoursPerUnit = ({ pattern }: PuzzlePosition, move: PuzzlePosition['movesInProgress'][0]['move']) => {
    let hours = hoursByFamily.get(move.family);
    if (!hours) {
      const { transformationData } = pattern.kpuzzle.moveToTransformation(move.modified({ amount: 1 }));
      hours = transformationData.DIALS.orientationDelta.map((d) => (d > 6 ? d - 12 : d));
      hoursByFamily.set(move.family, hours);
    }
    return hours;
  };

  driveModel(puzzle, (position) => {
    const { DIALS, HOUR_MARKS, FRAME } = position.pattern.patternData;
    const degrees = DIALS.orientation.map((hour, i) => 30 * hour - 90 * HOUR_MARKS.orientation[i]);
    const flipped = FRAME.orientation[0] === 1;
    const pose = turn(Z_AXIS, -90 * HOUR_MARKS.orientation[4]);
    if (flipped) pose.multiply(TO_BACK);

    // Which pins are up comes from the move being made: the puzzle state does not record it
    let raisedPins: string[] | undefined;
    let pinShift = 0;
    const rotation = new Quaternion();
    for (const { move, direction, fraction } of position.movesInProgress) {
      const turns = ease(fraction) * direction * move.amount;
      const axis = ROTATION_AXES[move.family];
      if (axis) {
        rotation.premultiply(turn(axis, -90 * turns));
        continue;
      }
      hoursPerUnit(position, move).forEach((hours, i) => (degrees[i] += 30 * hours * turns));
      raisedPins = RAISED_PINS[move.family.replace('_PLUS_', '')];
      pinShift = raisedPins ? ease(Math.min(1, fraction / 0.2, (1 - fraction) / 0.2)) : 0;
    }

    DIALS.pieces.forEach((dial, i) => {
      const hand = hands[dial].quaternion;
      hand.copy(turn(Z_AXIS, -degrees[i]));
      if (dial >= 9) hand.premultiply(TO_BACK);
    });
    // A wheel is geared to the corner dials on both sides, which turn as one
    for (const { wheel, dial } of wheels) wheel.quaternion.copy(hands[dial].quaternion);

    for (const { home, ends } of pins) {
      const seen = home.clone().applyQuaternion(pose);
      const name = (seen.y > 0 ? 'U' : 'D') + (seen.x > 0 ? 'R' : 'L');
      const up = (raisedPins?.includes(name) ?? false) !== flipped;
      const shift = (up ? 1 : -1) * pinShift;
      ends.forEach(({ mesh, resting }, side) => {
        mesh.position.copy(home).setZ(shift * PIN_REST * UNIT);
        const glow = Math.max(0, side === 0 ? shift : -shift);
        const [r, g, b] = resting.map((value, i) => value + (raisedRgb[i] - value) * glow);
        mesh.material.color.setRGB(r, g, b);
      });
    }
    clock.quaternion.copy(rotation.multiply(pose));
  });
}
