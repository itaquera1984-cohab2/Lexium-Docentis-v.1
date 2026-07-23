// @ts-nocheck
import * as React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error caught by ErrorBoundary:", error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
          <div className="max-w-2xl w-full bg-white rounded-3xl border border-red-200 p-8 shadow-xl text-slate-800 space-y-6">
            <div className="flex items-center space-x-3.5 pb-4 border-b border-red-100">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center font-bold text-xl">
                ⚠️
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Erro de Execução no Frontend</h1>
                <p className="text-xs text-slate-500 font-medium">Ocorreu um erro inesperado na renderização do React.</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-bold text-slate-700">Mensagem do Erro:</p>
              <div className="p-4 bg-red-50 rounded-2xl border border-red-100 font-mono text-xs text-red-800 break-all leading-relaxed whitespace-pre-wrap">
                {this.state.error?.toString()}
              </div>
            </div>

            {this.state.errorInfo && (
              <div className="space-y-2">
                <p className="text-sm font-bold text-slate-700">Component Stack Trace:</p>
                <pre className="p-4 bg-slate-950 text-emerald-400 rounded-2xl font-mono text-xs overflow-auto max-h-60 leading-relaxed shadow-inner">
                  {this.state.errorInfo.componentStack}
                </pre>
              </div>
            )}

            <div className="pt-2 flex items-center justify-between">
              <button
                onClick={() => {
                  try {
                    localStorage.removeItem('qualificadocente_data');
                    window.location.reload();
                  } catch (e) {
                    window.location.reload();
                  }
                }}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-red-100 transition-all cursor-pointer"
              >
                Resetar Cache & Recarregar
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Recarregar Página
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
