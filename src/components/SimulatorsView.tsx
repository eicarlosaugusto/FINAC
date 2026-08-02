import React, { useState } from 'react';
import { Calculator, TrendingUp, Sparkles, AlertCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import { FinancialEngine } from '../services/financialEngine';

export const SimulatorsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'compound' | 'payoff' | 'purchase' | 'whatif'>('compound');

  // Compound Interest State
  const [ciInitial, setCiInitial] = useState('5000');
  const [ciMonthly, setCiMonthly] = useState('800');
  const [ciRate, setCiRate] = useState('11.75');
  const [ciYears, setCiYears] = useState('5');
  const [ciResult, setCiResult] = useState<any>(null);

  // Early Payoff State
  const [payoffValue, setPayoffValue] = useState('361.07');
  const [payoffRemaining, setPayoffRemaining] = useState('6');
  const [payoffResult, setPayoffResult] = useState<any>(null);

  // Purchase Impact State
  const [prodName, setProdName] = useState('MacBook Air M3');
  const [prodAmount, setProdAmount] = useState('9500');
  const [prodInstallments, setProdInstallments] = useState('10');
  const [purchaseAdvice, setPurchaseAdvice] = useState<any>(null);
  const [isSimulatingPurchase, setIsSimulatingPurchase] = useState(false);

  const handleSimulateCompound = (e: React.FormEvent) => {
    e.preventDefault();
    const res = FinancialEngine.simulateCompoundInterest(
      parseFloat(ciInitial) || 0,
      parseFloat(ciMonthly) || 0,
      parseFloat(ciRate) || 0,
      parseInt(ciYears) || 1
    );
    setCiResult(res);
  };

  const handleSimulatePayoff = (e: React.FormEvent) => {
    e.preventDefault();
    const res = FinancialEngine.simulateEarlyPayoffSavings(
      parseFloat(payoffValue) || 0,
      parseInt(payoffRemaining) || 1
    );
    setPayoffResult(res);
  };

  const handleSimulatePurchaseAI = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSimulatingPurchase(true);
    setPurchaseAdvice(null);

    try {
      const res = await fetch('/api/ai/simulate-purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purchaseName: prodName,
          amount: parseFloat(prodAmount) || 0,
          installments: parseInt(prodInstallments) || 1,
          monthlyBudget: 2500,
          emergencyFund: 13450,
          userIncome: 5800,
        }),
      });

      if (!res.ok) throw new Error('Falha ao simular');
      const data = await res.json();
      setPurchaseAdvice(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSimulatingPurchase(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
        <h2 className="text-lg font-bold text-white">Simuladores & Planejamento de Decisões</h2>
        <p className="text-xs text-slate-400">
          Simule juros compostos, antecipação de parcelas, impacto de grandes compras e cenários "E se?"
        </p>
      </div>

      {/* Selector Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800 text-xs font-bold">
        <button
          onClick={() => setActiveTab('compound')}
          className={`py-2.5 rounded-xl transition-all ${
            activeTab === 'compound' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400'
          }`}
        >
          Juros Compostos
        </button>
        <button
          onClick={() => setActiveTab('payoff')}
          className={`py-2.5 rounded-xl transition-all ${
            activeTab === 'payoff' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400'
          }`}
        >
          Antecipação de Parcelas
        </button>
        <button
          onClick={() => setActiveTab('purchase')}
          className={`py-2.5 rounded-xl transition-all ${
            activeTab === 'purchase' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400'
          }`}
        >
          Simulador de Compras
        </button>
        <button
          onClick={() => setActiveTab('whatif')}
          className={`py-2.5 rounded-xl transition-all ${
            activeTab === 'whatif' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-400'
          }`}
        >
          Modo "E Se?"
        </button>
      </div>

      {/* 1. Compound Interest Simulator */}
      {activeTab === 'compound' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-6">
          <form onSubmit={handleSimulateCompound} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Aplicação Inicial (R$)</label>
              <input
                type="number"
                value={ciInitial}
                onChange={(e) => setCiInitial(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Aporte Mensal (R$)</label>
              <input
                type="number"
                value={ciMonthly}
                onChange={(e) => setCiMonthly(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Taxa Anual (% a.a.)</label>
              <input
                type="number"
                step="0.01"
                value={ciRate}
                onChange={(e) => setCiRate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Anos de Investimento</label>
              <input
                type="number"
                value={ciYears}
                onChange={(e) => setCiYears(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
              >
                Calcular Evolução Patrimonial
              </button>
            </div>
          </form>

          {ciResult && (
            <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-400 font-medium">Patrimônio Final Estimado</span>
                <div className="text-2xl font-extrabold text-emerald-400 mt-1">
                  R$ {ciResult.finalBalance.toLocaleString('pt-BR')}
                </div>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Total do Seu Bolso</span>
                <div className="text-2xl font-extrabold text-white mt-1">
                  R$ {ciResult.totalInvested.toLocaleString('pt-BR')}
                </div>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Juros Rendidos (Lucro)</span>
                <div className="text-2xl font-extrabold text-purple-400 mt-1">
                  R$ {ciResult.totalInterestEarned.toLocaleString('pt-BR')}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. Early Payoff Simulator */}
      {activeTab === 'payoff' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-6">
          <form onSubmit={handleSimulatePayoff} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Valor da Parcela Mensal (R$)</label>
              <input
                type="number"
                value={payoffValue}
                onChange={(e) => setPayoffValue(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Parcelas Restantes</label>
              <input
                type="number"
                value={payoffRemaining}
                onChange={(e) => setPayoffRemaining(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl"
              >
                Calcular Economia com Quitação Antecipada
              </button>
            </div>
          </form>

          {payoffResult && (
            <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-400 font-medium">Total sem Antecipar</span>
                <div className="text-xl font-bold text-white mt-1">
                  R$ {payoffResult.totalNormalPay.toLocaleString('pt-BR')}
                </div>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Valor Presente Quitação</span>
                <div className="text-xl font-bold text-indigo-300 mt-1">
                  R$ {payoffResult.totalDiscountedPay.toLocaleString('pt-BR')}
                </div>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Economia Desconto em Juros</span>
                <div className="text-xl font-bold text-emerald-400 mt-1">
                  R$ {payoffResult.totalSavings.toLocaleString('pt-BR')} ({payoffResult.savingsPercentage}%)
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Purchase Simulator */}
      {activeTab === 'purchase' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-6">
          <form onSubmit={handleSimulatePurchaseAI} className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Item Desejado</label>
              <input
                type="text"
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Valor Total (R$)</label>
              <input
                type="number"
                value={prodAmount}
                onChange={(e) => setProdAmount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Nº de Parcelas</label>
              <input
                type="number"
                value={prodInstallments}
                onChange={(e) => setProdInstallments(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={isSimulatingPurchase}
                className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Simular Impacto com Inteligência Artificial</span>
              </button>
            </div>
          </form>

          {purchaseAdvice && (
            <div className="p-5 bg-slate-950 border border-purple-800/60 rounded-2xl space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">{purchaseAdvice.headline}</span>
                <span className="px-3 py-1 rounded-full font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {purchaseAdvice.verdict}
                </span>
              </div>
              <p className="text-slate-300">{purchaseAdvice.impactDescription}</p>
              <div className="p-3 bg-purple-950/40 border border-purple-900/50 rounded-xl text-purple-200">
                💡 <strong>Estratégia Recomendada:</strong> {purchaseAdvice.alternativeStrategy}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Modo E Se? */}
      {activeTab === 'whatif' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4 text-xs">
          <h3 className="text-base font-bold text-white">Simulador de Cenários "E Se?"</h3>
          <p className="text-slate-400">
            Teste hipóteses financeiras para tomar as melhores decisões de investimento e dívidas:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <h4 className="font-bold text-emerald-400 text-sm">"E se eu investir R$ 1.000 por mês?"</h4>
              <p className="text-slate-300">
                Em 10 anos a uma taxa de 11.5% a.a., você acumulará mais de <strong>R$ 225.000</strong> com rentabilidade passiva.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <h4 className="font-bold text-indigo-400 text-sm">"E se eu quitar o parcelamento do iPhone hoje?"</h4>
              <p className="text-slate-300">
                Sua fatura mensal reduzirá em <strong>R$ 361,07</strong> imediatamente, liberando caixa operacional.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
