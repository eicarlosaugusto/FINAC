import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, DollarSign, CreditCard, AlertCircle, X, Receipt } from 'lucide-react';
import { FixedBill, CreditCard as CreditCardType, Transaction, InstallmentPurchase } from '../types/finance';

interface CalendarViewProps {
  fixedBills: FixedBill[];
  cards: CreditCardType[];
  transactions: Transaction[];
  installments?: InstallmentPurchase[];
  salaryDay?: number;
}

type CalendarEventType = 'salary' | 'bill' | 'card_due' | 'card_close' | 'transaction_expense' | 'transaction_income';

interface CalendarEvent {
  title: string;
  type: CalendarEventType;
  amount?: number;
  merchant?: string;
  time?: string;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  fixedBills,
  cards,
  transactions,
  installments = [],
  salaryDay = 1,
}) => {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDayEvents, setSelectedDayEvents] = useState<{ day: number, events: CalendarEvent[] } | null>(null);

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const monthName = new Date(currentYear, currentMonth).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const getEventsForDay = (day: number) => {
    const events: CalendarEvent[] = [];
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    if (day === salaryDay) {
      events.push({ title: 'Dia de Pagamento / Salário', type: 'salary' });
    }

    fixedBills.forEach((b) => {
      if (b.dueDateDay === day) {
        events.push({ title: b.title, type: 'bill', amount: b.amount });
      }
    });

    cards.forEach((c) => {
      if (c.dueDay === day) {
        // Calculate invoice dynamically based on transactions and installments
        let calculatedInvoice = 0;
        
        // Billing cycle bounds for the current month
        let startCycle = new Date(currentYear, currentMonth, c.closingDay || 20);
        if ((c.closingDay || 20) >= (c.dueDay || 10)) {
          // Closes in previous month
          startCycle = new Date(currentYear, currentMonth - 1, c.closingDay || 20);
        } else {
          // Closes in current month
          startCycle = new Date(currentYear, currentMonth - 1, c.closingDay || 20);
        }
        
        let endCycle = new Date(startCycle.getFullYear(), startCycle.getMonth() + 1, (c.closingDay || 20));

        // Sum transactions inside this cycle
        transactions.forEach(t => {
          if (t.cardId === c.id && t.type === 'expense') {
            const txDate = new Date(t.date);
            if (txDate > startCycle && txDate <= endCycle) {
              calculatedInvoice += t.amount;
            }
          }
        });

        // Add active installments for this month
        // An installment applies to this month if its start date is before endCycle 
        // and it hasn't expired yet. (For simplicity, we can just check if we are within remaining installments)
        // Since we don't have installments array directly in CalendarView props, we might just fall back to nextMonthTotal if we can't accurately compute installments here.
        // Wait! We don't have 'installments' passed to CalendarView!
        
        
        // Calculate installments due in this month
        let installmentsTotal = 0;
        installments.forEach(inst => {
          if (inst.cardId === c.id) {
            // Very simplified: if the installment started before or during this month, and hasn't finished
            const startDate = new Date(inst.startDate);
            const instMonthDiff = (currentYear - startDate.getFullYear()) * 12 + (currentMonth - startDate.getMonth());
            // If the invoice closing is later than the start date, and we are within the total installments
            if (instMonthDiff >= 0 && instMonthDiff < inst.totalInstallments) {
              installmentsTotal += inst.installmentValue;
            }
          }
        });
        
        // Either use nextMonthTotal if it's the exact CURRENT month and it has been updated, 
        // OR calculate it dynamically (transactions + installments)
        // Since nextMonthTotal is just a snapshot, dynamically calculating is usually better 
        // to reflect newly added manual transactions.
        const invoiceAmount = calculatedInvoice + installmentsTotal;
        events.push({ title: `Vencimento ${c.name}`, type: 'card_due', amount: invoiceAmount });
      }
      if (c.closingDay === day) {
        events.push({ title: `Fechamento ${c.name}`, type: 'card_close' });
      }
    });

    transactions.forEach((t) => {
      const txDateOnly = t.date.split('T')[0];
      if (txDateOnly === dateStr) {
        events.push({
          title: t.description || t.merchant || 'Transação',
          merchant: t.merchant,
          type: t.type === 'expense' ? 'transaction_expense' : 'transaction_income',
          amount: t.amount,
        });
      }
    });

    return events;
  };

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="space-y-6 pb-12 relative">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-white">Calendário Financeiro Mensal</h2>
          <p className="text-xs text-slate-400">
            Visualize dias de salário, fechamento, vencimento de cartões, contas do mês e lançamentos
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (currentMonth === 0) {
                setCurrentMonth(11);
                setCurrentYear(currentYear - 1);
              } else {
                setCurrentMonth(currentMonth - 1);
              }
            }}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-white uppercase tracking-wider w-32 text-center">
            {monthName}
          </span>
          <button
            onClick={() => {
              if (currentMonth === 11) {
                setCurrentMonth(0);
                setCurrentYear(currentYear + 1);
              } else {
                setCurrentMonth(currentMonth + 1);
              }
            }}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3">
        {daysArray.map((day) => {
          const events = getEventsForDay(day);
          const isToday = day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
          
          return (
            <div
              key={day}
              onClick={() => setSelectedDayEvents({ day, events })}
              className={`p-3 rounded-xl border min-h-[120px] flex flex-col justify-between transition-all cursor-pointer group hover:border-slate-600 ${
                isToday
                  ? 'bg-slate-900 border-emerald-500 shadow-md shadow-emerald-500/10'
                  : 'bg-slate-950/80 border-slate-800/80'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`text-xs font-extrabold ${
                    isToday ? 'text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full' : 'text-slate-300'
                  }`}
                >
                  Dia {day}
                </span>
                {events.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-indigo-500 group-hover:scale-125 transition-transform" />
                )}
              </div>
              
              <div className="space-y-1.5 flex-1 overflow-y-auto pr-1 custom-scrollbar">
                {events.map((ev, idx) => (
                  <div
                    key={idx}
                    className={`px-2 py-1.5 rounded text-[10px] font-semibold leading-tight truncate ${
                      ev.type === 'salary' || ev.type === 'transaction_income'
                        ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                        : ev.type === 'bill' || ev.type === 'transaction_expense'
                        ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                        : ev.type === 'card_due'
                        ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                        : 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                    }`}
                  >
                    {ev.title} {ev.amount ? `(R$ ${ev.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})` : ''}
                  </div>
                ))}
              </div>
              
              {events.length === 0 && (
                <div className="flex-1 flex items-center justify-center">
                  <span className="text-[10px] text-slate-700 italic block mt-2">Sem pendências</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Day Details Modal */}
      {selectedDayEvents && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setSelectedDayEvents(null)}
          />
          <div className="relative bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden max-h-[85vh]">
            <div className="flex items-center justify-between p-5 border-b border-slate-800/80 bg-slate-900/50">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-indigo-400" />
                  Detalhes do Dia {selectedDayEvents.day}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {selectedDayEvents.day} de {monthName}
                </p>
              </div>
              <button
                onClick={() => setSelectedDayEvents(null)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              {selectedDayEvents.events.length > 0 && (
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex gap-4">
                  <div className="flex-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Total a Pagar (Faturas/Contas)</span>
                    <span className="text-lg font-bold text-amber-400">
                      R$ {selectedDayEvents.events
                        .filter(e => e.type === 'card_due' || e.type === 'bill')
                        .reduce((acc, curr) => acc + (curr.amount || 0), 0)
                        .toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="w-px bg-slate-800" />
                  <div className="flex-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Lançado no Dia (Despesas)</span>
                    <span className="text-lg font-bold text-rose-400">
                      R$ {selectedDayEvents.events
                        .filter(e => e.type === 'transaction_expense')
                        .reduce((acc, curr) => acc + (curr.amount || 0), 0)
                        .toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              )}
              {selectedDayEvents.events.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-slate-500">
                  <Receipt className="w-12 h-12 mb-3 opacity-20" />
                  <p>Nenhum lançamento ou vencimento neste dia.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedDayEvents.events.map((ev, idx) => (
                    <div 
                      key={idx}
                      className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          ev.type === 'salary' || ev.type === 'transaction_income'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : ev.type === 'bill' || ev.type === 'transaction_expense'
                            ? 'bg-rose-500/10 text-rose-400'
                            : ev.type === 'card_due'
                            ? 'bg-amber-500/10 text-amber-400'
                            : 'bg-indigo-500/10 text-indigo-400'
                        }`}>
                          {ev.type === 'transaction_income' || ev.type === 'transaction_expense' ? (
                            <DollarSign className="w-5 h-5" />
                          ) : ev.type === 'card_due' || ev.type === 'card_close' ? (
                            <CreditCard className="w-5 h-5" />
                          ) : ev.type === 'bill' ? (
                            <Receipt className="w-5 h-5" />
                          ) : (
                            <DollarSign className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-200">
                            {ev.title}
                          </p>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-medium mt-0.5">
                            {ev.type === 'transaction_expense' ? 'Despesa Lançada' : 
                             ev.type === 'transaction_income' ? 'Receita Lançada' :
                             ev.type === 'card_due' ? 'Vencimento de Fatura' :
                             ev.type === 'card_close' ? 'Fechamento de Fatura' :
                             ev.type === 'bill' ? 'Conta Fixa' : 'Pagamento'}
                          </p>
                        </div>
                      </div>
                      
                      {ev.amount !== undefined && (
                        <div className={`text-sm font-bold whitespace-nowrap ${
                          ev.type === 'salary' || ev.type === 'transaction_income'
                            ? 'text-emerald-400'
                            : 'text-rose-400'
                        }`}>
                          {(ev.type === 'salary' || ev.type === 'transaction_income' ? '+' : '')}
                          R$ {ev.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
