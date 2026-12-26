import type { FC, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { PuzzleCatalogItem } from '../types/cubes';
import { PuzzleEmblemIcon } from './MultiPuzzleDiagram';

type CubeTab = 'overview' | 'cases' | 'simulator' | 'timer';

/** Same header and tabs on every page of one puzzle. */
export const CubeHeader: FC<{ cube: PuzzleCatalogItem; active: CubeTab }> = ({ cube, active }) => {
  const tabs: Array<{ id: CubeTab; label: ReactNode; to: string }> = [
    { id: 'overview', label: 'Tổng quan', to: `/cubes/${cube.id}` },
    { id: 'cases', label: (
        <span>
          Công thức<span className="hidden sm:inline"> ({cube.cases.length})</span>
        </span>
      ), to: `/cubes/${cube.id}/cases` },
    { id: 'simulator', label: 'Mô phỏng', to: `/cubes/${cube.id}/simulator` },
    { id: 'timer', label: 'Bấm giờ', to: `/cubes/${cube.id}/timer` },
  ];

  return (
    <header>
      <div className="flex items-center gap-3.5">
        <PuzzleEmblemIcon puzzleId={cube.id} size={52} className="shrink-0" />
        <div className="min-w-0">
          <h1 className="text-xl font-bold leading-tight sm:text-2xl">{cube.name}</h1>
          <p className="mt-0.5 text-sm text-muted">
            {cube.isWcaOfficial ? 'Nội dung thi đấu WCA' : 'Khối mở rộng, ngoài WCA'}, mục tiêu{' '}
            {cube.targetBenchmark}
          </p>
        </div>
      </div>
      <nav
        aria-label={`Mục của ${cube.shortName}`}
        className="no-scrollbar mt-4 flex gap-4 overflow-x-auto border-b border-line"
      >
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            to={tab.to}
            aria-current={active === tab.id ? 'page' : undefined}
            className="tab"
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </header>
  );
};
