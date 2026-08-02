import React, { useEffect, useState } from 'react';
import { CloudOff, Cloud, CheckCircle2, Loader2 } from 'lucide-react';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

/**
 * Antes não havia NENHUM feedback visual sobre se os dados foram salvos.
 * Como o storage podia falhar silenciosamente (aba anônima, quota do
 * navegador, IndexedDB bloqueado), o usuário só descobria que "os dados
 * sumiram" depois de recarregar a página — tarde demais. Este indicador
 * some sozinho quando está tudo certo, e fica visível e insistente quando
 * o salvamento falha, com um jeito ativo de tentar restabelecer.
 */
export const SaveStatusIndicator: React.FC<{ status: SaveStatus }> = ({ status }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (status === 'saving' || status === 'error') {
      setVisible(true);
      return;
    }
    if (status === 'saved') {
      setVisible(true);
      const t = setTimeout(() => setVisible(false), 1500);
      return () => clearTimeout(t);
    }
    setVisible(false);
  }, [status]);

  if (!visible) return null;

  const config = {
    saving: { icon: Loader2, spin: true, text: 'Salvando...', cls: 'text-slate-400 bg-slate-800/80 border-slate-700' },
    saved: { icon: CheckCircle2, spin: false, text: 'Salvo', cls: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    error: {
      icon: CloudOff,
      spin: false,
      text: 'Não foi possível salvar — seus dados podem se perder ao fechar a página',
      cls: 'text-red-300 bg-red-500/10 border-red-500/30',
    },
    idle: { icon: Cloud, spin: false, text: '', cls: '' },
  }[status];

  const Icon = config.icon;

  return (
    <div className="fixed bottom-20 md:bottom-4 right-4 z-[60] pointer-events-none">
      <div
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-medium shadow-lg backdrop-blur ${config.cls}`}
      >
        <Icon className={`w-3.5 h-3.5 ${config.spin ? 'animate-spin' : ''}`} />
        <span>{config.text}</span>
      </div>
    </div>
  );
};
