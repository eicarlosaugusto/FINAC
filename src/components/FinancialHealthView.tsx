import React from 'react';
import {
  HeartPulse,
  TrendingUp,
  ShieldAlert,
  ShieldCheck,
  Percent,
  PiggyBank,
  Wallet,
  PieChart as PieIcon,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Info,
  Sliders,
} from 'lucide-react';
import { CompleteBackupData } from '../types/finance';
import { FinancialEngine } from '../services/financialEngine';

interface FinancialHealthViewProps {
  data: CompleteBackupData;
  onNavigateTab?: (tab: any) => void;
}

export const FinancialHealthView: React.FC<FinancialHealthViewProps> = ({
  data,
  onNavigateTab,
}) => {
  const summary = FinancialEngine.computeSummary(data);
  const scoreData = FinancialEngine.calculateFinancialScore(data);

  // Key Indicators Calculations
  // 1. Savings Rate
  const monthlyIncome = summary.currentIncome || summary.monthlySalary || 1;
  const monthlyExpense = summary.currentExpense;
  const monthlySavings = summary.monthlySavings;
  const savingsRate = Math.max(0, Math.round((monthlySavings / monthlyIncome) * 100));

  // 2. Income Committed Rate (Gastos Fixos + Parcelamentos)
  const fixedBillsTotal = data.fixedBills.reduce((acc, b) => acc + b.amount, 0);
  const installmentsTotal = data.installments.reduce((acc, i) => acc + i.installmentValue, 0);
  const subscriptionsTotal = data.subscriptions.filter((s) => s.active).reduce((acc, s) => acc + s.monthlyCost, 0);
  const fixedCommittedTotal = fixedBillsTotal + installmentsTotal + subscriptionsTotal;
  const committedRate = Math.min(100, Math.round((fixedCommittedTotal / monthlyIncome) * 100));

  // Calculate Duration of Commitment (Meses restantes com parcelas ativas)
  const maxInstallmentMonths = data.installments.length > 0 
    ? Math.max(...data.installments.map((i) => i.remainingInstallments))
    : 0;

  const today = new Date();
  const projectedEndMonth = new Date(today.getFullYear(), today.getMonth() + maxInstallmentMonths, 1);
  const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const endMonthYearStr = `${monthNames[projectedEndMonth.getMonth()]}/${projectedEndMonth.getFullYear()}`;

  

  // 4. Asset Allocation Breakdown
  const liquidAccounts = data.assets
    .filter((a) => a.category === 'Conta Corrente' || a.category === 'Conta Digital' || a.category === 'Dinheiro')
    .reduce((sum, a) => sum + a.value, 0);
  const calculatedLiquid = liquidAccounts + (summary.currentIncome - summary.currentExpense);

  const fixedIncomeVal = data.investments
    .filter((i) => ['Tesouro', 'CDB', 'LCI', 'LCA', 'Poupança', 'Fundos'].includes(i.category))
    .reduce((sum, i) => sum + i.currentValuation, 0);

  const variableIncomeVal = data.investments
    .filter((i) => ['FIIs', 'Ações', 'ETFs', 'Cripto'].includes(i.category))
    .reduce((sum, i) => sum + i.currentValuation, 0);

  const physicalAssetsVal = data.assets
    .filter((a) => !['Conta Corrente', 'Conta Digital', 'Dinheiro'].includes(a.category))
    .reduce((sum, a) => sum + a.value, 0) + 
    data.investments
    .filter((i) => !['Tesouro', 'CDB', 'LCI', 'LCA', 'Poupança', 'Fundos', 'FIIs', 'Ações', 'ETFs', 'Cripto'].includes(i.category))
    .reduce((sum, i) => sum + i.currentValuation, 0);

  const totalAssetsVal = calculatedLiquid + fixedIncomeVal + variableIncomeVal + physicalAssetsVal || 1;

  const liquidPerc = Math.round((calculatedLiquid / totalAssetsVal) * 100);
  const fixedIncomePerc = Math.round((fixedIncomeVal / totalAssetsVal) * 100);
  const variableIncomePerc = Math.round((variableIncomeVal / totalAssetsVal) * 100);
  const physicalAssetsPerc = Math.round((physicalAssetsVal / totalAssetsVal) * 100);

  // 3. Emergency Fund Liquidity (In Months)
  // Only high-liquidity investments + liquid cash
  const highLiquidityInvestments = data.investments
    .filter((i) => ['Tesouro', 'CDB', 'Poupança'].includes(i.category))
    .reduce((sum, i) => sum + i.currentValuation, 0);
  const liquidAssets = calculatedLiquid + highLiquidityInvestments;
  const estimatedMonthlyFixedCost = fixedCommittedTotal > 0 ? fixedCommittedTotal : (summary.currentExpense || 2500);
  const emergencyMonths = Number((liquidAssets / estimatedMonthlyFixedCost).toFixed(1));

  return (
    <div className="space-y-6 pb-20">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <HeartPulse className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">Diagnóstico da Saúde Financeira</h2>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Score: {scoreData.score}/100 ({scoreData.levelLabel})
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Análise completa de indicadores essenciais para garantir independência e solidez financeira
            </p>
          </div>
        </div>

        {onNavigateTab && (
          <button
            onClick={() => onNavigateTab('decision')}
            className="w-full md:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            <Sliders className="w-4 h-4" />
            <span>Decisor de Compras & Pagamentos</span>
          </button>
        )}
      </div>

      {/* Score Summary Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-md space-y-1 cursor-pointer hover:border-emerald-500/50 hover:bg-slate-800/80 transition-all" onClick={() => onNavigateTab('dashboard')}>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
            Taxa de Poupança
          </span>
          <div className="text-xl font-bold text-emerald-400">{savingsRate}%</div>
          <p className="text-[10px] text-slate-400">Meta recomendada: ≥ 20%</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-md space-y-1 cursor-pointer hover:border-emerald-500/50 hover:bg-slate-800/80 transition-all" onClick={() => onNavigateTab('transactions')}>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
            Renda Comprometida
          </span>
          <div className={`text-xl font-bold ${committedRate <= 50 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {committedRate}%
          </div>
          <p className="text-[10px] text-slate-400">Meta recomendada: ≤ 50%</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-md space-y-1 cursor-pointer hover:border-teal-500/50 hover:bg-slate-800/80 transition-all" onClick={() => onNavigateTab('networth')}>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
            Reserva de Emergência
          </span>
          <div className={`text-xl font-bold ${emergencyMonths >= 6 ? 'text-emerald-400' : 'text-indigo-400'}`}>
            {emergencyMonths} Meses
          </div>
          <p className="text-[10px] text-slate-400">Meta recomendada: 6 a 12 meses</p>
        </div>

        <div className="bg-slate-900 border border-indigo-500/30 p-4 rounded-xl shadow-md space-y-1 bg-indigo-950/20 cursor-pointer hover:border-indigo-400/80 hover:bg-indigo-900/40 transition-all" onClick={() => onNavigateTab('investments')}>
          <span className="text-[10px] uppercase font-bold text-indigo-300 tracking-wider flex items-center justify-between">
            <span>Meta de Aporte</span>
            <span className="text-emerald-400 font-extrabold">{FinancialEngine.computeDynamicAporteTarget(data).recommendedPercentage}%</span>
          </span>
          <div className="text-xl font-bold text-purple-300">
            R$ {FinancialEngine.computeDynamicAporteTarget(data).recommendedAmount.toLocaleString('pt-BR')}/mês
          </div>
          <p className="text-[10px] text-slate-400 truncate" title={FinancialEngine.computeDynamicAporteTarget(data).reason}>
            {FinancialEngine.computeDynamicAporteTarget(data).reason}
          </p>
        </div>
      </div>

      {/* 4 Core Indicators Detailed Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* INDICATOR 1: Taxa de Poupança */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold">
                <PiggyBank className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">1. Taxa de Poupança (Savings Rate)</h3>
                <span className="text-[11px] text-slate-400">Porcentagem da renda economizada no mês</span>
              </div>
            </div>
            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-lg ${savingsRate >= 20 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'}`}>
              {savingsRate >= 20 ? 'Saudável' : 'Abaixo do Ideal'}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-400">Atual: {savingsRate}% da Renda</span>
              <span className="text-emerald-400">Meta: 20% - 30%</span>
            </div>
            <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (savingsRate / 30) * 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-indigo-300">
              <Info className="w-4 h-4" />
              <span>O que significa este indicador?</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Mede a sua capacidade de reter capital do que você ganha para construir seu patrimônio futuro. Se você ganha R$ {monthlyIncome.toLocaleString('pt-BR')} e guarda R$ {monthlySavings > 0 ? monthlySavings.toLocaleString('pt-BR') : '0'}, sua taxa é de {savingsRate}%.
            </p>
            <div className="pt-2 border-t border-slate-800/60 space-y-1">
              <span className="font-semibold text-emerald-400 text-[11px] flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5" /> Como melhorar:
              </span>
              <ul className="list-disc list-inside text-slate-300 text-[11px] space-y-1">
                <li>Adote a regra de "Pague-se Primeiro": Invista 20% assim que o salário cair.</li>
                <li>Automatize aportes mensais para o Tesouro ou CDB no dia do pagamento.</li>
              </ul>
            </div>
            <button 
              onClick={() => onNavigateTab('dashboard')}
              className="w-full mt-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              Analisar no Dashboard <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* INDICATOR 2: Comprometimento de Renda */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center font-bold">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">2. Comprometimento da Renda</h3>
                <span className="text-[11px] text-slate-400">Gastos fixos + parcelas recorrentes</span>
              </div>
            </div>
            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-lg ${committedRate <= 50 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'}`}>
              {committedRate <= 50 ? 'Excelente' : 'Atenção Elevada'}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-400">Comprometido: {committedRate}% (R$ {fixedCommittedTotal.toLocaleString('pt-BR')})</span>
              <span className="text-indigo-400">Limite Seguro: ≤ 50%</span>
            </div>
            <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${committedRate <= 50 ? 'bg-gradient-to-r from-emerald-500 to-indigo-500' : 'bg-gradient-to-r from-amber-500 to-rose-500'}`}
                style={{ width: `${Math.min(100, committedRate)}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-indigo-300">
              <Info className="w-4 h-4" />
              <span>Duração do Comprometimento & Análise</span>
            </div>
            <p className="text-slate-300 leading-relaxed font-medium">
              Sua renda mensal está comprometida em <strong className="text-amber-400">{committedRate}%</strong> (R$ {fixedCommittedTotal.toLocaleString('pt-BR')}/mês).
            </p>
            {maxInstallmentMonths > 0 ? (
              <div className="p-2.5 rounded-lg bg-indigo-950/50 border border-indigo-500/30 text-indigo-200 space-y-1">
                <span className="font-bold text-[11px] block text-indigo-300">⏳ Tempo de Liberação das Parcelas:</span>
                <p className="text-[11px] leading-relaxed">
                  As suas parcelas atuais duram por mais <strong className="text-white">{maxInstallmentMonths} meses</strong> (previsão de liberação total da renda em <strong className="text-emerald-400">{endMonthYearStr}</strong>).
                </p>
              </div>
            ) : (
              <p className="text-slate-400 text-[11px]">
                Você não possui compras parceladas pendentes no cartão no momento.
              </p>
            )}

            <div className="pt-2 border-t border-slate-800/60 space-y-1">
              <span className="font-semibold text-emerald-400 text-[11px] flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5" /> Recomendações Práticas de Otimização:
              </span>
              <ul className="list-disc list-inside text-slate-300 text-[11px] space-y-1">
                {maxInstallmentMonths > 3 && (
                  <li>Pause novos parcelamentos no cartão até que a duração caia para menos de 3 meses.</li>
                )}
                {subscriptionsTotal > 0 && (
                  <li>Revise suas {data.subscriptions.length} assinaturas recorrentes (R$ {subscriptionsTotal.toLocaleString('pt-BR')}/mês) e cancele os serviços com pouco uso.</li>
                )}
                <li>Priorize amortizar antecipadamente parcelas de maior valor para liberar fluxo de caixa mensal imediatamente.</li>
              </ul>
            </div>
            <button 
              onClick={() => onNavigateTab('transactions')}
              className="w-full mt-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              Revisar Gastos Recorrentes <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* INDICATOR 3: Liquidez da Reserva de Emergência */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-500/15 text-teal-400 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">3. Liquidez da Reserva de Emergência</h3>
                <span className="text-[11px] text-slate-400">Meses de segurança em ativos líquidos</span>
              </div>
            </div>
            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-lg ${emergencyMonths >= 6 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'}`}>
              {emergencyMonths >= 6 ? 'Blindado' : `${emergencyMonths} Meses de Custo`}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-400">Reserva Atual: R$ {liquidAssets.toLocaleString('pt-BR')}</span>
              <span className="text-teal-400">Meta: 6 Meses (R$ {(estimatedMonthlyFixedCost * 6).toLocaleString('pt-BR')})</span>
            </div>
            <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-teal-500 to-indigo-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (emergencyMonths / 6) * 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-indigo-300">
              <Info className="w-4 h-4" />
              <span>O que significa este indicador?</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Garante tranquilidade contra imprevistos como demissão, urgências de saúde ou manutenção. Representa por quantos meses você vive mantendo seu padrão atual sem renda alguma.
            </p>
            <div className="pt-2 border-t border-slate-800/60 space-y-1">
              <span className="font-semibold text-emerald-400 text-[11px] flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5" /> Como melhorar:
              </span>
              <ul className="list-disc list-inside text-slate-300 text-[11px] space-y-1">
                <li>Mantenha a reserva em ativos de resgate imediato (Tesouro Selic ou CDB 100% CDI).</li>
                <li>Direcione 100% dos bônus e restituições de IRPF até atingir 6 meses.</li>
              </ul>
            </div>
            <button 
              onClick={() => onNavigateTab('networth')}
              className="w-full mt-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              Configurar Saldos em Patrimônio <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* INDICATOR 4: Alocação de Ativos */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center font-bold">
                <PieIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">4. Alocação de Ativos (Portfolio)</h3>
                <span className="text-[11px] text-slate-400">Diversificação patrimonial inteligente</span>
              </div>
            </div>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Diversificado
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Liquid / Caixa
              </span>
              <span className="font-bold text-white">{liquidPerc}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" /> Renda Fixa (CDB/Tesouro)
              </span>
              <span className="font-bold text-white">{fixedIncomePerc}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-400" /> Renda Variável (FIIs/Ações)
              </span>
              <span className="font-bold text-white">{variableIncomePerc}%</span>
            </div>
            {physicalAssetsPerc > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Bens / Imóveis / Outros
                </span>
                <span className="font-bold text-white">{physicalAssetsPerc}%</span>
              </div>
            )}
          </div>

          <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-indigo-300">
              <Info className="w-4 h-4" />
              <span>O que significa este indicador?</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Mede a distribuição do seu patrimônio entre risco e liquidez. Uma boa distribuição reduz a volatilidade e gera renda passiva consistente.
            </p>
            <div className="pt-2 border-t border-slate-800/60 space-y-1">
              <span className="font-semibold text-emerald-400 text-[11px] flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5" /> Como rebalancear:
              </span>
              <ul className="list-disc list-inside text-slate-300 text-[11px] space-y-1">
                <li>Se a Renda Fixa estiver acima de 80%, considere aportar em FIIs para renda passiva mensal.</li>
                <li>Rebalanceie aportando nos ativos que estão abaixo da sua meta estipulada.</li>
              </ul>
            </div>
            <button 
              onClick={() => onNavigateTab('investments')}
              className="w-full mt-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              Ver e Cadastrar Investimentos <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Action Plan Suggestions */}
      {scoreData.suggestions.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Plano de Ação Recomendado para Aumentar seu Score</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {scoreData.suggestions.map((sug, idx) => (
              <div
                key={idx}
                className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 flex items-start gap-2.5"
              >
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <span>{sug}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
