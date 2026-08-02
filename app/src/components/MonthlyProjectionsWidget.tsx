import React from 'react';
import { CompleteBackupData } from '../types/finance';
import { FinancialEngine } from '../services/financialEngine';
import { TrendingUp, TrendingDown, CreditCard, Receipt, Calendar, Calculator } from 'lucide-react';

interface MonthlyProjectionsWidgetProps {
  data: CompleteBackupData;
}

export const MonthlyProjectionsWidget: React.FC<MonthlyProjectionsWidgetProps> = ({ data }) => {
  const summary = FinancialEngine.computeSummary(data);

  // Expected Income: Max between Salary and current Income
  const expectedIncome = Math.max(summary.monthlySalary, summary.currentIncome);

  // Compute fixed expenses that are NOT on a credit card
  const fixedBillsAmount = data.fixedBills
    .filter(b => !b.linkedCardId)
    .reduce((sum, b) => sum + b.amount, 0);

  const subscriptionsAmount = data.subscriptions
    .filter(s => s.active && !s.linkedCardId)
    .reduce((sum, s) => sum + s.monthlyCost, 0);

  // Compute credit cards
  const cardsAmount = data.creditCards.reduce((sum, c) => sum + (c.nextMonthTotal || c.usedLimit || 0), 0);
  
  // Installments that might not be on credit cards (usually they are, but let's assume they are if cardId exists)
  const installmentsAmount = data.installments
    .filter(i => !i.cardId)
    .reduce((sum, i) => sum + i.installmentValue, 0);

  // We could also sum current expenses that are already launched and aren't bills or cards, but for simplicity:
  const expectedExpenses = fixedBillsAmount + subscriptionsAmount + cardsAmount + installmentsAmount;
  const balanceProjection = expectedIncome - expectedExpenses;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl mb-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
          <Calculator className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white">Projeção do Mês</h3>
          <p className="text-xs text-slate-400">Visão geral de receitas e despesas previstas</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Expected Income */}
        <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Receitas Previstas</span>
          </div>
          <div className="text-2xl font-black text-emerald-400">
            R$ {expectedIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
        </div>

        {/* Expected Expenses */}
        <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="w-4 h-4 text-rose-400" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Despesas Previstas</span>
          </div>
          <div className="text-2xl font-black text-rose-400">
            R$ {expectedExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5 text-slate-500" /> Faturas (Cartões)</span>
              <span className="font-semibold text-slate-300">R$ {cardsAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5"><Receipt className="w-3.5 h-3.5 text-slate-500" /> Contas & Assinaturas Fixas</span>
              <span className="font-semibold text-slate-300">R$ {(fixedBillsAmount + subscriptionsAmount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>

        {/* Projected Balance */}
        <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Saldo Previsto</span>
          </div>
          <div className={`text-2xl font-black ${balanceProjection >= 0 ? 'text-blue-400' : 'text-rose-400'}`}>
            R$ {balanceProjection.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
            Se todas as receitas se confirmarem e você não tiver gastos extras além do previsto.
          </p>
        </div>
      </div>
    </div>
  );
};
