import type { FC } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyButton } from './ui';

/** Full scramble, always wrapped: a cut-off scramble cannot be applied. */
export const ScrambleCard: FC<{ scramble: string; note?: string; onNew: () => void }> = ({
  scramble,
  note,
  onNew,
}) => (
  <section className="card p-4 sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-72">
        <p className="alg select-all break-words text-lg sm:text-xl">{scramble}</p>
        {note && <p className="mt-1.5 text-[13px] text-muted">{note}</p>}
      </div>
      <div className="flex shrink-0 gap-2">
        <CopyButton text={scramble} />
        <button type="button" onClick={onNew} className="btn btn-sm btn-secondary">
          <RefreshCw size={15} /> Scramble mới
        </button>
      </div>
    </div>
  </section>
);
