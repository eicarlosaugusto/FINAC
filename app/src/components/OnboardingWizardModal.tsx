import React, { useState } from 'react';
import {
  Sparkles,
  Wallet,
  DollarSign,
  CreditCard as CardIcon,
  CheckCircle2,
  Calendar,
  ArrowRight,
  ArrowLeft,
  ScanLine,
  Plus,
  Trash2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { CompleteBackupData, CreditCard, FixedBill, Asset } from '../types/finance';

interface OnboardingWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: CompleteBackupData;
  onSaveBaseline: (newData: CompleteBackupData) => Promise<void>;
  onOpenOCR?: () => void;
}

export const OnboardingWizardModal: React.FC<OnboardingWizardModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSaveBaseline,
  onOpenOCR,
}) => {
  if (!isOpen) return null;

  const [step, setStep] = useState<number>(1);

  // AI Quick-fill prompt state
  const [aiPromptText, setAiPromptText] = useState('');
  const [isAiParsing, setIsAiParsing] = useState(false);

  // Step 1 State: Salary
  const [salary, setSalary] = useState<number>(initialData.settings.salary || 5000);
  const [salaryPayDay, setSalaryPayDay] = useState<number>(initialData.settings.salaryPayDay || 5);
  const [foodVoucher, setFoodVoucher] = useState<number>(initialData.settings.foodVoucher || 600);

  const handleAiParsePrompt = async () => {
    if (!aiPromptText.trim() || isAiParsing) return;
    setIsAiParsing(true);
    try {
      const res = await fetch('/api/ai/parse-onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ textPrompt: aiPromptText }),
      });
      if (!res.ok) throw new Error('Erro ao interpretar texto');
      const parsed = await res.json();

      if (parsed.salary) setSalary(parsed.salary);
      if (parsed.salaryPayDay) setSalaryPayDay(parsed.salaryPayDay);
      if (parsed.foodVoucher) setFoodVoucher(parsed.foodVoucher);
      if (parsed.bankAccountBalance) setBankAccountBalance(parsed.bankAccountBalance);

      if (parsed.fixedBills && Array.isArray(parsed.fixedBills) && parsed.fixedBills.length > 0) {
        setBills(
          parsed.fixedBills.map((b: any, idx: number) => ({
            id: `bill-ai-${idx}-${Date.now()}`,
            title: b.title || 'Conta Fixa',
            amount: Number(b.amount) || 100,
            dueDateDay: Number(b.dueDateDay) || 10,
            category: b.category || 'Moradia',
            isPaid: false,
          }))
        );
      }

      alert('✨ Configuração financeira preenchida com sucesso pela IA!');
    } catch (err) {
      console.error(err);
      alert('Não foi possível interpretar o texto. Digite manualmente os campos.');
    } finally {
      setIsAiParsing(false);
    }
  };

  // Step 2 State: Current Balances
  const [bankAccountBalance, setBankAccountBalance] = useState<number>(2500);
  const [cashBalance, setCashBalance] = useState<number>(200);
  const [emergencyFund, setEmergencyFund] = useState<number>(10000);

  // Step 3 State: Credit Cards
  const [cards, setCards] = useState<CreditCard[]>(
    initialData.creditCards.length > 0
      ? initialData.creditCards
      : [
          {
            id: 'card-1',
            name: 'Nubank Roxo',
            bank: 'Nubank',
            flag: 'Mastercard',
            limit: 8000,
            closingDay: 22,
            dueDay: 2,
            color: '#8A05BE',
          },
        ]
  );

  const [newCardName, setNewCardName] = useState('');
  const [newCardLimit, setNewCardLimit] = useState(5000);
  const [newCardClosing, setNewCardClosing] = useState(20);
  const [newCardDue, setNewCardDue] = useState(28);

  // Step 4 State: Fixed Bills
  const [bills, setBills] = useState<FixedBill[]>([
    { id: 'b1', title: 'Aluguel / Condomínio', amount: 1500, category: 'Moradia', dueDateDay: 5, isPaid: false },
    { id: 'b2', title: 'Energia Elétrica / Água', amount: 200, category: 'Moradia', dueDateDay: 15, isPaid: false },
    { id: 'b3', title: 'Internet Fibra', amount: 120, category: 'Moradia', dueDateDay: 20, isPaid: false },
    { id: 'b4', title: 'Academia', amount: 110, category: 'Saúde', dueDateDay: 25, isPaid: false },
  ]);

  const [newBillTitle, setNewBillTitle] = useState('');
  const [newBillAmount, setNewBillAmount] = useState(100);

  // Step 5 State: Savings Goal
  const [savingsTarget, setSavingsTarget] = useState<number>(initialData.settings.savingsGoalTarget || 1000);

  const handleAddCard = () => {
    if (!newCardName.trim()) return;
    const card: CreditCard = {
      id: `card-wizard-${Date.now()}`,
      name: newCardName,
      bank: 'Banco',
      flag: 'Mastercard',
      limit: newCardLimit,
      closingDay: newCardClosing,
      dueDay: newCardDue,
      color: '#3B82F6',
    };
    setCards([...cards, card]);
    setNewCardName('');
  };

  const handleRemoveCard = (id: string) => {
    setCards(cards.filter((c) => c.id !== id));
  };

  const handleAddBill = () => {
    if (!newBillTitle.trim()) return;
    const bill: FixedBill = {
      id: `bill-wizard-${Date.now()}`,
      title: newBillTitle,
      amount: newBillAmount,
      category: 'Moradia',
      dueDateDay: 10,
      isPaid: false,
    };
    setBills([...bills, bill]);
    setNewBillTitle('');
  };

  const handleRemoveBill = (id: string) => {
    setBills(bills.filter((b) => b.id !== id));
  };

  const handleFinishWizard = async () => {
    // Construct Assets list
    const assetsList: Asset[] = [
      {
        id: 'asset-bank-1',
        name: 'Conta Corrente Principal',
        category: 'Conta Digital',
        value: bankAccountBalance,
      },
      {
        id: 'asset-cash-1',
        name: 'Dinheiro em Carteira',
        category: 'Dinheiro',
        value: cashBalance,
      },
    ];

    // Construct Investments list
    const initialInvestments = emergencyFund > 0 ? [
      {
        id: 'inv-emergency-1',
        name: 'Reserva de Emergência (Tesouro Selic / CDB)',
        category: 'Tesouro' as const,
        amountApplied: emergencyFund,
        currentValuation: emergencyFund,
        returnRate: '100% CDI',
        institution: 'Banco Principal',
        monthlyContribution: savingsTarget,
        lastUpdated: new Date().toISOString().slice(0, 10),
      },
    ] : [];

    const updatedData: CompleteBackupData = {
      ...initialData,
      settings: {
        ...initialData.settings,
        salary: salary,
        salaryPayDay: salaryPayDay,
        foodVoucher: foodVoucher,
        savingsGoalTarget: savingsTarget,
        isOnboardingCompleted: true,
      },
      assets: assetsList,
      investments: initialInvestments,
      creditCards: cards,
      fixedBills: bills,
    };

    await onSaveBaseline(updatedData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-6 my-auto text-slate-100">
        {/* Wizard Header Progress */}
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Preenchimento Inicial & Diagnóstico do Zero</span>
          </div>
          <h2 className="text-lg font-extrabold text-white">Configuração da Sua Saúde Financeira</h2>
          <p className="text-xs text-slate-400">Passo {step} de 5: Diga onde você está hoje</p>

          {/* Progress bar */}
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-indigo-500 transition-all duration-300"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* AI Prompt Auto-Fill Banner */}
        <div className="p-3.5 bg-gradient-to-r from-indigo-950/80 to-purple-950/80 border border-indigo-500/30 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-200">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Preenchimento Rápido com IA (Opcional):</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder='Ex: "Ganho R$ 5000 dia 5. Vale de R$ 800 cai no último dia do mês e 50% é com a Tia Carmen."'
              value={aiPromptText}
              onChange={(e) => setAiPromptText(e.target.value)}
              className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              disabled={isAiParsing || !aiPromptText.trim()}
              onClick={handleAiParsePrompt}
              className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all shrink-0 flex items-center gap-1.5 disabled:opacity-50"
            >
              {isAiParsing ? (
                <RotateCcw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>Preencher Tudo</span>
            </button>
          </div>
        </div>

        {/* STEP 1: Renda e Salário */}
        {step === 1 && (
          <div className="space-y-4 text-xs">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span>1. Sua Renda e Benefícios (Salário vs. Vale Separados)</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Salário Líquido em Conta Corrente (R$)</label>
                <input
                  type="number"
                  value={salary}
                  onChange={(e) => setSalary(Number(e.target.value))}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-bold text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Dia do Pagamento do Salário (1 a 31)</label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={salaryPayDay}
                  onChange={(e) => setSalaryPayDay(Number(e.target.value))}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="p-3 bg-slate-950/80 border border-indigo-500/20 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-indigo-300 font-bold">🥗 Vale Alimentação / Refeição (VA/VR) Mensal (R$)</label>
                  <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    Gasto Separado do Salário
                  </span>
                </div>
                <input
                  type="number"
                  value={foodVoucher}
                  onChange={(e) => setFoodVoucher(Number(e.target.value))}
                  className="w-full px-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white font-bold focus:outline-none focus:border-indigo-500"
                />
                <p className="text-[11px] text-slate-400">
                  📅 <strong>Programação Recorrente:</strong> O Vale Alimentação cai automaticamente no <strong>último dia do mês</strong> sem misturar com a liquidez do salário em conta.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Saldos Atuais */}
        {step === 2 && (
          <div className="space-y-4 text-xs">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Wallet className="w-4 h-4 text-indigo-400" />
              <span>2. Quanto Dinheiro Você Tem Hoje?</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Saldo Atual em Contas Bancárias (R$)</label>
                <input
                  type="number"
                  value={bankAccountBalance}
                  onChange={(e) => setBankAccountBalance(Number(e.target.value))}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Dinheiro Físico na Carteira (R$)</label>
                <input
                  type="number"
                  value={cashBalance}
                  onChange={(e) => setCashBalance(Number(e.target.value))}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Reserva Guardada em Investimentos (R$)</label>
                <input
                  type="number"
                  value={emergencyFund}
                  onChange={(e) => setEmergencyFund(Number(e.target.value))}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Cartões & OCR */}
        {step === 3 && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <CardIcon className="w-4 h-4 text-purple-400" />
                <span>3. Seus Cartões de Crédito</span>
              </h3>

              {onOpenOCR && (
                <button
                  type="button"
                  onClick={onOpenOCR}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded-lg flex items-center gap-1"
                >
                  <ScanLine className="w-3 h-3" />
                  <span>Scan Fatura com IA</span>
                </button>
              )}
            </div>

            {/* List of cards */}
            <div className="space-y-2 max-h-40 overflow-y-auto no-scrollbar">
              {cards.map((card) => (
                <div
                  key={card.id}
                  className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold text-white block">{card.name}</span>
                    <span className="text-[10px] text-slate-400">
                      Lim: R$ {card.limit} | Fecha dia {card.closingDay} | Vence dia {card.dueDay}
                    </span>
                  </div>
                  <button
                    onClick={() => handleRemoveCard(card.id)}
                    className="p-1 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add card form */}
            <div className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl space-y-2">
              <span className="font-bold text-slate-300 text-[11px] block">Adicionar Outro Cartão</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Nome do Cartão (Ex: Itaú)"
                  value={newCardName}
                  onChange={(e) => setNewCardName(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white"
                />
                <input
                  type="number"
                  placeholder="Limite R$"
                  value={newCardLimit}
                  onChange={(e) => setNewCardLimit(Number(e.target.value))}
                  className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white"
                />
              </div>
              <button
                type="button"
                onClick={handleAddCard}
                className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-[11px] rounded-lg flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Cartão</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Despesas Fixas */}
        {step === 4 && (
          <div className="space-y-4 text-xs">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>4. Principais Custos Fixos Mensais</span>
            </h3>

            <div className="space-y-2 max-h-40 overflow-y-auto no-scrollbar">
              {bills.map((bill) => (
                <div
                  key={bill.id}
                  className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold text-white block">{bill.title}</span>
                    <span className="text-[10px] text-slate-400">R$ {bill.amount} / mês</span>
                  </div>
                  <button
                    onClick={() => handleRemoveBill(bill.id)}
                    className="p-1 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl space-y-2">
              <span className="font-bold text-slate-300 text-[11px] block">Adicionar Conta Fixo</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Nome (Ex: Condomínio)"
                  value={newBillTitle}
                  onChange={(e) => setNewBillTitle(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white"
                />
                <input
                  type="number"
                  placeholder="Valor R$"
                  value={newBillAmount}
                  onChange={(e) => setNewBillAmount(Number(e.target.value))}
                  className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white"
                />
              </div>
              <button
                type="button"
                onClick={handleAddBill}
                className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-[11px] rounded-lg flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Custo Fixo</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: Metas e Conclusão */}
        {step === 5 && (
          <div className="space-y-4 text-xs">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>5. Meta de Economia & Resumo</span>
            </h3>

            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Quanto você quer economizar/investir por mês? (R$)</label>
              <input
                type="number"
                value={savingsTarget}
                onChange={(e) => setSavingsTarget(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-bold text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="p-4 bg-slate-950 border border-emerald-500/30 rounded-2xl space-y-2">
              <span className="font-bold text-emerald-400 text-xs block">Diagnóstico Inicial Pronto!</span>
              <ul className="text-slate-300 text-[11px] space-y-1">
                <li>• Salário cadastrado: R$ {salary.toLocaleString('pt-BR')} (Dia {salaryPayDay})</li>
                <li>• Saldo inicial em caixa: R$ {(bankAccountBalance + cashBalance).toLocaleString('pt-BR')}</li>
                <li>• Reserva em investimentos: R$ {emergencyFund.toLocaleString('pt-BR')}</li>
                <li>• {cards.length} cartão(ões) e {bills.length} custos fixos mapeados</li>
              </ul>
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg"
            >
              <span>Avançar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleFinishWizard}
              className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-extrabold text-xs rounded-xl shadow-xl flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Concluir e Salvar</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
