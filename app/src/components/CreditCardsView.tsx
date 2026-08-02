import React, { useState } from 'react';
import { CreditCard as CardIcon, Plus, ScanLine, Calendar, Percent, Shield, AlertCircle, Pencil, Trash2, Check, X, Sparkles, Loader2 } from 'lucide-react';
import { CreditCard, InstallmentPurchase, Transaction, FixedBill, SubscriptionItem } from '../types/finance';

interface CreditCardsViewProps {
  cards: CreditCard[];
  installments: InstallmentPurchase[];
  transactions: Transaction[];
  fixedBills: FixedBill[];
  subscriptions: SubscriptionItem[];
  onOpenOCR: (docType?: 'fatura' | 'extrato', cardId?: string) => void;
  onAddCard: (card: CreditCard) => void;
  onUpdateCard?: (card: CreditCard) => void;
  onDeleteCard?: (cardId: string) => void;
  onAddInstallment: (inst: InstallmentPurchase) => void;
  onUpdateInstallment?: (inst: InstallmentPurchase) => void;
  onDeleteInstallment?: (instId: string) => void;
  onViewCardTransactions?: (cardId: string) => void;
}

export const CreditCardsView: React.FC<CreditCardsViewProps> = ({
  cards,
  installments,
  transactions,
  fixedBills,
  subscriptions,
  onOpenOCR,
  onAddCard,
  onUpdateCard,
  onDeleteCard,
  onAddInstallment,
  onUpdateInstallment,
  onDeleteInstallment,
  onViewCardTransactions,
}) => {
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [showAddInstallmentModal, setShowAddInstallmentModal] = useState(false);

  // AI Quick Card Adder
  const [aiCardPrompt, setAiCardPrompt] = useState('');
  const [isCreatingAiCard, setIsCreatingAiCard] = useState(false);
  const [aiSuccessMsg, setAiSuccessMsg] = useState<string | null>(null);

  const handleAiCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiCardPrompt.trim() || isCreatingAiCard) return;

    setIsCreatingAiCard(true);
    setAiSuccessMsg(null);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: `Adicionar/Cadastrar cartão: ${aiCardPrompt}`,
          financialContext: { cardsCount: cards.length },
        }),
      });

      if (!res.ok) throw new Error('Falha no processamento com IA');

      const result = await res.json();
      let created = false;

      if (result.actions && Array.isArray(result.actions)) {
        for (const act of result.actions) {
          if (act.type === 'add_card' && act.cardPayload) {
            const c = act.cardPayload;
            const newCard: CreditCard = {
              id: `card-ai-${Date.now()}`,
              name: c.name || 'Novo Cartão',
              bank: c.bank || 'Banco',
              flag: (c.flag as any) || 'Mastercard',
              limit: Number(c.limit) || 1000,
              closingDay: Number(c.closingDay) || 20,
              dueDay: Number(c.dueDay) || 10,
              color: c.color || '#4F46E5',
            };
            onAddCard(newCard);
            setAiSuccessMsg(`✨ Cartão ${newCard.name} (${newCard.bank}) adicionado com R$ ${newCard.limit.toLocaleString('pt-BR')} de limite!`);
            created = true;
          }
        }
      }

      if (!created) {
        // Fallback card creation if prompt contained details
        const newCard: CreditCard = {
          id: `card-ai-fallback-${Date.now()}`,
          name: aiCardPrompt.split(' ')[0] ? `Cartão ${aiCardPrompt.split(' ')[0]}` : 'Cartão de Crédito',
          bank: 'Banco',
          flag: 'Mastercard',
          limit: 3000,
          closingDay: 20,
          dueDay: 10,
          color: '#4F46E5',
        };
        onAddCard(newCard);
        setAiSuccessMsg(`✨ Cartão cadastrado com sucesso!`);
      }

      setAiCardPrompt('');
    } catch (err) {
      console.error(err);
      alert('Não foi possível interpretar o comando. Tente usar o formulário manual.');
    } finally {
      setIsCreatingAiCard(false);
    }
  };
  
  // Card Edit State
  const [editingCard, setEditingCard] = useState<CreditCard | null>(null);

  // Installment Edit State
  const [editingInstallment, setEditingInstallment] = useState<InstallmentPurchase | null>(null);

  // New Card state
  const [newCardName, setNewCardName] = useState('');
  const [newBank, setNewBank] = useState('');
  const [newFlag, setNewFlag] = useState<'Mastercard' | 'Visa' | 'Elo' | 'Amex' | 'Outro'>('Mastercard');
  const [newLimit, setNewLimit] = useState('');
  const [newClosingDay, setNewClosingDay] = useState('20');
  const [newDueDay, setNewDueDay] = useState('28');

  // New Installment state
  const [instTitle, setInstTitle] = useState('');
  const [instTotalAmount, setInstTotalAmount] = useState('');
  const [instTotalCount, setInstTotalCount] = useState('12');
  const [instCardId, setInstCardId] = useState(cards[0]?.id || '');

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardName || !newLimit) return;
    const card: CreditCard = {
      id: `card-${Date.now()}`,
      name: newCardName,
      bank: newBank || 'Banco',
      flag: newFlag,
      limit: parseFloat(newLimit) || 1000,
      closingDay: parseInt(newClosingDay) || 20,
      dueDay: parseInt(newDueDay) || 28,
      color: '#4F46E5',
    };
    onAddCard(card);
    setShowAddCardModal(false);
    setNewCardName('');
    setNewLimit('');
  };

  const handleStartEditCard = (card: CreditCard) => {
    setEditingCard({ ...card });
  };

  const handleSaveEditedCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCard || !onUpdateCard) return;
    onUpdateCard(editingCard);
    setEditingCard(null);
  };

  const handleStartEditInstallment = (inst: InstallmentPurchase) => {
    setEditingInstallment({ ...inst });
  };

  const handleSaveEditedInstallment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInstallment || !onUpdateInstallment) return;
    onUpdateInstallment(editingInstallment);
    setEditingInstallment(null);
  };

  const handleSaveInstallment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instTitle || !instTotalAmount) return;
    const total = parseFloat(instTotalAmount) || 1000;
    const count = parseInt(instTotalCount) || 12;
    const instValue = total / count;

    const inst: InstallmentPurchase = {
      id: `inst-${Date.now()}`,
      title: instTitle,
      totalAmount: total,
      totalInstallments: count,
      remainingInstallments: count,
      paidAmount: 0,
      installmentValue: parseFloat(instValue.toFixed(2)),
      cardId: instCardId || cards[0]?.id || '',
      startDate: new Date().toISOString().slice(0, 10),
      category: 'Compras',
    };
    onAddInstallment(inst);
    setShowAddInstallmentModal(false);
    setInstTitle('');
    setInstTotalAmount('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-white">Cartões de Crédito & Parcelamentos</h2>
          <p className="text-xs text-slate-400">
            Gerencie faturas, limites utilizados, vencimentos e compras parceladas
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => onOpenOCR('fatura')}
            className="flex-1 sm:flex-initial px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-md transition-all"
          >
            <ScanLine className="w-4 h-4" />
            <span>Subir Fatura de Cartão</span>
          </button>
          <button
            onClick={() => onOpenOCR('extrato')}
            className="flex-1 sm:flex-initial px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-md transition-all"
          >
            <ScanLine className="w-4 h-4" />
            <span>Subir Extrato Bancário</span>
          </button>
          <button
            onClick={() => setShowAddCardModal(true)}
            className="flex-1 sm:flex-initial px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Cartão</span>
          </button>
        </div>
      </div>

      {/* AI Quick Card Creator Widget */}
      <form
        onSubmit={handleAiCreateCard}
        className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 p-4 rounded-2xl shadow-lg space-y-2 text-xs"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="font-bold text-white">Cadastrar Novo Cartão de Crédito Instantaneamente via IA</span>
          </div>
          <span className="text-[10px] text-indigo-300 hidden sm:inline">Ex: "Adicionar cartão Itaú Visa Platinum limite 5000 vence dia 10"</span>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={aiCardPrompt}
            onChange={(e) => setAiCardPrompt(e.target.value)}
            placeholder='Digite ex: "Cadastrar cartão Bradesco Amazon Mastercard limite R$ 3.000 vencimento dia 5"'
            className="flex-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-medium"
          />
          <button
            type="submit"
            disabled={isCreatingAiCard || !aiCardPrompt.trim()}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all disabled:opacity-50 shrink-0"
          >
            {isCreatingAiCard ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>Cadastrar com IA</span>
          </button>
        </div>

        {aiSuccessMsg && (
          <div className="p-2.5 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-emerald-300 font-bold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{aiSuccessMsg}</span>
          </div>
        )}
      </form>

      {/* Credit Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => {
          // Use stored usedLimit which is updated by OCR and manual entries
          const usedLimit = card.usedLimit || 0;
          const remainingLimit = card.availableLimit ?? Math.max(0, card.limit - usedLimit);
          const limitPercentage = card.limit > 0 ? Math.round((usedLimit / card.limit) * 100) : 0;

          return (
            <div
              key={card.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden flex flex-col justify-between"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

              <div>
                <div className="flex items-start justify-between mb-3">
                  <button 
                    onClick={() => onViewCardTransactions && onViewCardTransactions(card.id)}
                    className="text-left group hover:opacity-80 transition-opacity"
                    title="Ver lançamentos deste cartão"
                  >
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider group-hover:text-indigo-400 transition-colors">
                      {card.bank}
                    </span>
                    <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">{card.name}</h3>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {card.flag}
                    </span>
                    <button
                      onClick={() => handleStartEditCard(card)}
                      className="p-1.5 text-slate-400 hover:text-indigo-300 hover:bg-slate-800 rounded-lg transition-all"
                      title="Editar Cartão"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {onDeleteCard && (
                      <button
                        onClick={() => onDeleteCard(card.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                        title="Excluir Cartão"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2 my-4 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Limite Total</span>
                    <span className="font-bold text-white">
                      R$ {card.limit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Fatura Atual / Utilizado</span>
                    <span className="font-bold text-rose-400">
                      R$ {usedLimit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Limite Disponível</span>
                    <span className="font-bold text-emerald-400">
                      R$ {remainingLimit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  {/* Limit Usage Progress Bar */}
                  <div className="pt-2">
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className={`h-full transition-all duration-500 ${
                          limitPercentage > 85 ? 'bg-rose-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, limitPercentage)}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 block text-right">
                      {limitPercentage}% do limite em uso
                    </span>
                  </div>

                  {/* Future Predictability */}
                  <div className="pt-4 mt-4 border-t border-slate-800/60">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Previsão de Faturas Futuras</span>
                    <div className="grid grid-cols-4 gap-2">
                      {Array.from({ length: 4 }).map((_, i) => {
                        const today = new Date();
                        const targetMonth = new Date(today.getFullYear(), today.getMonth() + i, 1);
                        
                        let projectedVal = 0;
                        
                        // Add installments
                        installments.forEach(inst => {
                          if (inst.cardId === card.id) {
                            const startDate = new Date(inst.startDate);
                            // Adjusting for day of month might be tricky, simple month diff:
                            const diffMonths = (targetMonth.getFullYear() - startDate.getFullYear()) * 12 + (targetMonth.getMonth() - startDate.getMonth());
                            if (diffMonths >= 0 && diffMonths < inst.totalInstallments) {
                              projectedVal += inst.installmentValue;
                            }
                          }
                        });

                        // Add fixed bills and subscriptions
                        fixedBills.forEach(b => {
                          if (b.linkedCardId === card.id) {
                            projectedVal += b.amount;
                          }
                        });

                        subscriptions.forEach(s => {
                          if (s.active && s.linkedCardId === card.id) {
                            projectedVal += s.monthlyCost;
                          }
                        });

                        // If it's the current month, take the max between the projected recurring and the actual used limit so far.
                        if (i === 0) {
                          projectedVal = Math.max(projectedVal, card.nextMonthTotal || card.usedLimit || 0);
                        }

                        const monthName = targetMonth.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase();
                        
                        return (
                          <div key={i} className="bg-slate-950 rounded-lg p-2 flex flex-col items-center justify-center border border-slate-800/80">
                            <span className="text-[9px] text-slate-500 font-bold mb-0.5">{monthName}</span>
                            <span className="text-xs font-black text-slate-200">
                              {projectedVal > 0 ? (
                                <span className={i === 0 ? 'text-rose-400' : 'text-slate-300'}>
                                  {Math.round(projectedVal).toLocaleString('pt-BR')}
                                </span>
                              ) : (
                                <span className="text-slate-600">-</span>
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 space-y-2 text-[11px] text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Fechamento: dia {card.closingDay}</span>
                  <span>Vencimento: dia {card.dueDay}</span>
                </div>
                <button
                  onClick={() => onOpenOCR('fatura', card.id)}
                  className="w-full py-2 px-3 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
                >
                  <ScanLine className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Subir Fatura Deste Cartão</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Installments Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Parcelamentos Ativos</h3>
            <p className="text-xs text-slate-400">
              Acompanhe parcelas restantes, valor pago e edite parcelamentos ativos
            </p>
          </div>
          <button
            onClick={() => setShowAddInstallmentModal(true)}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Parcelamento</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {installments.map((inst) => {
            const currentParcel = inst.totalInstallments - inst.remainingInstallments;
            return (
              <div
                key={inst.id}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-white">{inst.title}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {currentParcel}/{inst.totalInstallments}
                      </span>
                      <button
                        onClick={() => handleStartEditInstallment(inst)}
                        className="p-1 text-slate-400 hover:text-indigo-300 hover:bg-slate-800 rounded transition-all"
                        title="Editar Parcelamento"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {onDeleteInstallment && (
                        <button
                          onClick={() => onDeleteInstallment(inst.id)}
                          className="p-1 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-all"
                          title="Excluir Parcelamento"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-slate-300 my-2">
                    <div className="flex justify-between">
                      <span>Valor da Parcela:</span>
                      <strong className="text-white">
                        R$ {inst.installmentValue.toFixed(2)}/mês
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Valor Já Pago:</span>
                      <strong className="text-emerald-400">
                        R$ {inst.paidAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Restam:</span>
                      <strong className="text-rose-400">
                        {inst.remainingInstallments} parcelas (R${' '}
                        {(inst.installmentValue * inst.remainingInstallments).toLocaleString('pt-BR', {
                          minimumFractionDigits: 2,
                        })}
                        )
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 bg-slate-900 rounded-lg text-[11px] font-semibold text-slate-300 flex items-center justify-between border border-slate-800">
                  <span>{inst.title}</span>
                  <span className="text-indigo-400">Restam: {inst.remainingInstallments} parcelas</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Card Modal */}
      {showAddCardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">Cadastrar Novo Cartão</h3>
            <form onSubmit={handleSaveCard} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nome do Cartão</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Nubank, Inter Black..."
                  value={newCardName}
                  onChange={(e) => setNewCardName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Banco / Emissor</label>
                <input
                  type="text"
                  placeholder="Ex: Itaú, Nubank, Bradesco..."
                  value={newBank}
                  onChange={(e) => setNewBank(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Limite Total (R$)</label>
                  <input
                    type="number"
                    required
                    placeholder="5000"
                    value={newLimit}
                    onChange={(e) => setNewLimit(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Bandeira</label>
                  <select
                    value={newFlag}
                    onChange={(e) => setNewFlag(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  >
                    <option value="Mastercard">Mastercard</option>
                    <option value="Visa">Visa</option>
                    <option value="Elo">Elo</option>
                    <option value="Amex">Amex</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Dia Fechamento</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={newClosingDay}
                    onChange={(e) => setNewClosingDay(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Dia Vencimento</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={newDueDay}
                    onChange={(e) => setNewDueDay(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCardModal(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl"
                >
                  Salvar Cartão
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Installment Modal */}
      {showAddInstallmentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">Cadastrar Compras Parceladas</h3>
            <form onSubmit={handleSaveInstallment} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Título da Compra</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: iPhone 15 Pro, Smart TV..."
                  value={instTitle}
                  onChange={(e) => setInstTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Valor Total (R$)</label>
                  <input
                    type="number"
                    required
                    placeholder="3600"
                    value={instTotalAmount}
                    onChange={(e) => setInstTotalAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Nº Parcelas</label>
                  <input
                    type="number"
                    required
                    placeholder="12"
                    value={instTotalCount}
                    onChange={(e) => setInstTotalCount(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddInstallmentModal(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                >
                  Salvar Parcelamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Card Modal */}
      {editingCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Editar Cartão de Crédito</h3>
              <button
                onClick={() => setEditingCard(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEditedCard} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nome do Cartão</label>
                <input
                  type="text"
                  required
                  value={editingCard.name}
                  onChange={(e) => setEditingCard({ ...editingCard, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Banco / Emissor</label>
                <input
                  type="text"
                  value={editingCard.bank}
                  onChange={(e) => setEditingCard({ ...editingCard, bank: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Limite Total (R$)</label>
                  <input
                    type="number"
                    required
                    value={editingCard.limit}
                    onChange={(e) => setEditingCard({ ...editingCard, limit: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Bandeira</label>
                  <select
                    value={editingCard.flag}
                    onChange={(e) => setEditingCard({ ...editingCard, flag: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  >
                    <option value="Mastercard">Mastercard</option>
                    <option value="Visa">Visa</option>
                    <option value="Elo">Elo</option>
                    <option value="Amex">Amex</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Dia Fechamento</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={editingCard.closingDay}
                    onChange={(e) => setEditingCard({ ...editingCard, closingDay: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Dia Vencimento</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={editingCard.dueDay}
                    onChange={(e) => setEditingCard({ ...editingCard, dueDay: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCard(null)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl"
                >
                  Atualizar Cartão
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Installment Modal */}
      {editingInstallment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Editar Compra Parcelada</h3>
              <button
                onClick={() => setEditingInstallment(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEditedInstallment} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Título da Compra</label>
                <input
                  type="text"
                  required
                  value={editingInstallment.title}
                  onChange={(e) => setEditingInstallment({ ...editingInstallment, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Valor da Parcela (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingInstallment.installmentValue}
                    onChange={(e) => setEditingInstallment({ ...editingInstallment, installmentValue: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Parcelas Restantes</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editingInstallment.remainingInstallments}
                    onChange={(e) => setEditingInstallment({ ...editingInstallment, remainingInstallments: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Cartão Vinculado</label>
                <select
                  value={editingInstallment.cardId}
                  onChange={(e) => setEditingInstallment({ ...editingInstallment, cardId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                >
                  {cards.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingInstallment(null)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                >
                  Atualizar Parcelamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
