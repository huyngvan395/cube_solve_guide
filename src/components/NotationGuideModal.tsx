import { useState, useRef, type FC } from 'react';
import {
  X,
  RotateCcw,
  BookOpen,
  Info,
  Compass,
  Zap,
} from 'lucide-react';
import Rubik3DViewer, { type Rubik3DViewerHandle } from './Rubik3DViewer';
import {
  NOTATION_DATA,
  NOTATION_CATEGORIES,
  type NotationMove,
  type NotationCategory,
} from '../data/notation';
import { sound } from '../utils/audio';

interface NotationGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotationGuideModal: FC<NotationGuideModalProps> = ({ isOpen, onClose }) => {
  const [selectedCategory, setSelectedCategory] = useState<NotationCategory | 'all'>('all');
  const [activeMove, setActiveMove] = useState<NotationMove>(NOTATION_DATA[0]);
  const [animSpeed, setAnimSpeed] = useState<number>(0.8);
  const [playCount, setPlayCount] = useState<number>(0);

  const viewerRef = useRef<Rubik3DViewerHandle | null>(null);

  if (!isOpen) return null;

  const filteredMoves = NOTATION_DATA.filter((m) => {
    if (selectedCategory === 'all') return true;
    return m.category === selectedCategory;
  });

  const handleSelectMove = (move: NotationMove) => {
    setActiveMove(move);
    setPlayCount((c) => c + 1);
    sound.playSplitClick();
  };

  const handleReplay = () => {
    setPlayCount((c) => c + 1);
    sound.playSplitClick();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md">
      {/* Modal Dialog Container */}
      <div className="bg-[#0b0f19] border border-cyan-500/40 rounded-3xl w-full max-w-6xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-black font-black text-lg shadow-lg shadow-cyan-500/20">
              <BookOpen size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  Quy Chuẩn Ký Hiệu Rubik 3x3 (WCA Notation)
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  Chuẩn Quốc Tế
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Click vào bất kỳ ký hiệu nào để xem mô phỏng 3D trực quan và hướng dẫn xoay ngón (Fingertricks).
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-800 transition-colors"
            title="Đóng cửa sổ (Esc)"
          >
            <X size={20} />
          </button>
        </div>

        {/* Category Pills Bar */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-900/50 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto shrink-0">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-cyan-500 text-black shadow'
                : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Tất cả ({NOTATION_DATA.length})
          </button>
          {NOTATION_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-cyan-500 text-black shadow'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Main Content Area (2 Columns) */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
          {/* Left Column: Interactive Moves Grid (Scrollable) */}
          <div className="lg:col-span-7 p-4 sm:p-5 overflow-y-auto max-h-[58vh] lg:max-h-none space-y-3">
            {/* Quick Rule Banner */}
            <div className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-xl flex items-start gap-2.5 text-xs text-slate-300">
              <Compass size={18} className="text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-cyan-300">Quy tắc chiều kim đồng hồ:</strong> Chiều thuận (ví dụ{' '}
                <kbd className="px-1 bg-slate-800 rounded font-mono text-cyan-300">R</kbd>,{' '}
                <kbd className="px-1 bg-slate-800 rounded font-mono text-cyan-300">U</kbd>,{' '}
                <kbd className="px-1 bg-slate-800 rounded font-mono text-cyan-300">F</kbd>) luôn được xác
                định khi bạn <strong>hướng mắt nhìn thẳng vào chính diện</strong> mặt đó. Dấu phẩy (
                <kbd className="px-1 bg-slate-800 rounded font-mono text-amber-300">'</kbd>) là chiều ngược
                lại, số <kbd className="px-1 bg-slate-800 rounded font-mono text-emerald-300">2</kbd> là
                xoay 180°.
              </div>
            </div>

            {/* Grid Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {filteredMoves.map((m) => {
                const isSelected = activeMove.symbol === m.symbol;

                return (
                  <button
                    key={m.symbol}
                    onClick={() => handleSelectMove(m)}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-cyan-950/50 border-cyan-400 shadow-lg shadow-cyan-950/50 scale-[1.02]'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span
                        className={`text-lg font-mono font-black ${
                          isSelected ? 'text-cyan-300' : 'text-white'
                        }`}
                      >
                        {m.symbol}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 px-1.5 py-0.5 bg-slate-800/80 rounded">
                        {m.vietnameseName}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 line-clamp-2 leading-tight">
                      {m.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: 3D Live Demonstrator */}
          <div className="lg:col-span-5 p-4 sm:p-5 bg-slate-950/50 flex flex-col justify-between overflow-y-auto space-y-4">
            <div>
              {/* Active Symbol Banner */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center font-mono font-black text-2xl text-cyan-300 shadow-inner">
                    {activeMove.symbol}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                      {activeMove.name}
                    </span>
                    <h4 className="text-base font-bold text-white">{activeMove.vietnameseName}</h4>
                  </div>
                </div>

                {/* Speed Selector */}
                <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
                  <span className="text-[10px] text-slate-500 px-1 font-bold">Tốc độ:</span>
                  {[0.5, 0.8, 1.2].map((s) => (
                    <button
                      key={s}
                      onClick={() => setAnimSpeed(s)}
                      className={`px-2 py-0.5 rounded font-bold transition-all ${
                        animSpeed === s
                          ? 'bg-cyan-500 text-black shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>

              {/* 3D Rubik Viewport */}
              <div className="relative h-[240px] sm:h-[260px] bg-[#07090e] rounded-2xl border border-slate-800 flex items-center justify-center overflow-hidden shadow-inner">
                <Rubik3DViewer
                  ref={viewerRef}
                  key={`${activeMove.symbol}-${playCount}`}
                  alg={activeMove.alg}
                  playMode="play"
                  tempoScale={animSpeed}
                  cameraLatitude={25}
                  cameraLongitude={45}
                  controlPanel="none"
                  className="w-full h-full"
                />

                {/* Floating Replay Button */}
                <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
                  <button
                    onClick={handleReplay}
                    className="p-2 bg-slate-900/90 hover:bg-cyan-500 hover:text-black text-slate-200 rounded-xl border border-slate-700/80 shadow-lg transition-all flex items-center gap-1 text-xs font-bold"
                    title="Chạy lại mô phỏng"
                  >
                    <RotateCcw size={14} /> Chạy lại ({activeMove.symbol})
                  </button>
                </div>
              </div>

              {/* Move Rule & Fingertrick Tips */}
              <div className="mt-4 space-y-2.5">
                <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl text-xs space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-400 font-bold uppercase text-[10px]">
                    <Info size={12} className="text-cyan-400" /> Bản chất chuyển động:
                  </div>
                  <p className="text-slate-200">{activeMove.directionRule}</p>
                </div>

                {activeMove.fingertrickTip && (
                  <div className="bg-emerald-950/30 border border-emerald-800/40 p-3 rounded-xl text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase text-[10px]">
                      <Zap size={12} className="text-emerald-400" /> Mẹo ngón tay (Fingertricks):
                    </div>
                    <p className="text-slate-300">{activeMove.fingertrickTip}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Sub-15 Pro Tip */}
            <div className="p-3 bg-amber-950/20 border border-amber-500/20 rounded-xl text-[11px] text-amber-300/90">
              ⚡ <strong>Bí quyết Sub-15:</strong> Khi nhìn vào công thức, hãy nhận diện theo cụm Trigger (như Sexy Move{' '}
              <code className="text-white font-mono bg-slate-800 px-1 rounded">R U R' U'</code> hay Sledgehammer{' '}
              <code className="text-white font-mono bg-slate-800 px-1 rounded">R' F R F'</code>) thay vì đọc từng chữ cái riêng lẻ.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
