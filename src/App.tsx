import React, { useState, useEffect } from 'react';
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

export default function App() {
  const [data, setData] = useState<CompleteBackupData | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [initialTransactionFilter, setInitialTransactionFilter] = useState<'all' | 'bank' | string>('all');
  const [isUnlocked, setIsUnlocked] = useState(false);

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

  // Handlers
  const handleAddTransaction = async (tx: Transaction) => {
    const updatedTransactions = [tx, ...data.transactions];
    let updatedCards = data.creditCards;

    if (tx.type === 'expense' && tx.cardId) {
      updatedCards = FinancialEngine.recalculateCardLimit(updatedCards, tx, 'add');
    }

    const updatedData = { ...data, transactions: updatedTransactions, creditCards: updatedCards };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleAddMultipleTransactions = async (newTxs: Transaction[], skipLimitUpdate: boolean = false) => {
    const safeNum = (val: any) => {
      const n = typeof val === 'number' ? val : parseFloat(String(val).replace(',', '.'));
      return isNaN(n) ? 0 : n;
    };

    setData((prevData) => {
      if (!prevData) return prevData;

      const existingSourceRefs = new Set(
        prevData.transactions.map((t) => t.sourceRef).filter((ref): ref is string => !!ref)
      );

      const existingKeys = new Set(
        prevData.transactions.map(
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
        return prevData;
      }

      setTimeout(() => {
        if (duplicatesCount > 0) {
          alert(`${uniqueNewTxs.length} novas transações importadas com sucesso! (${duplicatesCount} transação(ões) que já existiam foram ignoradas para evitar duplicidade).`);
        } else {
          alert(`${uniqueNewTxs.length} novas transações importadas com sucesso!`);
        }
      }, 100);

      let updatedCards = [...prevData.creditCards];
      if (!skipLimitUpdate) {
        uniqueNewTxs.forEach((tx) => {
          if (tx.type === 'expense' && tx.cardId) {
            updatedCards = FinancialEngine.recalculateCardLimit(updatedCards, tx, 'add');
          }
        });
      }

      const updatedTransactions = [...uniqueNewTxs, ...prevData.transactions];
      const updatedData = { ...prevData, transactions: updatedTransactions, creditCards: updatedCards };
      StorageService.saveAllData(updatedData).catch(console.error);
      return updatedData;
    });
  };

  const handleSyncAccountBalance = async (bankName: string, balance: number) => {
    const updatedAssets = FinancialEngine.updateBankBalanceFromExtrato(data.assets, bankName, balance);
    const updatedData = { ...data, assets: updatedAssets };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleExecuteCashTransfer = async (fromAssetId: string, toAssetId: string, amount: number) => {
    const updatedAssets = FinancialEngine.executeCashTransfer(data.assets, fromAssetId, toAssetId, amount);
    const updatedData = { ...data, assets: updatedAssets };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleUpdateAssetValue = async (assetId: string, newValue: number) => {
    const updatedAssets = data.assets.map((a) => (a.id === assetId ? { ...a, value: newValue } : a));
    const updatedData = { ...data, assets: updatedAssets };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleUpdateSettings = async (newSettings: Partial<UserSettings>) => {
    const updatedData = { ...data, settings: { ...data.settings, ...newSettings } };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleDeleteTransaction = async (id: string) => {
    const txToDelete = data.transactions.find((t) => t.id === id);
    const updatedTransactions = data.transactions.filter((t) => t.id !== id);
    
    let updatedCards = data.creditCards;
    if (txToDelete && txToDelete.type === 'expense' && txToDelete.paymentMethod === 'Cartão de Crédito' && txToDelete.cardId) {
      updatedCards = updatedCards.map(c => {
        if (c.id === txToDelete.cardId) {
          const used = Math.max(0, (c.usedLimit || 0) - txToDelete.amount);
          const avail = Math.max(0, c.limit - used);
          return { ...c, usedLimit: used, availableLimit: avail };
        }
        return c;
      });
    }

    const updatedData = { ...data, transactions: updatedTransactions, creditCards: updatedCards };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleAddCard = async (card: CreditCard) => {
    setData((prev) => {
      if (!prev) return prev;
      const updatedCards = [...prev.creditCards, card];
      const updatedData = { ...prev, creditCards: updatedCards };
      StorageService.saveAllData(updatedData).catch(console.error);
      return updatedData;
    });
  };

  const handleUpdateCard = async (updatedCard: CreditCard) => {
    setData((prev) => {
      if (!prev) return prev;
      const updatedCards = prev.creditCards.map((c) => (c.id === updatedCard.id ? updatedCard : c));
      const updatedData = { ...prev, creditCards: updatedCards };
      StorageService.saveAllData(updatedData).catch(console.error);
      return updatedData;
    });
  };

  const handleDeleteCard = async (cardId: string) => {
    const updatedCards = data.creditCards.filter((c) => c.id !== cardId);
    const updatedData = { ...data, creditCards: updatedCards };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleAddInstallment = async (inst: InstallmentPurchase, skipLimitUpdate: boolean = false) => {
    setData((prev) => {
      if (!prev) return prev;
      const updatedInstallments = [...prev.installments, inst];
      
      let updatedCards = prev.creditCards;
      if (inst.cardId && !skipLimitUpdate) {
        updatedCards = updatedCards.map(c => {
          if (c.id === inst.cardId) {
            const amountToConsume = inst.totalAmount - inst.paidAmount; // usually paidAmount is 0 when just created
            const used = (c.usedLimit || 0) + amountToConsume;
            const avail = Math.max(0, c.limit - used);
            return { ...c, usedLimit: used, availableLimit: avail };
          }
          return c;
        });
      }

      const updatedData = { ...prev, installments: updatedInstallments, creditCards: updatedCards };
      StorageService.saveAllData(updatedData).catch(console.error);
      return updatedData;
    });
  };

  const handleUpdateInstallment = async (updatedInst: InstallmentPurchase) => {
    const oldInst = data.installments.find(i => i.id === updatedInst.id);
    const updatedInstallments = data.installments.map((i) => (i.id === updatedInst.id ? updatedInst : i));
    
    let updatedCards = data.creditCards;
    if (oldInst && oldInst.cardId === updatedInst.cardId && updatedInst.cardId) {
      // If card is the same, adjust the diff
      const oldRemaining = oldInst.totalAmount - oldInst.paidAmount;
      const newRemaining = updatedInst.totalAmount - updatedInst.paidAmount;
      const diff = newRemaining - oldRemaining;
      if (diff !== 0) {
        updatedCards = updatedCards.map(c => {
          if (c.id === updatedInst.cardId) {
            const used = Math.max(0, (c.usedLimit || 0) + diff);
            const avail = Math.max(0, c.limit - used);
            return { ...c, usedLimit: used, availableLimit: avail };
          }
          return c;
        });
      }
    } else if (oldInst) {
      // Changed card entirely or one is null
      if (oldInst.cardId) {
        updatedCards = updatedCards.map(c => {
          if (c.id === oldInst.cardId) {
            const used = Math.max(0, (c.usedLimit || 0) - (oldInst.totalAmount - oldInst.paidAmount));
            const avail = Math.max(0, c.limit - used);
            return { ...c, usedLimit: used, availableLimit: avail };
          }
          return c;
        });
      }
      if (updatedInst.cardId) {
        updatedCards = updatedCards.map(c => {
          if (c.id === updatedInst.cardId) {
            const used = (c.usedLimit || 0) + (updatedInst.totalAmount - updatedInst.paidAmount);
            const avail = Math.max(0, c.limit - used);
            return { ...c, usedLimit: used, availableLimit: avail };
          }
          return c;
        });
      }
    }

    const updatedData = { ...data, installments: updatedInstallments, creditCards: updatedCards };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleDeleteInstallment = async (instId: string) => {
    const instToDelete = data.installments.find((i) => i.id === instId);
    const updatedInstallments = data.installments.filter((i) => i.id !== instId);
    
    let updatedCards = data.creditCards;
    if (instToDelete && instToDelete.cardId) {
      updatedCards = updatedCards.map(c => {
        if (c.id === instToDelete.cardId) {
          const amountFreed = instToDelete.totalAmount - instToDelete.paidAmount;
          const used = Math.max(0, (c.usedLimit || 0) - amountFreed);
          const avail = Math.max(0, c.limit - used);
          return { ...c, usedLimit: used, availableLimit: avail };
        }
        return c;
      });
    }

    const updatedData = { ...data, installments: updatedInstallments, creditCards: updatedCards };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleAddSubscription = async (sub: SubscriptionItem) => {
    const updatedSubs = [...data.subscriptions, sub];
    const updatedData = { ...data, subscriptions: updatedSubs };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleUpdateSubscription = async (updatedSub: SubscriptionItem) => {
    const updatedSubs = data.subscriptions.map((s) => (s.id === updatedSub.id ? updatedSub : s));
    const updatedData = { ...data, subscriptions: updatedSubs };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleDeleteSubscription = async (subId: string) => {
    const updatedSubs = data.subscriptions.filter((s) => s.id !== subId);
    const updatedData = { ...data, subscriptions: updatedSubs };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleAddFixedBill = async (bill: FixedBill) => {
    const updatedBills = [...data.fixedBills, bill];
    const updatedData = { ...data, fixedBills: updatedBills };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleUpdateFixedBill = async (updatedBill: FixedBill) => {
    const updatedBills = data.fixedBills.map((b) => (b.id === updatedBill.id ? updatedBill : b));
    const updatedData = { ...data, fixedBills: updatedBills };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleDeleteFixedBill = async (billId: string) => {
    const updatedBills = data.fixedBills.filter((b) => b.id !== billId);
    const updatedData = { ...data, fixedBills: updatedBills };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleAddSpecialRule = async (rule: any) => {
    const updatedRules = [...(data.specialRules || []), rule];
    const updatedData = { ...data, specialRules: updatedRules };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleDeleteSpecialRule = async (ruleId: string) => {
    const updatedRules = (data.specialRules || []).filter((r) => r.id !== ruleId);
    const updatedData = { ...data, specialRules: updatedRules };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleAddCustomCategory = async (catName: string) => {
    if (!catName || (data.customCategories || []).includes(catName)) return;
    const updatedCats = [...(data.customCategories || []), catName];
    const updatedData = { ...data, customCategories: updatedCats };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleAddInvestment = async (inv: Investment) => {
    const updatedInvestments = [...data.investments, inv];
    const updatedData = { ...data, investments: updatedInvestments };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleUpdateInvestment = async (updatedInv: Investment) => {
    const updatedInvestments = data.investments.map((i) => (i.id === updatedInv.id ? updatedInv : i));
    const updatedData = { ...data, investments: updatedInvestments };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleDeleteInvestment = async (invId: string) => {
    const updatedInvestments = data.investments.filter((i) => i.id !== invId);
    const updatedData = { ...data, investments: updatedInvestments };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleAddAsset = async (asset: Asset) => {
    const updatedAssets = [...data.assets, asset];
    const updatedData = { ...data, assets: updatedAssets };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleUpdateAsset = async (updatedAsset: Asset) => {
    const updatedAssets = data.assets.map((a) => (a.id === updatedAsset.id ? updatedAsset : a));
    const updatedData = { ...data, assets: updatedAssets };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleDeleteAsset = async (assetId: string) => {
    const updatedAssets = data.assets.filter((a) => a.id !== assetId);
    const updatedData = { ...data, assets: updatedAssets };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleAddGoal = async (goal: Goal) => {
    const updatedGoals = [...data.goals, goal];
    const updatedData = { ...data, goals: updatedGoals };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleUpdateGoal = async (updatedGoal: Goal) => {
    const updatedGoals = data.goals.map((g) => (g.id === updatedGoal.id ? updatedGoal : g));
    const updatedData = { ...data, goals: updatedGoals };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleDeleteGoal = async (goalId: string) => {
    const updatedGoals = data.goals.filter((g) => g.id !== goalId);
    const updatedData = { ...data, goals: updatedGoals };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleUpdateBudget = async (budget: Budget) => {
    const updatedBudgets = data.budgets.map((b) => (b.category === budget.category ? budget : b));
    const updatedData = { ...data, budgets: updatedBudgets };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleToggleBillPaid = async (billId: string) => {
    const updatedBills = data.fixedBills.map((b) =>
      b.id === billId ? { ...b, isPaid: !b.isPaid } : b
    );
    const updatedData = { ...data, fixedBills: updatedBills };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleRestoreData = async (newData: CompleteBackupData) => {
    setData(newData);
  };

  const handleSaveBaseline = async (newData: CompleteBackupData) => {
    setData(newData);
    await StorageService.saveAllData(newData);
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

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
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
