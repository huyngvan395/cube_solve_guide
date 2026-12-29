import type { SupportedPuzzleId } from '../components/Rubik3DViewer';

// Only on cubes is a double turn its own inverse: a Megaminx U2 is 144°, so it needs U2'.
const HALF_TURN_PUZZLES: SupportedPuzzleId[] = ['2x2x2', '3x3x3', '4x4x4', '5x5x5'];

/**
 * Inverts an algorithm string accurately for ANY supported Rubik / Twisty puzzle
 * (including 2x2-5x5 wide/slice moves, Square-1 (u, d) / notation, Clock +/- & y2, Megaminx ++/--).
 */
export function invertPuzzleAlg(puzzleId: SupportedPuzzleId, algStr: string): string {
  if (!algStr || !algStr.trim()) return '';

  if (puzzleId === 'square1') {
    const tokens = algStr.match(/\/|\(\s*-?\d+\s*,\s*-?\d+\s*\)/g) || [];
    return tokens
      .reverse()
      .map((t) => {
        if (t === '/') return '/';
        const m = t.match(/\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/);
        if (!m) return t;
        const a = -parseInt(m[1], 10);
        const b = -parseInt(m[2], 10);
        return `(${a === 0 ? 0 : a}, ${b === 0 ? 0 : b})`;
      })
      .join(' ');
  }

  if (puzzleId === 'clock') {
    return algStr
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .reverse()
      .map((t) => {
        if (t === 'y2' || t === 'x2') return t;
        if (t.endsWith('+')) return `${t.slice(0, -1)}-`;
        if (t.endsWith('-')) return `${t.slice(0, -1)}+`;
        return t;
      })
      .join(' ');
  }

  const halfTurns = HALF_TURN_PUZZLES.includes(puzzleId);

  return algStr
    .replace(/[()[\]{}]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .reverse()
    .map((tok) => {
      if (tok.endsWith('++')) return `${tok.slice(0, -2)}--`;
      if (tok.endsWith('--')) return `${tok.slice(0, -2)}++`;
      if (tok.endsWith("2'")) return `${tok.slice(0, -2)}2`;
      if (tok.endsWith('2')) return halfTurns ? tok : `${tok}'`;
      if (tok.endsWith("'")) return tok.slice(0, -1);
      return `${tok}'`;
    })
    .join(' ');
}

function randomNonRepeatingMoves(
  axesMoves: string[][],
  mods: string[],
  length: number
): string {
  const result: string[] = [];
  let lastAxis = -1;
  let lastMove = '';

  for (let i = 0; i < length; i++) {
    let axis = 0;
    let moveBase = '';
    do {
      axis = Math.floor(Math.random() * axesMoves.length);
      const group = axesMoves[axis];
      moveBase = group[Math.floor(Math.random() * group.length)];
    } while (moveBase === lastMove || (axis === lastAxis && axesMoves[axis].length === 1));

    const mod = mods[Math.floor(Math.random() * mods.length)];
    result.push(`${moveBase}${mod}`);
    lastAxis = axis;
    lastMove = moveBase;
  }

  return result.join(' ');
}

// Shape-tracking WCA Square-1 Scramble Generator (100% physically sliceable!)
function rotateSq1Ring(pieces: number[], cwFromTop30: number, checkHalf = true): number[] | null {
  const s = ((cwFromTop30 % 12) + 12) % 12;
  if (s === 0) {
    if (!checkHalf) return [...pieces];
    let h = 0;
    for (const w of pieces) {
      h += w;
      if (h === 6) return [...pieces];
      if (h > 6) return null;
    }
    return null;
  }
  let acc = 0;
  let splitIdx = -1;
  for (let i = pieces.length - 1; i >= 0; i--) {
    acc += pieces[i];
    if (acc === s) {
      splitIdx = i;
      break;
    }
    if (acc > s) return null;
  }
  if (splitIdx === -1) return null;
  const rotated = [...pieces.slice(splitIdx), ...pieces.slice(0, splitIdx)];
  if (!checkHalf) return rotated;
  let half = 0;
  for (const w of rotated) {
    half += w;
    if (half === 6) return rotated;
    if (half > 6) return null;
  }
  return null;
}

function sliceSq1Rings(uRing: number[], dRing: number[]): [number[], number[]] {
  const splitHalf = (r: number[]): [number[], number[]] => {
    let acc = 0;
    let idx = 0;
    while (acc < 6) acc += r[idx++];
    return [r.slice(0, idx), r.slice(idx)];
  };
  const [uRight, uLeft] = splitHalf(uRing);
  const [dRight, dLeft] = splitHalf(dRing);
  return [
    [...dRight.reverse(), ...uLeft],
    [...uRight.reverse(), ...dLeft],
  ];
}

function generateValidSquare1Scramble(sliceCount = 11): string {
  let uRing = [2, 1, 2, 1, 2, 1, 2, 1];
  let dRing = [2, 1, 2, 1, 2, 1, 2, 1];
  const parts: string[] = [];
  const candidates = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];

  for (let step = 0; step < sliceCount; step++) {
    const validPairs: Array<[number, number, number[], number[]]> = [];
    for (const u of candidates) {
      const nextU = rotateSq1Ring(uRing, u, true);
      if (!nextU) continue;
      for (const d of candidates) {
        if (u === 0 && d === 0) continue;
        const nextD = rotateSq1Ring(dRing, -d, true);
        if (!nextD) continue;
        validPairs.push([u, d, nextU, nextD]);
      }
    }
    if (validPairs.length === 0) break;
    const [uShift, dShift, nextU, nextD] =
      validPairs[Math.floor(Math.random() * validPairs.length)];
    parts.push(`(${uShift}, ${dShift}) /`);
    [uRing, dRing] = sliceSq1Rings(nextU, nextD);
  }

  return parts.join(' ');
}

/**
 * Generates an official-format WCA / standard scramble for any supported puzzle.
 */
export function generatePuzzleScramble(puzzleId: SupportedPuzzleId): string {
  switch (puzzleId) {
    case '2x2x2':
      // WCA 2x2 uses <R, U, F> 9-11 moves
      return randomNonRepeatingMoves([['R'], ['U'], ['F']], ['', "'", '2'], 10);

    case '3x3x3':
      return randomNonRepeatingMoves(
        [['U', 'D'], ['R', 'L'], ['F', 'B']],
        ['', "'", '2'],
        21
      );

    case '4x4x4': {
      // Standard 4x4 WCA scramble: 20 outer + 22 wide <Rw, Uw, Fw> moves (42 moves)
      const first = randomNonRepeatingMoves(
        [['U', 'D'], ['R', 'L'], ['F', 'B']],
        ['', "'", '2'],
        18
      );
      const second = randomNonRepeatingMoves(
        [['U', 'D', 'Uw'], ['R', 'L', 'Rw'], ['F', 'B', 'Fw']],
        ['', "'", '2'],
        24
      );
      return `${first} ${second}`;
    }

    case '5x5x5':
      // Standard 5x5 WCA scramble: 60 outer + wide moves
      return randomNonRepeatingMoves(
        [
          ['U', 'D', 'Uw', 'Dw'],
          ['R', 'L', 'Rw', 'Lw'],
          ['F', 'B', 'Fw', 'Bw'],
        ],
        ['', "'", '2'],
        60
      );

    case 'pyraminx': {
      const body = randomNonRepeatingMoves([['U'], ['L'], ['R'], ['B']], ['', "'"], 9);
      const tips: string[] = [];
      for (const tip of ['u', 'l', 'r', 'b']) {
        const r = Math.floor(Math.random() * 3);
        if (r === 1) tips.push(tip);
        else if (r === 2) tips.push(`${tip}'`);
      }
      return tips.length > 0 ? `${body} ${tips.join(' ')}` : body;
    }

    case 'megaminx': {
      // Official Pochmann Megaminx scramble (4 lines x 10 R/D + U/U' for compact crisp display)
      const lines: string[] = [];
      for (let line = 0; line < 4; line++) {
        const row: string[] = [];
        for (let k = 0; k < 5; k++) {
          row.push(Math.random() < 0.5 ? 'R++' : 'R--');
          row.push(Math.random() < 0.5 ? 'D++' : 'D--');
        }
        row.push(row[row.length - 1] === 'D++' ? 'U' : "U'");
        lines.push(row.join(' '));
      }
      return lines.join(' ');
    }

    case 'skewb':
      return randomNonRepeatingMoves([['R'], ['L'], ['U'], ['B']], ['', "'"], 11);

    case 'square1':
      return generateValidSquare1Scramble(11);

    case 'clock': {
      const frontPins = ['UR', 'DR', 'DL', 'UL', 'U', 'R', 'D', 'L', 'ALL'];
      const backPins = ['U', 'R', 'D', 'L', 'ALL'];
      const randDial = () => {
        const n = Math.floor(Math.random() * 12) - 5; // -5..+6
        if (n >= 0) return `${n}+`;
        return `${Math.abs(n)}-`;
      };
      const f = frontPins.map((p) => `${p}${randDial()}`).join(' ');
      const b = backPins.map((p) => `${p}${randDial()}`).join(' ');
      return `${f} y2 ${b}`;
    }

    case 'fto':
      return randomNonRepeatingMoves(
        [['U', 'D'], ['F', 'B'], ['R', 'BL'], ['L', 'BR']],
        ['', "'"],
        22
      );

    case 'kilominx':
      return randomNonRepeatingMoves(
        [['R'], ['U'], ['F'], ['L'], ['BR'], ['BL']],
        ['', "'", '2'],
        18
      );

    case 'redi_cube':
      // One letter per corner: leaving out UR and UL would never turn those two corners.
      return randomNonRepeatingMoves(
        [['R'], ['L'], ['U'], ['F'], ['B'], ['D'], ['UR'], ['UL']],
        ['', "'"],
        16
      );

    case 'master_tetraminx':
      return randomNonRepeatingMoves(
        [['R', '2R'], ['L', '2L'], ['U', '2U'], ['B', '2B']],
        ['', "'"],
        18
      );

    default:
      return "R U R' U'";
  }
}

export interface MultiPuzzleSolveRecord {
  id: string;
  puzzleId: SupportedPuzzleId;
  timestamp: number;
  totalTime: number;
  splits?: number[];
  /** Missing when the player scrambled freely. */
  scramble?: string;
}

const MULTI_SOLVES_KEY = 'multi_rubik_solves_v1';

export function getMultiPuzzleSolves(puzzleId?: SupportedPuzzleId): MultiPuzzleSolveRecord[] {
  try {
    const raw = localStorage.getItem(MULTI_SOLVES_KEY);
    if (!raw) return [];
    const all: MultiPuzzleSolveRecord[] = JSON.parse(raw);
    if (!puzzleId) return all;
    return all.filter((s) => s.puzzleId === puzzleId);
  } catch {
    return [];
  }
}

export function saveMultiPuzzleSolve(record: MultiPuzzleSolveRecord): MultiPuzzleSolveRecord[] {
  try {
    const all = getMultiPuzzleSolves();
    const updated = [record, ...all];
    localStorage.setItem(MULTI_SOLVES_KEY, JSON.stringify(updated));
    return updated.filter((s) => s.puzzleId === record.puzzleId);
  } catch {
    return [];
  }
}

export function deleteMultiPuzzleSolve(id: string): void {
  try {
    localStorage.setItem(
      MULTI_SOLVES_KEY,
      JSON.stringify(getMultiPuzzleSolves().filter((s) => s.id !== id))
    );
  } catch {
    // ignore
  }
}

export function clearMultiPuzzleSolves(puzzleId: SupportedPuzzleId): void {
  try {
    const remaining = getMultiPuzzleSolves().filter((s) => s.puzzleId !== puzzleId);
    localStorage.setItem(MULTI_SOLVES_KEY, JSON.stringify(remaining));
  } catch {
    // ignore
  }
}

export function computeMultiPuzzleStats(solves: MultiPuzzleSolveRecord[]) {
  if (solves.length === 0) {
    return { count: 0, best: null, mean: null, ao5: null, ao12: null };
  }
  const times = solves.map((s) => s.totalTime);
  const best = Math.min(...times);
  const mean = Number((times.reduce((a, b) => a + b, 0) / times.length).toFixed(3));

  const trimmedAvg = (arr: number[]) => {
    if (arr.length < 3) return null;
    const sorted = [...arr].sort((a, b) => a - b).slice(1, -1);
    return Number((sorted.reduce((a, b) => a + b, 0) / sorted.length).toFixed(3));
  };

  const ao5 = solves.length >= 5 ? trimmedAvg(times.slice(0, 5)) : null;
  const ao12 = solves.length >= 12 ? trimmedAvg(times.slice(0, 12)) : null;

  return { count: solves.length, best, mean, ao5, ao12 };
}
