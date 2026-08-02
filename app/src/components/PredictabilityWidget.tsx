import React, { useState } from 'react';
import { Calculator, Target, Calendar, CheckCircle2, AlertTriangle, ArrowRight, ShieldCheck, Sparkles, Sliders } from 'lucide-react';
import { CompleteBackupData } from '../types/finance';
import { FinancialEngine } from '../services/financialEngine';

interface PredictabilityWidgetProps {
  data: CompleteBackupData;
  onNavigateDecision?: () => void;
}

export const PredictabilityWidget: React.FC<PredictabilityWidgetProps> = ({
  data,
  onNavigateDecision,
}) => {
  const summary = FinancialEngine.computeSummary(data);
  const dynamicAporte = FinancialEngine.computeDynamicAporteTarget(data);

  const today = new Date();
  const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysLeftInMonth = Math.max(1, lastDayOfMonth - today.getDate() + 1);

  // Income & Commitments
  const baseIncome = Math.max(summary.monthlySalary, summary.currentIncome);
  // @ts-ignore
  const incomeWithoutVA = Math.max(0, baseIncome - (summary.foodVoucherIncome || 0));
  
  const fixedBillsTotal = data.fixedBills.reduce((acc, b) => acc + b.amount, 0);
  const installmentsTotal = data.installments.reduce((acc, i) => acc + i.installmentValue, 0);
  const targetSavings = dynamicAporte.recommendedAmount;

  // Livre Líquido Real para Gastos Variáveis
  const totalFreeCash = Math.max(0, incomeWithoutVA - fixedBillsTotal - installmentsTotal - targetSavings);

  // Selected Category State
  const [selectedCategory, setSelectedCategory] = useState<string>('Lazer');

  // Category Sugerida Default Distribution (%)
  const categoryAllocations: Record<string, { pct: number; label: string }> = {
    Alimentação: { pct: 25, label: 'Supermercado, restaurantes, iFood' },
    Lazer: { pct: 15, label: 'Cinema, passeios, viagens, barzinhos' },
    Transporte: { pct: 12, label: 'Combustível, Uber, transporte público' },
    'Tia Carmen': { pct: 10, label: 'Acordo / Gastos Tia Carmen' },
    Animais: { pct: 10, label: 'Ração, petshop, veterinário e higiene' },
    Vestuário: { pct: 8, label: 'Roupas, calçados, acessórios' },
    Saúde: { pct: 10, label: 'Farmácia, consultas, suplementos' },
    Serviços: { pct: 5, label: 'Manutenção, estética, eletrônicos' },
    Outros: { pct: 5, label: 'Gastos esporádicos e imprevistos' },
  };

  // Calculate spent in selected category this month
  const categoryExpenses = data.transactions
    .filter(
      (t) =>
        t.type === 'expense' &&
        t.category?.toLowerCase() === selectedCategory.toLowerCase() &&
        new Date(t.date).getMonth() === today.getMonth()
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const currentAllocation = categoryAllocations[selectedCategory] || { pct: 15, label: 'Categoria geral' };
  // @ts-ignore
  const categoryTetoCalculado = selectedCategory === 'Alimentação' && summary.foodVoucherIncome > 0 
    // @ts-ignore
    ? summary.foodVoucherIncome 
    : Math.round((totalFreeCash * currentAllocation.pct) / 100);
  const remainingInCategory = Math.max(0, categoryTetoCalculado - categoryExpenses);
  const dailyLimitInCategory = remainingInCategory / daysLeftInMonth;
  const usagePercentage = categoryTetoCalculado > 0 ? Math.min(100, Math.round((categoryExpenses / categoryTetoCalculado) * 100)) : 0;

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/80 border border-indigo-500/30 p-5 sm:p-6 rounded-2xl shadow-xl space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center font-bold shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>Calculadora de Previsibilidade de Gastos</span>
              <span className="px-2 py-0.5 text-[9px] font-extrabold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Quanto Posso Gastar?
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Consulte instantaneamente o limite seguro para qualquer categoria considerando contas fixas, parcelas e meta de economia do mês.
            </p>
          </div>
        </div>

        {onNavigateDecision && (
          <button
            onClick={onNavigateDecision}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all shrink-0"
          >
            <Sliders className="w-4 h-4" />
            <span>Consultar Decisor de Compras</span>
          </button>
        )}
      </div>

      {/* Overview Cards: Salário -> Contas Fixas -> Livre Real */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl">
          <span className="text-slate-400 font-semibold block text-[10px] uppercase">Renda Líquida Mensal</span>
          <span className="text-base font-extrabold text-white mt-0.5 block">
            R$ {summary.monthlySalary.toLocaleString('pt-BR')}
          </span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl">
          <span className="text-slate-400 font-semibold block text-[10px] uppercase">Contas + Parcelas Ativas</span>
          <span className="text-base font-extrabold text-amber-400 mt-0.5 block">
            - R$ {(fixedBillsTotal + installmentsTotal).toLocaleString('pt-BR')}
          </span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl" title={dynamicAporte.reason}>
          <span className="text-slate-400 font-semibold block text-[10px] uppercase">Meta Aporte ({dynamicAporte.recommendedPercentage}%)</span>
          <span className="text-base font-extrabold text-purple-400 mt-0.5 block">
            - R$ {targetSavings.toLocaleString('pt-BR')}
          </span>
        </div>

        <div className="bg-slate-950/80 border border-indigo-500/30 p-3 rounded-xl bg-indigo-950/20">
          <span className="text-indigo-300 font-semibold block text-[10px] uppercase">Livre Total para Gastos Variáveis</span>
          <span className="text-base font-extrabold text-emerald-400 mt-0.5 block">
            R$ {totalFreeCash.toLocaleString('pt-BR')}
          </span>
        </div>
      </div>

      {/* Category Picker & Predictability Result */}
      <div className="bg-slate-950/90 border border-slate-800 p-4 rounded-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <label className="text-xs font-bold text-slate-200">
            Selecione a categoria para consultar o limite:
          </label>
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(categoryAllocations).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Calculation Result Box */}
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs text-slate-400 font-semibold">
                Quanto posso gastar neste mês com <strong className="text-white">{selectedCategory}</strong>?
              </span>
              <div className="text-2xl font-black text-emerald-400 mt-0.5">
                R$ {remainingInCategory.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}{' '}
                <span className="text-xs text-slate-400 font-normal">disponíveis ainda</span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400 block font-medium">Teto Calculado para o Mês:</span>
              <span className="text-sm font-extrabold text-white">
                R$ {categoryTetoCalculado.toLocaleString('pt-BR')} ({currentAllocation.pct}% do livre)
              </span>
            </div>
          </div>

          {/* Usage Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-slate-400">
                Já Gasto no Mês: R$ {categoryExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
              <span className={usagePercentage > 90 ? 'text-rose-400' : 'text-emerald-400'}>
                {usagePercentage}% do Teto Utilizado
              </span>
            </div>
            <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  usagePercentage > 90 ? 'bg-rose-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${usagePercentage}%` }}
              />
            </div>
          </div>

          {/* Daily Pace Advice */}
          <div className="p-3 bg-indigo-950/40 border border-indigo-500/20 rounded-lg flex items-center justify-between text-xs text-indigo-200">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>
                Com base nos <strong className="text-white">{daysLeftInMonth} dias restantes</strong> deste mês, seu ritmo seguro de gastos em <strong>{selectedCategory}</strong> é de:
              </span>
            </div>
            <span className="font-extrabold text-emerald-300 text-sm bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 shrink-0 ml-2">
              ~ R$ {dailyLimitInCategory.toFixed(2)}/dia
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
