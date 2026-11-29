import { AlertTriangle, RotateCcw } from 'lucide-react';
import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  title?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Error inesperado al renderizar la interfaz.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[BRASA BURGER ErrorBoundary]', error, info.componentStack);
  }

  handleResetAndReload = () => {
    try {
      localStorage.removeItem('brasa-burger-demo-v1');
      if ('serviceWorker' in navigator) {
        void navigator.serviceWorker.getRegistrations().then((regs) => {
          regs.forEach((r) => void r.unregister());
        });
      }
    } catch {
      // Ignore storage cleanup failure
    }
    window.location.reload();
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.fallback) {
      return this.props.fallback;
    }

    return (
      <div className="min-h-screen bg-[#FFF4E3] text-[#181818] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#181818]/15 p-6 shadow-lg space-y-4 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#FF651D]/15 text-[#FF651D] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-extrabold">
            {this.props.title || 'No pudimos mostrar esta sección'}
          </h1>
          <p className="text-sm text-neutral-600 leading-relaxed">
            Detectamos datos de sesión incompatibles o un error temporal de renderizado. Puedes restablecer la sesión demo y recargar la página.
          </p>
          <p className="text-xs font-mono bg-[#FFF4E3] text-[#B91C1C] p-2.5 rounded-lg break-words">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={this.handleResetAndReload}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FF651D] text-white text-sm font-bold hover:bg-[#e55615] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Restablecer y recargar
          </button>
        </div>
      </div>
    );
  }
}
