import React from 'react';
import { FileText, Download, TrendingUp, DollarSign, Calendar, CheckCircle2 } from 'lucide-react';
import { CompleteBackupData } from '../types/finance';

interface ReportsViewProps {
  data: CompleteBackupData;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ data }) => {
  const currentMonthName = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const totalIncomes = data.transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = data.transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netSavings = totalIncomes - totalExpenses;

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-white">Relatório de Desempenho Financeiro</h2>
          <p className="text-xs text-slate-400">
            Resumo consolidado pronto para impressão ou exportação em PDF
          </p>
        </div>

        <button
          onClick={handlePrintPDF}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-indigo-600/25 transition-all print:hidden"
        >
          <Download className="w-4 h-4" />
          <span>Baixar / Imprimir PDF</span>
        </button>
      </div>

      {/* Report Content Document Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl space-y-6 print:bg-white print:text-slate-900 print:border-none">
        {/* Document Header */}
        <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-white print:text-slate-900 uppercase tracking-wide">
              Relatório Financeiro Consolidado
            </h1>
            <p className="text-xs text-slate-400 print:text-slate-600 capitalize">
              Período: {currentMonthName}
            </p>
          </div>
          <div className="text-right text-xs text-slate-400">
            Gerado em: {new Date().toLocaleDateString('pt-BR')}
          </div>
        </div>

        {/* Executive Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl print:border-slate-300">
            <span className="text-slate-400 font-semibold block">Total de Receitas</span>
            <span className="text-xl font-bold text-emerald-400 print:text-emerald-700">
              R$ {totalIncomes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl print:border-slate-300">
            <span className="text-slate-400 font-semibold block">Total de Despesas</span>
            <span className="text-xl font-bold text-rose-400 print:text-rose-700">
              R$ {totalExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl print:border-slate-300">
            <span className="text-slate-400 font-semibold block">Resultado do Período</span>
            <span
              className={`text-xl font-bold ${
                netSavings >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              R$ {netSavings.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Investment & Net worth Summary */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
          <h3 className="font-bold text-white print:text-slate-900 text-sm">Resumo de Investimentos e Ativos</h3>
          <div className="flex justify-between text-slate-300">
            <span>Ativos em Carteira de Investimentos:</span>
            <strong className="text-white">{data.investments.length} ativos cadastrados</strong>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Cartões de Crédito Ativos:</span>
            <strong className="text-white">{(data.creditCards || []).length} cartões</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
