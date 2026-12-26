import { useMemo, useState, type FC, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { PUZZLE_CATALOG } from '../data/cubes';
import { F2L_CASES } from '../data/f2l';
import { OLL_CASES } from '../data/oll';
import { PLL_CASES } from '../data/pll';
import { normalizeText } from '../utils/format';
import { Dialog } from './ui';

interface SearchEntry {
  id: string;
  group: 'Khối Rubik' | 'CFOP 3x3' | 'Công thức';
  title: string;
  subtitle: string;
  to: string;
  titleKey: string;
  haystack: string;
}

function entry(
  data: Omit<SearchEntry, 'titleKey' | 'haystack'>,
  extra: string
): SearchEntry {
  return {
    ...data,
    titleKey: normalizeText(data.title),
    haystack: normalizeText(`${data.title} ${data.subtitle} ${extra}`),
  };
}

let cachedIndex: SearchEntry[] | null = null;

function getIndex(): SearchEntry[] {
  cachedIndex ??= [
    ...PUZZLE_CATALOG.map((cube) =>
      entry(
        {
          id: `cube-${cube.id}`,
          group: 'Khối Rubik',
          title: cube.name,
          subtitle: `${cube.cases.length} công thức, mục tiêu ${cube.targetBenchmark}`,
          to: `/cubes/${cube.id}`,
        },
        `${cube.id} ${cube.vietnameseTitle} ${cube.primaryMethod}`
      )
    ),
    ...F2L_CASES.map((c) =>
      entry(
        {
          id: `f2l-${c.id}`,
          group: 'CFOP 3x3',
          title: c.name,
          subtitle: c.recognitionHint || c.alg,
          to: `/cfop/f2l?case=${c.id}`,
        },
        c.group
      )
    ),
    ...OLL_CASES.map((c) =>
      entry(
        {
          id: `oll-${c.id}`,
          group: 'CFOP 3x3',
          title: c.name,
          subtitle: c.alg,
          to: `/cfop/oll-pll?case=${c.id}`,
        },
        c.group
      )
    ),
    ...PLL_CASES.map((c) =>
      entry(
        {
          id: `pll-${c.id}`,
          group: 'CFOP 3x3',
          title: c.name,
          subtitle: c.recognitionClues,
          to: `/cfop/oll-pll?tab=pll&case=${c.id}`,
        },
        `pll ${c.group}`
      )
    ),
    ...PUZZLE_CATALOG.flatMap((cube) =>
      cube.cases.map((c) =>
        entry(
          {
            id: `case-${c.id}`,
            group: 'Công thức',
            title: `${cube.shortName}: ${c.name}`,
            subtitle: c.recognition,
            to: `/cubes/${cube.id}/cases/${c.id}`,
          },
          `${c.group} ${c.algorithm}`
        )
      )
    ),
  ];
  return cachedIndex;
}

const MAX_RESULTS = 20;

function search(query: string): SearchEntry[] {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return getIndex().filter((e) => e.group === 'Khối Rubik');
  // Title matches come first so "t-perm" is not buried under descriptions that mention it.
  const inTitle: SearchEntry[] = [];
  const elsewhere: SearchEntry[] = [];
  for (const e of getIndex()) {
    if (words.every((w) => e.titleKey.includes(w))) inTitle.push(e);
    else if (words.every((w) => e.haystack.includes(w))) elsewhere.push(e);
  }
  return [...inTitle, ...elsewhere].slice(0, MAX_RESULTS);
}

export const SearchDialog: FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => (
  <Dialog open={open} onClose={onClose} title="Tìm kiếm" hideTitle className="mt-[8dvh] max-w-xl">
    <SearchPanel onClose={onClose} />
  </Dialog>
);

const SearchPanel: FC<{ onClose: () => void }> = ({ onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const results = useMemo(() => search(query), [query]);

  const open = (item: SearchEntry) => {
    onClose();
    navigate(item.to);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length === 0) return;
      const next = (cursor + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      setCursor(next);
      document.getElementById(`search-${next}`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && results[cursor]) {
      e.preventDefault();
      open(results[cursor]);
    }
  };

  return (
    <>
      <div className="flex shrink-0 items-center gap-3 border-b border-line px-4">
        <Search size={18} className="shrink-0 text-faint" />
        <input
          autoFocus
          type="search"
          role="combobox"
          aria-expanded="true"
          aria-controls="search-results"
          aria-activedescendant={results[cursor] ? `search-${cursor}` : undefined}
          aria-label="Tìm khối Rubik hoặc công thức"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCursor(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Tìm khối, công thức, tên case…"
          className="min-h-14 w-full bg-transparent text-base text-ink outline-none placeholder:text-faint"
        />
        <button type="button" onClick={onClose} className="btn btn-sm btn-ghost shrink-0">
          Đóng
        </button>
      </div>
      <div id="search-results" role="listbox" aria-label="Kết quả" className="overflow-y-auto p-2">
        {results.length === 0 && (
          <p className="px-3 py-10 text-center text-sm text-muted">
            Không có kết quả cho “{query}”. Thử “parity”, “T-Perm” hoặc “megaminx”.
          </p>
        )}
        {results.map((item, idx) => (
          <div key={item.id}>
            {item.group !== results[idx - 1]?.group && (
              <div className="px-3 pb-1 pt-3 text-xs font-semibold text-faint">{item.group}</div>
            )}
            <div
              id={`search-${idx}`}
              role="option"
              aria-selected={idx === cursor}
              onMouseMove={() => setCursor(idx)}
              onClick={() => open(item)}
              className={`cursor-pointer rounded-[10px] px-3 py-2.5 ${idx === cursor ? 'bg-raised' : ''}`}
            >
              <div className="truncate text-sm font-semibold text-ink">{item.title}</div>
              <div className="truncate text-[13px] text-muted">{item.subtitle}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default SearchDialog;
