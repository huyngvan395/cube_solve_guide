import type { FC } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Compass, Layers, Sparkles, Timer } from 'lucide-react';
import { CrossTrainer } from '../components/modules/CrossTrainer';
import { F2LTrainer } from '../components/modules/F2LTrainer';
import { OLLPLLTrainer } from '../components/modules/OLLPLLTrainer';
import { SplitTimer } from '../components/modules/SplitTimer';
import { Breadcrumb } from '../components/Breadcrumb';

type CfopSection = 'cross' | 'f2l' | 'oll-pll' | 'timer';

const CFOP_TABS: Array<{ id: CfopSection; label: string; badge: string; icon: typeof Compass }> = [
  { id: 'cross', label: 'Cross & Blind Cross', badge: '< 2.0s', icon: Compass },
  { id: 'f2l', label: 'F2L Thực Chiến (41 Cases)', badge: '< 7.5s', icon: Layers },
  { id: 'oll-pll', label: 'OLL (57) & PLL (21) + Quiz', badge: '78 Algs', icon: Sparkles },
  { id: 'timer', label: 'Smart Split Timer', badge: 'Sub-15', icon: Timer },
];

export const CfopPage: FC = () => {
  const { section } = useParams<{ section?: string }>();
  const activeSection: CfopSection =
    section === 'cross' || section === 'f2l' || section === 'oll-pll' || section === 'timer'
      ? section
      : 'f2l';

  const currentTab = CFOP_TABS.find((t) => t.id === activeSection) || CFOP_TABS[1];

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: 'Rubik 3x3x3', to: '/cubes/3x3x3' },
          { label: 'Sub-15 CFOP', to: '/cfop/f2l' },
          { label: currentTab.label },
        ]}
      />

      {/* Sub-15 CFOP Module Switcher Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-2 flex flex-wrap items-center gap-1.5 shadow-lg">
        {CFOP_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;
          return (
            <Link
              key={tab.id}
              to={`/cfop/${tab.id}`}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                isActive
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                  isActive ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-950 text-slate-400'
                }`}
              >
                {tab.badge}
              </span>
            </Link>
          );
        })}
      </div>

      {activeSection === 'cross' && <CrossTrainer />}
      {activeSection === 'f2l' && <F2LTrainer />}
      {activeSection === 'oll-pll' && <OLLPLLTrainer />}
      {activeSection === 'timer' && <SplitTimer />}
    </div>
  );
};

export default CfopPage;
