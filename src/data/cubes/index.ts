import type { SupportedPuzzleId } from '../../components/Rubik3DViewer';
import type { PuzzleCatalogItem, PuzzleCategory, PuzzleTrainingCase } from '../../types/cubes';
import { CUBE_2X2 } from './cube2x2';
import { CUBE_3X3 } from './cube3x3';
import { CUBE_4X4 } from './cube4x4';
import { CUBE_5X5 } from './cube5x5';
import { PYRAMINX } from './pyraminx';
import { MEGAMINX } from './megaminx';
import { SKEWB } from './skewb';
import { SQUARE_1 } from './square1';
import { CLOCK } from './clock';
import { FTO } from './fto';
import { KILOMINX } from './kilominx';
import { REDI_CUBE } from './rediCube';
import { MASTER_TETRAMINX } from './masterTetraminx';

export * from '../../types/cubes';

export const PUZZLE_CATEGORIES: Array<{
  id: PuzzleCategory;
  title: string;
  shortTitle: string;
  subtitle: string;
}> = [
  {
    id: 'nxn',
    title: '1. Nhóm Lập Phương Chuẩn & Big Cube (2x2x2 → 5x5x5)',
    shortTitle: 'Lập Phương & Big Cube',
    subtitle:
      'Các khối NxNxN cốt lõi của WCA (Big Cube giới hạn tối đa đến 5x5x5 theo chuẩn luyện tập trọng tâm).',
  },
  {
    id: 'wca_variant',
    title: '2. Nhóm Biến Thể WCA Chính Thức (Side Events)',
    shortTitle: 'Biến Thể WCA',
    subtitle:
      'Các bộ môn thi đấu chính thức của Hiệp hội Rubik Thế giới (WCA) có hình học phi lập phương & biến hình.',
  },
  {
    id: 'extended_variant',
    title: '3. Nhóm Biến Thể Mở Rộng Phổ Biến (Non-WCA)',
    shortTitle: 'Biến Thể Mở Rộng',
    subtitle:
      'Các dòng Rubik mở rộng được cộng đồng Speedcubing yêu thích nhất với cơ chế xoay trục đặc biệt.',
  },
];

export const PUZZLE_CATALOG: PuzzleCatalogItem[] = [
  CUBE_2X2,
  CUBE_3X3,
  CUBE_4X4,
  CUBE_5X5,
  PYRAMINX,
  MEGAMINX,
  SKEWB,
  SQUARE_1,
  CLOCK,
  FTO,
  KILOMINX,
  REDI_CUBE,
  MASTER_TETRAMINX,
];

export function getPuzzleById(cubeId: string | undefined): PuzzleCatalogItem | undefined {
  if (!cubeId) return undefined;
  return PUZZLE_CATALOG.find((p) => p.id === (cubeId as SupportedPuzzleId));
}

export function getCaseBySlug(
  cubeId: string | undefined,
  caseId: string | undefined
): { puzzle: PuzzleCatalogItem; item: PuzzleTrainingCase } | undefined {
  const puzzle = getPuzzleById(cubeId);
  if (!puzzle || !caseId) return undefined;
  const item = puzzle.cases.find((c) => c.id === caseId);
  if (!item) return undefined;
  return { puzzle, item };
}

export function getCategoryMeta(category: PuzzleCategory) {
  return PUZZLE_CATEGORIES.find((c) => c.id === category) || PUZZLE_CATEGORIES[0];
}
