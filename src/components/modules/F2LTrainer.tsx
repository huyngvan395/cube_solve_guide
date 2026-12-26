import { useMemo, useState, type FC } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CaseTrainer, type TrainerCase } from '../CaseTrainer';
import F2LCaseDiagram from '../F2LCaseDiagram';
import { Segmented } from '../ui';
import { F2L_CASES } from '../../data/f2l';
import type { SlotPosition } from '../../types/cfop';
import { transformAlgForSlot } from '../../utils/algTransform';
import { useCubeSettings } from '../../context/CubeSettingsContext';

const SLOTS: SlotPosition[] = ['FR', 'FL', 'BR', 'BL'];
const SLOT_CAMERA: Record<SlotPosition, number> = { FR: 45, FL: 315, BR: 135, BL: 225 };

type CornerFilter = 'all' | 'front' | 'right' | 'up' | 'bottom';
const CORNER_HINTS: Record<Exclude<CornerFilter, 'all'>, string[]> = {
  front: ['Đáy hướng F'],
  right: ['Đáy hướng R'],
  up: ['Đáy hướng LÊN'],
  bottom: ['Góc ĐÃ ĐÚNG', 'Góc ĐÚNG'],
};

const TARGET_PER_PAIR = 1.8;

export const F2LTrainer: FC = () => {
  const { bottomColor } = useCubeSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const [slot, setSlot] = useState<SlotPosition>('FR');
  const [corner, setCorner] = useState<CornerFilter>('all');

  const cases = useMemo<TrainerCase[]>(
    () =>
      F2L_CASES.map((c) => {
        const alg = transformAlgForSlot(c.alg, slot);
        return {
          id: String(c.id),
          name: c.name,
          shortName: `${c.id}. ${c.name.replace(/^F2L \d+ - /, '')}`,
          group: c.group,
          alg,
          hint: c.recognitionHint,
          diagram: (size) => <F2LCaseDiagram alg={alg} slot={slot} size={size} />,
        };
      }),
    [slot]
  );

  return (
    <CaseTrainer
      kind="f2l"
      cases={cases}
      selectedId={searchParams.get('case')}
      onSelect={(id) => setSearchParams({ case: id }, { replace: true })}
      matches={(id) => {
        if (corner === 'all') return true;
        const hint = F2L_CASES.find((c) => String(c.id) === id)?.recognitionHint ?? '';
        return CORNER_HINTS[corner].some((text) => hint.includes(text));
      }}
      extraFilters={
        <select
          aria-label={`Hướng của sticker ${bottomColor === 'white' ? 'trắng' : 'vàng'} trên viên góc`}
          value={corner}
          onChange={(e) => setCorner(e.target.value as CornerFilter)}
          className="field"
        >
          <option value="all">
            Sticker {bottomColor === 'white' ? 'trắng' : 'vàng'} của viên góc: mọi hướng
          </option>
          <option value="front">Hướng ra trước (F)</option>
          <option value="right">Hướng sang phải (R)</option>
          <option value="up">Hướng lên trên (U)</option>
          <option value="bottom">Góc đã nằm đúng chỗ</option>
        </select>
      }
      target={TARGET_PER_PAIR}
      defaultDrillIds={['1', '2', '3', '4', '5', '7', '10', '15', '23']}
      defaultLayout="list"
      slot={slot}
      cameraLatitude={25}
      cameraLongitude={SLOT_CAMERA[slot]}
      stickering={bottomColor === 'white' ? 'full' : 'F2L'}
      antiPause
      toolbar={
        <>
          <span className="text-[13px] text-muted">Slot cắm</span>
          <Segmented
            label="Slot cắm"
            value={slot}
            onChange={setSlot}
            options={SLOTS.map((s) => ({ id: s, label: s }))}
          />
        </>
      }
      renderDetails={(id) => {
        const item = F2L_CASES.find((c) => String(c.id) === id) ?? F2L_CASES[0];
        return (
          <section className="space-y-5">
            {item.recognitionHint && (
              <div>
                <h3 className="text-sm font-semibold">Cách nhận diện</h3>
                <p className="mt-1 text-[15px] leading-7 text-muted">{item.recognitionHint}</p>
              </div>
            )}
            <div>
              <h3 className="text-sm font-semibold">Cách giải</h3>
              <dl className="mt-2 divide-y divide-line border-y border-line">
                <AlgRow label={`Slot ${slot}`} alg={transformAlgForSlot(item.alg, slot)} note={item.triggerNotes} />
                {item.rotationlessAlg && item.rotationlessAlg !== item.alg && (
                  <AlgRow label="Không xoay khối (FR)" alg={item.rotationlessAlg} />
                )}
                {item.backSlotAlg && (
                  <AlgRow
                    label="Slot sau"
                    alg={item.backSlotAlg}
                    note="Lấp slot sau trước giúp hai slot trước luôn trong tầm mắt."
                  />
                )}
              </dl>
            </div>
            <p className="text-[15px] leading-7 text-muted">{item.sub15Tip}</p>
          </section>
        );
      }}
    />
  );
};

export const AlgRow: FC<{ label: string; alg: string; note?: string }> = ({ label, alg, note }) => (
  <div className="gap-4 py-3 sm:grid sm:grid-cols-[9rem_minmax(0,1fr)]">
    <dt className="text-[13px] leading-6 text-faint">{label}</dt>
    <dd>
      <span className="alg text-[15px]">{alg}</span>
      {note && <span className="block text-[13px] leading-5 text-muted">{note}</span>}
    </dd>
  </div>
);
