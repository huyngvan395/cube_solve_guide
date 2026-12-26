import type { FC } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CrossTrainer } from '../components/modules/CrossTrainer';
import { F2LTrainer } from '../components/modules/F2LTrainer';
import { OLLPLLTrainer } from '../components/modules/OLLPLLTrainer';
import { SplitTimer } from '../components/modules/SplitTimer';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { NotFoundPage } from './NotFoundPage';

const SECTIONS = [
  { id: 'cross', label: 'Cross', goal: 'dưới 2 giây', Component: CrossTrainer },
  { id: 'f2l', label: 'F2L', goal: 'dưới 7,5 giây cho 4 cặp', Component: F2LTrainer },
  { id: 'oll-pll', label: 'OLL & PLL', goal: 'dưới 5,7 giây cho cả hai', Component: OLLPLLTrainer },
  { id: 'timer', label: 'Bấm giờ', goal: 'dưới 15 giây cho cả bài', Component: SplitTimer },
];

export const CfopPage: FC = () => {
  const { section } = useParams<{ section: string }>();
  const active = SECTIONS.find((s) => s.id === section);
  useDocumentTitle(active && `${active.label}, CFOP 3x3`);

  if (!active) return <NotFoundPage />;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-bold leading-tight sm:text-2xl">CFOP 3x3</h1>
        <p className="mt-0.5 text-sm text-muted">
          {active.label}: mục tiêu {active.goal}
        </p>
        <nav
          aria-label="Mục của CFOP"
          className="no-scrollbar mt-4 flex gap-5 overflow-x-auto border-b border-line"
        >
          {SECTIONS.map((s) => (
            <Link
              key={s.id}
              to={`/cfop/${s.id}`}
              aria-current={s.id === active.id ? 'page' : undefined}
              className="tab"
            >
              {s.label}
            </Link>
          ))}
        </nav>
      </header>
      <active.Component />
    </div>
  );
};

export default CfopPage;
