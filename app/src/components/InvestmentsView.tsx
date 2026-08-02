import React, { useState } from 'react';
import { TrendingUp, Plus, DollarSign, Building, PieChart as PieIcon, ArrowUpRight, Sparkles, Check, Edit3, Trash2 } from 'lucide-react';
import { Investment, InvestmentCategory } from '../types/finance';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

interface InvestmentsViewProps {
  investments: Investment[];
  monthlySalary?: number;
  fixedBillsTotal?: number;
  installmentsTotal?: number;
  onAddInvestment: (inv: Investment) => void;
  onUpdateInvestment?: (inv: Investment) => void;
  onDeleteInvestment?: (invId: string) => void;
  onUpdateContributionTarget?: (amount: number) => void;
}

export const InvestmentsView: React.FC<InvestmentsViewProps> = ({
  investments,
  monthlySalary = 5000,
  fixedBillsTotal = 0,
  installmentsTotal = 0,
  onAddInvestment,
  onUpdateInvestment,
  onDeleteInvestment,
  onUpdateContributionTarget,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingInv, setEditingInv] = useState<Investment | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<InvestmentCategory>('Tesouro');
  const [amountApplied, setAmountApplied] = useState('');
  const [currentValuation, setCurrentValuation] = useState('');
  const [returnRate, setReturnRate] = useState('100% CDI');
  const [institution, setInstitution] = useState('');
  const [monthlyContribution, setMonthlyContribution] = useState('');
  const [depositSuccessMsg, setDepositSuccessMsg] = useState<string | null>(null);

  const handleOpenAdd = () => {
    setEditingInv(null);
    setName('');
    setCategory('Tesouro');
    setAmountApplied('');
    setCurrentValuation('');
    setReturnRate('100% CDI');
    setInstitution('');
    setMonthlyContribution('');
    setShowAddModal(true);
  };

  const handleOpenEdit = (inv: Investment) => {
    setEditingInv(inv);
    setName(inv.name);
    setCategory(inv.category);
    setAmountApplied(inv.amountApplied.toString());
    setCurrentValuation(inv.currentValuation.toString());
    setReturnRate(inv.returnRate || '100% CDI');
    setInstitution(inv.institution || '');
    setMonthlyContribution(inv.monthlyContribution.toString());
    setShowAddModal(true);
  };

  // Dynamic Suggestion Calculation based on income & committed rate
  const committedRate = monthlySalary > 0 ? ((fixedBillsTotal + installmentsTotal) / monthlySalary) * 100 : 30;
  
  let suggestedPercentage = 20;
  if (committedRate > 60) suggestedPercentage = 5;
  else if (committedRate > 40) suggestedPercentage = 10;
  else suggestedPercentage = 20;

  const defaultSuggestedAmount = Math.round((monthlySalary * suggestedPercentage) / 100);
  
  const [customMonthlyAporte, setCustomMonthlyAporte] = useState<number>(1600);
  const [isEditingAporte, setIsEditingAporte] = useState(false);

  const totalInvested = investments.reduce((sum, inv) => sum + inv.currentValuation, 0);
  const totalMonthlyAporte = investments.reduce((sum, inv) => sum + inv.monthlyContribution, 0);

  const handleMakeQuickAporte = (amount: number) => {
    // If user has existing investments, add to the first one, or create new Tesouro Selic
    if (investments.length > 0) {
      const target = investments[0];
      const updatedInv: Investment = {
        ...target,
        currentValuation: target.currentValuation + amount,
        amountApplied: target.amountApplied + amount,
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      onAddInvestment(updatedInv);
    } else {
      const newInv: Investment = {
        id: `inv-${Date.now()}`,
        name: 'Tesouro Selic 2029',
        category: 'Tesouro',
        amountApplied: amount,
        currentValuation: amount,
        returnRate: '100% CDI',
        institution: 'Tesouro Direto',
        monthlyContribution: amount,
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      onAddInvestment(newInv);
    }

    setDepositSuccessMsg(`Aporte de R$ ${amount.toLocaleString('pt-BR')} registrado com sucesso no seu patrimônio!`);
    setTimeout(() => setDepositSuccessMsg(null), 4000);
  };

  // Chart data grouping
  const categoryMap: Record<string, number> = {};
  investments.forEach((inv) => {
    categoryMap[inv.category] = (categoryMap[inv.category] || 0) + inv.currentValuation;
  });

  const chartData = Object.keys(categoryMap).map((cat) => ({
    name: cat,
    value: categoryMap[cat],
  }));

  const COLORS = ['#10B981', '#6366F1', '#8B5CF6', '#F59E0B', '#EC4899', '#3B82F6', '#14B8A6'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    const numValuation = parseFloat(currentValuation) || 0;
    const numApplied = parseFloat(amountApplied) || numValuation;
    const numMonthly = parseFloat(monthlyContribution) || 0;

    if (editingInv) {
      const updatedInv: Investment = {
        ...editingInv,
        name,
        category,
        amountApplied: numApplied,
        currentValuation: numValuation,
        returnRate: returnRate || '100% CDI',
        institution: institution || 'Corretora',
        monthlyContribution: numMonthly,
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      if (onUpdateInvestment) {
        onUpdateInvestment(updatedInv);
      } else {
        onAddInvestment(updatedInv);
      }
    } else {
      const inv: Investment = {
        id: `inv-${Date.now()}`,
        name,
        category,
        amountApplied: numApplied,
        currentValuation: numValuation,
        returnRate: returnRate || '100% CDI',
        institution: institution || 'Corretora',
        monthlyContribution: numMonthly,
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      onAddInvestment(inv);
    }

    setShowAddModal(false);
    setEditingInv(null);
    setName('');
    setCurrentValuation('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-white">Carteira de Investimentos</h2>
          <p className="text-xs text-slate-400">
            Tesouro, CDB, Ações, FIIs, Cripto, Fundos e Aportes Mensais
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-purple-600/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Adicionar Ativo</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Patrimônio Investido Total
          </span>
          <div className="text-3xl font-extrabold text-white mt-1">
            R$ {totalInvested.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-purple-400 mt-2 flex items-center gap-1">
            <TrendingUp className="w-4 h-4" />
            <span>Multiplicador de riqueza a longo prazo</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg relative">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Meta de Aporte Mensal Recorrente
            </span>
            <button
              onClick={() => setIsEditingAporte(!isEditingAporte)}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 underline"
            >
              {isEditingAporte ? 'Concluir' : 'Editar Meta'}
            </button>
          </div>

          {isEditingAporte ? (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-lg font-bold text-white">R$</span>
              <input
                type="number"
                value={customMonthlyAporte}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setCustomMonthlyAporte(val);
                  if (onUpdateContributionTarget) onUpdateContributionTarget(val);
                }}
                className="w-36 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-emerald-400 font-extrabold text-xl"
              />
              <span className="text-xs text-slate-400">/mês</span>
            </div>
          ) : (
            <div className="text-3xl font-extrabold text-emerald-400 mt-1">
              R$ {customMonthlyAporte.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês
            </div>
          )}

          <div className="text-xs text-slate-400 mt-2">
            Aporte real acumulado nos ativos: R$ {totalMonthlyAporte.toLocaleString('pt-BR')}/mês
          </div>
        </div>
      </div>

      {/* Dynamic Recurring Investment Suggestion */}
      <div className="bg-gradient-to-r from-purple-950/70 via-slate-900 to-indigo-950 border border-purple-500/30 rounded-2xl p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
            <h3 className="text-sm font-bold text-white">Aporte Mensal Personalizado</h3>
          </div>
          <span className="px-2.5 py-1 text-xs font-black rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
            Meta Definida: R$ {customMonthlyAporte.toLocaleString('pt-BR')}/mês
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Considerando seu salário (R$ {monthlySalary.toLocaleString('pt-BR')}) e seu comprometimento de renda atual ({committedRate.toFixed(0)}%), o motor financeiro recomenda investir <strong className="text-emerald-400">R$ {customMonthlyAporte.toLocaleString('pt-BR')} todos os meses</strong> para multiplicar seu patrimônio de forma consistente.
        </p>

        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={() => handleMakeQuickAporte(customMonthlyAporte)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/25 flex items-center gap-2 transition-all active:scale-95"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Fazer Aporte de R$ {customMonthlyAporte.toLocaleString('pt-BR')} Agora</span>
          </button>
        </div>
      </div>

      {depositSuccessMsg && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs rounded-xl flex items-center gap-2 shadow-lg">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{depositSuccessMsg}</span>
        </div>
      )}

      {/* Breakdown Chart & Asset List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie Chart Distribution */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg flex flex-col justify-between">
          <h3 className="text-sm font-bold text-white mb-2">Distribuição por Categoria</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => `R$ ${Number(val).toLocaleString('pt-BR')}`}
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 text-xs text-slate-300">
            {chartData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  <span>{item.name}</span>
                </div>
                <span className="font-bold">
                  R$ {item.value.toLocaleString('pt-BR')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Investments Table */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
          <h3 className="text-sm font-bold text-white mb-4">Seus Ativos Investidos</h3>
          <div className="divide-y divide-slate-800/80">
            {investments.map((inv) => (
              <div key={inv.id} className="py-3 flex items-center justify-between hover:bg-slate-800/30 px-2 rounded-lg transition-all text-xs">
                <div>
                  <div className="font-bold text-white flex items-center gap-2">
                    <span>{inv.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-purple-500/20 text-purple-300 font-semibold border border-purple-500/30">
                      {inv.category}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {inv.institution} • Rentabilidade: <strong className="text-emerald-400">{inv.returnRate}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="font-bold text-white">
                      R$ {inv.currentValuation.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-[11px] text-emerald-400">
                      Aporte: +R$ {inv.monthlyContribution.toFixed(2)}/mês
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(inv)}
                      className="p-1.5 text-slate-400 hover:text-purple-300 hover:bg-purple-500/10 rounded-lg transition-all"
                      title="Editar investimento / valor"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {onDeleteInvestment && (
                      <button
                        onClick={() => onDeleteInvestment(inv.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                        title="Excluir investimento"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">
              {editingInv ? 'Editar Ativo de Investimento' : 'Adicionar Ativo de Investimento'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nome do Ativo</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Tesouro Selic 2029, HGLG11, CDB Inter..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Categoria</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  >
                    <option value="Tesouro">Tesouro Direto</option>
                    <option value="CDB">CDB</option>
                    <option value="LCI">LCI</option>
                    <option value="LCA">LCA</option>
                    <option value="FIIs">FIIs (Fundos Imob.)</option>
                    <option value="Ações">Ações</option>
                    <option value="ETFs">ETFs</option>
                    <option value="Cripto">Criptomoedas</option>
                    <option value="Poupança">Poupança</option>
                    <option value="Fundos">Fundos</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Valor Atual (R$)</label>
                  <input
                    type="number"
                    required
                    placeholder="1000"
                    value={currentValuation}
                    onChange={(e) => setCurrentValuation(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Instituição / Corretora</label>
                  <input
                    type="text"
                    placeholder="Ex: BTG, XP, Nubank..."
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Aporte Mensal (R$)</label>
                  <input
                    type="number"
                    placeholder="300"
                    value={monthlyContribution}
                    onChange={(e) => setMonthlyContribution(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
