import React, { useState } from 'react';
import { Calendar, AlertCircle, CheckCircle2, Tv, Wifi, Zap, Droplet, ShieldAlert, Pencil, Trash2, Plus, X } from 'lucide-react';
import { FixedBill, SubscriptionItem, CreditCard } from '../types/finance';

interface SubscriptionsAndBillsViewProps {
  cards: CreditCard[];
  fixedBills: FixedBill[];
  subscriptions: SubscriptionItem[];
  onToggleBillPaid: (id: string) => void;
  onAddFixedBill?: (bill: FixedBill) => void;
  onUpdateFixedBill?: (bill: FixedBill) => void;
  onDeleteFixedBill?: (billId: string) => void;
  onAddSubscription?: (sub: SubscriptionItem) => void;
  onUpdateSubscription?: (sub: SubscriptionItem) => void;
  onDeleteSubscription?: (subId: string) => void;
}

export const SubscriptionsAndBillsView: React.FC<SubscriptionsAndBillsViewProps> = ({
  cards,
  fixedBills,
  subscriptions,
  onToggleBillPaid,
  onAddFixedBill,
  onUpdateFixedBill,
  onDeleteFixedBill,
  onAddSubscription,
  onUpdateSubscription,
  onDeleteSubscription,
}) => {
  const currentDay = new Date().getDate();
  const totalBillsAmount = fixedBills.reduce((sum, b) => sum + b.amount, 0);
  const totalSubsCost = subscriptions.filter((s) => s.active).reduce((sum, s) => sum + s.monthlyCost, 0);

  const [editingBill, setEditingBill] = useState<FixedBill | null>(null);
  const [showAddBillModal, setShowAddBillModal] = useState(false);

  // New bill state
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newDueDate, setNewDueDate] = useState('10');
  const [newCategory, setNewCategory] = useState('Moradia');
  const [newLinkedCardId, setNewLinkedCardId] = useState('');

  // Subscription Edit / Create state
  const [editingSub, setEditingSub] = useState<SubscriptionItem | null>(null);
  const [showAddSubModal, setShowAddSubModal] = useState(false);
  const [subName, setSubName] = useState('');
  const [subCost, setSubCost] = useState('');
  const [subRenewalDay, setSubRenewalDay] = useState('5');
  const [subCategory, setSubCategory] = useState('Assinaturas');
  const [subLinkedCardId, setSubLinkedCardId] = useState('');

  const handleCreateBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newAmount || !onAddFixedBill) return;

    const bill: FixedBill = {
      id: `bill-${Date.now()}`,
      title: newTitle,
      amount: parseFloat(newAmount) || 100,
      dueDateDay: parseInt(newDueDate) || 10,
      category: newCategory,
      isPaid: false,
      linkedCardId: newLinkedCardId || undefined,
    };

    onAddFixedBill(bill);
    setShowAddBillModal(false);
    setNewTitle('');
    setNewAmount('');
  };

  const handleSaveEditedBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBill || !onUpdateFixedBill) return;
    onUpdateFixedBill(editingBill);
    setEditingBill(null);
  };

  const handleCreateSub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName || !subCost || !onAddSubscription) return;

    const sub: SubscriptionItem = {
      id: `sub-${Date.now()}`,
      name: subName,
      monthlyCost: parseFloat(subCost) || 0,
      renewalDay: parseInt(subRenewalDay) || 5,
      isAutoDetected: false,
      category: subCategory,
      active: true,
      linkedCardId: subLinkedCardId || undefined,
    };

    onAddSubscription(sub);
    setShowAddSubModal(false);
    setSubName('');
    setSubCost('');
  };

  const handleSaveEditedSub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSub || !onUpdateSubscription) return;
    onUpdateSubscription(editingSub);
    setEditingSub(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-white">Contas Fixas & Assinaturas Digitais</h2>
          <p className="text-xs text-slate-400">
            Acompanhe e edite lançamentos de fluxo de caixa recorrente (aluguel, luz, internet)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Mensal Recorrente</span>
            <span className="text-sm font-extrabold text-rose-400">
              R$ {(totalBillsAmount + totalSubsCost).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          {onAddFixedBill && (
            <button
              onClick={() => setShowAddBillModal(true)}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Nova Conta Fixa</span>
            </button>
          )}
        </div>
      </div>

      {/* Contas Fixas Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
        <h3 className="text-base font-bold text-white">Contas Fixas do Mês</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {fixedBills.map((bill) => {
            const isNearDue = bill.dueDateDay >= currentDay && bill.dueDateDay <= currentDay + 5 && !bill.isPaid;
            const isOverdue = bill.dueDateDay < currentDay && !bill.isPaid;

            return (
              <div
                key={bill.id}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                  bill.isPaid
                    ? 'bg-slate-950/60 border-slate-800/80 opacity-70'
                    : isOverdue
                    ? 'bg-rose-950/30 border-rose-800'
                    : isNearDue
                    ? 'bg-amber-950/30 border-amber-800'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-white">{bill.title}</span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          bill.isPaid
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : isOverdue
                            ? 'bg-rose-500/20 text-rose-400'
                            : isNearDue
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {bill.isPaid
                          ? 'PAGO'
                          : isOverdue
                          ? 'VENCIDO'
                          : isNearDue
                          ? 'VENCE EM BREVE'
                          : `VENCE DIA ${bill.dueDateDay}`}
                      </span>
                      <button
                        onClick={() => setEditingBill({ ...bill })}
                        className="p-1 text-slate-400 hover:text-indigo-300 hover:bg-slate-800 rounded transition-all"
                        title="Editar Conta"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {onDeleteFixedBill && (
                        <button
                          onClick={() => onDeleteFixedBill(bill.id)}
                          className="p-1 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-all"
                          title="Excluir Conta"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="text-lg font-bold text-white my-1">
                    R$ {bill.amount.toFixed(2)}
                  </div>
                  <span className="text-[11px] text-slate-400 block">{bill.category}</span>
                </div>

                <button
                  onClick={() => onToggleBillPaid(bill.id)}
                  className={`w-full mt-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    bill.isPaid
                      ? 'bg-slate-800 text-slate-400 hover:text-white'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{bill.isPaid ? 'Marcar como Não Pago' : 'Marcar como Pago'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Assinaturas Digitais Detectadas */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">Assinaturas e Serviços Recorrentes</h3>
            <p className="text-xs text-slate-400">
              Serviços recorrentes (Streaming, Sofware, Academias, Clubes de Vantagem)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Total: R$ {totalSubsCost.toFixed(2)}/mês
            </span>
            {onAddSubscription && (
              <button
                onClick={() => setShowAddSubModal(true)}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nova Assinatura</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subscriptions.map((sub) => (
            <div
              key={sub.id}
              className={`p-4 rounded-xl bg-slate-950 border transition-all flex flex-col justify-between ${
                sub.active ? 'border-slate-800' : 'border-slate-800/40 opacity-50'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-sm shrink-0">
                    <Tv className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{sub.name}</h4>
                    <span className="text-[11px] text-slate-400 block">Renova dia {sub.renewalDay}</span>
                    <span className="text-[10px] text-indigo-300 font-medium">{sub.category}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEditingSub({ ...sub })}
                    className="p-1.5 text-slate-400 hover:text-indigo-300 hover:bg-slate-800 rounded-lg transition-all"
                    title="Editar Assinatura"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  {onDeleteSubscription && (
                    <button
                      onClick={() => onDeleteSubscription(sub.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                      title="Excluir Assinatura"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-900 flex items-center justify-between">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${sub.active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
                  {sub.active ? 'ATIVO' : 'PAUSADO'}
                </span>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-white">
                    R$ {sub.monthlyCost.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-slate-500 inline ml-1">/mês</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Bill Modal */}
      {showAddBillModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Cadastrar Conta Fixa</h3>
              <button
                onClick={() => setShowAddBillModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateBill} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Título da Conta</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Aluguel, Luz, Internet..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Valor Mensal (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="250.00"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Dia Vencimento</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Categoria</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                >
                  <option value="Moradia">Moradia</option>
                  <option value="Contas de Casa">Contas de Casa</option>
                  <option value="Serviços">Serviços</option>
                  <option value="Educação">Educação</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddBillModal(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl"
                >
                  Cadastrar Conta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Bill Modal */}
      {editingBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Editar Conta Fixa</h3>
              <button
                onClick={() => setEditingBill(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEditedBill} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Título da Conta</label>
                <input
                  type="text"
                  required
                  value={editingBill.title}
                  onChange={(e) => setEditingBill({ ...editingBill, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Valor Mensal (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingBill.amount}
                    onChange={(e) => setEditingBill({ ...editingBill, amount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Dia Vencimento</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    required
                    value={editingBill.dueDateDay}
                    onChange={(e) => setEditingBill({ ...editingBill, dueDateDay: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Categoria</label>
                <select
                  value={editingBill.category}
                  onChange={(e) => setEditingBill({ ...editingBill, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                >
                  <option value="Moradia">Moradia</option>
                  <option value="Contas de Casa">Contas de Casa</option>
                  <option value="Serviços">Serviços</option>
                  <option value="Educação">Educação</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBill(null)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                >
                  Atualizar Conta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Subscription Modal */}
      {showAddSubModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Cadastrar Assinatura / Serviço</h3>
              <button
                onClick={() => setShowAddSubModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateSub} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nome do Serviço</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Netflix, Spotify, Amazon Prime, ChatGPT..."
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Custo Mensal (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="55.90"
                    value={subCost}
                    onChange={(e) => setSubCost(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Dia de Renovação</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    required
                    value={subRenewalDay}
                    onChange={(e) => setSubRenewalDay(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Categoria</label>
                <select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                >
                  <option value="Assinaturas">Assinaturas / Streaming</option>
                  <option value="Serviços">Serviços / Software</option>
                  <option value="Saúde">Saúde / Academia</option>
                  <option value="Educação">Educação / Cursos</option>
                  <option value="Lazer">Lazer / Jogos</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSubModal(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl"
                >
                  Salvar Assinatura
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Subscription Modal */}
      {editingSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Editar Assinatura / Serviço</h3>
              <button
                onClick={() => setEditingSub(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEditedSub} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nome do Serviço</label>
                <input
                  type="text"
                  required
                  value={editingSub.name}
                  onChange={(e) => setEditingSub({ ...editingSub, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Custo Mensal (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingSub.monthlyCost}
                    onChange={(e) => setEditingSub({ ...editingSub, monthlyCost: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Dia Renovação</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    required
                    value={editingSub.renewalDay}
                    onChange={(e) => setEditingSub({ ...editingSub, renewalDay: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Categoria</label>
                <select
                  value={editingSub.category}
                  onChange={(e) => setEditingSub({ ...editingSub, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                >
                  <option value="Assinaturas">Assinaturas / Streaming</option>
                  <option value="Serviços">Serviços / Software</option>
                  <option value="Saúde">Saúde / Academia</option>
                  <option value="Educação">Educação / Cursos</option>
                  <option value="Lazer">Lazer / Jogos</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>
              <div>
                <label className="flex items-center gap-2 text-slate-300 font-semibold cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={editingSub.active}
                    onChange={(e) => setEditingSub({ ...editingSub, active: e.target.checked })}
                    className="w-4 h-4 rounded text-indigo-600"
                  />
                  <span>Assinatura Ativa</span>
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingSub(null)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                >
                  Atualizar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

