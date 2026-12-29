import type { FC } from 'react';
import { ScrambleCard } from './ScrambleCard';
import { Segmented } from './ui';

const MODES = [
  { id: 'given', label: 'Theo scramble' },
  { id: 'free', label: 'Tự xáo' },
] as const;

/** Scramble area of a solve timer: a generated scramble to follow, or none when the player scrambles freely. */
export const TimerScramble: FC<{
  scramble: string;
  isFree: boolean;
  onFreeChange: (isFree: boolean) => void;
  onNew: () => void;
}> = ({ scramble, isFree, onFreeChange, onNew }) => (
  <div className="space-y-3">
    <Segmented
      label="Cách xáo khối"
      options={MODES}
      value={isFree ? 'free' : 'given'}
      onChange={(mode) => onFreeChange(mode === 'free')}
    />
    {isFree ? (
      <section className="card p-4 sm:p-5">
        <p className="text-lg font-semibold">Xáo khối tùy ý</p>
        <p className="mt-1.5 text-[13px] text-muted">
          Xáo xong thì bấm giờ như bình thường. Kết quả vẫn tính vào thành tích và được ghi là “Tự xáo”.
        </p>
      </section>
    ) : (
      <ScrambleCard scramble={scramble} onNew={onNew} />
    )}
  </div>
);
