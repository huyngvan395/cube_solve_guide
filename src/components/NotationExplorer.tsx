import { useState, type FC } from 'react';
import { RotateCcw } from 'lucide-react';
import Rubik3DViewer from './Rubik3DViewer';
import {
  NOTATION_DATA,
  NOTATION_CATEGORIES,
  type NotationMove,
  type NotationCategory,
} from '../data/notation';

/** 3x3 notation browser, shared by the notation page and the quick-reference dialog. */
export const NotationExplorer: FC = () => {
  const [category, setCategory] = useState<NotationCategory>('basic');
  const [move, setMove] = useState<NotationMove>(NOTATION_DATA[0]);
  const [playCount, setPlayCount] = useState(0);

  const select = (next: NotationMove) => {
    setMove(next);
    setPlayCount((c) => c + 1);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <div className="order-2 space-y-4 lg:order-1">
        <div className="flex flex-wrap gap-2">
          {NOTATION_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={category === cat.id}
              onClick={() => {
                setCategory(cat.id);
                const first = NOTATION_DATA.find((m) => m.category === cat.id);
                if (first) select(first);
              }}
              className="chip"
            >
              {cat.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {NOTATION_DATA.filter((m) => m.category === category).map((m) => (
            <button
              key={m.symbol}
              type="button"
              aria-pressed={move.symbol === m.symbol}
              onClick={() => select(m)}
              className="flex items-start gap-3 rounded-xl border border-line p-3 text-left transition-colors hover:border-line-strong aria-pressed:border-accent aria-pressed:bg-accent/5"
            >
              <span className="w-10 shrink-0 font-mono text-xl font-bold text-ink">{m.symbol}</span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink">{m.vietnameseName}</span>
                <span className="block text-[13px] leading-5 text-muted">{m.description}</span>
              </span>
            </button>
          ))}
        </div>
        <p className="text-[13px] leading-5 text-muted">
          Chiều thuận luôn tính khi nhìn thẳng vào mặt đang xoay. Dấu{' '}
          <code className="font-mono font-bold text-ink">'</code> là xoay ngược, số{' '}
          <code className="font-mono font-bold text-ink">2</code> là xoay 180°.
        </p>
      </div>

      <div className="order-1 space-y-4 lg:order-2">
        <div className="relative">
          <Rubik3DViewer
            key={`${move.symbol}-${playCount}`}
            alg={move.alg}
            playMode="play"
            tempoScale={0.85}
            cameraLatitude={25}
            cameraLongitude={45}
            className="h-[220px] w-full rounded-xl bg-page sm:h-[260px]"
          />
          <button
            type="button"
            onClick={() => setPlayCount((c) => c + 1)}
            className="btn btn-sm btn-secondary absolute bottom-3 right-3"
          >
            <RotateCcw size={15} /> Xem lại
          </button>
        </div>
        <div>
          <h3 className="flex items-baseline gap-2.5 text-lg font-semibold">
            <span className="font-mono text-2xl font-bold text-accent">{move.symbol}</span>
            {move.vietnameseName}
          </h3>
          <p className="mt-1.5 text-sm leading-6 text-ink">{move.directionRule}</p>
          {move.fingertrickTip && (
            <p className="mt-2 text-sm leading-6 text-muted">{move.fingertrickTip}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotationExplorer;
