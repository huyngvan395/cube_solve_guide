import { lazy, Suspense, useEffect, useState, type ElementType, type FC } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from 'react-router-dom';
import { BookOpen, Home, Layers, Menu, Search, Timer, X } from 'lucide-react';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SearchDialog } from './components/SearchDialog';
import { PuzzleEmblemIcon } from './components/MultiPuzzleDiagram';
import { Segmented } from './components/ui';
import { PUZZLE_CATALOG } from './data/cubes';
import { CubeSettingsProvider, useCubeSettings } from './context/CubeSettingsContext';

// The 3D engine is heavy, so pages that need it load on demand.
const CubeOverviewPage = lazy(() => import('./pages/CubeOverviewPage'));
const CubeCasesPage = lazy(() => import('./pages/CubeCasesPage'));
const CaseDetailPage = lazy(() => import('./pages/CaseDetailPage'));
const CubeSimulatorPage = lazy(() => import('./pages/CubeSimulatorPage'));
const CubeTimerPage = lazy(() => import('./pages/CubeTimerPage'));
const CfopPage = lazy(() => import('./pages/CfopPage'));
const NotationPage = lazy(() => import('./pages/NotationPage'));
const NotationGuideModal = lazy(() => import('./components/NotationGuideModal'));

interface NavItem {
  to: string;
  label: string;
  icon: ElementType;
  isActive: (pathname: string) => boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Trang chủ', icon: Home, isActive: (p) => p === '/' },
  {
    to: '/cfop/f2l',
    label: 'CFOP 3x3',
    icon: Layers,
    isActive: (p) => p.startsWith('/cfop') && p !== '/cfop/timer',
  },
  { to: '/cfop/timer', label: 'Bấm giờ', icon: Timer, isActive: (p) => p === '/cfop/timer' },
  { to: '/notation', label: 'Ký hiệu', icon: BookOpen, isActive: (p) => p === '/notation' },
];

/** New pages open at the top; back/forward keeps the position the browser restores. */
const ScrollToTop: FC = () => {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  useEffect(() => {
    if (navigationType !== 'POP' && !hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, navigationType]);
  return null;
};

const Logo: FC = () => (
  <Link to="/" className="flex items-center gap-2.5 rounded-lg">
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      {[
        ['#eceff4', '#3b82f6', '#eceff4'],
        ['#f97316', '#4cc2f0', '#22c55e'],
        ['#eceff4', '#facc15', '#ef4444'],
      ].map((row, r) =>
        row.map((fill, c) => (
          <rect key={`${r}${c}`} x={1 + c * 9} y={1 + r * 9} width="8" height="8" rx="2" fill={fill} />
        ))
      )}
    </svg>
    <span className="text-[15px] font-bold tracking-tight">Cube Solve Guide</span>
  </Link>
);

const NavLinks: FC<{ pathname: string }> = ({ pathname }) => {
  const linkClass =
    'flex min-h-10 items-center gap-3 rounded-[10px] px-3 text-sm font-medium transition-colors';
  const stateClass = (active: boolean) =>
    active ? 'bg-raised text-ink' : 'text-muted hover:bg-raised/60 hover:text-ink';

  return (
    <nav aria-label="Điều hướng chính" className="space-y-6">
      <ul className="space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const active = item.isActive(pathname);
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`${linkClass} ${stateClass(active)}`}
              >
                <item.icon size={18} className={active ? 'text-accent' : 'text-faint'} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div>
        <h2 className="mb-1.5 px-3 text-xs font-semibold text-faint">Khối Rubik</h2>
        <ul className="space-y-0.5">
          {PUZZLE_CATALOG.map((cube) => {
            const active = pathname.split('/')[2] === cube.id;
            return (
              <li key={cube.id}>
                <Link
                  to={`/cubes/${cube.id}`}
                  aria-current={active ? 'page' : undefined}
                  className={`${linkClass} ${stateClass(active)} !min-h-9`}
                >
                  <PuzzleEmblemIcon puzzleId={cube.id} size={22} className="shrink-0" />
                  {cube.shortName}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
};

const BottomColorSwitch: FC = () => {
  const { bottomColor, setBottomColor } = useCubeSettings();
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-[13px] text-muted">Màu đáy</span>
      <Segmented
        label="Màu mặt đáy khi cầm khối"
        value={bottomColor}
        onChange={setBottomColor}
        options={[
          {
            id: 'white' as const,
            label: (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-[#f8fafc]" /> Trắng
              </span>
            ),
          },
          {
            id: 'yellow' as const,
            label: (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-[#facc15]" /> Vàng
              </span>
            ),
          },
        ]}
      />
    </div>
  );
};

const AppShell: FC = () => {
  const { pathname } = useLocation();
  // Storing the path the menu was opened on closes it on any navigation.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notationOpen, setNotationOpen] = useState(false);
  const menuOpen = menuPath === pathname;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setMenuPath(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="btn btn-primary fixed left-3 top-3 z-[70] -translate-y-20 focus:translate-y-0"
      >
        Tới nội dung chính
      </a>
      <ScrollToTop />

      <aside className="sticky top-0 hidden h-dvh flex-col gap-5 overflow-y-auto border-r border-line px-3 py-5 lg:flex">
        <div className="px-3">
          <Logo />
        </div>
        <NavLinks pathname={pathname} />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-40 border-b border-line bg-page/95 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:px-6 lg:h-16 lg:px-8">
            <div className="lg:hidden">
              <Logo />
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden min-h-10 w-full max-w-sm items-center gap-2.5 rounded-[10px] border border-line px-3 text-sm text-faint transition-colors hover:border-line-strong hover:text-muted lg:flex"
            >
              <Search size={16} />
              <span className="flex-1 text-left">Tìm khối, công thức, tên case…</span>
              <span className="kbd">Ctrl K</span>
            </button>
            <div className="ml-auto flex items-center gap-1 lg:gap-4">
              <div className="hidden lg:block">
                <BottomColorSwitch />
              </div>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Tìm kiếm"
                className="btn btn-icon btn-ghost lg:hidden"
              >
                <Search size={20} />
              </button>
              <button
                type="button"
                onClick={() => setNotationOpen(true)}
                aria-label="Mở nhanh bảng ký hiệu"
                className="btn btn-ghost !px-2.5 lg:border lg:border-line"
              >
                <BookOpen size={18} />
                <span className="hidden lg:inline">Ký hiệu</span>
              </button>
            </div>
          </div>
        </header>

        <main
          id="main"
          className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-16 lg:pt-8"
        >
          <Suspense
            fallback={
              <div role="status" className="space-y-4">
                <span className="sr-only">Đang tải…</span>
                <div className="h-14 w-64 animate-pulse rounded-xl bg-surface" />
                <div className="h-80 animate-pulse rounded-2xl bg-surface" />
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/cfop" element={<Navigate to="/cfop/f2l" replace />} />
              <Route path="/cfop/:section" element={<CfopPage />} />
              <Route path="/cubes/:cubeId" element={<CubeOverviewPage />} />
              <Route path="/cubes/:cubeId/cases" element={<CubeCasesPage />} />
              <Route path="/cubes/:cubeId/cases/:caseId" element={<CaseDetailPage />} />
              <Route path="/cubes/:cubeId/simulator" element={<CubeSimulatorPage />} />
              <Route path="/cubes/:cubeId/timer" element={<CubeTimerPage />} />
              <Route path="/notation" element={<NotationPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-page px-4 pb-28 pt-5 lg:hidden">
          <div className="mb-6 flex items-center justify-between">
            <Logo />
            <button
              type="button"
              onClick={() => setMenuPath(null)}
              aria-label="Đóng menu"
              className="btn btn-icon btn-ghost"
            >
              <X size={20} />
            </button>
          </div>
          <div className="mb-6 px-3">
            <BottomColorSwitch />
          </div>
          <NavLinks pathname={pathname} />
        </div>
      )}

      <nav
        aria-label="Điều hướng nhanh"
        className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active = !menuOpen && item.isActive(pathname);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMenuPath(null)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium ${
                active ? 'text-accent' : 'text-muted'
              }`}
            >
              <item.icon size={20} />
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          aria-expanded={menuOpen}
          onClick={() => setMenuPath(menuOpen ? null : pathname)}
          className={`flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium ${
            menuOpen ? 'text-accent' : 'text-muted'
          }`}
        >
          <Menu size={20} />
          Tất cả
        </button>
      </nav>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      {notationOpen && (
        <Suspense fallback={null}>
          <NotationGuideModal isOpen onClose={() => setNotationOpen(false)} />
        </Suspense>
      )}
    </div>
  );
};

export const App: FC = () => (
  <CubeSettingsProvider>
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  </CubeSettingsProvider>
);

export default App;
