import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error in 3D Rubik Viewer:', error, errorInfo);
  }

  public handleReset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[200px] w-full flex-col items-center justify-center gap-2 p-6 text-center">
          <AlertTriangle className="h-8 w-8 text-warn" />
          <h4 className="text-sm font-semibold text-ink">
            {this.props.fallbackTitle || 'Không thể khởi tạo khối 3D'}
          </h4>
          <p className="max-w-sm text-[13px] text-muted">
            {this.state.error?.message || 'Trình duyệt gặp sự cố đồ họa WebGL.'}
          </p>
          <button type="button" onClick={this.handleReset} className="btn btn-sm btn-secondary mt-2">
            <RotateCcw size={14} /> Tải lại khối
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
