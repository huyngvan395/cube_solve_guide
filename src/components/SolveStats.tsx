import type { FC } from 'react';
import { formatOptionalTime } from '../utils/format';

export const SolveStats: FC<{
  best: number | null;
  mean: number | null;
  ao5: number | null;
  ao12: number | null;
}> = ({ best, mean, ao5, ao12 }) => (
  <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 lg:grid-cols-2">
    {(
      [
        ['Kỷ lục', best, 'text-good'],
        ['Trung bình', mean, 'text-ink'],
        ['Ao5', ao5, 'text-ink'],
        ['Ao12', ao12, 'text-ink'],
      ] as const
    ).map(([label, value, color]) => (
      <div key={label}>
        <dt className="text-[13px] text-muted">{label}</dt>
        <dd
          className={`font-mono text-2xl font-bold tabular-nums ${
            value === null ? 'text-faint' : color
          }`}
        >
          {formatOptionalTime(value)}
        </dd>
      </div>
    ))}
  </dl>
);
