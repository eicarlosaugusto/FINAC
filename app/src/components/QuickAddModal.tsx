import React, { useState, useEffect } from 'react';
import { X, Sparkles, Plus, ArrowUpRight, ArrowDownRight, CreditCard, Calendar, Zap } from 'lucide-react';
import {
  Transaction,
  CategoryRule,
  CreditCard as CreditCardType,
  TransactionType,
  PaymentMethod,
  ExpenseClassificationNature,
  ExpenseClassificationPriority,
  ExpenseClassificationTag,
} from '../types/finance';
import { FinancialEngine } from '../services/financialEngine';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultType?: TransactionType;
  cards: CreditCardType[];
  categoryRules: CategoryRule[];
  onSaveTransaction: (tx: Transaction, newRule?: CategoryRule) => void;
  transactions?: Transaction[];
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  onClose,
  defaultType = 'expense',
  cards,
  categoryRules,
  onSaveTransaction,
  transactions = [],
}) => {
  const [type, setType] = useState<TransactionType>(defaultType);
  const [amount, setAmount] = useState<string>('');
  const [merchant, setMerchant] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState<string>('Alimentação');
  const [subCategory, setSubCategory] = useState<string>('');
  const [isRecurring, setIsRecurring] = useState<boolean>(false);
  const [classificationNature, setClassificationNature] = useState<ExpenseClassificationNature>('variável');
  const [classificationPriority, setClassificationPriority] = useState<ExpenseClassificationPriority>('essencial');
  const [classificationTag, setClassificationTag] = useState<ExpenseClassificationTag>('outros');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cartão de Crédito');
  const [cardId, setCardId] = useState<string>(cards[0]?.id || '');
  const [installmentsCount, setInstallmentsCount] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');
  const [learnedPrompt, setLearnedPrompt] = useState<string | null>(null);
  const [utilityAvgInfo, setUtilityAvgInfo] = useState<{ average: number; count: number; name: string } | null>(null);

  useEffect(() => {
    setType(defaultType);
  }, [defaultType]);

  // Auto classification when merchant changes
  const handleMerchantChange = (val: string) => {
    setMerchant(val);
    if (!description) {
      setDescription(val);
    }

    if (val.trim().length >= 3 && type === 'expense') {
      const match = FinancialEngine.classifyMerchant(val, categoryRules);
      setCategory(match.category);
      if (match.subCategory) setSubCategory(match.subCategory);
      setIsRecurring(match.isRecurring);
      if (match.classificationNature) setClassificationNature(match.classificationNature);
      if (match.classificationPriority) setClassificationPriority(match.classificationPriority);

      // Check utility average
      const utilAvg = FinancialEngine.calculateUtilityAverage(transactions, val);
      if (utilAvg.count > 0 && utilAvg.average > 0) {
        setUtilityAvgInfo({
          average: utilAvg.average,
          count: utilAvg.count,
          name: val,
        });
      } else {
        setUtilityAvgInfo(null);
      }

      if (!match.matchedRule && ['netflix', 'spotify', 'academia', 'mercado', 'aluguel', 'internet', 'energia', 'luz', 'água'].some((k) => val.toLowerCase().includes(k))) {
        setLearnedPrompt(`Identificamos "${val}". Deseja salvar este gasto como recorrente automático para o futuro?`);
      } else {
        setLearnedPrompt(null);
      }
    } else {
      setUtilityAvgInfo(null);
    }
  };


  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount.replace(',', '.'));
    if (!parsedAmount || isNaN(parsedAmount)) return;

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type,
      amount: parsedAmount,
      description: description || merchant || (type === 'income' ? 'Receita' : 'Despesa'),
      merchant,
      date,
      category,
      subCategory,
      isRecurring,
      classificationNature: type === 'expense' ? classificationNature : undefined,
      classificationPriority: type === 'expense' ? classificationPriority : undefined,
      classificationTag: type === 'expense' ? classificationTag : undefined,
      paymentMethod,
      cardId: paymentMethod === 'Cartão de Crédito' ? cardId : undefined,
      installmentsCount: installmentsCount > 1 ? installmentsCount : undefined,
      currentInstallment: installmentsCount > 1 ? 1 : undefined,
      notes,
      createdAt: new Date().toISOString(),
    };

    let newRule: CategoryRule | undefined;
    if (merchant && isRecurring) {
      newRule = {
        id: `rule-${Date.now()}`,
        merchantKeyword: merchant.toLowerCase().trim(),
        category,
        subCategory,
        isRecurring: true,
        classificationNature,
        classificationPriority,
      };
    }

    onSaveTransaction(newTx, newRule);
    onClose();

    // Reset fields
    setAmount('');
    setMerchant('');
    setDescription('');
    setNotes('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Plus className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-white">Novo Lançamento Rápido</h2>
        </div>

        {/* Type Toggle: Receita vs Despesa */}
        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800 mb-5">
          <button
            type="button"
            onClick={() => {
              setType('expense');
              setCategory('Alimentação');
            }}
            className={`py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              type === 'expense'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowDownRight className="w-4 h-4" />
            <span>Despesa</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setType('income');
              setCategory('salário');
            }}
            className={`py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              type === 'income'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Receita</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Amount input */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Valor (R$) *
            </label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full text-xl font-bold px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 focus:outline-none focus:border-emerald-500"
              autoFocus
            />
          </div>

          {/* Merchant & Description */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Estabelecimento / Local
              </label>
              <input
                type="text"
                placeholder="Ex: Netflix, Mercado Silva, iFood..."
                value={merchant}
                onChange={(e) => handleMerchantChange(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Descrição do Lançamento
              </label>
              <input
                type="text"
                placeholder="Ex: Fatura mensal, Almoço..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Utility Average Prompt Banner */}
          {utilityAvgInfo && (
            <div className="p-3 bg-amber-950/40 border border-amber-500/40 rounded-xl flex items-center justify-between text-amber-200 text-xs">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
                <span>
                  <strong>Média de {utilityAvgInfo.name}:</strong> R${' '}
                  {utilityAvgInfo.average.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  <span className="text-[10px] text-amber-300 block">
                    (com base nos últimos {utilityAvgInfo.count} lançamentos históricos)
                  </span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAmount(utilityAvgInfo.average.toString())}
                className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg shrink-0 transition-all text-xs shadow-md"
              >
                Usar Valor Médio
              </button>
            </div>
          )}

          {/* Learned Banner */}
          {learnedPrompt && (
            <div className="p-3 bg-indigo-950/60 border border-indigo-800 rounded-xl flex items-center justify-between text-indigo-200">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>{learnedPrompt}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsRecurring(true)}
                className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shrink-0"
              >
                Sim, marcar
              </button>
            </div>
          )}

          {/* Category & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Categoria
              </label>
              {type === 'expense' ? (
                <div className="space-y-1.5">
                  <select
                    value={category}
                    onChange={(e) => {
                      if (e.target.value === '__NEW__') {
                        const customName = prompt('Digite o nome da nova categoria desejada:');
                        if (customName && customName.trim()) {
                          setCategory(customName.trim());
                        }
                      } else {
                        setCategory(e.target.value);
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Alimentação">Alimentação</option>
                    <option value="Transporte">Transporte</option>
                    <option value="Moradia">Moradia</option>
                    <option value="Saúde">Saúde</option>
                    <option value="Tia Carmen">Tia Carmen</option>
                    <option value="Animais">Animais (Pet)</option>
                    <option value="Educação">Educação</option>
                    <option value="Lazer">Lazer</option>
                    <option value="Assinaturas">Assinaturas</option>
                    <option value="Vestuário">Vestuário</option>
                    <option value="Serviços">Serviços</option>
                    <option value="Investimento">Investimento</option>
                    <option value="Outros">Outros</option>
                    {category &&
                      !['Alimentação','Transporte','Moradia','Saúde','Tia Carmen','Animais','Educação','Lazer','Assinaturas','Vestuário','Serviços','Investimento','Outros'].includes(category) && (
                        <option value={category}>{category}</option>
                      )}
                    <option value="__NEW__" className="text-emerald-400 font-bold">+ Criar Nova Categoria Customizada...</option>
                  </select>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <select
                    value={category}
                    onChange={(e) => {
                      if (e.target.value === '__NEW__') {
                        const customName = prompt('Digite o nome da nova categoria de entrada:');
                        if (customName && customName.trim()) {
                          setCategory(customName.trim());
                        }
                      } else {
                        setCategory(e.target.value);
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500 font-medium"
                  >
                    <option value="Vale Alimentação / VR" className="font-bold text-emerald-400">
                      🥗 Vale Alimentação / Refeição (VA/VR)
                    </option>
                    <option value="Salário Líquido">💼 Salário Líquido em Conta</option>
                    <option value="Renda Extra / Freelance">⚡ Renda Extra / Freelance</option>
                    <option value="Investimentos / Dividendos">📈 Investimentos / Dividendos</option>
                    <option value="Restituição">🏛️ Restituição / Reembolso</option>
                    <option value="Presentes / Vendas">🎁 Presentes / Vendas</option>
                    <option value="Outros">Outros Lançamentos</option>
                    <option value="__NEW__" className="text-emerald-400 font-bold">+ Criar Categoria Personalizada...</option>
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Data do Lançamento
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Schedule / Recurrence Settings */}
          <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-indigo-400" />
                <span>Programar Recorrência Automática?</span>
              </label>
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="w-4 h-4 accent-indigo-500 rounded"
              />
            </div>
            {isRecurring && (
              <div className="text-[11px] text-indigo-300 bg-indigo-950/40 p-2.5 rounded-lg border border-indigo-500/30 space-y-1">
                <div className="font-bold text-indigo-200">
                  {category === 'Vale Alimentação / VR'
                    ? '📅 Programado para cair todo ÚLTIMO DIA DO MÊS automaticamente.'
                    : '📅 Programado para repetir mensalmente na mesma data.'}
                </div>
                <p className="text-slate-400">
                  A IA agendará este valor todos os meses sem precisar digitar novamente.
                </p>
              </div>
            )}
          </div>

          {/* Payment Method & Credit Card Selection */}
          {type === 'expense' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Forma de Pagamento
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                    <option value="Vale Alimentação">Vale Alimentação (VA / VR)</option>
                    <option value="Vale Refeição">Vale Refeição (VR)</option>
                    <option value="PIX">PIX</option>
                    <option value="Cartão de Débito">Cartão de Débito</option>
                    <option value="Boleto">Boleto Bancário</option>
                    <option value="Dinheiro">Dinheiro Espécie</option>
                    <option value="TED">TED / DOC</option>
                  </select>
                </div>

                {(paymentMethod === 'Vale Alimentação' || paymentMethod === 'Vale Refeição') && (
                  <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl space-y-1 text-xs">
                    <span className="font-bold text-emerald-300 flex items-center gap-1">
                      🥗 Vale Alimentação / Refeição
                    </span>
                    <p className="text-slate-300 text-[11px]">
                      Gasto debitado diretamente do saldo do seu vale/benefício. Passado no crédito/benefício nas maquininhas sem afetar o saldo da sua conta bancária.
                    </p>
                  </div>
                )}

                {paymentMethod === 'Cartão de Crédito' && (
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">
                      Cartão Utilizado
                    </label>
                    <select
                      value={cardId}
                      onChange={(e) => setCardId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                    >
                      {cards.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.bank})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {paymentMethod === 'Cartão de Crédito' && (
                <div className="p-3 bg-indigo-950/40 border border-indigo-500/30 rounded-xl space-y-2">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">
                        Em quantas vezes? (Parcelamento)
                      </label>
                      <select
                        value={installmentsCount}
                        onChange={(e) => setInstallmentsCount(parseInt(e.target.value) || 1)}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 font-bold"
                      >
                        <option value={1}>1x (À vista na fatura)</option>
                        <option value={2}>2x sem juros</option>
                        <option value={3}>3x sem juros</option>
                        <option value={4}>4x sem juros</option>
                        <option value={5}>5x sem juros</option>
                        <option value={6}>6x sem juros</option>
                        <option value={8}>8x sem juros</option>
                        <option value={10}>10x sem juros</option>
                        <option value={12}>12x sem juros</option>
                        <option value={18}>18x sem juros</option>
                        <option value={24}>24x sem juros</option>
                      </select>
                    </div>

                    <div className="flex flex-col justify-end">
                      <div className="text-slate-400 text-[11px]">Valor de Cada Parcela:</div>
                      <div className="text-sm font-extrabold text-emerald-400 mt-0.5">
                        {installmentsCount}x de R${' '}
                        {((parseFloat(amount.replace(',', '.')) || 0) / installmentsCount).toLocaleString('pt-BR', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                    </div>
                  </div>
                  {installmentsCount > 1 && (
                    <div className="text-[11px] text-indigo-300 flex items-center gap-1.5 pt-1">
                      <CreditCard className="w-3.5 h-3.5 text-indigo-400" />
                      <span>
                        Serão adicionadas {installmentsCount} parcelas nos lançamentos futuros do cartão selecionado.
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Automatic Classifications for Expenses */}
          {type === 'expense' && (
            <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Natureza
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setClassificationNature('fixa')}
                    className={`flex-1 py-1 rounded text-[11px] font-semibold transition-all ${
                      classificationNature === 'fixa'
                        ? 'bg-slate-700 text-white'
                        : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    Fixa
                  </button>
                  <button
                    type="button"
                    onClick={() => setClassificationNature('variável')}
                    className={`flex-1 py-1 rounded text-[11px] font-semibold transition-all ${
                      classificationNature === 'variável'
                        ? 'bg-slate-700 text-white'
                        : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    Variável
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Prioridade
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setClassificationPriority('essencial')}
                    className={`flex-1 py-1 rounded text-[11px] font-semibold transition-all ${
                      classificationPriority === 'essencial'
                        ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    Essencial
                  </button>
                  <button
                    type="button"
                    onClick={() => setClassificationPriority('supérflua')}
                    className={`flex-1 py-1 rounded text-[11px] font-semibold transition-all ${
                      classificationPriority === 'supérflua'
                        ? 'bg-amber-600/30 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    Supérflua
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Checkboxes: Recorrente */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isRecurringCheck"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
              className="w-4 h-4 rounded bg-slate-950 border-slate-700 text-emerald-500 focus:ring-0"
            />
            <label htmlFor="isRecurringCheck" className="text-xs text-slate-300 cursor-pointer">
              Gasto ou receita recorrente mensal (Inteligência Financeira aprende esta regra)
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-3 mt-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/25 transition-all text-sm"
          >
            Confirmar e Salvar Lançamento
          </button>
        </form>
      </div>
    </div>
  );
};
