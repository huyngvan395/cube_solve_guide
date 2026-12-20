import { useState, useMemo, useRef, useEffect, type FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Boxes, BookOpen, Sparkles } from 'lucide-react';
import { PUZZLE_CATALOG } from '../data/cubes';
import { F2L_CASES } from '../data/f2l';
import { OLL_CASES } from '../data/oll';
import { PLL_CASES } from '../data/pll';

interface SearchResultItem {
  id: string;
  kind: 'cube' | 'case' | 'cfop';
  title: string;
  subtitle: string;
  badge: string;
  to: string;
}

export const GlobalSearchBar: FC<{
  placeholder?: string;
  className?: string;
}> = ({
  placeholder = 'Tìm khối Rubik, case hoặc thuật ngữ (VD: Parity, L4E, Megaminx, Sledgehammer)...',
  className = '',
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const matches: SearchResultItem[] = [];

    // 1. Match Cubes
    for (const cube of PUZZLE_CATALOG) {
      const hay = `${cube.id} ${cube.name} ${cube.shortName} ${cube.vietnameseTitle} ${cube.primaryMethod} ${cube.parityNote}`.toLowerCase();
      if (hay.includes(q)) {
        matches.push({
          id: `cube-${cube.id}`,
          kind: 'cube',
          title: cube.name,
          subtitle: `${cube.cases.length} cases • ${cube.targetBenchmark} • ${cube.primaryMethod}`,
          badge: cube.isWcaOfficial ? 'Khối WCA' : 'Biến thể',
          to: `/cubes/${cube.id}`,
        });
      }
    }

    // 2. Match Multi-Cube Cases
    for (const cube of PUZZLE_CATALOG) {
      for (const c of cube.cases) {
        const hay = `${cube.shortName} ${c.id} ${c.name} ${c.group} ${c.recognition} ${c.algorithm}`.toLowerCase();
        if (hay.includes(q)) {
          matches.push({
            id: `case-${c.id}`,
            kind: 'case',
            title: `${cube.shortName}: ${c.name}`,
            subtitle: c.recognition,
            badge: `${c.group} • ${c.level === 'beginner' ? 'Cơ bản' : 'Tốc độ'}`,
            to: `/cubes/${cube.id}/cases/${c.id}`,
          });
        }
        if (matches.length >= 16) break;
      }
      if (matches.length >= 16) break;
    }

    // 3. Match 3x3 CFOP (F2L, OLL, PLL)
    if (matches.length < 18) {
      for (const f of F2L_CASES) {
        if (`f2l ${f.id} ${f.name} ${f.group} ${f.recognitionHint || ''}`.toLowerCase().includes(q)) {
          matches.push({
            id: `cfop-f2l-${f.id}`,
            kind: 'cfop',
            title: f.name,
            subtitle: f.recognitionHint || f.alg,
            badge: '3x3 CFOP • F2L',
            to: '/cfop/f2l',
          });
          if (matches.length >= 18) break;
        }
      }
    }
    if (matches.length < 20) {
      for (const o of OLL_CASES) {
        if (`oll ${o.id} ${o.name} ${o.group}`.toLowerCase().includes(q)) {
          matches.push({
            id: `cfop-oll-${o.id}`,
            kind: 'cfop',
            title: o.name,
            subtitle: o.alg,
            badge: '3x3 CFOP • OLL',
            to: '/cfop/oll-pll',
          });
          if (matches.length >= 20) break;
        }
      }
    }
    if (matches.length < 22) {
      for (const p of PLL_CASES) {
        if (`pll ${p.id} ${p.name} ${p.group} ${p.recognitionClues}`.toLowerCase().includes(q)) {
          matches.push({
            id: `cfop-pll-${p.id}`,
            kind: 'cfop',
            title: p.name,
            subtitle: p.recognitionClues,
            badge: '3x3 CFOP • PLL',
            to: '/cfop/oll-pll',
          });
          if (matches.length >= 22) break;
        }
      }
    }

    return matches.slice(0, 12);
  }, [query]);

  const handleSelect = (to: string) => {
    setIsOpen(false);
    setQuery('');
    navigate(to);
  };

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <Search size={15} className="absolute left-3.5 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          placeholder={placeholder}
          className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-950/90 border border-slate-800 focus:border-cyan-500 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-2.5 p-1 text-slate-400 hover:text-white"
            aria-label="Xóa tìm kiếm"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {isOpen && query.trim().length > 0 && (
        <div className="absolute z-50 left-0 right-0 mt-2 bg-[#0b101b] border border-slate-700/90 rounded-2xl shadow-2xl overflow-hidden max-h-[380px] overflow-y-auto">
          {results.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-400">
              Không tìm thấy kết quả cho <strong className="text-white">"{query}"</strong>. Thử từ khóa như{' '}
              <span className="text-cyan-400">Parity</span>, <span className="text-cyan-400">L4E</span>,{' '}
              <span className="text-cyan-400">L2E</span>, <span className="text-cyan-400">Megaminx</span>...
            </div>
          ) : (
            <div className="divide-y divide-slate-800/70">
              {results.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.to)}
                  className="w-full px-3.5 py-2.5 text-left hover:bg-slate-800/60 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`p-1.5 rounded-lg shrink-0 ${
                        item.kind === 'cube'
                          ? 'bg-cyan-500/15 text-cyan-300'
                          : item.kind === 'cfop'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {item.kind === 'cube' ? (
                        <Boxes size={14} />
                      ) : item.kind === 'cfop' ? (
                        <Sparkles size={14} />
                      ) : (
                        <BookOpen size={14} />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-400 truncate">{item.subtitle}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-300 hidden sm:inline">
                      {item.badge}
                    </span>
                    <ArrowRight size={13} className="text-slate-500" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GlobalSearchBar;
