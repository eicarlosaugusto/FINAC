import React, { useState, useEffect, useCallback } from 'react';
import { StorageService } from './services/storage';
import { FinancialEngine } from './services/financialEngine';
import { CompleteBackupData, Transaction, TransactionType, CreditCard, InstallmentPurchase, Investment, Asset, Goal, Budget, FixedBill, SubscriptionItem, UserSettings } from './types/finance';

import { Header, ActiveTab } from './components/Header';
import { SharedFileProcessor } from './components/SharedFileProcessor';
import { DashboardView } from './components/DashboardView';
import { FinancialHealthView } from './components/FinancialHealthView';
import { MilestonesView } from './components/MilestonesView';
import { PaymentDecisionView } from './components/PaymentDecisionView';
import { QuickAddModal } from './components/QuickAddModal';
import { OCRInvoiceModal } from './components/OCRInvoiceModal';
import { OnboardingWizardModal } from './components/OnboardingWizardModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { TransactionsView } from './components/TransactionsView';
import { CreditCardsView } from './components/CreditCardsView';
import { InvestmentsView } from './components/InvestmentsView';
import { NetWorthView } from './components/NetWorthView';
import { BudgetAndGoalsView } from './components/BudgetAndGoalsView';
import { SubscriptionsAndBillsView } from './components/SubscriptionsAndBillsView';
import { CalendarView } from './components/CalendarView';
import { AIAssistantView } from './components/AIAssistantView';
import { SimulatorsView } from './components/SimulatorsView';
import { ReportsView } from './components/ReportsView';
import { BackupAndSettingsView } from './components/BackupAndSettingsView';
import { PinLockScreen } from './components/PinLockScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SaveStatusIndicator, SaveStatus } from './components/SaveStatusIndicator';

export default function App() {
  const [data, setData] = useState<CompleteBackupData | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [initialTransactionFilter, setInitialTransactionFilter] = useState<'all' | 'bank' | string>('all');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');

  // Modals
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickAddType, setQuickAddType] = useState<TransactionType>('expense');
  const [isOCROpen, setIsOCROpen] = useState(false);
  const [ocrDefaultDocType, setOcrDefaultDocType] = useState<'fatura' | 'extrato'>('fatura');
  const [ocrDefaultCardId, setOcrDefaultCardId] = useState<string | undefined>(undefined);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  const handleOpenOCR = (docType: 'fatura' | 'extrato' = 'fatura', cardId?: string) => {
    setOcrDefaultDocType(docType);
    setOcrDefaultCardId(cardId);
    setIsOCROpen(true);
  };

  // ---------------------------------------------------------------------
  // Núcleo de estado: TODA alteração de dados passa por aqui.
  //
  // Antes, cada handler fazia `const updatedData = { ...data, ... }` lendo
  // `data` diretamente do closure do componente. Se dois handlers rodassem
  // em sequência rápida (ex: import de OCR concluindo enquanto outra tela
  // ainda processava, ou dois cliques rápidos), o segundo lia uma versão
  // desatualizada de `data` e sobrescrevia a alteração do primeiro — essa
  // era a causa raiz de "dados que somem" e valores que ficavam
  // inconsistentes entre telas depois de salvos.
  //
  // Usar a forma funcional do setState (`setData(prev => ...)`) garante que
  // cada atualização sempre parte do estado mais recente, e persistir a
  // partir do mesmo `next` que vira o novo estado garante que o que é
  // salvo é sempre exatamente o que está na tela.
  // ---------------------------------------------------------------------
  const updateData = useCallback(
    (updater: (prev: CompleteBackupData) => CompleteBackupData) => {
      setData((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        setSaveStatus('saving');
        StorageService.saveAllData(next)
          .then((ok) => setSaveStatus(ok ? 'saved' : 'error'))
          .catch((err) => {
            console.error('Falha ao salvar dados', err);
            setSaveStatus('error');
          });
        return next;
      });
    },
    []
  );

  // Load initial state from StorageService
  useEffect(() => {
    async function loadData() {
      const loaded = await StorageService.getAllData();
      const processed = FinancialEngine.processAutomaticRules(loaded);
      setData(processed);
      if (processed !== loaded) {
        await StorageService.saveAllData(processed);
      }
      if (!processed.settings.isPinEnabled) {
        setIsUnlocked(true);
      }
    }
    loadData();
  }, []);

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span>Carregando Sistema de Inteligência Financeira...</span>
        </div>
      </div>
    );
  }

  // Security Lock Check
  if (data.settings.isPinEnabled && !isUnlocked) {
    return (
      <PinLockScreen
        correctPin={data.settings.pin || '1234'}
        onUnlock={() => setIsUnlocked(true)}
      />
    );
  }

  // Business Engine Computations
  const summary = FinancialEngine.computeSummary(data);
  const scoreData = FinancialEngine.calculateFinancialScore(data);
  const insights = FinancialEngine.generateSmartInsights(data);

  // Handlers — todos passam por updateData(prev => ...), nunca leem `data` direto.
  const handleAddTransaction = async (tx: Transaction) => {
    updateData((prev) => {
      const updatedTransactions = [tx, ...prev.transactions];
      let updatedCards = prev.creditCards;
      if (tx.type === 'expense' && tx.cardId) {
        updatedCards = FinancialEngine.recalculateCardLimit(updatedCards, tx, 'add');
      }
      return { ...prev, transactions: updatedTransactions, creditCards: updatedCards };
    });
  };

  const handleAddMultipleTransactions = async (newTxs: Transaction[], skipLimitUpdate: boolean = false) => {
    const safeNum = (val: any) => {
      const n = typeof val === 'number' ? val : parseFloat(String(val).replace(',', '.'));
      return isNaN(n) ? 0 : n;
    };

    updateData((prev) => {
      const existingSourceRefs = new Set(
        prev.transactions.map((t) => t.sourceRef).filter((ref): ref is string => !!ref)
      );

      const existingKeys = new Set(
        prev.transactions.map(
          (t) => `${t.date}_${safeNum(t.amount).toFixed(2)}_${(t.merchant || t.description || '').toLowerCase().trim()}_${t.type}`
        )
      );

      const uniqueNewTxs = newTxs.filter((tx) => {
        if (tx.sourceRef && existingSourceRefs.has(tx.sourceRef)) {
          return false;
        }
        const key = `${tx.date}_${safeNum(tx.amount).toFixed(2)}_${(tx.merchant || tx.description || '').toLowerCase().trim()}_${tx.type}`;
        if (existingKeys.has(key)) {
          return false;
        }
        if (tx.sourceRef) existingSourceRefs.add(tx.sourceRef);
        existingKeys.add(key);
        return true;
      });

      const duplicatesCount = newTxs.length - uniqueNewTxs.length;

      if (uniqueNewTxs.length === 0) {
        setTimeout(() => alert(`Todas as ${newTxs.length} transações deste arquivo/extrato já constam no seu aplicativo. Nenhuma duplicada foi criada.`), 100);
        return prev;
      }

      setTimeout(() => {
        if (duplicatesCount > 0) {
          alert(`${uniqueNewTxs.length} novas transações importadas com sucesso! (${duplicatesCount} transação(ões) que já existiam foram ignoradas para evitar duplicidade).`);
        } else {
          alert(`${uniqueNewTxs.length} novas transações importadas com sucesso!`);
        }
      }, 100);

      let updatedCards = [...prev.creditCards];
      if (!skipLimitUpdate) {
        uniqueNewTxs.forEach((tx) => {
          if (tx.type === 'expense' && tx.cardId) {
            updatedCards = FinancialEngine.recalculateCardLimit(updatedCards, tx, 'add');
          }
        });
      }

      const updatedTransactions = [...uniqueNewTxs, ...prev.transactions];
      return { ...prev, transactions: updatedTransactions, creditCards: updatedCards };
    });
  };

  const handleSyncAccountBalance = async (bankName: string, balance: number) => {
    updateData((prev) => ({
      ...prev,
      assets: FinancialEngine.updateBankBalanceFromExtrato(prev.assets, bankName, balance),
    }));
  };

  const handleExecuteCashTransfer = async (fromAssetId: string, toAssetId: string, amount: number) => {
    updateData((prev) => ({
      ...prev,
      assets: FinancialEngine.executeCashTransfer(prev.assets, fromAssetId, toAssetId, amount),
    }));
  };

  const handleUpdateAssetValue = async (assetId: string, newValue: number) => {
    updateData((prev) => ({
      ...prev,
      assets: prev.assets.map((a) => (a.id === assetId ? { ...a, value: newValue } : a)),
    }));
  };

  const handleUpdateSettings = async (newSettings: Partial<UserSettings>) => {
    updateData((prev) => ({ ...prev, settings: { ...prev.settings, ...newSettings } }));
  };

  const handleDeleteTransaction = async (id: string) => {
    updateData((prev) => {
      const txToDelete = prev.transactions.find((t) => t.id === id);
      const updatedTransactions = prev.transactions.filter((t) => t.id !== id);

      let updatedCards = prev.creditCards;
      if (txToDelete && txToDelete.type === 'expense' && txToDelete.paymentMethod === 'Cartão de Crédito' && txToDelete.cardId) {
        updatedCards = updatedCards.map((c) => {
          if (c.id === txToDelete.cardId) {
            const used = Math.max(0, (c.usedLimit || 0) - txToDelete.amount);
            const avail = Math.max(0, c.limit - used);
            return { ...c, usedLimit: used, availableLimit: avail };
          }
          return c;
        });
      }

      return { ...prev, transactions: updatedTransactions, creditCards: updatedCards };
    });
  };

  const handleAddCard = async (card: CreditCard) => {
    updateData((prev) => ({ ...prev, creditCards: [...prev.creditCards, card] }));
  };

  const handleUpdateCard = async (updatedCard: CreditCard) => {
    updateData((prev) => ({
      ...prev,
      creditCards: prev.creditCards.map((c) => (c.id === updatedCard.id ? updatedCard : c)),
    }));
  };

  const handleDeleteCard = async (cardId: string) => {
    updateData((prev) => ({ ...prev, creditCards: prev.creditCards.filter((c) => c.id !== cardId) }));
  };

  const handleAddInstallment = async (inst: InstallmentPurchase, skipLimitUpdate: boolean = false) => {
    updateData((prev) => {
      const updatedInstallments = [...prev.installments, inst];

      let updatedCards = prev.creditCards;
      if (inst.cardId && !skipLimitUpdate) {
        updatedCards = updatedCards.map((c) => {
          if (c.id === inst.cardId) {
            const amountToConsume = inst.totalAmount - inst.paidAmount;
            const used = (c.usedLimit || 0) + amountToConsume;
            const avail = Math.max(0, c.limit - used);
            return { ...c, usedLimit: used, availableLimit: avail };
          }
          return c;
        });
      }

      return { ...prev, installments: updatedInstallments, creditCards: updatedCards };
    });
  };

  const handleUpdateInstallment = async (updatedInst: InstallmentPurchase) => {
    updateData((prev) => {
      const oldInst = prev.installments.find((i) => i.id === updatedInst.id);
      const updatedInstallments = prev.installments.map((i) => (i.id === updatedInst.id ? updatedInst : i));

      let updatedCards = prev.creditCards;
      if (oldInst && oldInst.cardId === updatedInst.cardId && updatedInst.cardId) {
        const oldRemaining = oldInst.totalAmount - oldInst.paidAmount;
        const newRemaining = updatedInst.totalAmount - updatedInst.paidAmount;
        const diff = newRemaining - oldRemaining;
        if (diff !== 0) {
          updatedCards = updatedCards.map((c) => {
            if (c.id === updatedInst.cardId) {
              const used = Math.max(0, (c.usedLimit || 0) + diff);
              const avail = Math.max(0, c.limit - used);
              return { ...c, usedLimit: used, availableLimit: avail };
            }
            return c;
          });
        }
      } else if (oldInst) {
        if (oldInst.cardId) {
          updatedCards = updatedCards.map((c) => {
            if (c.id === oldInst.cardId) {
              const used = Math.max(0, (c.usedLimit || 0) - (oldInst.totalAmount - oldInst.paidAmount));
              const avail = Math.max(0, c.limit - used);
              return { ...c, usedLimit: used, availableLimit: avail };
            }
            return c;
          });
        }
        if (updatedInst.cardId) {
          updatedCards = updatedCards.map((c) => {
            if (c.id === updatedInst.cardId) {
              const used = (c.usedLimit || 0) + (updatedInst.totalAmount - updatedInst.paidAmount);
              const avail = Math.max(0, c.limit - used);
              return { ...c, usedLimit: used, availableLimit: avail };
            }
            return c;
          });
        }
      }

      return { ...prev, installments: updatedInstallments, creditCards: updatedCards };
    });
  };

  const handleDeleteInstallment = async (instId: string) => {
    updateData((prev) => {
      const instToDelete = prev.installments.find((i) => i.id === instId);
      const updatedInstallments = prev.installments.filter((i) => i.id !== instId);

      let updatedCards = prev.creditCards;
      if (instToDelete && instToDelete.cardId) {
        updatedCards = updatedCards.map((c) => {
          if (c.id === instToDelete.cardId) {
            const amountFreed = instToDelete.totalAmount - instToDelete.paidAmount;
            const used = Math.max(0, (c.usedLimit || 0) - amountFreed);
            const avail = Math.max(0, c.limit - used);
            return { ...c, usedLimit: used, availableLimit: avail };
          }
          return c;
        });
      }

      return { ...prev, installments: updatedInstallments, creditCards: updatedCards };
    });
  };

  const handleAddSubscription = async (sub: SubscriptionItem) => {
    updateData((prev) => ({ ...prev, subscriptions: [...prev.subscriptions, sub] }));
  };

  const handleUpdateSubscription = async (updatedSub: SubscriptionItem) => {
    updateData((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) => (s.id === updatedSub.id ? updatedSub : s)),
    }));
  };

  const handleDeleteSubscription = async (subId: string) => {
    updateData((prev) => ({ ...prev, subscriptions: prev.subscriptions.filter((s) => s.id !== subId) }));
  };

  const handleAddFixedBill = async (bill: FixedBill) => {
    updateData((prev) => ({ ...prev, fixedBills: [...prev.fixedBills, bill] }));
  };

  const handleUpdateFixedBill = async (updatedBill: FixedBill) => {
    updateData((prev) => ({
      ...prev,
      fixedBills: prev.fixedBills.map((b) => (b.id === updatedBill.id ? updatedBill : b)),
    }));
  };

  const handleDeleteFixedBill = async (billId: string) => {
    updateData((prev) => ({ ...prev, fixedBills: prev.fixedBills.filter((b) => b.id !== billId) }));
  };

  const handleAddSpecialRule = async (rule: any) => {
    updateData((prev) => ({ ...prev, specialRules: [...(prev.specialRules || []), rule] }));
  };

  const handleDeleteSpecialRule = async (ruleId: string) => {
    updateData((prev) => ({
      ...prev,
      specialRules: (prev.specialRules || []).filter((r) => r.id !== ruleId),
    }));
  };

  const handleAddCustomCategory = async (catName: string) => {
    updateData((prev) => {
      if (!catName || (prev.customCategories || []).includes(catName)) return prev;
      return { ...prev, customCategories: [...(prev.customCategories || []), catName] };
    });
  };

  const handleAddInvestment = async (inv: Investment) => {
    updateData((prev) => ({ ...prev, investments: [...prev.investments, inv] }));
  };

  const handleUpdateInvestment = async (updatedInv: Investment) => {
    updateData((prev) => ({
      ...prev,
      investments: prev.investments.map((i) => (i.id === updatedInv.id ? updatedInv : i)),
    }));
  };

  const handleDeleteInvestment = async (invId: string) => {
    updateData((prev) => ({ ...prev, investments: prev.investments.filter((i) => i.id !== invId) }));
  };

  const handleAddAsset = async (asset: Asset) => {
    updateData((prev) => ({ ...prev, assets: [...prev.assets, asset] }));
  };

  const handleUpdateAsset = async (updatedAsset: Asset) => {
    updateData((prev) => ({
      ...prev,
      assets: prev.assets.map((a) => (a.id === updatedAsset.id ? updatedAsset : a)),
    }));
  };

  const handleDeleteAsset = async (assetId: string) => {
    updateData((prev) => ({ ...prev, assets: prev.assets.filter((a) => a.id !== assetId) }));
  };

  const handleAddGoal = async (goal: Goal) => {
    updateData((prev) => ({ ...prev, goals: [...prev.goals, goal] }));
  };

  const handleUpdateGoal = async (updatedGoal: Goal) => {
    updateData((prev) => ({ ...prev, goals: prev.goals.map((g) => (g.id === updatedGoal.id ? updatedGoal : g)) }));
  };

  const handleDeleteGoal = async (goalId: string) => {
    updateData((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== goalId) }));
  };

  const handleUpdateBudget = async (budget: Budget) => {
    updateData((prev) => ({
      ...prev,
      budgets: prev.budgets.map((b) => (b.category === budget.category ? budget : b)),
    }));
  };

  const handleToggleBillPaid = async (billId: string) => {
    updateData((prev) => ({
      ...prev,
      fixedBills: prev.fixedBills.map((b) => (b.id === billId ? { ...b, isPaid: !b.isPaid } : b)),
    }));
  };

  // Restaurar backup precisa persistir imediatamente: antes disso não acontecia,
  // então um restore "funcionava" na tela mas sumia inteiro ao atualizar a página
  // (o storage continuava com os dados antigos).
  const handleRestoreData = async (newData: CompleteBackupData) => {
    setSaveStatus('saving');
    const ok = await StorageService.saveAllData(newData);
    setSaveStatus(ok ? 'saved' : 'error');
    setData(newData);
  };

  const handleSaveBaseline = async (newData: CompleteBackupData) => {
    setSaveStatus('saving');
    const ok = await StorageService.saveAllData(newData);
    setSaveStatus(ok ? 'saved' : 'error');
    setData(newData);
  };

  const handleProcessSharedFile = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('Texto extraído e copiado! Cole-o na caixa de importação.');
      handleOpenOCR('fatura');
    } catch (err) {
      alert('Não foi possível copiar automaticamente, mas o modal foi aberto.');
      handleOpenOCR('fatura');
    }
  };

  const handleOpenQuickAdd = (type: TransactionType = 'expense') => {
    setQuickAddType(type);
    setIsQuickAddOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white pb-16 md:pb-0">
      <SharedFileProcessor onProcessSharedFile={handleProcessSharedFile} />
      {/* Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenQuickAdd={handleOpenQuickAdd}
        onOpenOCR={handleOpenOCR}
        availableBalance={summary.availableBalance}
        isPinEnabled={data.settings.isPinEnabled}
        onLockPin={() => setIsUnlocked(false)}
        data={data}
      />

      <SaveStatusIndicator status={saveStatus} />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <ErrorBoundary viewName={activeTab}>
          {activeTab === 'dashboard' && (
            <DashboardView
              data={data}
              onOpenQuickAdd={handleOpenQuickAdd}
              onOpenOCR={handleOpenOCR}
              setActiveTab={setActiveTab}
              onToggleBillPaid={handleToggleBillPaid}
              onAddTransaction={handleAddTransaction}
              onAddFixedBill={handleAddFixedBill}
              onUpdateFixedBill={handleUpdateFixedBill}
              onUpdateAssetValue={handleUpdateAssetValue}
              onUpdateSettings={handleUpdateSettings}
            />
          )}

          {activeTab === 'health' && (
            <FinancialHealthView
              data={data}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'milestones' && (
            <MilestonesView
              data={data}
            />
          )}

          {activeTab === 'decision' && (
            <PaymentDecisionView
              data={data}
              onAddTransaction={handleAddTransaction}
              onAddInstallment={handleAddInstallment}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsView
              transactions={data.transactions}
              cards={data.creditCards}
              onOpenQuickAdd={handleOpenQuickAdd}
              onDeleteTransaction={handleDeleteTransaction}
              onOpenOCR={handleOpenOCR}
              initialSourceFilter={initialTransactionFilter}
            />
          )}

          {activeTab === 'cards' && (
            <CreditCardsView
              cards={data.creditCards}
              installments={data.installments}
              transactions={data.transactions}
              fixedBills={data.fixedBills}
              subscriptions={data.subscriptions}
              onOpenOCR={handleOpenOCR}
              onAddCard={handleAddCard}
              onUpdateCard={handleUpdateCard}
              onDeleteCard={handleDeleteCard}
              onAddInstallment={handleAddInstallment}
              onUpdateInstallment={handleUpdateInstallment}
              onDeleteInstallment={handleDeleteInstallment}
              onViewCardTransactions={(cardId) => {
                setInitialTransactionFilter(cardId);
                setActiveTab('transactions');
              }}
            />
          )}

          {activeTab === 'investments' && (
            <InvestmentsView
              investments={data.investments}
              monthlySalary={data.settings.salary || summary.monthlySalary || 5000}
              fixedBillsTotal={data.fixedBills.reduce((acc, b) => acc + b.amount, 0)}
              installmentsTotal={data.installments.reduce((acc, i) => acc + i.installmentValue, 0)}
              onAddInvestment={handleAddInvestment}
              onUpdateInvestment={handleUpdateInvestment}
              onDeleteInvestment={handleDeleteInvestment}
            />
          )}

          {activeTab === 'networth' && (
            <NetWorthView
              assets={data.assets}
              totalInvestments={data.investments.reduce((sum, inv) => sum + inv.currentValuation, 0)}
              onAddAsset={handleAddAsset}
              onUpdateAsset={handleUpdateAsset}
              onDeleteAsset={handleDeleteAsset}
              onExecuteCashTransfer={handleExecuteCashTransfer}
              onUpdateAssetValue={handleUpdateAssetValue}
            />
          )}

          {activeTab === 'goals' && (
            <BudgetAndGoalsView
              budgets={data.budgets}
              goals={data.goals}
              transactions={data.transactions}
              onAddGoal={handleAddGoal}
              onUpdateGoal={handleUpdateGoal}
              onDeleteGoal={handleDeleteGoal}
              onUpdateBudget={handleUpdateBudget}
            />
          )}

          {activeTab === 'subscriptions' && (
            <SubscriptionsAndBillsView
              cards={data.creditCards}
              fixedBills={data.fixedBills}
              subscriptions={data.subscriptions}
              onToggleBillPaid={handleToggleBillPaid}
              onAddFixedBill={handleAddFixedBill}
              onUpdateFixedBill={handleUpdateFixedBill}
              onDeleteFixedBill={handleDeleteFixedBill}
              onAddSubscription={handleAddSubscription}
              onUpdateSubscription={handleUpdateSubscription}
              onDeleteSubscription={handleDeleteSubscription}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              fixedBills={data.fixedBills}
              cards={data.creditCards}
              transactions={data.transactions}
              installments={data.installments}
            />
          )}

          {activeTab === 'ai' && (
            <AIAssistantView
              data={data}
              onAddSpecialRule={handleAddSpecialRule}
              onDeleteSpecialRule={handleDeleteSpecialRule}
              onAddTransaction={handleAddTransaction}
              onAddCard={handleAddCard}
              onAddFixedBill={handleAddFixedBill}
            />
          )}

          {activeTab === 'simulators' && <SimulatorsView />}

          {activeTab === 'reports' && <ReportsView data={data} />}

          {activeTab === 'settings' && (
            <BackupAndSettingsView
              data={data}
              onRestoreData={handleRestoreData}
              onUpdateSettings={handleUpdateSettings}
              onOpenOnboardingWizard={() => setIsOnboardingOpen(true)}
            />
          )}
        </ErrorBoundary>
      </main>

      {/* Touch-optimized Mobile Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenQuickAdd={handleOpenQuickAdd}
      />

      {/* Global Quick Add Modal */}
      <QuickAddModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        defaultType={quickAddType}
        cards={data.creditCards}
        categoryRules={data.categoryRules}
        onSaveTransaction={handleAddTransaction}
        transactions={data.transactions}
      />

      {/* Global OCR Fatura / Extrato Reader Modal */}
      <OCRInvoiceModal
        isOpen={isOCROpen}
        onClose={() => setIsOCROpen(false)}
        cards={data.creditCards}
        categoryRules={data.categoryRules}
        defaultDocType={ocrDefaultDocType}
        defaultCardId={ocrDefaultCardId}
        existingTransactions={data.transactions}
        onAddMultipleTransactions={handleAddMultipleTransactions}
        onUpdateCard={handleUpdateCard}
        onAddCard={handleAddCard}
        onAddInstallment={handleAddInstallment}
        onSyncAccountBalance={handleSyncAccountBalance}
      />

      {/* Onboarding Setup Wizard Modal */}
      <OnboardingWizardModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        initialData={data}
        onSaveBaseline={handleSaveBaseline}
        onOpenOCR={() => {
          setIsOnboardingOpen(false);
          setIsOCROpen(true);
        }}
      />
    </div>
  );
}
