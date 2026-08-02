import React from 'react';
import {
  LayoutDashboard,
  ArrowDownRight,
  CreditCard as CardIcon,
  TrendingUp,
  Target,
  Calendar as CalendarIcon,
  Bot,
  Settings,
  PlusCircle,
  ScanLine,
  Lock,
  HeartPulse,
  Sliders,
} from 'lucide-react';
import { CompleteBackupData } from '../types/finance';
import { InternalAlertsCenter } from './InternalAlertsCenter';

export type ActiveTab =
  | 'dashboard'
  | 'health'
  | 'milestones'
  | 'decision'
  | 'transactions'
  | 'cards'
  | 'investments'
  | 'networth'
  | 'goals'
  | 'subscriptions'
  | 'calendar'
  | 'ai'
  | 'simulators'
  | 'reports'
  | 'settings';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenQuickAdd?: (type?: 'income' | 'expense') => void;
  onOpenOCR?: (docType?: 'fatura' | 'extrato', cardId?: string) => void;
  availableBalance?: number;
  isPinEnabled?: boolean;
  onLockPin?: () => void;
  data: CompleteBackupData;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenQuickAdd,
  onOpenOCR,
  availableBalance = 0,
  isPinEnabled = false,
  onLockPin,
  data,
}) => {
  const navItems: { id: ActiveTab; label: string; icon: any; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'health', label: 'Saúde Financeira', icon: HeartPulse, badge: 'IA' },
    { id: 'decision', label: 'Decisor de Pagamento', icon: Sliders, badge: 'NOVO' },
    { id: 'transactions', label: 'Lançamentos', icon: ArrowDownRight },
    { id: 'cards', label: 'Cartões & Faturas', icon: CardIcon },
    { id: 'investments', label: 'Investimentos', icon: TrendingUp },
    { id: 'goals', label: 'Orçamento & Metas', icon: Target },
    { id: 'subscriptions', label: 'Contas & Assinaturas', icon: CalendarIcon },
    { id: 'calendar', label: 'Calendário', icon: CalendarIcon },
    { id: 'ai', label: 'Assistente IA', icon: Bot },
    { id: 'settings', label: 'Backup & Configs', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white transition-all print:hidden shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-300 bg-clip-text text-transparent leading-tight">
                Inteligência Financeira
              </h1>
              <p className="text-xs text-slate-400 hidden sm:block">
                Consultor Pessoal & Gestor Completo
              </p>
            </div>
          </div>

          {/* Balance badge & Quick Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Alert Center */}
            <InternalAlertsCenter data={data} />

            {/* Balance Preview Pill */}
            <div className="hidden md:flex flex-col items-end px-3 py-1.5 rounded-lg glass-card">
              <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                Saldo Disponível
              </span>
              <span className="text-sm font-bold text-emerald-400">
                R$ {availableBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            {/* Quick Add Button */}
            {onOpenQuickAdd && (
              <button
                onClick={() => onOpenQuickAdd('expense')}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all active:scale-95 border border-emerald-500/50"
              >
                <PlusCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Lançar</span>
              </button>
            )}

            {/* OCR Invoice & Extrato Import */}
            {onOpenOCR && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onOpenOCR('fatura')}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-white shadow-md transition-all active:scale-95 border border-slate-700"
                  title="Importar Fatura de Cartão"
                >
                  <ScanLine className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Fatura</span>
                </button>
                <button
                  onClick={() => onOpenOCR('extrato')}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-white shadow-md transition-all active:scale-95 border border-slate-700"
                  title="Importar Extrato Bancário"
                >
                  <ScanLine className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Extrato</span>
                </button>
              </div>
            )}

            {/* PIN Lock if enabled */}
            {isPinEnabled && onLockPin && (
              <button
                onClick={onLockPin}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all glass-card"
                title="Bloquear App"
              >
                <Lock className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-1 overflow-x-auto py-2 custom-scrollbar border-t border-slate-800/60">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
