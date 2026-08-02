import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Filter,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Trash2,
  Calendar,
  CreditCard as CardIcon,
  Tag,
  CheckCircle2,
  Landmark
} from 'lucide-react';
import { Transaction, TransactionType, CreditCard } from '../types/finance';

interface TransactionsViewProps {
  transactions: Transaction[];
  cards: CreditCard[];
  onOpenQuickAdd: (type?: TransactionType) => void;
  onDeleteTransaction: (id: string) => void;
  onOpenOCR?: (docType?: 'fatura' | 'extrato', cardId?: string) => void;
  initialSourceFilter?: string;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  cards = [],
  onOpenQuickAdd,
  onDeleteTransaction,
  onOpenOCR,
  initialSourceFilter = 'all'
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'bank' | string>(initialSourceFilter); // 'all', 'bank', or cardId

  useEffect(() => {
    setSourceFilter(initialSourceFilter);
  }, [initialSourceFilter]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      // 1. Source Filter
      let matchesSource = true;
      if (sourceFilter === 'bank') {
        matchesSource = tx.paymentMethod !== 'Cartão de Crédito';
      } else if (sourceFilter !== 'all') {
        // Must be a specific cardId
        matchesSource = tx.paymentMethod === 'Cartão de Crédito' && tx.cardId === sourceFilter;
      }

      // 2. Search Term
      const matchesSearch =
        tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (tx.merchant && tx.merchant.toLowerCase().includes(searchTerm.toLowerCase())) ||
        tx.category.toLowerCase().includes(searchTerm.toLowerCase());
      
      // 3. Type Filter
      const matchesType = typeFilter === 'all' || tx.type === typeFilter;
      
      // 4. Category Filter
      const matchesCategory = categoryFilter === 'all' || tx.category === categoryFilter;

      return matchesSource && matchesSearch && matchesType && matchesCategory;
    });
  }, [transactions, searchTerm, typeFilter, categoryFilter, sourceFilter]);

  const sortedTransactions = [...filteredTransactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const categoriesList = Array.from(new Set(transactions.map((t) => t.category)));

  return (
    <div className="space-y-6 pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-white">Extrato & Lançamentos</h2>
          <p className="text-xs text-slate-400">
            Acompanhe todas as suas receitas e despesas registradas em tempo real
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {onOpenOCR && (
            <>
              <button
                onClick={() => onOpenOCR('extrato')}
                className="flex-1 sm:flex-initial px-3 py-2 bg-emerald-950/80 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-500/30 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm"
              >
                <span>🏦 Subir Extrato</span>
              </button>
              <button
                onClick={() => onOpenOCR('fatura')}
                className="flex-1 sm:flex-initial px-3 py-2 bg-indigo-950/80 hover:bg-indigo-900/80 text-indigo-300 border border-indigo-500/30 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm"
              >
                <span>💳 Subir Fatura</span>
              </button>
            </>
          )}
          <button
            onClick={() => onOpenQuickAdd('income')}
            className="flex-1 sm:flex-initial px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>+ Receita</span>
          </button>
          <button
            onClick={() => onOpenQuickAdd('expense')}
            className="flex-1 sm:flex-initial px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all"
          >
            <ArrowDownRight className="w-4 h-4" />
            <span>+ Despesa</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
        <button
          onClick={() => setSourceFilter('all')}
          className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            sourceFilter === 'all'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/25'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Filter className="w-3.5 h-3.5" /> Todas Movimentações
        </button>
        <button
          onClick={() => setSourceFilter('bank')}
          className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            sourceFilter === 'bank'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/25'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Landmark className="w-3.5 h-3.5" /> Contas & Dinheiro
        </button>
        {(cards || []).map((card) => (
          <button
            key={card.id}
            onClick={() => setSourceFilter(card.id)}
            className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              sourceFilter === card.id
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <CardIcon className="w-3.5 h-3.5" /> {card.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Buscar por nome, local ou categoria..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex gap-2 text-xs">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="all">Todos os Tipos</option>
            <option value="income">Apenas Receitas</option>
            <option value="expense">Apenas Despesas</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="all">Todas Categorias</option>
            {categoriesList.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Transactions Table / Cards List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-lg overflow-hidden">
        {sortedTransactions.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            Nenhum lançamento encontrado para os filtros selecionados.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {sortedTransactions.map((tx) => {
              const linkedCard = tx.cardId ? (cards || []).find((c) => c.id === tx.cardId) : null;
              const isCardExpense = tx.paymentMethod === 'Cartão de Crédito';

              return (
                <div
                  key={tx.id}
                  className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-800/40 transition-all"
                >
                  <div className="flex items-center gap-3 w-full sm:w-auto min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        tx.type === 'income'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-rose-500/15 text-rose-400'
                      }`}
                    >
                      {tx.type === 'income' ? (
                        <ArrowUpRight className="w-5 h-5" />
                      ) : (
                        <ArrowDownRight className="w-5 h-5" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-white flex items-center gap-2 flex-wrap">
                        <span className="truncate">{tx.description}</span>
                        {tx.isRecurring && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] bg-slate-800 text-slate-300 font-normal shrink-0">
                            Recorrente
                          </span>
                        )}
                        {isCardExpense && linkedCard && (
                          <span className="px-1.5 py-0.5 rounded-lg text-[9px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 flex items-center gap-1 shrink-0">
                            <CardIcon className="w-2.5 h-2.5" />
                            {linkedCard.name}
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-1 shrink-0">
                          <Calendar className="w-3 h-3 text-slate-500" />
                          {new Date(tx.date).toLocaleDateString('pt-BR')}
                        </span>
                        <span className="hidden sm:inline">•</span>
                        <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300 shrink-0">
                          {tx.category}
                        </span>
                        {!isCardExpense && tx.paymentMethod && (
                          <>
                            <span className="hidden sm:inline">•</span>
                            <span className="text-slate-400 shrink-0 flex items-center gap-1">
                              <Landmark className="w-2.5 h-2.5" /> {tx.paymentMethod}
                            </span>
                          </>
                        )}
                        {tx.classificationNature && (
                          <span className="text-[10px] uppercase text-indigo-300 shrink-0">
                            [{tx.classificationNature} - {tx.classificationPriority}]
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 mt-2 sm:mt-0 pl-14 sm:pl-0">
                    <div className="text-right">
                      <span
                        className={`text-sm font-bold ${
                          tx.type === 'income' ? 'text-emerald-400' : 'text-slate-100'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'} R${' '}
                        {tx.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        if (confirm('Deseja excluir este lançamento?')) {
                          onDeleteTransaction(tx.id);
                        }
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                      title="Excluir Lançamento"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
