import React, { useState } from 'react';
import {
  Wallet,
  DollarSign,
  Utensils,
  TrendingDown,
  TrendingUp,
  Landmark,
  PiggyBank,
  PieChart,
  Target,
  Sparkles,
  Bot,
  PlusCircle,
  ScanLine,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  ShieldCheck,
  Award,
  Edit3,
  X,
  Save,
  Calendar,
  HeartPulse,
} from 'lucide-react';
import { CompleteBackupData, FinancialInsightCard, FixedBill, Transaction, UserSettings } from '../types/finance';
import { FinancialEngine } from '../services/financialEngine';
import { MilestonesEngine } from '../services/milestonesEngine';
import { PredictabilityWidget } from './PredictabilityWidget';
import { MonthlyProjectionsWidget } from './MonthlyProjectionsWidget';
import { ConfirmationCenterWidget } from './ConfirmationCenterWidget';

interface DashboardViewProps {
  data: CompleteBackupData;
  onOpenQuickAdd: (type?: 'income' | 'expense') => void;
  onOpenOCR: (docType?: 'fatura' | 'extrato', cardId?: string) => void;
  setActiveTab: (tab: any) => void;
  onToggleBillPaid?: (billId: string) => void;
  onAddTransaction?: (tx: Transaction) => void;
  onAddFixedBill?: (bill: FixedBill) => void;
  onUpdateFixedBill?: (bill: FixedBill) => void;
  onUpdateAssetValue?: (assetId: string, newValue: number) => void;
  onUpdateSettings?: (newSettings: Partial<UserSettings>) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  data,
  onOpenQuickAdd,
  onOpenOCR,
  setActiveTab,
  onToggleBillPaid,
  onAddTransaction,
  onAddFixedBill,
  onUpdateFixedBill,
  onUpdateAssetValue,
  onUpdateSettings,
}) => {
  const summary = FinancialEngine.computeSummary(data);
  const scoreBreakdown = FinancialEngine.calculateFinancialScore(data);
  const smartInsights = FinancialEngine.generateSmartInsights(data);
  const { levelInfo, badges } = MilestonesEngine.evaluateMilestones(data);

  // Modals for direct editing from cards
  const [isEditBankModalOpen, setIsEditBankModalOpen] = useState(false);
  const [isEditFoodVoucherModalOpen, setIsEditFoodVoucherModalOpen] = useState(false);

  // Assets references for Bank and Cash
  const bankAccountAsset = data.assets.find(
    (a) => a.category === 'Conta Corrente' || a.category === 'Conta Digital' || a.name.toLowerCase().includes('itaú')
  );
  const cashAsset = data.assets.find(
    (a) => a.category === 'Dinheiro' || a.name.toLowerCase().includes('dinheiro') || a.name.toLowerCase().includes('espécie')
  );

  const [bankBalanceInput, setBankBalanceInput] = useState<string>(
    bankAccountAsset ? String(bankAccountAsset.value) : ''
  );
  const [cashBalanceInput, setCashBalanceInput] = useState<string>(
    cashAsset ? String(cashAsset.value) : ''
  );

  // Food voucher settings state
  const [voucherAmountInput, setVoucherAmountInput] = useState<string>(
    String(data.settings.foodVoucher || 0)
  );
  const [voucherPayDayInput, setVoucherPayDayInput] = useState<number>(
    data.settings.foodVoucherPayDay || 1
  );

  const handleSaveBankBalances = (e: React.FormEvent) => {
    e.preventDefault();
    if (bankAccountAsset && onUpdateAssetValue) {
      onUpdateAssetValue(bankAccountAsset.id, parseFloat(bankBalanceInput) || 0);
    }
    if (cashAsset && onUpdateAssetValue) {
      onUpdateAssetValue(cashAsset.id, parseFloat(cashBalanceInput) || 0);
    }
    setIsEditBankModalOpen(false);
  };

  const handleSaveFoodVoucherSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateSettings) {
      onUpdateSettings({
        foodVoucher: parseFloat(voucherAmountInput) || 0,
        foodVoucherPayDay: Number(voucherPayDayInput) || 1,
      });
    }
    setIsEditFoodVoucherModalOpen(false);
  };

  const bankAccountsTotal = data.assets
    .filter((a) => a.category === 'Conta Corrente' || a.category === 'Conta Digital')
    .reduce((s, a) => s + a.value, 0);

  const cashInHandTotal = data.assets
    .filter((a) => a.category === 'Dinheiro' || a.name.toLowerCase().includes('dinheiro') || a.name.toLowerCase().includes('espécie'))
    .reduce((s, a) => s + a.value, 0);

  // Recent transactions (last 6)
  const recentTransactions = [...data.transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Advanced Hero Section: Score & Free Balance (Above the Fold) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 1. Saldo Livre & Ações Rápidas (Main Focus) */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden group border-slate-700/50 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none transition-opacity group-hover:bg-emerald-500/20" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)] tracking-wider uppercase">
                Livre para Gastos
              </span>
              <span className="text-[10px] text-slate-400 font-bold tracking-widest uppercase bg-slate-900/50 px-2 py-1 rounded-full border border-slate-800">
                Mês Atual
              </span>
            </div>
            
            <div 
              className="cursor-pointer mb-8"
              onClick={() => {
                // @ts-ignore
                if (typeof setBankBalanceInput !== 'undefined') setBankBalanceInput(bankAccountAsset ? String(bankAccountAsset.value) : '');
                // @ts-ignore
                if (typeof setCashBalanceInput !== 'undefined') setCashBalanceInput(cashAsset ? String(cashAsset.value) : '');
                // @ts-ignore
                if (typeof setIsEditBankModalOpen !== 'undefined') setIsEditBankModalOpen(true);
              }}
              title="Editar saldos em conta ou espécie"
            >
              <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-white via-emerald-100 to-emerald-400 tracking-tighter leading-none mb-3 hover:scale-[1.01] transition-transform origin-left">
                R$ {summary.cashBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </h1>
              <p className="text-xs text-emerald-400/80 font-semibold flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5" /> Clique para atualizar saldos da conta Itaú / Espécie
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-row gap-3">
              <div 
                className="bg-slate-900/60 border border-slate-800/80 hover:border-indigo-500/50 rounded-2xl p-4 backdrop-blur-md cursor-pointer transition-colors"
                onClick={() => setActiveTab('networth')}
              >
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">Total Consolidado</span>
                <span className="text-xl font-extrabold text-white">R$ {summary.availableBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div 
                className="bg-slate-900/60 border border-slate-800/80 hover:border-rose-500/50 rounded-2xl p-4 backdrop-blur-md cursor-pointer transition-colors"
                onClick={() => setActiveTab('transactions')}
              >
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">Gasto no Mês</span>
                <span className="text-xl font-extrabold text-rose-400">R$ {summary.currentExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Health Score & IA Diagnostics */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between border-slate-700/50 relative overflow-hidden group shadow-2xl">
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-indigo-500/10 to-transparent pointer-events-none" />
          
          <div className="relative z-10 flex flex-col h-full">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-indigo-400" /> Score de Saúde
              </span>
              <span className="px-2 py-0.5 rounded text-[9px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 tracking-wider">
                IA ENGINE
              </span>
            </div>
            
            <div className="flex-1 flex flex-col justify-center items-center py-4">
              <div className="relative flex items-center justify-center">
                <svg className="w-36 h-36 transform -rotate-90 drop-shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                  <circle cx="72" cy="72" r="64" className="stroke-slate-800" strokeWidth="8" fill="none" />
                  <circle 
                    cx="72" cy="72" r="64" 
                    className="stroke-indigo-500 transition-all duration-1000 ease-out" 
                    strokeWidth="8" 
                    fill="none" 
                    strokeDasharray="402" 
                    strokeDashoffset={402 - (402 * scoreBreakdown.score) / 100} 
                    strokeLinecap="round" 
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-5xl font-black text-white tracking-tighter">{scoreBreakdown.score}</span>
                  <span className="text-[10px] font-extrabold text-indigo-400 tracking-widest mt-1">/ 100</span>
                </div>
              </div>
              <h3 className="text-base font-extrabold text-white mt-5 tracking-wide">{scoreBreakdown.levelLabel.toUpperCase()}</h3>
            </div>
            
            <button 
              onClick={() => setActiveTab('health')}
              className="w-full mt-4 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.4)] transition-all flex items-center justify-center gap-2 border border-indigo-500/50"
            >
              <Bot className="w-4 h-4" />
              <span>Ver Plano de Ação IA</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Secondary Metrics Mini-Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
        <div className="glass-card p-4 rounded-2xl hover:border-amber-500/50 cursor-pointer transition-colors" onClick={() => setIsEditFoodVoucherModalOpen(true)}>
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block mb-1">Vale Alimentação</span>
          <span className="text-lg font-bold text-amber-400">R$ {summary.foodVoucherBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="glass-card p-4 rounded-2xl hover:border-purple-500/50 cursor-pointer transition-colors" onClick={() => setActiveTab('investments')}>
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block mb-1">Total Investido</span>
          <span className="text-lg font-bold text-white">R$ {summary.totalInvested.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="glass-card p-4 rounded-2xl hover:border-teal-500/50 cursor-pointer transition-colors">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block mb-1">Economia do Mês</span>
          <span className="text-lg font-bold text-teal-400">R$ {summary.monthlySavings.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="glass-card p-4 rounded-2xl hover:border-rose-500/50 cursor-pointer transition-colors">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block mb-1">Uso Orçamento</span>
          <span className="text-lg font-bold text-white">{summary.budgetUsagePercent}%</span>
        </div>
      </div>

{/* Gamification / Milestones Level Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-indigo-500/30 p-5 rounded-2xl shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 w-full sm:w-auto">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-indigo-600 border border-amber-400/40 flex items-center justify-center text-white shadow-md shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                NÍVEL {levelInfo.level}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {levelInfo.unlockedBadgesCount} de {levelInfo.totalBadgesCount} Conquistas
              </span>
            </div>
            <h3 className="text-sm font-extrabold text-white mt-0.5">{levelInfo.title}</h3>
            <p className="text-[11px] text-indigo-300 font-medium">
              {levelInfo.currentXP} XP de {levelInfo.nextLevelXP} XP para o próximo nível
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('settings')}
          className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition-all shrink-0"
        >
          <span>Ver Conquistas em Configs</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Confirmation & Pending Expenses Center */}
      {onToggleBillPaid && onAddTransaction && (
        <ConfirmationCenterWidget
          data={data}
          onToggleBillPaid={onToggleBillPaid}
          onAddTransaction={onAddTransaction}
          onAddFixedBill={onAddFixedBill}
          onUpdateFixedBill={onUpdateFixedBill}
        />
      )}

      {/* Predictability Widget: "Quanto Posso Gastar com X Coisa?" */}
      <PredictabilityWidget data={data} onNavigateDecision={() => setActiveTab('decision')} />

      {/* Middle Section: Financial Score Gauge & Smart Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Financial Score Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Score de Saúde Financeira</h3>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                0 - 100
              </span>
            </div>

            {/* Gauge Number Display */}
            <div className="flex items-center justify-center my-6">
              <div className="relative w-36 h-36 rounded-full border-8 border-slate-800 flex items-center justify-center bg-slate-950/50 shadow-inner">
                <div
                  className="absolute inset-0 rounded-full border-8 border-emerald-500 border-t-transparent border-r-transparent rotate-45 transition-all duration-1000"
                  style={{ opacity: scoreBreakdown.score / 100 }}
                />
                <div className="text-center">
                  <span className="text-4xl font-extrabold text-white">{scoreBreakdown.score}</span>
                  <span className="block text-[11px] font-semibold text-emerald-400 uppercase tracking-wider mt-1">
                    {scoreBreakdown.levelLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Breakdown bars */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Taxa de Poupança</span>
                <span className="font-semibold text-emerald-400">{scoreBreakdown.savingsRateScore}/20</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Controle de Gastos</span>
                <span className="font-semibold text-emerald-400">{scoreBreakdown.expenseControlScore}/20</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Aderência ao Orçamento</span>
                <span className="font-semibold text-emerald-400">{scoreBreakdown.budgetAdherenceScore}/20</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Reserva de Emergência</span>
                <span className="font-semibold text-emerald-400">{scoreBreakdown.emergencyFundScore}/20</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('reports')}
            className="w-full mt-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
          >
            <span>Ver Análise Detalhada</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Smart Insights & Alerts Cards */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h3 className="text-base font-bold text-white">Insights Inteligentes da IA</h3>
            </div>
            <button
              onClick={() => setActiveTab('ai-assistant')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              <span>Consultar Assistente</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {smartInsights.map((insight) => (
              <div
                key={insight.id}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-300">{insight.title}</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {insight.metricChange}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mb-2">{insight.description}</p>
                  <div className="p-2.5 rounded-lg bg-indigo-950/40 border border-indigo-900/50 text-xs font-medium text-indigo-200">
                    💡 {insight.highlightText}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* AI Quick Prompt CTA */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-900 border border-indigo-800/50 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/30 text-indigo-300 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Assistente de Inteligência Financeira</h4>
                <p className="text-xs text-slate-400">
                  Pergunte sobre seus gastos, maiores despesas, economia ou simulações em linguagem natural.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('ai-assistant')}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all shrink-0"
            >
              Iniciar Chat IA
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Transactions Activity */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white">Últimos Lançamentos</h3>
          <button
            onClick={() => setActiveTab('transactions')}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
          >
            <span>Ver Todos ({data.transactions.length})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-slate-800/60">
          {recentTransactions.map((tx) => (
            <div key={tx.id} className="py-3 flex items-center justify-between hover:bg-slate-800/30 px-2 rounded-lg transition-all">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    tx.type === 'income'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-rose-500/10 text-rose-400'
                  }`}
                >
                  {tx.type === 'income' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-white">{tx.description}</div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-2">
                    <span>{new Date(tx.date).toLocaleDateString('pt-BR')}</span>
                    <span>•</span>
                    <span className="capitalize">{tx.category}</span>
                    {tx.isRecurring && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] bg-slate-800 text-slate-300">
                        Recorrente
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div
                className={`text-sm font-bold ${
                  tx.type === 'income' ? 'text-emerald-400' : 'text-slate-200'
                }`}
              >
                {tx.type === 'income' ? '+' : '-'} R${' '}
                {tx.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal 1: Alterar Saldo em Conta / Espécie ou Subir Extrato */}
      {isEditBankModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Gerenciar Saldo em Conta / Espécie</h3>
                  <p className="text-xs text-slate-400">Atualize seus valores ou envie um extrato bancário</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditBankModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBankBalances} className="space-y-4">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                <span className="text-xs font-bold text-emerald-400 block">
                  1. Editar Saldos Atuais Diretos (R$)
                </span>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    🏦 Saldo Conta Itaú / Corrente (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={bankBalanceInput}
                    onChange={(e) => setBankBalanceInput(e.target.value)}
                    placeholder="Ex: 3500.00"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    💵 Dinheiro em Espécie / Carteira (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={cashBalanceInput}
                    onChange={(e) => setCashBalanceInput(e.target.value)}
                    placeholder="Ex: 450.00"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar Saldos Atualizados</span>
                </button>
              </div>
            </form>

            <div className="border-t border-slate-800 pt-3 space-y-2">
              <span className="text-xs font-bold text-slate-300 block">
                2. Outras Ações Rápidas:
              </span>

              <button
                type="button"
                onClick={() => {
                  setIsEditBankModalOpen(false);
                  onOpenOCR();
                }}
                className="w-full py-2.5 bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-200 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <ScanLine className="w-4 h-4 text-indigo-400" />
                <span>Subir Novo Extrato Bancário / Comprovante (OCR)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsEditBankModalOpen(false);
                  setActiveTab('networth');
                }}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <Landmark className="w-4 h-4 text-teal-400" />
                <span>Ir para Gestão Patrimonial Completa</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Alterar Vale Alimentação (Valor e Data) */}
      {isEditFoodVoucherModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Utensils className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Ajustar Vale Alimentação (VA/VR)</h3>
                  <p className="text-xs text-slate-400">Configure o valor e o dia em que o benefício cai</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditFoodVoucherModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFoodVoucherSettings} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  🥗 Valor do Benefício Mensal (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={voucherAmountInput}
                  onChange={(e) => setVoucherAmountInput(e.target.value)}
                  placeholder="Ex: 800.00"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>Dia do Mês em que o Vale cai (1 a 31)</span>
                </label>
                <select
                  value={voucherPayDayInput}
                  onChange={(e) => setVoucherPayDayInput(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 text-sm"
                >
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                    <option key={day} value={day}>
                      Dia {day} de cada mês
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-amber-950/40 border border-amber-500/30 rounded-xl text-xs text-amber-200">
                <p className="text-[11px]">
                  💡 O valor informado estará disponível imediatamente para lançamentos e abatimento nas categorias de Alimentação e Supermercado.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-amber-600/25 transition-all flex items-center justify-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Salvar Configurações do Vale</span>
              </button>
            </form>

            <div className="border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => {
                  setIsEditFoodVoucherModalOpen(false);
                  onOpenQuickAdd('expense');
                }}
                className="w-full py-2.5 bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/40 text-emerald-200 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-4 h-4 text-emerald-400" />
                <span>Lançar Nova Despesa no Vale Alimentação</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
