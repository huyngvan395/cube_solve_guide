import type { FC } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CaseTrainer, type TrainerCase } from '../CaseTrainer';
import { OLLDiagram, PLLDiagram } from '../TopDownDiagram';
import { Segmented } from '../ui';
import { PLLQuiz } from './PLLQuiz';
import { AlgRow } from './F2LTrainer';
import { OLL_CASES } from '../../data/oll';
import { PLL_CASES } from '../../data/pll';
import { SUB_15_BENCHMARKS } from '../../types/cfop';
import { useCubeSettings } from '../../context/CubeSettingsContext';

const OLL_ITEMS: TrainerCase[] = OLL_CASES.map((c) => ({
  id: String(c.id),
  name: c.name,
  shortName: `${c.id}. ${c.name.replace(/^OLL \d+ - /, '')}`,
  group: c.group,
  alg: c.alg,
  diagram: (size) => <OLLDiagram oll={c} size={size} />,
}));

const PLL_ITEMS: TrainerCase[] = PLL_CASES.map((c) => ({
  id: c.id,
  name: c.name,
  shortName: c.name,
  group: c.group,
  alg: c.alg,
  hint: c.recognitionClues,
  diagram: (size) => <PLLDiagram pll={c} size={size} />,
}));

type Tab = 'oll' | 'pll' | 'quiz';

export const OLLPLLTrainer: FC = () => {
  const { bottomColor } = useCubeSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const tab: Tab = tabParam === 'pll' || tabParam === 'quiz' ? tabParam : 'oll';
  const selectedId = searchParams.get('case');

  return (
    <div className="space-y-6">
      <Segmented
        label="Phần luyện tập"
        className="w-full sm:w-auto"
        value={tab}
        onChange={(next) => setSearchParams(next === 'oll' ? {} : { tab: next }, { replace: true })}
        options={[
          { id: 'oll' as const, label: 'OLL (57)' },
          { id: 'pll' as const, label: 'PLL (21)' },
          { id: 'quiz' as const, label: 'Quiz PLL 2 mặt' },
        ]}
      />

      {tab === 'oll' && (
        <CaseTrainer
          key="oll"
          kind="oll"
          cases={OLL_ITEMS}
          selectedId={selectedId}
          onSelect={(id) => setSearchParams({ case: id }, { replace: true })}
          target={SUB_15_BENCHMARKS.oll}
          defaultDrillIds={['21', '22', '23', '24', '25', '26', '27']}
          defaultLayout="grid"
          cameraLatitude={40}
          cameraLongitude={45}
          stickering={bottomColor === 'white' ? 'full' : 'OLL'}
          renderDetails={(id) => {
            const item = OLL_CASES.find((c) => String(c.id) === id) ?? OLL_CASES[0];
            return (
              <section>
                <h3 className="text-sm font-semibold">Công thức</h3>
                <dl className="mt-2 divide-y divide-line border-y border-line">
                  <AlgRow label="Chính" alg={item.alg} />
                  {item.alternativeAlgs?.map((alt) => (
                    <AlgRow key={alt} label="Cách khác" alg={alt} />
                  ))}
                </dl>
              </section>
            );
          }}
        />
      )}

      {tab === 'pll' && (
        <CaseTrainer
          key="pll"
          kind="pll"
          cases={PLL_ITEMS}
          selectedId={selectedId}
          onSelect={(id) => setSearchParams({ tab: 'pll', case: id }, { replace: true })}
          target={SUB_15_BENCHMARKS.pll}
          defaultDrillIds={['T', 'Ua', 'Ub', 'H', 'Z', 'Jb']}
          defaultLayout="grid"
          cameraLatitude={30}
          cameraLongitude={45}
          renderDetails={(id) => {
            const item = PLL_CASES.find((c) => c.id === id) ?? PLL_CASES[0];
            return (
              <section className="space-y-5">
                <div>
                  <h3 className="text-sm font-semibold">Cách nhận diện</h3>
                  <p className="mt-1 text-[15px] leading-7 text-muted">{item.recognitionClues}</p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Chỉ nhìn hai mặt trước và phải</h3>
                  <p className="mt-1 text-[15px] leading-7 text-ink">
                    {item.twoSidedClues.frontRight}
                  </p>
                  <p className="text-[15px] leading-7 text-muted">
                    {item.twoSidedClues.description}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Công thức</h3>
                  <dl className="mt-2 divide-y divide-line border-y border-line">
                    <AlgRow label="Chính" alg={item.alg} />
                    {item.alternativeAlgs?.map((alt) => (
                      <AlgRow key={alt} label="Cách khác" alg={alt} />
                    ))}
                  </dl>
                </div>
              </section>
            );
          }}
        />
      )}

      {tab === 'quiz' && <PLLQuiz />}
    </div>
  );
};
