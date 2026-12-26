import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { Dialog } from './ui';
import { NotationExplorer } from './NotationExplorer';

export const NotationGuideModal: FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => (
  <Dialog open={isOpen} onClose={onClose} title="Ký hiệu xoay" className="max-w-5xl">
    <div className="overflow-y-auto p-5">
      <NotationExplorer />
      <p className="mt-6 border-t border-line pt-4 text-sm text-muted">
        Dùng Pyraminx, Megaminx, Square-1 hoặc Clock?{' '}
        <Link to="/notation#bien-the" onClick={onClose} className="font-semibold text-accent hover:underline">
          Xem ký hiệu riêng của từng khối
        </Link>
      </p>
    </div>
  </Dialog>
);

export default NotationGuideModal;
