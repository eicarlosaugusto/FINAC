import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Sparkles,
  Calendar,
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  Utensils,
  Briefcase,
  Users,
  CreditCard,
  ShieldAlert,
  Check,
  Zap,
  X
} from 'lucide-react';
import { CompleteBackupData, FixedBill, Transaction } from '../types/finance';
import { FinancialEngine } from '../services/financialEngine';

interface ConfirmationCenterWidgetProps {
  data: CompleteBackupData;
  onToggleBillPaid: (billId: string) => void;
  onAddTransaction: (tx: Transaction) => void;
  onAddFixedBill?: (bill: FixedBill) => void;
  onUpdateFixedBill?: (bill: FixedBill) => void;
}

export const ConfirmationCenterWidget: React.FC<ConfirmationCenterWidgetProps> = ({
  data,
  onToggleBillPaid,
  onAddTransaction,
  onAddFixedBill,
  onUpdateFixedBill,
}) => {
  const today = new Date();
  const currentDay = today.getDate();
  const currentMonthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

  const [showAddPendingModal, setShowAddPendingModal] = useState(false);
  const [pendingTitle, setPendingTitle] = useState('');
  const [pendingAmount, setPendingAmount] = useState('');
  const [pendingType, setPendingType] = useState<'expense' | 'income'>('expense');
  const [pendingCategory, setPendingCategory] = useState('Moradia');
  const [pendingDueDate, setPendingDueDate] = useState('10');

  // Utility Bill Confirmation State
  const [confirmingBill, setConfirmingBill] = useState<FixedBill | null>(null);
  const [confirmedAmount, setConfirmedAmount] = useState<string>('');

  // 1. Pending Fixed Bills
  const pendingBills = data.fixedBills.filter((b) => !b.isPaid);

  // 2. Check if Food Voucher (VA/VR) has been confirmed this month
  const hasFoodVoucherThisMonth = data.transactions.some(
    (t) =>
      t.type === 'income' &&
      t.category.toLowerCase().includes('vale') &&
      t.date.startsWith(currentMonthStr)
  );
  const foodVoucherAmount = data.settings.foodVoucher || 800;

  // 3. Check if Salary has been confirmed this month
  const hasSalaryThisMonth = data.transactions.some(
    (t) =>
      t.type === 'income' &&
      (t.category.toLowerCase().includes('salário') || t.description.toLowerCase().includes('salário')) &&
      t.date.startsWith(currentMonthStr)
  );
  const salaryAmount = data.settings.salary || 5000;

  // 4. Check Special Rules (Tia Carmen / Animais / etc)
  const specialRules = data.specialRules || [];

  // Total pending count
  const pendingCount =
    pendingBills.length +
    (!hasFoodVoucherThisMonth && foodVoucherAmount > 0 ? 1 : 0) +
    (!hasSalaryThisMonth && salaryAmount > 0 ? 1 : 0);

  const openConfirmModal = (bill: FixedBill) => {
    setConfirmingBill(bill);
    const utilAvg = FinancialEngine.calculateUtilityAverage(data.transactions, bill.title);
    const suggestedValue = utilAvg.average > 0 ? utilAvg.average : bill.amount;
    setConfirmedAmount(suggestedValue.toString());
  };

  const handleExecuteBillPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmingBill) return;

    const exactPaidAmount = parseFloat(confirmedAmount.replace(',', '.')) || confirmingBill.amount;

    // Mark bill as paid
    onToggleBillPaid(confirmingBill.id);

    // Also auto-add to transaction log for real balance impact
    const newTx: Transaction = {
      id: `tx-confirmed-${Date.now()}`,
      type: 'expense',
      amount: exactPaidAmount,
      description: `Pagamento: ${confirmingBill.title}`,
      date: new Date().toISOString().split('T')[0],
      category: confirmingBill.category,
      isRecurring: true,
      paymentMethod: 'PIX',
      notes: `Confirmado via Central de Pendências (Fatura real: R$ ${exactPaidAmount.toFixed(2)})`,
      createdAt: new Date().toISOString(),
    };
    onAddTransaction(newTx);

    // Update bill amount if onUpdateFixedBill is provided to adjust future averages
    if (onUpdateFixedBill) {
      const utilAvg = FinancialEngine.calculateUtilityAverage([...data.transactions, newTx], confirmingBill.title);
      const updatedAvg = utilAvg.average > 0 ? utilAvg.average : exactPaidAmount;
      onUpdateFixedBill({
        ...confirmingBill,
        amount: updatedAvg,
      });
    }

    setConfirmingBill(null);
  };


  const handleConfirmFoodVoucher = () => {
    const newTx: Transaction = {
      id: `tx-va-${Date.now()}`,
      type: 'income',
      amount: foodVoucherAmount,
      description: 'Recebimento Vale Alimentação (VA/VR)',
      date: new Date().toISOString().split('T')[0],
      category: 'Vale Alimentação / VR',
      isRecurring: true,
      paymentMethod: 'Outro',
      notes: 'Creditado no último dia do mês - Confirmado',
      createdAt: new Date().toISOString(),
    };
    onAddTransaction(newTx);
  };

  const handleConfirmSalary = () => {
    const newTx: Transaction = {
      id: `tx-sal-${Date.now()}`,
      type: 'income',
      amount: salaryAmount,
      description: 'Recebimento Salário Líquido',
      date: new Date().toISOString().split('T')[0],
      category: 'Salário Líquido',
      isRecurring: true,
      paymentMethod: 'TED',
      notes: 'Creditado em conta corrente - Confirmado',
      createdAt: new Date().toISOString(),
    };
    onAddTransaction(newTx);
  };

  const handleCreatePendingBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingTitle || !pendingAmount || !onAddFixedBill) return;

    const newBill: FixedBill = {
      id: `bill-pending-${Date.now()}`,
      title: pendingTitle,
      amount: parseFloat(pendingAmount) || 100,
      dueDateDay: parseInt(pendingDueDate) || 10,
      category: pendingCategory,
      isPaid: false,
      notes: 'Lançamento pendente agendado manualmente',
    };

    onAddFixedBill(newBill);
    setShowAddPendingModal(false);
    setPendingTitle('');
    setPendingAmount('');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>Central de Confirmação e Pendências</span>
              {pendingCount > 0 ? (
                <span className="px-2 py-0.5 text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full font-bold">
                  {pendingCount} PENDENTE(S)
                </span>
              ) : (
                <span className="px-2 py-0.5 text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full font-bold">
                  TUDO EM DIA
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              Confirme despesas e recebimentos automáticos ou manuais para não esquecer nada no mês
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddPendingModal(!showAddPendingModal)}
          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition-all shrink-0"
        >
          <Plus className="w-3.5 h-3.5 text-indigo-400" />
          <span>Agendar Lançamento Pendente</span>
        </button>
      </div>

      {/* Quick Add Modal/Form */}
      {showAddPendingModal && (
        <form
          onSubmit={handleCreatePendingBill}
          className="p-4 bg-slate-950 border border-indigo-500/40 rounded-xl space-y-3 text-xs"
        >
          <div className="font-bold text-indigo-300 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span>Agendar Novo Lançamento para Confirmação do Mês</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-slate-400 mb-1">Título do Lançamento</label>
              <input
                type="text"
                value={pendingTitle}
                onChange={(e) => setPendingTitle(e.target.value)}
                placeholder="Ex: Conta de Luz / PIX Tia Carmen"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Valor (R$)</label>
              <input
                type="number"
                step="0.01"
                value={pendingAmount}
                onChange={(e) => setPendingAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white font-bold focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Dia de Vencimento</label>
              <input
                type="number"
                min="1"
                max="31"
                value={pendingDueDate}
                onChange={(e) => setPendingDueDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-indigo-500 font-bold"
                required
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Categoria</label>
              <select
                value={pendingCategory}
                onChange={(e) => setPendingCategory(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Moradia">Moradia</option>
                <option value="Alimentação">Alimentação</option>
                <option value="Tia Carmen">Tia Carmen</option>
                <option value="Animais">Animais</option>
                <option value="Transporte">Transporte</option>
                <option value="Saúde">Saúde</option>
                <option value="Outros">Outros</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddPendingModal(false)}
              className="px-3 py-1.5 bg-slate-800 text-slate-400 hover:text-white rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shadow-md"
            >
              Salvar Pendência
            </button>
          </div>
        </form>
      )}

      {/* Pending Items Grid */}
      {pendingCount === 0 ? (
        <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-xl text-center space-y-1">
          <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
          <span className="text-xs font-bold text-emerald-200 block">
            Nenhuma pendência ou despesa aguardando confirmação no momento!
          </span>
          <p className="text-[11px] text-slate-400">
            Todos os seus lançamentos fixos, recebimento de vale alimentação e salário já foram confirmados este mês.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* 1. Pending Food Voucher */}
          {!hasFoodVoucherThisMonth && foodVoucherAmount > 0 && (
            <div className="p-3.5 bg-indigo-950/40 border border-indigo-500/40 rounded-xl space-y-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] uppercase font-bold text-indigo-300 bg-indigo-500/20 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <Utensils className="w-3 h-3 text-amber-400" /> Vale Alimentação (VA)
                  </span>
                  <span className="text-[10px] text-amber-400 font-bold">Último dia do mês</span>
                </div>
                <span className="font-bold text-white text-sm block">
                  R$ {foodVoucherAmount.toLocaleString('pt-BR')} (Entrada Recorrente)
                </span>
                <p className="text-[11px] text-slate-400 mt-1">
                  📅 Programado para cair no último dia útil do mês. Confirme quando o saldo entrar.
                </p>
              </div>

              <button
                onClick={handleConfirmFoodVoucher}
                className="mt-2 w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow-md flex items-center justify-center gap-1.5 transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Confirmar Recebimento do Vale</span>
              </button>
            </div>
          )}

          {/* 2. Pending Salary */}
          {!hasSalaryThisMonth && salaryAmount > 0 && (
            <div className="p-3.5 bg-indigo-950/40 border border-indigo-500/40 rounded-xl space-y-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] uppercase font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <Briefcase className="w-3 h-3 text-emerald-400" /> Salário Mensal
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold">
                    Dia {data.settings.salaryPayDay || 5}
                  </span>
                </div>
                <span className="font-bold text-white text-sm block">
                  R$ {salaryAmount.toLocaleString('pt-BR')} (Entrada)
                </span>
                <p className="text-[11px] text-slate-400 mt-1">
                  💼 Crédito em conta corrente do trabalho.
                </p>
              </div>

              <button
                onClick={handleConfirmSalary}
                className="mt-2 w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow-md flex items-center justify-center gap-1.5 transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Confirmar Salário Creditado</span>
              </button>
            </div>
          )}

          {/* 3. Pending Fixed Bills */}
          {pendingBills.map((bill) => {
            const isOverdue = bill.dueDateDay < currentDay;

            return (
              <div
                key={bill.id}
                className={`p-3.5 rounded-xl border space-y-2 flex flex-col justify-between ${
                  isOverdue
                    ? 'bg-rose-950/30 border-rose-500/40'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] uppercase font-bold text-slate-300 bg-slate-800 px-2 py-0.5 rounded-md">
                      {bill.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold ${
                        isOverdue ? 'text-rose-400' : 'text-slate-400'
                      }`}
                    >
                      {isOverdue ? '⚠️ Vencido' : `Vence Dia ${bill.dueDateDay}`}
                    </span>
                  </div>
                  <span className="font-bold text-white text-sm block">{bill.title}</span>
                  <span className="text-xs font-extrabold text-rose-300 block">
                    R$ {bill.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <button
                  onClick={() => openConfirmModal(bill)}
                  className="mt-2 w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow-md flex items-center justify-center gap-1.5 transition-all"
                >
                  <Check className="w-4 h-4" />
                  <span>Confirmar Pagamento Realizado</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal para Confirmar Valor Exato e Atualizar Média de Energia / Água / Contas */}
      {confirmingBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-indigo-500/50 rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
            <button
              type="button"
              onClick={() => setConfirmingBill(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0">
                <Zap className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Confirmar Pagamento de Fatura</h3>
                <p className="text-xs text-slate-400">{confirmingBill.title} (Vencimento Dia {confirmingBill.dueDateDay})</p>
              </div>
            </div>

            {/* Historical Average Info Card */}
            {(() => {
              const utilAvg = FinancialEngine.calculateUtilityAverage(data.transactions, confirmingBill.title);
              return utilAvg.count > 0 ? (
                <div className="p-3 bg-amber-950/40 border border-amber-500/40 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Média dos Meses Anteriores: R$ {utilAvg.average.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Calculada com base nos últimos {utilAvg.count} lançamento(s) de {confirmingBill.title}. O aplicativo ajusta a previsão dos próximos meses automaticamente com o valor que você confirmar agora.
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-indigo-950/40 border border-indigo-500/30 rounded-xl text-xs text-indigo-200">
                  💡 A IA acompanhará o histórico desta conta para calcular sua média e previsão mensal previsível nos próximos meses.
                </div>
              );
            })()}

            <form onSubmit={handleExecuteBillPayment} className="space-y-4 text-xs pt-1">
              <div>
                <label className="block text-slate-200 font-bold mb-1.5 text-xs">
                  Qual foi o valor exato pago na fatura deste mês? (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={confirmedAmount}
                  onChange={(e) => setConfirmedAmount(e.target.value)}
                  placeholder="0,00"
                  className="w-full text-xl font-bold px-4 py-3 bg-slate-950 border border-indigo-500/50 rounded-xl text-emerald-400 focus:outline-none focus:border-emerald-400"
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmingBill(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Confirmar Valor Real Pago</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Special Agreements Banner */}
      {specialRules.length > 0 && (
        <div className="p-3 bg-indigo-950/30 border border-indigo-500/20 rounded-xl flex items-center justify-between text-xs text-indigo-200">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Divisão com Terceiros Ativa:</strong> A IA monitora automaticamente os gastos atribuídos a {specialRules.map(r => r.otherPartyName).join(', ')}.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
