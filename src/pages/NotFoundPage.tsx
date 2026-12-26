import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const NotFoundPage: FC = () => {
  useDocumentTitle('Không tìm thấy trang');
  return (
    <div className="card">
      <EmptyState
        title="Không tìm thấy trang này"
        action={
          <Link to="/" className="btn btn-primary">
            Về trang chủ
          </Link>
        }
      >
        Đường dẫn có thể đã đổi hoặc bị gõ sai. Nhấn Ctrl K để tìm khối hay công thức bạn cần.
      </EmptyState>
    </div>
  );
};

export default NotFoundPage;
