import { useState, type FC } from 'react';
import { RotateCcw, BookOpen, Compass, Info, Zap } from 'lucide-react';
import Rubik3DViewer from '../components/Rubik3DViewer';
import { Breadcrumb } from '../components/Breadcrumb';
import {
  NOTATION_DATA,
  NOTATION_CATEGORIES,
  type NotationMove,
  type NotationCategory,
} from '../data/notation';
import { sound } from '../utils/audio';

const SPECIAL_PUZZLE_NOTATIONS = [
  {
    puzzle: 'Big Cube (4x4x4 & 5x5x5)',
    color: 'border-cyan-500/30 bg-cyan-950/20',
    titleColor: 'text-cyan-300',
    items: [
      { sym: 'Rw / Uw / Lw', desc: 'Xoay đồng thời 2 tầng ngoài (Wide Move).' },
      { sym: '3Rw / 3Lw / 3Uw', desc: 'Xoay đồng thời 3 tầng trên 5x5x5 (dùng trong 5x5 Edge Parity).' },
      { sym: '2R2 / 2U2', desc: 'Chỉ xoay riêng lát trong thứ 2 (dùng trong 4x4 PLL Parity & 5x5 L2E).' },
    ],
  },
  {
    puzzle: 'Pyraminx & Master Pyraminx (4 Tầng)',
    color: 'border-emerald-500/30 bg-emerald-950/20',
    titleColor: 'text-emerald-300',
    items: [
      { sym: 'R, L, U, B', desc: 'Xoay 120° tầng đỉnh ngoài Phải / Trái / Trên / Sau.' },
      { sym: 'r, l, u, b (chữ thường)', desc: 'Pyraminx: chỉ xoay phần chóp đỉnh nhỏ (Tip) 120° độc lập.' },
      { sym: '2R / Rw, 2L / Lw, 2U / Uw', desc: 'Master Pyraminx: xoay sâu 2 tầng cùng lúc để ghép tâm và cặp cạnh Wing.' },
    ],
  },
  {
    puzzle: 'Megaminx & Kilominx',
    color: 'border-amber-500/30 bg-amber-950/20',
    titleColor: 'text-amber-300',
    items: [
      { sym: "U / U' / U2 / U2'", desc: 'Xoay mặt ngũ giác 72° (1 nấc) hoặc 144° (2 nấc thuận U2 / ngược U2\').' },
      { sym: 'FR / BR / BL', desc: 'Các mặt ngũ giác kề phía Trước-Phải, Sau-Phải và Sau-Trái.' },
      { sym: 'R++ / R-- / D++ / D--', desc: 'Ký hiệu Scramble Pochmann: giữ đỉnh Trái-Trên, xoay khối rộng 144°.' },
    ],
  },
  {
    puzzle: 'Skewb & Redi Cube (Trục Góc 120°)',
    color: 'border-sky-500/30 bg-sky-950/20',
    titleColor: 'text-sky-300',
    items: [
      { sym: "R, L, U, B (hoặc r, l, b)", desc: 'Skewb: xoay nửa khối qua trục góc 120° (Sledge: R\' L R L\', Hedge: L R\' L\' R).' },
      { sym: 'F, D, UR, UL', desc: 'Redi Cube & Skewb mở rộng: xoay 120° quanh các đỉnh góc Trước, Sau-Phải, Sau-Trái.' },
    ],
  },
  {
    puzzle: 'Square-1 & Clock (WCA)',
    color: 'border-purple-500/30 bg-purple-950/20',
    titleColor: 'text-purple-300',
    items: [
      { sym: '(u, d) và /', desc: 'Square-1: xoay tầng U u×30°, tầng D d×30°, rồi chém nửa phải 180° qua "/".' },
      { sym: 'UR+, DR-, DL+, UL-', desc: 'Clock: nâng 1 chốt Pin góc lên rồi xoay bánh răng theo số giờ (+ thuận / - ngược).' },
      { sym: 'U, R, D, L, ALL, y2', desc: 'Clock (Flip & 7-Simul): nâng cặp 2 Pin / 4 Pin ALL; y2 lật sang mặt đối diện.' },
    ],
  },
  {
    puzzle: 'FTO (Face-Turning Octahedron)',
    color: 'border-rose-500/30 bg-rose-950/20',
    titleColor: 'text-rose-300',
    items: [
      { sym: 'U, D, F, B, R, L, BR, BL', desc: 'Xoay 1 trong 8 mặt tam giác 120° (chỉ có X thuận và X\' ngược, không có X2).' },
      { sym: '2F, 2D, 2L, 2BL', desc: 'Lát sâu 2 lớp trong Bencisco L3T (Last 3 Triangles) để hoán vị tam giác siêu ngắn.' },
    ],
  },
];

export const NotationPage: FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<NotationCategory | 'all'>('all');
  const [activeMove, setActiveMove] = useState<NotationMove>(NOTATION_DATA[0]);
  const [animSpeed, setAnimSpeed] = useState<number>(0.85);
  const [playCount, setPlayCount] = useState<number>(0);

  const filteredMoves = NOTATION_DATA.filter((m) =>
    selectedCategory === 'all' ? true : m.category === selectedCategory
  );

  const handleSelect = (move: NotationMove) => {
    setActiveMove(move);
    setPlayCount((c) => c + 1);
    sound.playSplitClick();
  };

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: 'Bảng Ký Hiệu Xoay (WCA Notation)' }]} />

      <div className="bg-slate-900/85 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-2">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-extrabold uppercase">
          <BookOpen size={15} /> Chuẩn Quốc Tế WCA
        </div>
        <h1 className="text-2xl font-extrabold text-white">
          Quy Chuẩn Ký Hiệu Rubik 3x3, Big Cube &amp; Biến Thể WCA
        </h1>
        <p className="text-sm text-slate-400">
          Bấm vào bất kỳ ký hiệu nào bên dưới để xem mô phỏng 3D trực quan, chiều xoay chuẩn kim đồng hồ và mẹo xoay ngón (Fingertricks).
        </p>
      </div>

      {/* Interactive 3D Standard Notation Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-slate-900/85 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                selectedCategory === 'all'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              Tất cả ({NOTATION_DATA.length})
            </button>
            {NOTATION_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                  selectedCategory === cat.id
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl flex items-start gap-2 text-xs text-slate-300">
            <Compass size={16} className="text-cyan-400 shrink-0 mt-0.5" />
            <span>
              <strong>Quy tắc vàng:</strong> Chiều thuận (<code className="text-cyan-300">R, U, F...</code>) là chiều kim đồng hồ khi nhìn thẳng vào mặt đó; dấu phẩy (<code className="text-amber-300">'</code>) là xoay ngược chiều; số <code className="text-emerald-300">2</code> là xoay 180°.
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {filteredMoves.map((m) => {
              const isSelected = activeMove.symbol === m.symbol;
              return (
                <button
                  key={m.symbol}
                  type="button"
                  onClick={() => handleSelect(m)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'bg-cyan-950/50 border-cyan-400 shadow-md'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-base font-mono font-black ${
                        isSelected ? 'text-cyan-300' : 'text-white'
                      }`}
                    >
                      {m.symbol}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 px-1.5 py-0.5 bg-slate-800 rounded">
                      {m.vietnameseName}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{m.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Live Demonstrator */}
        <div className="lg:col-span-5 bg-slate-900/85 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <span className="text-xs font-bold text-cyan-400 uppercase">{activeMove.name}</span>
              <h2 className="text-lg font-extrabold text-white">{activeMove.vietnameseName}</h2>
            </div>
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              {[0.5, 0.85, 1.2].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setAnimSpeed(s)}
                  className={`px-2 py-0.5 rounded font-bold ${
                    animSpeed === s ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          <div className="relative h-[260px] bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden">
            <Rubik3DViewer
              key={`not-${activeMove.symbol}-${playCount}`}
              alg={activeMove.alg}
              playMode="play"
              tempoScale={animSpeed}
              cameraLatitude={25}
              cameraLongitude={45}
              className="w-full h-full"
            />
            <button
              type="button"
              onClick={() => setPlayCount((c) => c + 1)}
              className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-cyan-500 hover:text-slate-950 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw size={13} /> Chạy lại ({activeMove.symbol})
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl space-y-1">
              <div className="text-cyan-400 font-bold uppercase text-[10px] flex items-center gap-1">
                <Info size={12} /> Bản chất chuyển động
              </div>
              <p className="text-slate-200">{activeMove.directionRule}</p>
            </div>
            {activeMove.fingertrickTip && (
              <div className="bg-emerald-950/30 border border-emerald-500/30 p-3 rounded-xl space-y-1">
                <div className="text-emerald-400 font-bold uppercase text-[10px] flex items-center gap-1">
                  <Zap size={12} /> Mẹo Fingertrick
                </div>
                <p className="text-slate-300">{activeMove.fingertrickTip}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Special Multi-Puzzle Notations Reference */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-white">
          Ký Hiệu Đặc Thù Của Big Cube &amp; Biến Thể WCA
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SPECIAL_PUZZLE_NOTATIONS.map((sec) => (
            <div
              key={sec.puzzle}
              className={`rounded-2xl border p-5 space-y-3 ${sec.color}`}
            >
              <h3 className={`text-sm font-extrabold uppercase tracking-wider ${sec.titleColor}`}>
                {sec.puzzle}
              </h3>
              <div className="space-y-2">
                {sec.items.map((it) => (
                  <div key={it.sym} className="bg-slate-950/75 border border-slate-800/80 p-2.5 rounded-xl text-xs">
                    <code className="font-mono font-extrabold text-white block">{it.sym}</code>
                    <span className="text-slate-300 mt-0.5 block">{it.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default NotationPage;
