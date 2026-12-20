import { useState, type FC, type ElementType } from 'react';
import {
  Compass,
  Layers,
  Sparkles,
  Timer,
  Menu,
  X,
  Zap,
  Target,
  Trophy,
  HelpCircle,
  BookOpen,
  Boxes,
  Gamepad2,
} from 'lucide-react';
import { CrossTrainer } from './components/modules/CrossTrainer';
import { F2LTrainer } from './components/modules/F2LTrainer';
import { OLLPLLTrainer } from './components/modules/OLLPLLTrainer';
import { SplitTimer } from './components/modules/SplitTimer';
import { MultiRubikHub } from './components/modules/MultiRubikHub';
import { NotationGuideModal } from './components/NotationGuideModal';
import { getStoredSolves, computeStats } from './utils/storage';
import { CubeSettingsProvider, useCubeSettings } from './context/CubeSettingsContext';

type TabId = 'f2l' | 'cross' | 'ollpll' | 'timer' | 'rubik_catalog' | 'rubik_lab';

interface NavItem {
  id: TabId;
  section: 'cfop' | 'multi';
  title: string;
  subtitle: string;
  target: string;
  icon: ElementType;
  badge?: string;
  badgeColor?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'rubik_catalog',
    section: 'multi',
    title: 'Các Loại Rubik (Tới 5x5)',
    subtitle: '2x2–5x5, WCA & Biến thể',
    target: '13 Loại',
    icon: Boxes,
    badge: '13 Khối',
    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  },
  {
    id: 'rubik_lab',
    section: 'multi',
    title: 'Mô Phỏng & Luyện Đa Khối',
    subtitle: 'Case hình 3D • Tự xoay • Timer',
    target: '3D / 2D',
    icon: Gamepad2,
    badge: 'New Lab',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  },
  {
    id: 'cross',
    section: 'cfop',
    title: 'Cross & Blind Cross',
    subtitle: 'Mục tiêu: < 2.0s (12%)',
    target: '< 2.0s',
    icon: Compass,
    badge: 'Module 1',
    badgeColor: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  },
  {
    id: 'f2l',
    section: 'cfop',
    title: 'F2L Thực Chiến & Lookahead',
    subtitle: 'Có hình 3D từng trường hợp',
    target: '< 7.5s',
    icon: Layers,
    badge: '41 Cases',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  },
  {
    id: 'ollpll',
    section: 'cfop',
    title: 'OLL / 2-Sided PLL Quiz',
    subtitle: 'Mục tiêu: < 5.7s (38%)',
    target: '1-Look',
    icon: Sparkles,
    badge: '78 Algs',
    badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  },
  {
    id: 'timer',
    section: 'cfop',
    title: 'Smart Split Timer (3x3)',
    subtitle: 'Chẩn đoán điểm nghẽn',
    target: 'Sub-15',
    icon: Timer,
    badge: 'WCA Pro',
    badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  },
];

const AppContent: FC = () => {
  const { bottomColor, setBottomColor } = useCubeSettings();
  const [activeTab, setActiveTab] = useState<TabId>('f2l');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);
  const [showNotationModal, setShowNotationModal] = useState<boolean>(false);

  // Load solves stats for sidebar badge
  const solves = getStoredSolves();
  const stats = computeStats(solves);

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans">
      {/* Mobile Top Navbar */}
      <header className="lg:hidden bg-slate-950/90 border-b border-slate-800 px-4 py-3 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-600 to-emerald-400 flex items-center justify-center font-bold text-black text-sm shadow-md shadow-cyan-500/20">
            3x3
          </div>
          <span className="font-bold text-base tracking-tight text-white">
            Sub-15 <span className="text-cyan-400">CFOP</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Mobile Bottom Color Switcher */}
          <div className="flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[11px] font-bold">
            <button
              onClick={() => setBottomColor('white')}
              className={`px-2 py-1 rounded-md transition-all flex items-center gap-1 ${
                bottomColor === 'white'
                  ? 'bg-white text-black font-extrabold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-white border border-slate-400" />
              Trắng
            </button>
            <button
              onClick={() => setBottomColor('yellow')}
              className={`px-2 py-1 rounded-md transition-all flex items-center gap-1 ${
                bottomColor === 'yellow'
                  ? 'bg-yellow-400 text-black font-extrabold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-yellow-400" />
              Vàng
            </button>
          </div>

          <button
            onClick={() => setShowNotationModal(true)}
            className="px-2.5 py-1.5 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm"
          >
            <BookOpen size={14} /> Ký hiệu
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 bg-slate-900 border border-slate-800 text-slate-300 rounded-lg"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Main Layout Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar (Fixed Left) */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#0b0f19] border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Logo, Goal Banner & Global Bottom Color */}
          <div className="p-5 border-b border-slate-800/80 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center font-black text-slate-950 text-base shadow-lg shadow-cyan-500/20">
                15s
              </div>
              <div>
                <h1 className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
                  Sub-15 <span className="text-cyan-400">CFOP</span>
                </h1>
                <p className="text-[11px] text-slate-400 font-medium">Speedcubing Reflex Engine</p>
              </div>
            </div>

            {/* Sub-15 Target Banner */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1">
                <span className="flex items-center gap-1 text-cyan-400">
                  <Target size={13} /> TIÊU CHUẨN VÀNG:
                </span>
                <span className="font-mono text-emerald-400">15.00s</span>
              </div>
              <div className="text-[11px] text-slate-400 leading-tight">
                Cross 1.8s &bull; F2L 7.5s &bull; OLL 2.5s &bull; PLL 3.2s
              </div>
            </div>

            {/* Global Bottom Color Switcher (Desktop Sidebar) */}
            <div className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800/90 flex items-center justify-between shadow-inner">
              <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                Màu mặt đáy (D):
              </span>
              <div className="flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800">
                <button
                  onClick={() => setBottomColor('white')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
                    bottomColor === 'white'
                      ? 'bg-white text-black shadow-md shadow-white/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                  title="Mặt đáy Trắng, Mặt trên Vàng (Chuẩn 95% Cuber)"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-white border border-slate-400 inline-block" />
                  Trắng
                </button>
                <button
                  onClick={() => setBottomColor('yellow')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
                    bottomColor === 'yellow'
                      ? 'bg-yellow-400 text-black shadow-md shadow-yellow-400/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                  title="Mặt đáy Vàng, Mặt trên Trắng"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 border border-yellow-500 inline-block" />
                  Vàng
                </button>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-3 flex-1 overflow-y-auto">
            {[
              { key: 'multi' as const, heading: 'Đa Khối Rubik (2x2–5x5 & Biến Thể)' },
              { key: 'cfop' as const, heading: '4 Module 3x3 Sub-15 CFOP' },
            ].map((group) => (
              <div key={group.key} className="space-y-1.5">
                <span className="px-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                  {group.heading}
                </span>

                {NAV_ITEMS.filter((i) => i.section === group.key).map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all group ${
                        isActive
                          ? 'bg-cyan-500/15 border border-cyan-500/30 text-white shadow-lg shadow-cyan-950/40'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`p-2 rounded-lg transition-colors shrink-0 ${
                            isActive
                              ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/30'
                              : 'bg-slate-900 text-slate-400 group-hover:text-white group-hover:bg-slate-800'
                          }`}
                        >
                          <Icon size={17} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-xs sm:text-sm leading-tight text-white truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>

                      {item.badge && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 ml-1 ${item.badgeColor}`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Sidebar Footer: Quick Stats & Guide */}
          <div className="p-4 border-t border-slate-800/80 bg-slate-950/60 space-y-3">
            {/* Session Stats Mini Widget */}
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1.5">
              <div className="flex items-center justify-between text-slate-400">
                <span className="flex items-center gap-1 text-[11px] font-semibold">
                  <Trophy size={13} className="text-amber-400" /> Đã hoàn thành:
                </span>
                <span className="font-mono font-bold text-white">{stats.count} solves</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px]">Best Single:</span>
                <span className="font-mono font-bold text-emerald-400">
                  {stats.best ? `${stats.best.toFixed(2)}s` : '--'}
                </span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-1.5">
              <button
                onClick={() => setShowNotationModal(true)}
                className="w-full py-2 px-3 bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <BookOpen size={14} /> Quy Chuẩn Ký Hiệu (Notation)
              </button>

              <button
                onClick={() => setShowGuideModal(true)}
                className="w-full py-2 px-3 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-medium flex items-center justify-center gap-2 border border-slate-800 transition-colors"
              >
                <HelpCircle size={14} className="text-slate-400" /> Cẩm Nang Sub-15 CFOP
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Backdrop */}
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto overflow-y-auto w-full">
          {/* Top Quick Status Bar (Desktop) */}
          <div className="hidden lg:flex items-center justify-between pb-4 mb-4 border-b border-slate-800/60">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Hệ màu thực chiến:</span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-2 shadow-sm ${
                  bottomColor === 'white'
                    ? 'bg-white/10 text-white border-white/25'
                    : 'bg-yellow-400/10 text-yellow-300 border-yellow-400/35'
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    bottomColor === 'white' ? 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]' : 'bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.8)]'
                  }`}
                />
                {bottomColor === 'white'
                  ? 'Đáy Trắng (Cross White) — Tầng cuối Vàng'
                  : 'Đáy Vàng (Cross Yellow) — Tầng cuối Trắng'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowNotationModal(true)}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <BookOpen size={14} className="text-cyan-400" /> Bảng Ký Hiệu (Notation)
              </button>
            </div>
          </div>

          {activeTab === 'rubik_catalog' && (
            <MultiRubikHub
              key="rubik-catalog"
              initialMode="catalog"
              onJumpTo3x3Module={(tab) => setActiveTab(tab)}
            />
          )}
          {activeTab === 'rubik_lab' && (
            <MultiRubikHub
              key="rubik-lab"
              initialMode="cases"
              onJumpTo3x3Module={(tab) => setActiveTab(tab)}
            />
          )}
          {activeTab === 'cross' && <CrossTrainer />}
          {activeTab === 'f2l' && <F2LTrainer />}
          {activeTab === 'ollpll' && <OLLPLLTrainer />}
          {activeTab === 'timer' && <SplitTimer />}
        </main>
      </div>

      {/* Notation Guide Modal */}
      <NotationGuideModal
        isOpen={showNotationModal}
        onClose={() => setShowNotationModal(false)}
      />

      {/* Guide Modal */}
      {showGuideModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Zap size={20} className="text-cyan-400" />
                <h3 className="text-lg font-bold text-white">Cẩm Nang Đột Phá Mốc Sub-15 CFOP</h3>
              </div>
              <button
                onClick={() => setShowGuideModal(false)}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs md:text-sm text-slate-300 leading-relaxed">
              <p>
                Để phá vỡ rào cản 15 giây (Sub-15) trên Rubik 3x3, yếu tố quyết định <strong>không phải là TPS (xoay nhanh đến mức nào)</strong>, mà là <strong>tỷ lệ thời gian dừng (Pause Time)</strong> giữa các giai đoạn.
              </p>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <strong className="text-cyan-400 block font-bold">1. Cross (&le; 2.0s — 12%):</strong>
                <span>
                  Quy hoạch 100% lời giải (dưới 8 moves) ngay trong 15s inspection. Nhắm mắt giải mù (Blind Cross) để giải phóng tầm mắt tìm kiếm cặp F2L đầu tiên.
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <strong className="text-emerald-400 block font-bold">2. F2L (&le; 7.5s — 50%):</strong>
                <span>
                  Chiếm 50% thời gian toàn bài giải. Ưu tiên giải vào các Back Slot (BR, BL) trước để giữ góc nhìn thoáng. Luyện giải không xoay khối (Rotationless) và triệt tiêu độ khựng (Anti-Pause) bằng kỹ thuật Lookahead.
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <strong className="text-amber-400 block font-bold">3. OLL (&le; 2.5s — 17%):</strong>
                <span>
                  Đạt phản xạ 1-Look OLL (57 cases). Nhận diện hình khối theo cụm cạnh/góc trong 0.2s và thực hiện chuỗi trigger không ngắt quãng.
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <strong className="text-purple-400 block font-bold">4. PLL (&le; 3.2s — 21%):</strong>
                <span>
                  Luyện kỹ năng <strong>2-Sided PLL Recognition</strong> ở Module 3. Nhận diện loại PLL chỉ qua 2 mặt Front-Right trong dưới 1.0s mà không cần xoay khối tìm headlights.
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setShowGuideModal(false)}
                className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/20 transition-all"
              >
                Đã hiểu & Bắt đầu luyện tập
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const App: FC = () => {
  return (
    <CubeSettingsProvider>
      <AppContent />
    </CubeSettingsProvider>
  );
};

export default App;
