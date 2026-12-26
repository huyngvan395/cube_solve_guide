import type { SupportedPuzzleId } from '../components/Rubik3DViewer';

// The player counts single moves. A Square-1 "(u, d)" pair is one token but two moves.
function leavesInToken(puzzleId: SupportedPuzzleId, token: string): number {
  return puzzleId === 'square1' && token.startsWith('(') ? 2 : 1;
}

/** Moves played before the token at `index` starts. */
export function leavesBeforeToken(
  puzzleId: SupportedPuzzleId,
  tokens: string[],
  index: number
): number {
  return tokens
    .slice(0, Math.max(0, index))
    .reduce((sum, token) => sum + leavesInToken(puzzleId, token), 0);
}

/** Token containing the last started move, or -1 at the setup position. */
export function tokenIndexForLeaf(
  puzzleId: SupportedPuzzleId,
  tokens: string[],
  startedLeaves: number
): number {
  let active = -1;
  let before = 0;
  tokens.forEach((token, i) => {
    // The first move of "(0, 3)" takes no time, so it already counts before the pair starts
    const skipped = puzzleId === 'square1' && /^\(\s*-?0\s*,/.test(token) ? 1 : 0;
    if (startedLeaves > before + skipped) active = i;
    before += leavesInToken(puzzleId, token);
  });
  return active;
}
