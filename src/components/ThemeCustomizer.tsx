import React from 'react';
import { X, Check, Palette, Sparkles, RefreshCw } from 'lucide-react';
import { ThemeColor } from '../types';
import { themeMap } from '../utils/theme';

interface ThemeCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: ThemeColor;
  onSelectTheme: (color: ThemeColor) => void;
}

export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({
  isOpen,
  onClose,
  currentTheme,
  onSelectTheme,
}) => {
  if (!isOpen) return null;

  const themes: Array<{ id: ThemeColor; name: string; bgClass: string }> = [
    { id: 'indigo', name: 'Índigo Moderno', bgClass: 'bg-indigo-600' },
    { id: 'emerald', name: 'Verde Esmeralda', bgClass: 'bg-emerald-600' },
    { id: 'violet', name: 'Violeta Tech', bgClass: 'bg-violet-600' },
    { id: 'amber', name: 'Âmbar Dourado', bgClass: 'bg-amber-600' },
    { id: 'rose', name: 'Rosa Elegante', bgClass: 'bg-rose-600' },
    { id: 'cyan', name: 'Ciano Futurista', bgClass: 'bg-cyan-600' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm animate-fade-in" id="theme-customizer-drawer">
      <div className="w-full max-w-sm bg-white dark:bg-slate-900 h-full p-6 shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between overflow-y-auto">
        
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Personalizar Cores
                </h3>
                <p className="text-xs text-slate-500">
                  Altere a paleta de cores do site em tempo real
                </p>
              </div>
            </div>
            <button
              id="btn-close-customizer"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Color Palettes Grid */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Escolha o Tom Principal:
            </label>
            <div className="grid grid-cols-2 gap-3" id="theme-color-options">
              {themes.map((t) => {
                const isSelected = currentTheme === t.id;
                return (
                  <button
                    key={t.id}
                    id={`btn-theme-color-${t.id}`}
                    onClick={() => onSelectTheme(t.id)}
                    className={`p-3 rounded-xl border flex items-center gap-3 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-slate-900 dark:border-white ring-2 ring-indigo-500/30 bg-slate-50 dark:bg-slate-800'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full ${t.bgClass} flex items-center justify-center text-white shrink-0`}>
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {t.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Preview Box */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Pré-visualização do Elemento:</span>
            </div>
            <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
              <button className={`w-full py-2 rounded-lg text-xs font-bold ${themeMap[currentTheme].primary}`}>
                Botão de Destaque
              </button>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 dark:text-slate-300">Sua marca</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${themeMap[currentTheme].badgeBg}`}>
                  Ativo
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Footer info */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <button
            id="btn-reset-default-theme"
            onClick={() => onSelectTheme('indigo')}
            className="w-full py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Restaurar Padrão (Índigo)</span>
          </button>
          
          <button
            id="btn-apply-theme-close"
            onClick={onClose}
            className={`w-full py-3 rounded-xl text-sm font-semibold shadow-md ${themeMap[currentTheme].primary}`}
          >
            Concluído
          </button>
        </div>

      </div>
    </div>
  );
};
