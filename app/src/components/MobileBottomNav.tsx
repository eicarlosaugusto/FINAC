import React, { useState } from 'react';
import {
  LayoutDashboard,
  HeartPulse,
  Sliders,
  PlusCircle,
  MoreHorizontal,
  ArrowDownRight,
  CreditCard as CardIcon,
  TrendingUp,
  PieChart,
  Target,
  Calendar as CalendarIcon,
  Bot,
  Calculator,
  FileText,
  Settings,
  X,
  Award,
} from 'lucide-react';
import { ActiveTab } from './Header';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenQuickAdd: (type?: 'income' | 'expense') => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  onOpenQuickAdd,
}) => {
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const navHandler = (tab: ActiveTab) => {
    setActiveTab(tab);
    setIsMoreMenuOpen(false);
  };

  const secondaryItems: { id: ActiveTab; label: string; icon: any }[] = [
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
    <>
      {/* Mobile Bottom Navigation Bar (Visible on mobile md:hidden) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800/80 px-2 py-1.5 pb-safe text-slate-400 print:hidden shadow-2xl">
        <div className="flex items-center justify-around">
          {/* Dashboard */}
          <button
            onClick={() => navHandler('dashboard')}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 transition-all active:scale-95 ${
              activeTab === 'dashboard' ? 'text-emerald-400 font-bold' : 'hover:text-slate-200'
            }`}
          >
            <LayoutDashboard className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] leading-tight">Início</span>
          </button>

          {/* Saúde Financeira */}
          <button
            onClick={() => navHandler('health')}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 transition-all active:scale-95 ${
              activeTab === 'health' ? 'text-emerald-400 font-bold' : 'hover:text-slate-200'
            }`}
          >
            <HeartPulse className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] leading-tight">Saúde</span>
          </button>

          {/* Quick Add Floating Center Button */}
          <button
            onClick={() => onOpenQuickAdd('expense')}
            className="flex flex-col items-center justify-center -mt-5 transition-transform active:scale-90"
            title="Lançar Nova Despesa ou Receita"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-500 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 border-2 border-slate-900">
              <PlusCircle className="w-6 h-6" />
            </div>
            <span className="text-[9px] font-bold text-emerald-400 mt-0.5">Lançar</span>
          </button>

          {/* Decisor de Pagamentos */}
          <button
            onClick={() => navHandler('decision')}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 transition-all active:scale-95 ${
              activeTab === 'decision' ? 'text-emerald-400 font-bold' : 'hover:text-slate-200'
            }`}
          >
            <Sliders className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] leading-tight">Decisor</span>
          </button>

          {/* Mais Menu */}
          <button
            onClick={() => setIsMoreMenuOpen(true)}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 transition-all active:scale-95 ${
              isMoreMenuOpen ? 'text-emerald-400 font-bold' : 'hover:text-slate-200'
            }`}
          >
            <MoreHorizontal className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] leading-tight">Mais</span>
          </button>
        </div>
      </nav>

      {/* Drawer Overlay for "Mais" menu */}
      {isMoreMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col justify-end">
          <div className="bg-slate-900 border-t border-slate-800 rounded-t-3xl p-5 space-y-4 max-h-[80vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="font-bold text-white text-sm">Todas as Funcionalidades</span>
              <button
                onClick={() => setIsMoreMenuOpen(false)}
                className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {secondaryItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => navHandler(item.id)}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all text-left ${
                      isActive
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
