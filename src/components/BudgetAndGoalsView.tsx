import React, { useState } from 'react';
import { Target, PieChart, Plus, CheckCircle2, Calendar, TrendingUp, Edit3, Trash2, DollarSign, RotateCcw } from 'lucide-react';
import { Budget, Goal, Transaction } from '../types/finance';

interface BudgetAndGoalsViewProps {
  budgets: Budget[];
  goals: Goal[];
  transactions: Transaction[];
  onAddGoal: (goal: Goal) => void;
  onUpdateGoal: (goal: Goal) => void;
  onDeleteGoal: (goalId: string) => void;
  onUpdateBudget: (budget: Budget) => void;
}

export const BudgetAndGoalsView: React.FC<BudgetAndGoalsViewProps> = ({
  budgets,
  goals,
  transactions,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onUpdateBudget,
}) => {
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('');
  const [goalDate, setGoalDate] = useState('');
  const [goalMonthly, setGoalMonthly] = useState('');

  // Quick Deposit State
  const [depositGoal, setDepositGoal] = useState<Goal | null>(null);
  const [depositAmount, setDepositAmount] = useState('');

  const currentMonthPrefix = new Date().toISOString().slice(0, 7);
  const currentMonthTxs = transactions.filter(
    (t) => t.type === 'expense' && t.date.startsWith(currentMonthPrefix)
  );

  const handleOpenAddGoal = () => {
    setEditingGoal(null);
    setGoalTitle('');
    setGoalTarget('');
    setGoalCurrent('');
    setGoalDate('');
    setGoalMonthly('');
    setShowGoalModal(true);
  };

  const handleOpenEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setGoalTitle(goal.title);
    setGoalTarget(goal.targetAmount.toString());
    setGoalCurrent(goal.currentAmount.toString());
    setGoalDate(goal.targetDate || '');
    setGoalMonthly(goal.monthlyContributionTarget.toString());
    setShowGoalModal(true);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle || !goalTarget) return;

    if (editingGoal) {
      const updatedGoal: Goal = {
        ...editingGoal,
        title: goalTitle,
        targetAmount: parseFloat(goalTarget) || 0,
        currentAmount: parseFloat(goalCurrent) || 0,
        targetDate: goalDate || '2026-12-31',
        monthlyContributionTarget: parseFloat(goalMonthly) || 500,
      };
      onUpdateGoal(updatedGoal);
    } else {
      const newGoal: Goal = {
        id: `goal-${Date.now()}`,
        title: goalTitle,
        targetAmount: parseFloat(goalTarget) || 0,
        currentAmount: parseFloat(goalCurrent) || 0,
        category: 'Geral',
        targetDate: goalDate || '2026-12-31',
        monthlyContributionTarget: parseFloat(goalMonthly) || 500,
      };
      onAddGoal(newGoal);
    }

    setShowGoalModal(false);
    setEditingGoal(null);
  };

  const handleConfirmDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositGoal || !depositAmount) return;

    const val = parseFloat(depositAmount) || 0;
    if (val > 0) {
      const updatedGoal: Goal = {
        ...depositGoal,
        currentAmount: depositGoal.currentAmount + val,
      };
      onUpdateGoal(updatedGoal);
    }
    setDepositGoal(null);
    setDepositAmount('');
  };

  const handleDeleteAllGoals = () => {
    if (confirm('Deseja realmente excluir TODAS as metas preenchidas e começar do zero?')) {
      goals.forEach((g) => onDeleteGoal(g.id));
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-white">Orçamento por Categoria & Metas</h2>
          <p className="text-xs text-slate-400">
            Acompanhe a aderência ao orçamento mensal, edite metas e acompanhe a previsão de conclusão
          </p>
        </div>

        <div className="flex items-center gap-2">
          {goals.length > 0 && (
            <button
              onClick={handleDeleteAllGoals}
              className="px-3 py-2 bg-slate-800 hover:bg-rose-900/50 text-rose-300 font-semibold text-xs rounded-xl flex items-center gap-1 border border-slate-700 transition-all"
              title="Excluir todas as metas"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar Metas</span>
            </button>
          )}

          <button
            onClick={handleOpenAddGoal}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-emerald-600/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Criar Nova Meta</span>
          </button>
        </div>
      </div>

      {/* Orçamentos por Categoria */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
        <h3 className="text-base font-bold text-white">Orçamento Mensal por Categoria</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((b) => {
            const spent = currentMonthTxs
              .filter((t) => t.category.toLowerCase() === b.category.toLowerCase())
              .reduce((sum, t) => sum + t.amount, 0);

            const remaining = b.monthlyLimit - spent;
            const usagePercent = Math.round((spent / b.monthlyLimit) * 100);

            return (
              <div
                key={b.category}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">{b.category}</span>
                  <span className="text-slate-400">
                    Limite: <strong>R$ {b.monthlyLimit}</strong>
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    Gasto: R$ {spent.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                  <span
                    className={`font-bold ${
                      remaining >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {remaining >= 0 ? `Restam R$ ${remaining.toFixed(2)}` : `Excedido em R$ ${Math.abs(remaining).toFixed(2)}`}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-full transition-all duration-500 ${
                      usagePercent > 100
                        ? 'bg-rose-500'
                        : usagePercent > 80
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, usagePercent)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Metas Financeiras */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Metas Financeiras & Previsão de Conclusão</h3>
          <span className="text-xs text-slate-400">{goals.length} meta(s) cadastradas</span>
        </div>

        {goals.length === 0 ? (
          <div className="text-center py-10 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
            <Target className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-xs text-slate-400">Nenhuma meta cadastrada no momento.</p>
            <button
              onClick={handleOpenAddGoal}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl"
            >
              + Criar Minha Primeira Meta
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {goals.map((goal) => {
              const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
              const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
              const monthsNeeded = goal.monthlyContributionTarget > 0 ? Math.ceil(remaining / goal.monthlyContributionTarget) : 0;

              return (
                <div
                  key={goal.id}
                  className="p-5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-3 relative group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-bold text-white">{goal.title}</h4>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          {pct}%
                        </span>
                        
                        {/* Action Buttons: Edit & Delete */}
                        <button
                          onClick={() => handleOpenEditGoal(goal)}
                          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg transition-colors"
                          title="Editar Meta"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Excluir a meta "${goal.title}"?`)) {
                              onDeleteGoal(goal.id);
                            }
                          }}
                          className="p-1.5 bg-slate-900 hover:bg-rose-950 text-rose-400 rounded-lg transition-colors"
                          title="Excluir Meta"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1 text-xs text-slate-300">
                      <div className="flex justify-between">
                        <span>Meta Total:</span>
                        <strong className="text-white">
                          R$ {goal.targetAmount.toLocaleString('pt-BR')}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Atual Salvo:</span>
                        <strong className="text-emerald-400">
                          R$ {goal.currentAmount.toLocaleString('pt-BR')}
                        </strong>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800 my-3">
                      <div
                        className="bg-emerald-500 h-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-900">
                    <div className="text-[11px] text-indigo-300 flex-1">
                      🗓️ {monthsNeeded > 0 ? `~${monthsNeeded} meses p/ atingir (R$ ${goal.monthlyContributionTarget}/mês)` : 'Meta Concluída!'}
                    </div>

                    <button
                      onClick={() => {
                        setDepositGoal(goal);
                        setDepositAmount('');
                      }}
                      className="px-2.5 py-1.5 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/30 text-emerald-300 font-bold text-[11px] rounded-lg flex items-center gap-1 transition-all"
                    >
                      <DollarSign className="w-3 h-3" />
                      <span>Aportar</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Goal Modal (Add / Edit) */}
      {showGoalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">
              {editingGoal ? 'Editar Meta Financeira' : 'Criar Nova Meta Financeira'}
            </h3>
            <form onSubmit={handleSaveGoal} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Título da Meta</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Reserva de Emergência, Viagem..."
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Valor Alvo (R$)</label>
                  <input
                    type="number"
                    required
                    placeholder="20000"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Valor Atual Salvo (R$)</label>
                  <input
                    type="number"
                    placeholder="5000"
                    value={goalCurrent}
                    onChange={(e) => setGoalCurrent(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Aporte Mensal Alvo (R$)</label>
                <input
                  type="number"
                  placeholder="800"
                  value={goalMonthly}
                  onChange={(e) => setGoalMonthly(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGoalModal(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                >
                  {editingGoal ? 'Atualizar Meta' : 'Salvar Meta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Deposit Modal */}
      {depositGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-sm w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">
              Aportar na Meta: {depositGoal.title}
            </h3>
            <p className="text-xs text-slate-400">
              Digite o valor que você acabou de poupar ou transferir para esta meta.
            </p>
            <form onSubmit={handleConfirmDeposit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Valor do Aporte (R$)</label>
                <input
                  type="number"
                  required
                  autoFocus
                  placeholder="Ex: 500"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDepositGoal(null)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                >
                  Confirmar Aporte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

