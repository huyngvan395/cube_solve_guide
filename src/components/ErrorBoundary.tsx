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
        <div className="w-full h-full min-h-[200px] flex flex-col items-center justify-center p-6 bg-slate-950/80 border border-red-500/30 rounded-2xl text-center">
          <AlertTriangle className="w-10 h-10 text-amber-400 mb-2 animate-bounce" />
          <h4 className="text-sm font-bold text-white mb-1">
            {this.props.fallbackTitle || 'Không thể khởi tạo khối 3D'}
          </h4>
          <p className="text-xs text-slate-400 max-w-sm mb-4">
            {this.state.error?.message || 'Đã xảy ra sự cố đồ họa WebGL/3D.'}
          </p>
          <button
            onClick={this.handleReset}
            className="px-3.5 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs rounded-xl flex items-center gap-1.5 shadow transition-all"
          >
            <RotateCcw size={14} /> Thử tải lại khối
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
