import React, { useState } from 'react';
import {
  Sliders,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  CreditCard as CardIcon,
  Zap,
  ArrowRight,
  ShieldCheck,
  PlusCircle,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { CompleteBackupData, Transaction, InstallmentPurchase, CreditCard } from '../types/finance';
import { FinancialEngine } from '../services/financialEngine';

interface PaymentDecisionViewProps {
  data: CompleteBackupData;
  onAddTransaction: (tx: Transaction) => Promise<void>;
  onAddInstallment: (inst: InstallmentPurchase) => Promise<void>;
}

export const PaymentDecisionView: React.FC<PaymentDecisionViewProps> = ({
  data,
  onAddTransaction,
  onAddInstallment,
}) => {
  const summary = FinancialEngine.computeSummary(data);

  // Form Inputs
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Outros');
  const [totalAmount, setTotalAmount] = useState<number | ''>(1000);
  const [pixDiscountPercent, setPixDiscountPercent] = useState<number>(5); // 5% PIX discount
  const [maxInstallments, setMaxInstallments] = useState<number>(10); // 10x sem juros
  const [selectedCardId, setSelectedCardId] = useState<string>(data.creditCards[0]?.id || '');
  const [cdiRateAnnual, setCdiRateAnnual] = useState<number>(data.settings.cdiRateAnnual || 10.5);

  const [isSuccessMessage, setIsSuccessMessage] = useState<string | null>(null);

  const valAmount = Number(totalAmount) || 0;
  const monthlySalary = summary.monthlySalary || 5000;

  // Automated Smart Credit Card Selector Engine
  const todayDay = new Date().getDate();
  const evaluatedCards = data.creditCards.map((card) => {
    const availableLimit = card.limit - (card.usedLimit || 0);
    let daysUntilClosing = card.closingDay - todayDay;
    if (daysUntilClosing <= 0) {
      daysUntilClosing += 30; // Close will happen next month, giving max ~30+ days float
    }
    return {
      card,
      availableLimit,
      daysUntilClosing,
    };
  });

  const bestCardObj = evaluatedCards.length > 0
    ? [...evaluatedCards].sort((a, b) => b.daysUntilClosing - a.daysUntilClosing || b.availableLimit - a.availableLimit)[0]
    : null;

  const bestCard = bestCardObj?.card || data.creditCards[0];
  const bestCardReason = bestCardObj && bestCard
    ? `A fatura do ${bestCard.name} fecha no dia ${bestCard.closingDay} (vencimento dia ${bestCard.dueDay}). Comprar hoje neste cartão garante ~${bestCardObj.daysUntilClosing + 10} dias de prazo até o vencimento da 1ª parcela.`
    : 'Nenhum cartão disponível.';

  // Micro-Calculations
  // 1. PIX / Débito Option
  const pixFinalAmount = valAmount * (1 - pixDiscountPercent / 100);
  const pixDiscountValue = valAmount - pixFinalAmount;

  // 2. Credit Card Installments Option & CDI Yield
  const monthlyCdiRate = Math.pow(1 + cdiRateAnnual / 100, 1 / 12) - 1;
  const installmentValue = maxInstallments > 0 ? valAmount / maxInstallments : valAmount;

  // Simulate keeping money invested in CDI while paying installments monthly
  let remainingInvestedBalance = valAmount;
  let accumulatedInterestEarned = 0;

  for (let m = 1; m <= maxInstallments; m++) {
    const interestThisMonth = remainingInvestedBalance * monthlyCdiRate;
    accumulatedInterestEarned += interestThisMonth;
    remainingInvestedBalance = Math.max(0, remainingInvestedBalance + interestThisMonth - installmentValue);
  }

  // Monthly income commitment percentage of this installment
  const installmentIncomeRatio = monthlySalary > 0 ? (installmentValue / monthlySalary) * 100 : 0;

  // Buy Recommendation Engine (Recomendar ou Não Recomendar a Compra)
  let isRecommended = true;
  let recommendationTitle = '🟢 COMPRA RECOMENDADA COM SEGURANÇA';
  let recommendationBadgeClass = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
  let recommendationReason = '';

  const fixedBillsTotal = data.fixedBills.reduce((acc, b) => acc + b.amount, 0);
  const installmentsTotal = data.installments.reduce((acc, i) => acc + i.installmentValue, 0);
  const currentCommittedRate = monthlySalary > 0 ? ((fixedBillsTotal + installmentsTotal) / monthlySalary) * 100 : 0;

  // Calculation for Timing Suggestions
  const minInstallmentMonthsToFinish = data.installments.length > 0
    ? Math.min(...data.installments.map((i) => i.remainingInstallments))
    : 0;

  const targetFutureMonthDate = new Date();
  targetFutureMonthDate.setMonth(targetFutureMonthDate.getMonth() + (minInstallmentMonthsToFinish || 2));
  const monthNamesPt = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const futureMonthStr = `${monthNamesPt[targetFutureMonthDate.getMonth()]}/${targetFutureMonthDate.getFullYear()}`;

  const monthlySaveGoal = Math.round(pixFinalAmount / 3);

  if (valAmount > 0) {
    if (installmentIncomeRatio > 18) {
      isRecommended = false;
      recommendationTitle = '🔴 COMPRA NÃO RECOMENDADA NESTE MOMENTO';
      recommendationBadgeClass = 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      recommendationReason = `A parcela de R$ ${installmentValue.toFixed(2)} comprometeria ${installmentIncomeRatio.toFixed(1)}% do seu salário mensal isoladamente (limite seguro: ≤ 15%). Recomendamos adiar a compra ou juntar o valor para pagar à vista.`;
    } else if (currentCommittedRate + installmentIncomeRatio > 60) {
      isRecommended = false;
      recommendationTitle = '🔴 COMPRA NÃO RECOMENDADA NESTE MOMENTO';
      recommendationBadgeClass = 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      recommendationReason = `Sua renda já está ${currentCommittedRate.toFixed(0)}% comprometida com contas fixas. Adicionar esta parcela levaria seu comprometimento a ${(currentCommittedRate + installmentIncomeRatio).toFixed(0)}%, o que gera alto risco para o seu caixa mensal.`;
    } else if (pixFinalAmount > summary.availableBalance && (accumulatedInterestEarned <= pixDiscountValue || pixDiscountPercent >= 8)) {
      isRecommended = false;
      recommendationTitle = '⚠️ COMPRA REQUER ATENÇÃO (SALDO INSUFICIENTE PARA PIX)';
      recommendationBadgeClass = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      recommendationReason = `O desconto à vista no PIX economiza R$ ${pixDiscountValue.toFixed(2)}, porém seu saldo disponível (R$ ${summary.availableBalance.toLocaleString('pt-BR')}) não cobre o valor total no momento. Parcelar no cartão ${bestCard?.name || ''} torna-se a única alternativa viável se a compra for indispensável.`;
    } else {
      recommendationReason = `Esta compra de R$ ${valAmount.toLocaleString('pt-BR')} foi analisada e está dentro da margem de segurança do seu orçamento (parcela de R$ ${installmentValue.toFixed(2)} representa ${installmentIncomeRatio.toFixed(1)}% do salário).`;
    }
  }

  // Decision Logic & Winner Determination
  let bestMethod: 'pix' | 'installment' | 'credit_1x' = 'pix';
  let winnerTitle = '';
  let winnerReason = '';

  if (valAmount <= 0) {
    winnerTitle = 'Informe um valor para calcular';
    winnerReason = 'Digite o valor da compra acima para analisar as opções microcalculadas.';
  } else if (accumulatedInterestEarned > pixDiscountValue && installmentIncomeRatio <= 15) {
    bestMethod = 'installment';
    winnerTitle = `🏆 Opção Mais Vantajosa: Parcelar em ${maxInstallments}x no Cartão`;
    winnerReason = `Ao parcelar em ${maxInstallments}x sem juros de R$ ${installmentValue.toFixed(2)}/mês e manter os R$ ${valAmount.toLocaleString('pt-BR')} investidos no CDI, você receberá R$ ${accumulatedInterestEarned.toFixed(2)} de rendimento líquido. Isso é R$ ${(accumulatedInterestEarned - pixDiscountValue).toFixed(2)} MAIOR do que o desconto do PIX (R$ ${pixDiscountValue.toFixed(2)}), mantendo seu dinheiro rendendo!`;
  } else if (pixDiscountPercent >= 8 || installmentIncomeRatio > 15) {
    bestMethod = 'pix';
    winnerTitle = '🏆 Opção Mais Vantajosa: Pagar no PIX com Desconto';
    winnerReason = `O desconto do PIX de ${pixDiscountPercent}% garante uma economia imediata de R$ ${pixDiscountValue.toFixed(2)}, superando o rendimento do CDI no período sem criar cobranças futuras.`;
  } else {
    bestMethod = 'installment';
    winnerTitle = `🏆 Opção Mais Vantajosa: Parcelar em ${maxInstallments}x no Cartão`;
    winnerReason = `Garante flexibilidade de caixa pagando R$ ${installmentValue.toFixed(2)} por mês no cartão ${bestCard?.name || ''}, mantendo seu saldo disponível rendendo juros compostos.`;
  }

  // Handlers to apply transaction
  const handleApplyDecision = async (chosenOption: 'pix' | 'installment') => {
    if (!description.trim() || valAmount <= 0) return;

    if (chosenOption === 'pix') {
      const newTx: Transaction = {
        id: `tx-dec-${Date.now()}`,
        type: 'expense',
        amount: pixFinalAmount,
        description: `${description} (PIX c/ ${pixDiscountPercent}% Desc.)`,
        date: new Date().toISOString().slice(0, 10),
        category: category,
        isRecurring: false,
        paymentMethod: 'PIX',
        classificationNature: 'variável',
        classificationPriority: 'essencial',
        createdAt: new Date().toISOString(),
      };

      await onAddTransaction(newTx);
      setIsSuccessMessage(`Lançamento de R$ ${pixFinalAmount.toFixed(2)} adicionado via PIX!`);
    } else {
      const newInst: InstallmentPurchase = {
        id: `inst-dec-${Date.now()}`,
        title: description,
        totalAmount: valAmount,
        totalInstallments: maxInstallments,
        remainingInstallments: maxInstallments,
        paidAmount: 0,
        installmentValue: installmentValue,
        cardId: bestCard?.id || data.creditCards[0]?.id || 'card-1',
        startDate: new Date().toISOString().slice(0, 10),
        category: category,
      };

      await onAddInstallment(newInst);
      setIsSuccessMessage(`Parcelamento em ${maxInstallments}x de R$ ${installmentValue.toFixed(2)} cadastrado no cartão ${bestCard?.name || ''}!`);
    }

    setTimeout(() => setIsSuccessMessage(null), 4000);
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border border-slate-800 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>Decisor de Compras & Pagamentos</span>
              <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Microcálculos IA
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Analise instantaneamente se vale mais a pena pagar à vista com desconto no PIX ou parcelar sem juros mantendo o dinheiro rendendo no CDI.
            </p>
          </div>
        </div>
      </div>

      {/* Input Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 text-xs">
        <h3 className="font-bold text-white text-sm flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigo-400" />
          <span>Dados da Compra em Análise</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {/* Description */}
          <div>
            <label className="block text-slate-400 mb-1 font-semibold">Descrição do Item / Serviço</label>
            <input
              type="text"
              placeholder="Ex: Smartphone / Notebook / Viagem"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-slate-400 mb-1 font-semibold">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="Outros">Outros / Compras</option>
              <option value="Alimentação">Alimentação</option>
              <option value="Moradia">Moradia</option>
              <option value="Transporte">Transporte</option>
              <option value="Saúde">Saúde</option>
              <option value="Lazer">Lazer</option>
              <option value="Vestuário">Vestuário</option>
              <option value="Serviços">Serviços</option>
            </select>
          </div>

          {/* Total Amount */}
          <div>
            <label className="block text-slate-400 mb-1 font-semibold">Valor Total sem Desconto (R$)</label>
            <input
              type="number"
              placeholder="1000"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-bold focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* PIX Discount % */}
          <div>
            <label className="block text-slate-400 mb-1 font-semibold">Desconto à Vista PIX/Débito (%)</label>
            <input
              type="number"
              placeholder="5"
              value={pixDiscountPercent}
              onChange={(e) => setPixDiscountPercent(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Max Installments offered */}
          <div>
            <label className="block text-slate-400 mb-1 font-semibold">Parcelas sem Juros Oferecidas (x)</label>
            <select
              value={maxInstallments}
              onChange={(e) => setMaxInstallments(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            >
              {[1, 2, 3, 4, 5, 6, 8, 10, 12, 18, 24].map((n) => (
                <option key={n} value={n}>
                  {n}x sem juros
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Automated AI Credit Card Selection Display */}
        {bestCard && (
          <div className="p-3 bg-indigo-950/40 border border-indigo-500/30 rounded-xl flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0 mt-0.5 font-bold">
              <CardIcon className="w-4 h-4" />
            </div>
            <div className="text-xs space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-white">Cartão Selecionado Automaticamente pela IA:</span>
                <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {bestCard.name}
                </span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                {bestCardReason}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Buy Recommendation & Verdict Banner */}
      {valAmount > 0 && (
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 border border-indigo-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
          {/* Recommendation Status Badge */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <Sparkles className="w-5 h-5 text-indigo-400 animate-spin" />
              <span>Análise do Consultor Financeiro</span>
            </div>
            <span className={`px-3 py-1 text-xs font-black rounded-full border shadow-md ${recommendationBadgeClass}`}>
              {recommendationTitle}
            </span>
          </div>

          <div className="p-4 bg-slate-950/90 border border-slate-800 rounded-xl space-y-2">
            <h4 className="text-sm font-extrabold text-white">{winnerTitle}</h4>
            <p className="text-xs text-slate-300 leading-relaxed">{winnerReason}</p>
            <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 font-medium">
              <strong className="text-slate-200">Justificativa da Recomendação:</strong> {recommendationReason}
            </div>
          </div>

          {/* Sugestão de Momentos Melhores & Estratégia de Ajuste */}
          <div className="p-4 bg-indigo-950/40 border border-indigo-500/30 rounded-xl space-y-2.5 text-xs text-indigo-100">
            <div className="flex items-center gap-2 font-extrabold text-indigo-300 text-sm">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Sugestão de Momento Ideal & Alternativas de Compra</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
              {/* Timing Suggestion 1 */}
              <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-lg space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-400 block">
                  1. Momento Ideal Recomendado
                </span>
                <span className="font-bold text-white block text-xs">
                  {minInstallmentMonthsToFinish > 0
                    ? `Aguardar ${minInstallmentMonthsToFinish} Mês(es) (${futureMonthStr})`
                    : 'Próximo Mês'}
                </span>
                <p className="text-[11px] text-slate-400 leading-normal">
                  {minInstallmentMonthsToFinish > 0
                    ? `Em ${futureMonthStr}, parcelas ativas chegam ao fim, liberando orçamento sem pressionar seu caixa.`
                    : 'Adiar 30 dias permite acumular reserva suficiente para comprar à vista com desconto.'}
                </p>
              </div>

              {/* Timing Suggestion 2 */}
              <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-lg space-y-1">
                <span className="text-[10px] uppercase font-bold text-indigo-400 block">
                  2. Meta de Poupança Programada
                </span>
                <span className="font-bold text-white block text-xs">
                  Guardar R$ {monthlySaveGoal.toLocaleString('pt-BR')}/mês por 3 meses
                </span>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Acumule R$ {pixFinalAmount.toFixed(2)} em 90 dias no CDI e pague com {pixDiscountPercent}% de desconto à vista sem juros.
                </p>
              </div>

              {/* Timing Suggestion 3 */}
              <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-lg space-y-1">
                <span className="text-[10px] uppercase font-bold text-purple-400 block">
                  3. Diluição de Parcela
                </span>
                <span className="font-bold text-white block text-xs">
                  Parcelar em 12x de R$ {(valAmount / 12).toFixed(2)}/mês
                </span>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Reduz a parcela para apenas {((valAmount / 12 / monthlySalary) * 100).toFixed(1)}% do salário mensal, diluindo o impacto.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons to auto-add */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <button
              onClick={() => handleApplyDecision('installment')}
              className={`w-full sm:w-1/2 py-3 px-4 font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 ${
                bestMethod === 'installment'
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white ring-2 ring-emerald-400/50'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <CardIcon className="w-4 h-4" />
              <span>Lançar Parcelado em {maxInstallments}x</span>
            </button>

            <button
              onClick={() => handleApplyDecision('pix')}
              className={`w-full sm:w-1/2 py-3 px-4 font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 ${
                bestMethod === 'pix'
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white ring-2 ring-emerald-400/50'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>Lançar à Vista no PIX (R$ {pixFinalAmount.toFixed(2)})</span>
            </button>
          </div>

          {isSuccessMessage && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSuccessMessage}</span>
            </div>
          )}
        </div>
      )}

      {/* Comparative Options Micro-Calculated Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Option 1: PIX / Débito */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-white text-xs">Opção A: PIX / Débito à Vista</h4>
                <span className="text-[10px] text-slate-400">Economia imediata e desembolso integral</span>
              </div>
            </div>
            {bestMethod === 'pix' && (
              <span className="px-2 py-0.5 text-[9px] font-bold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Recomendado
              </span>
            )}
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Preço com {pixDiscountPercent}% Desconto:</span>
              <span className="font-bold text-emerald-400">R$ {pixFinalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Economia Direta Imediata:</span>
              <span className="font-bold text-teal-300">R$ {pixDiscountValue.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Impacto no Saldo Atual:</span>
              <span className="font-semibold text-rose-400">- R$ {pixFinalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Option 2: Parcelado no Cartão */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
                <CardIcon className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-white text-xs">Opção B: Parcelado {maxInstallments}x sem Juros</h4>
                <span className="text-[10px] text-slate-400">Capital investido gerando rendimento no CDI</span>
              </div>
            </div>
            {bestMethod === 'installment' && (
              <span className="px-2 py-0.5 text-[9px] font-bold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Recomendado
              </span>
            )}
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Valor de Cada Parcela:</span>
              <span className="font-bold text-white">{maxInstallments}x de R$ {installmentValue.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Rendimento Acumulado CDI ({cdiRateAnnual}% a.a.):</span>
              <span className="font-bold text-emerald-400">+ R$ {accumulatedInterestEarned.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Comprometimento Renda Mensal:</span>
              <span className={`font-semibold ${installmentIncomeRatio <= 10 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {installmentIncomeRatio.toFixed(1)}% do salário
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
