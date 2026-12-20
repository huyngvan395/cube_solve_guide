import type { SupportedPuzzleId } from '../../components/Rubik3DViewer';
import type { CaseLevel, CaseVisualSpec, PuzzleTrainingCase } from '../../types/cubes';
import { invertPuzzleAlg } from '../../utils/multiPuzzleScrambler';

export interface CaseInput {
  id: string;
  name: string;
  level: CaseLevel;
  group: string;
  algorithm: string;
  altAlgorithms?: string[];
  setup?: string;
  recognition: string;
  tips: string;
  visual: CaseVisualSpec;
}

export function createCase(
  puzzleId: SupportedPuzzleId,
  input: CaseInput
): PuzzleTrainingCase {
  const setup = input.setup?.trim() || invertPuzzleAlg(puzzleId, input.algorithm);
  return {
    id: input.id,
    name: input.name,
    level: input.level,
    group: input.group,
    algorithm: input.algorithm,
    alg: input.algorithm,
    altAlgorithms: input.altAlgorithms,
    setup,
    recognition: input.recognition,
    recognitionCue: input.recognition,
    tips: input.tips,
    tip: input.tips,
    visual: input.visual,
  };
}
