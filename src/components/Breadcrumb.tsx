import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export const Breadcrumb: FC<{ items: BreadcrumbItem[]; className?: string }> = ({
  items,
  className = '',
}) => {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-1.5 text-xs text-slate-400 ${className}`}
    >
      <Link
        to="/"
        className="inline-flex items-center gap-1 hover:text-cyan-300 transition-colors font-medium"
      >
        <Home size={13} />
        <span>Trang chủ</span>
      </Link>

      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            <ChevronRight size={13} className="text-slate-600 shrink-0" />
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="hover:text-cyan-300 transition-colors font-medium truncate max-w-[180px]"
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-slate-200 font-semibold truncate max-w-[240px]">
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;
