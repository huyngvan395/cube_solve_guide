// Deep imports, as `cubing` does, so that both share one copy of three.js. Loaded on demand only.
import type { KPattern } from 'cubing/kpuzzle';
import type { Move } from 'cubing/alg';
import { DoubleSide } from 'three/src/constants.js';
import { Float32BufferAttribute } from 'three/src/core/BufferAttribute.js';
import { BufferGeometry } from 'three/src/core/BufferGeometry.js';
import type { Object3D } from 'three/src/core/Object3D.js';
import { MeshBasicMaterial } from 'three/src/materials/MeshBasicMaterial.js';
import { Quaternion } from 'three/src/math/Quaternion.js';
import type { Vector3 } from 'three/src/math/Vector3.js';
import { Mesh } from 'three/src/objects/Mesh.js';

export interface PuzzlePosition {
  /** State before the moves in progress. */
  pattern: KPattern;
  movesInProgress: { move: Move; direction: number; fraction: number }[];
}

/** The player's 3D puzzle object, as far as it is used here. */
export type PlayerPuzzleObject = Object3D & {
  lastPos?: PuzzlePosition;
  onPositionChange(position: PuzzlePosition): void;
  scheduleRenderCallback(): void;
};

export type Pt = [number, number];
export type Vec = [number, number, number];
export type Rgb = [number, number, number];

/** Raw sRGB values: the player's renderer does not convert colours. */
export const toRgb = (color: string): Rgb =>
  [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255) as Rgb;

/** Collects flat coloured polygons into one mesh. */
export class Shape {
  private positions: number[] = [];
  private colors: number[] = [];

  /** Polygon in which every point can be seen from the first one. */
  add(points: Vec[], color: string) {
    const rgb = toRgb(color);
    for (let i = 1; i < points.length - 1; i++) {
      for (const p of [points[0], points[i], points[i + 1]]) {
        this.positions.push(...p);
        this.colors.push(...rgb);
      }
    }
  }

  build() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(this.colors, 3));
    return new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }));
  }
}

const DEG = Math.PI / 180;
export const turn = (axis: Vector3, degrees: number) =>
  new Quaternion().setFromAxisAngle(axis, degrees * DEG);

/** Same easing as the library's own 3D puzzles. */
export const ease = (x: number) => x * x * x * (10 - x * (15 - 6 * x));

/** Lets the player's timeline drive `update` instead of the library's own stickers. */
export function driveModel(
  puzzle: PlayerPuzzleObject,
  update: (position: PuzzlePosition) => void
) {
  puzzle.onPositionChange = (position) => {
    puzzle.lastPos = position; // the library replays this one when display options change
    update(position);
    puzzle.scheduleRenderCallback();
  };
  if (puzzle.lastPos) puzzle.onPositionChange(puzzle.lastPos);
}
