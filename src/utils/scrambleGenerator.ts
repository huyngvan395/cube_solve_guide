// Comprehensive WCA Algorithm Inverter & Setup Scramble Generator

export const AUF_OPTIONS = ['', 'U', "U'", 'U2'] as const;
// Index = number of clockwise quarter turns.
const AUF_QUARTERS: AUFOption[] = ['', 'U', 'U2', "U'"];
export type AUFOption = (typeof AUF_OPTIONS)[number];

/**
 * Inverses a single Rubik move token (e.g., R -> R', R' -> R, R2 -> R2, Rw' -> Rw, M -> M', y' -> y)
 */
export function invertMove(move: string): string {
  // Strip parentheses or brackets if present in alg notation (e.g., (R U R' U'))
  const cleaned = move.replace(/[()[\]{}]/g, '').trim();
  if (!cleaned) return '';

  if (cleaned.endsWith("'")) {
    return cleaned.slice(0, -1);
  } else if (cleaned.endsWith('2') || cleaned.endsWith("2'")) {
    // 180-degree turns remain 180 degrees
    return cleaned.endsWith("2'") ? cleaned.slice(0, -1) : cleaned;
  } else {
    return cleaned + "'";
  }
}

/**
 * Inverses an entire sequence of moves.
 * Example: "R U R' U'" -> "U R U' R'"
 * Supports standard faces (R,L,U,D,F,B), wide moves (Rw,Lw,r,l...), slice (M,E,S), and rotations (x,y,z).
 */
export function invertAlgorithm(alg: string): string {
  if (!alg) return '';
  // Tokenize by spaces while ignoring extra whitespace and brackets
  const tokens = alg
    .replace(/[()[\]{}]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const inverted = tokens.map(invertMove).filter(Boolean);
  return inverted.reverse().join(' ');
}

/**
 * Returns a random AUF (Adjust U Face) move
 */
export function getRandomAUF(): AUFOption {
  const index = Math.floor(Math.random() * AUF_OPTIONS.length);
  return AUF_OPTIONS[index];
}

/**
 * Puts a U turn in front of an algorithm, merging it with a leading U turn ("U2" + "U R" -> "U' R").
 */
export function prependUTurn(turn: AUFOption, alg: string): string {
  if (!turn) return alg;
  const [first, ...rest] = alg.trim().split(/\s+/);
  const quarter = (move: string) => AUF_QUARTERS.indexOf(move.replace("2'", '2') as AUFOption);
  if (quarter(first) < 1) return `${turn} ${alg}`;
  const merged = AUF_QUARTERS[(quarter(turn) + quarter(first)) % 4];
  return [merged, ...rest].filter(Boolean).join(' ');
}

export interface SetupScrambleResult {
  setupScramble: string;
  invertedBaseAlg: string;
  auf: AUFOption;
}

/**
 * Generates a Setup Scramble to set up a specific case on a real, solved Rubik's cube.
 * For OLL and PLL, an optional AUF can be introduced to train multi-angle recognition.
 */
export function generateSetupScramble(
  solveAlg: string,
  addAuf: boolean = false,
  forcedAuf?: AUFOption
): SetupScrambleResult {
  const invertedBase = invertAlgorithm(solveAlg);
  const auf = forcedAuf !== undefined ? forcedAuf : addAuf ? getRandomAUF() : '';

  // To set up the case on a solved cube:
  // If the solve will be (AUF + solveAlg), the setup must be (invertedBase + invertedAUF).
  // Or applying (invertedBase + AUF) puts the top layer in that case rotated by AUF.
  let setupScramble = invertedBase;
  if (auf) {
    setupScramble = `${invertedBase} ${auf}`.trim();
  }

  return {
    setupScramble,
    invertedBaseAlg: invertedBase,
    auf,
  };
}
