import { useState, useEffect, type FC, type ElementType } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from 'react-router-dom';
import {
  Compass,
  Layers,
  Sparkles,
  Timer,
  Menu,
  X,
  Zap,
  Trophy,
  HelpCircle,
  BookOpen,
  Boxes,
  Home,
} from 'lucide-react';
import { HomePage } from './pages/HomePage';
import { CubeOverviewPage } from './pages/CubeOverviewPage';
import { CubeCasesPage } from './pages/CubeCasesPage';
import { CaseDetailPage } from './pages/CaseDetailPage';
import { CubeSimulatorPage } from './pages/CubeSimulatorPage';
import { CubeTimerPage } from './pages/CubeTimerPage';
import { CfopPage } from './pages/CfopPage';
import { NotationPage } from './pages/NotationPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { NotationGuideModal } from './components/NotationGuideModal';
import { GlobalSearchBar } from './components/GlobalSearchBar';
import { PuzzleEmblemIcon } from './components/MultiPuzzleDiagram';
import { PUZZLE_CATALOG } from './data/cubes';
import { getStoredSolves, computeStats } from './utils/storage';
import { CubeSettingsProvider, useCubeSettings } from './context/CubeSettingsContext';

interface SidebarNavItem {
  to: string;
  matchPrefix: string;
  exact?: boolean;
  title: string;
  subtitle: string;
  icon: ElementType;
  badge?: string;
  badgeColor?: string;
}

const MAIN_NAV_ITEMS: SidebarNavItem[] = [
  {
    to: '/',
    matchPrefix: '/',
    exact: true,
    title: 'Trang Chủ & 13 Khối',
    subtitle: '2x2–5x5, WCA & Mở rộng',
    icon: Home,
    badge: `${PUZZLE_CATALOG.length} Khối`,
    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  },
  {
    to: '/notation',
    matchPrefix: '/notation',
    title: 'Bảng Ký Hiệu WCA',
    subtitle: '3x3, Big Cube & Biến thể',
    icon: BookOpen,
    badge: 'Tra cứu',
    badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  },
];

const CFOP_NAV_ITEMS: SidebarNavItem[] = [
  {
    to: '/cfop/cross',
    matchPrefix: '/cfop/cross',
    title: 'Cross & Blind Cross',
    subtitle: 'Mục tiêu: < 2.0s (12%)',
    icon: Compass,
    badge: '< 2.0s',
    badgeColor: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  },
  {
    to: '/cfop/f2l',
    matchPrefix: '/cfop/f2l',
    title: 'F2L Thực Chiến (41)',
    subtitle: 'Có hình 3D từng case',
    icon: Layers,
    badge: '41 Cases',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  },
  {
    to: '/cfop/oll-pll',
    matchPrefix: '/cfop/oll-pll',
    title: 'OLL & 2-Sided PLL',
    subtitle: '57 OLL • 21 PLL • Quiz',
    icon: Sparkles,
    badge: '78 Algs',
    badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  },
  {
    to: '/cfop/timer',
    matchPrefix: '/cfop/timer',
    title: 'Smart Split Timer 3x3',
    subtitle: 'Chẩn đoán điểm nghẽn',
    icon: Timer,
    badge: 'Sub-15',
    badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  },
];

const ScrollToTop: FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

const AppShell: FC = () => {
  const { pathname } = useLocation();
  const { bottomColor, setBottomColor } = useCubeSettings();
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);
  const [showNotationModal, setShowNotationModal] = useState<boolean>(false);

  const solves = getStoredSolves();
  const stats = computeStats(solves);

  const isNavActive = (item: SidebarNavItem) => {
    if (item.exact) return pathname === item.to;
    return pathname === item.matchPrefix || pathname.startsWith(`${item.matchPrefix}/`);
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans">
      <ScrollToTop />

      {/* Mobile Top Navbar */}
      <header className="lg:hidden bg-slate-950/95 border-b border-slate-800 px-3.5 py-2.5 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center font-black text-slate-950 text-xs shadow-md shadow-cyan-500/20">
            WCA
          </div>
          <span className="font-extrabold text-sm tracking-tight text-white">
            Cube <span className="text-cyan-400">Guide</span>
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          {/* Mobile Bottom Color Switcher */}
          <div className="flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[11px] font-bold">
            <button
              type="button"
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
              type="button"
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
            type="button"
            onClick={() => setShowNotationModal(true)}
            className="p-2 bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 rounded-lg"
            title="Bảng Ký Hiệu Nhanh"
          >
            <BookOpen size={16} />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 bg-slate-900 border border-slate-800 text-slate-300 rounded-lg"
            aria-label="Mở menu điều hướng"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Main Layout Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop & Drawer Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#0b0f19] border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Logo & Global Bottom Color */}
          <div className="p-4 border-b border-slate-800/80 space-y-3">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center font-black text-slate-950 text-sm shadow-lg shadow-cyan-500/20">
                WCA
              </div>
              <div>
                <h1 className="font-extrabold text-base tracking-tight text-white group-hover:text-cyan-300 transition-colors">
                  Cube <span className="text-cyan-400">Solve Guide</span>
                </h1>
                <p className="text-[11px] text-slate-400 font-medium">
                  13 Khối Rubik &amp; Sub-15 CFOP
                </p>
              </div>
            </Link>

            {/* Global Bottom Color Switcher */}
            <div className="p-2 rounded-xl bg-slate-950/90 border border-slate-800/90 flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-300 pl-1">Màu đáy (D):</span>
              <div className="flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => setBottomColor('white')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
                    bottomColor === 'white'
                      ? 'bg-white text-black shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-white border border-slate-400" />
                  Trắng
                </button>
                <button
                  type="button"
                  onClick={() => setBottomColor('yellow')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
                    bottomColor === 'yellow'
                      ? 'bg-yellow-400 text-black shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-yellow-400" />
                  Vàng
                </button>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-4 flex-1 overflow-y-auto">
            {/* Core Pages */}
            <div className="space-y-1">
              <span className="px-2.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                Điều Hướng Chính
              </span>
              {MAIN_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all group ${
                      active
                        ? 'bg-cyan-500/15 border border-cyan-500/30 text-white'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`p-1.5 rounded-lg shrink-0 ${
                          active
                            ? 'bg-cyan-500 text-slate-950'
                            : 'bg-slate-900 text-slate-400 group-hover:text-white'
                        }`}
                      >
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-white truncate">{item.title}</div>
                        <div className="text-[10px] text-slate-400 truncate">{item.subtitle}</div>
                      </div>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${item.badgeColor}`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Quick Jump to All WCA Cubes */}
            <div className="space-y-1.5">
              <span className="px-2.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Boxes size={11} /> Truy Cập Nhanh Khối Rubik
              </span>
              <div className="grid grid-cols-2 gap-1">
                {PUZZLE_CATALOG.map((cube) => {
                  const isCubeActive = pathname.startsWith(`/cubes/${cube.id}`);
                  return (
                    <Link
                      key={cube.id}
                      to={`/cubes/${cube.id}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 border transition-all ${
                        isCubeActive
                          ? 'bg-cyan-500/15 border-cyan-400/50 text-white'
                          : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <PuzzleEmblemIcon puzzleId={cube.id} size={18} className="shrink-0" />
                      <span className="truncate">{cube.shortName}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* 3x3 Sub-15 CFOP Modules */}
            <div className="space-y-1">
              <span className="px-2.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                Chuyên Sâu 3x3 Sub-15 CFOP
              </span>
              {CFOP_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`w-full flex items-center justify-between p-2 rounded-xl transition-all group ${
                      active
                        ? 'bg-emerald-500/15 border border-emerald-500/30 text-white'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`p-1.5 rounded-lg shrink-0 ${
                          active
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-900 text-slate-400 group-hover:text-white'
                        }`}
                      >
                        <Icon size={15} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-white truncate">{item.title}</div>
                        <div className="text-[10px] text-slate-400 truncate">{item.subtitle}</div>
                      </div>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${item.badgeColor}`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Sidebar Footer */}
          <div className="p-3.5 border-t border-slate-800/80 bg-slate-950/60 space-y-2.5">
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] text-slate-400 font-semibold">
                <Trophy size={13} className="text-amber-400" /> 3x3 Best:
              </span>
              <span className="font-mono font-bold text-emerald-400">
                {stats.best ? `${stats.best.toFixed(2)}s` : '--'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setShowNotationModal(true)}
                className="py-2 px-2 bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-500/30 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
              >
                <BookOpen size={13} /> Ký hiệu
              </button>
              <button
                type="button"
                onClick={() => setShowGuideModal(true)}
                className="py-2 px-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 border border-slate-800 transition-colors"
              >
                <HelpCircle size={13} /> Cẩm nang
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
          {/* Desktop Top Quick Header: Global Search + Notation Shortcut */}
          <div className="hidden lg:flex items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-800/70">
            <div className="w-full max-w-xl">
              <GlobalSearchBar />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                  bottomColor === 'white'
                    ? 'bg-white/5 text-slate-200 border-white/15'
                    : 'bg-yellow-400/10 text-yellow-300 border-yellow-400/30'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    bottomColor === 'white' ? 'bg-white' : 'bg-yellow-400'
                  }`}
                />
                {bottomColor === 'white' ? 'Đáy Trắng' : 'Đáy Vàng'}
              </span>

              <button
                type="button"
                onClick={() => setShowNotationModal(true)}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-800 hover:border-cyan-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <BookOpen size={14} /> Bảng Ký Hiệu
              </button>
            </div>
          </div>

          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/cfop" element={<CfopPage />} />
            <Route path="/cfop/:section" element={<CfopPage />} />
            <Route path="/cubes/:cubeId" element={<CubeOverviewPage />} />
            <Route
              path="/cubes/:cubeId/cases"
              element={<CubeCasesPage onOpenNotation={() => setShowNotationModal(true)} />}
            />
            <Route path="/cubes/:cubeId/cases/:caseId" element={<CaseDetailPage />} />
            <Route path="/cubes/:cubeId/simulator" element={<CubeSimulatorPage />} />
            <Route path="/cubes/:cubeId/timer" element={<CubeTimerPage />} />
            <Route path="/notation" element={<NotationPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>

      {/* Global Notation Modal (Accessible from any page) */}
      <NotationGuideModal
        isOpen={showNotationModal}
        onClose={() => setShowNotationModal(false)}
      />

      {/* Sub-15 Guide Modal */}
      {showGuideModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Zap size={20} className="text-cyan-400" />
                <h3 className="text-lg font-bold text-white">Cẩm Nang Luyện Giải Rubik Hiệu Quả</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs md:text-sm text-slate-300 leading-relaxed">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <strong className="text-cyan-400 block font-bold">1. Học đúng tầng Cơ bản trước Tốc độ:</strong>
                <span>
                  Trên mỗi khối Rubik, hãy bật tab <strong>Cơ bản — Để giải được</strong> để làm chủ trọn vẹn quy trình giải từ đầu tới cuối, sau đó mới chuyển sang tab <strong>Tốc độ</strong> (Ortega, Yau, Full 12 L2E, Full 35 L4E, Full 4LLL...).
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <strong className="text-emerald-400 block font-bold">2. Dùng Setup Scramble &amp; Tooltip Ký Hiệu:</strong>
                <span>
                  Mỗi case đều có sẵn <strong>Setup</strong> để bạn tự tạo đúng thế đó trên khối Rubik thật. Nếu gặp ký hiệu lạ như <code>Rw</code>, <code>3Rw'</code>, <code>(1, 0)</code>, <code>UR2+</code>, chỉ cần chạm/di chuột vào ký hiệu đó để xem giải thích tiếng Việt ngay tại chỗ.
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <strong className="text-amber-400 block font-bold">3. Theo dõi tiến độ &amp; lọc case chưa thuộc:</strong>
                <span>
                  Đánh dấu từng case là <strong>Đang luyện</strong> hoặc <strong>Đã thuộc</strong> rồi bật bộ lọc <strong>"Chỉ hiện case chưa thuộc"</strong> để tập trung ôn dứt điểm các thế còn yếu.
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-cyan-500/20"
              >
                Đã hiểu &amp; Tiếp tục luyện tập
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
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </CubeSettingsProvider>
  );
};

export default App;
