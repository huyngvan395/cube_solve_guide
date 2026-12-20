import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { Home, Compass } from 'lucide-react';

export const NotFoundPage: FC = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400">
        <Compass size={32} />
      </div>
      <div className="space-y-1.5 max-w-md">
        <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">
          404 — Không tìm thấy trang
        </span>
        <h1 className="text-2xl font-extrabold text-white">
          Đường dẫn này không tồn tại trong hệ thống
        </h1>
        <p className="text-sm text-slate-400">
          Có thể liên kết khối Rubik hoặc mã công thức đã thay đổi. Hãy quay lại Trang chủ để chọn khối Rubik bạn muốn luyện tập.
        </p>
      </div>
      <div className="flex items-center gap-3 pt-2">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 shadow-lg shadow-cyan-500/20"
        >
          <Home size={16} /> Quay về Trang chủ
        </Link>
        <Link
          to="/cfop/f2l"
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-sm"
        >
          Mở 3x3 Sub-15 CFOP
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
