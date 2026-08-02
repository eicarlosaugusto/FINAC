import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  viewName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Antes, um erro de renderização em QUALQUER tela (ex: um valor undefined
 * inesperado vindo de um backup antigo) derrubava o app inteiro para uma
 * tela branca, porque o React desmonta toda a árvore acima do ponto do erro
 * quando não há nenhum Error Boundary.
 *
 * Isso envolve cada aba individualmente: se uma tela quebrar, só ela mostra
 * o aviso de erro — o resto do app (navegação, dados, outras abas) continua
 * funcionando normalmente, e os dados salvos não são afetados porque o
 * estado vive em App.tsx, fora deste boundary.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error(`Erro na tela "${this.props.viewName || 'desconhecida'}":`, error, info);
  }

  componentDidUpdate(prevProps: Props) {
    // Se o usuário trocar de aba, tenta renderizar normalmente de novo.
    if (prevProps.viewName !== this.props.viewName && this.state.hasError) {
      this.setState({ hasError: false, error: null });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center text-center gap-3 py-16 px-4 rounded-2xl border border-red-500/20 bg-red-500/5">
          <AlertTriangle className="w-8 h-8 text-red-400" />
          <div>
            <p className="text-sm font-semibold text-white">Esta tela encontrou um erro e não pôde ser exibida.</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              Seus dados estão salvos e intactos. Tente trocar de aba e voltar, ou recarregar a página.
            </p>
          </div>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-medium transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Tentar novamente
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
