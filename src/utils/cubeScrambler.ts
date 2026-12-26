// Rubik's Cube Scrambler & Cross Generator

const FACES = ['U', 'D', 'L', 'R', 'F', 'B'];
const MODIFIERS = ['', "'", '2'];

// Inverses a single move (e.g. R -> R', R' -> R, R2 -> R2)
export function invertMove(move: string): string {
  const trimmed = move.trim();
  if (trimmed.endsWith("'")) {
    return trimmed.slice(0, -1);
  } else if (trimmed.endsWith('2')) {
    return trimmed;
  } else {
    return trimmed + "'";
  }
}

// Inverses a sequence of moves
export function invertAlg(alg: string): string {
  if (!alg) return '';
  const moves = alg.trim().split(/\s+/).filter(Boolean);
  return moves.reverse().map(invertMove).join(' ');
}

// Generate standard WCA 3x3 Scramble (20-22 moves)
export function generateWcaScramble(length = 21): string {
  const moves: string[] = [];
  let lastFace = -1;
  let secondLastFace = -1;

  for (let i = 0; i < length; i++) {
    let faceIdx: number;
    do {
      faceIdx = Math.floor(Math.random() * FACES.length);
      // Avoid same face consecutively, or opposing faces in repetitive pattern
      // Opposing pairs: U(0)-D(1), L(2)-R(3), F(4)-B(5)
      const isSameFace = faceIdx === lastFace;
      const isCommutativeOpposite =
        Math.floor(faceIdx / 2) === Math.floor(lastFace / 2) &&
        faceIdx === secondLastFace;
      if (!isSameFace && !isCommutativeOpposite) {
        break;
      }
    } while (true);

    const mod = MODIFIERS[Math.floor(Math.random() * MODIFIERS.length)];
    moves.push(`${FACES[faceIdx]}${mod}`);
    secondLastFace = lastFace;
    lastFace = faceIdx;
  }

  return moves.join(' ');
}

export interface CrossChallenge {
  moveCount: number;
  scramble: string;
  solution: string;
  whiteCrossSolution: string;
  yellowCrossSolution: string;
}

// Generates an exact Cross training scramble with N moves (4 <= N <= 8)
// Invariable rule: solution MUST be the exact inverse of scramble
export function generateCrossChallenge(movesCount: number = 6): CrossChallenge {
  const count = Math.max(4, Math.min(8, movesCount));
  // Key moves used in cross solving: D, D', D2, R, R', R2, L, L', L2, F, F', F2, B, B', B2
  const crossFaces = ['D', 'R', 'L', 'F', 'B'];
  const scrambleMoves: string[] = [];
  let lastFace = -1;
  let secondLastFace = -1;
  // R/L and F/B turns commute, so "R2 L2 R'" would collapse into fewer moves than promised.
  const sameAxis = (a: number, b: number) =>
    a > 0 && b > 0 && Math.floor((a - 1) / 2) === Math.floor((b - 1) / 2);

  for (let i = 0; i < count; i++) {
    let faceIdx: number;
    do {
      faceIdx = Math.floor(Math.random() * crossFaces.length);
    } while (
      faceIdx === lastFace ||
      (faceIdx === secondLastFace && sameAxis(faceIdx, lastFace))
    );

    const mod = MODIFIERS[Math.floor(Math.random() * MODIFIERS.length)];
    scrambleMoves.push(`${crossFaces[faceIdx]}${mod}`);
    secondLastFace = lastFace;
    lastFace = faceIdx;
  }

  const scramble = scrambleMoves.join(' ');
  // Solution MUST be the exact inverse of the scramble
  const solution = invertAlg(scramble);

  return {
    moveCount: count,
    scramble,
    solution,
    whiteCrossSolution: solution,
    yellowCrossSolution: solution,
  };
}
