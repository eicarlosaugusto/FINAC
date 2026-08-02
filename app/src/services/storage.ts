import {
  CompleteBackupData,
  Transaction,
  CategoryRule,
  CreditCard,
  InstallmentPurchase,
  Investment,
  Asset,
  Budget,
  Goal,
  FixedBill,
  SubscriptionItem,
  UserSettings,
} from '../types/finance';

const DB_NAME = 'InteligenciaFinanceiraDB';
const DB_VERSION = 1;
const STORAGE_KEY = 'finance_app_backup_state_v1';

const defaultSettings: UserSettings = {
  currency: 'BRL',
  theme: 'dark',
  salary: 5800,
  foodVoucher: 650,
  savingsGoalTarget: 1500,
  isPinEnabled: false,
  pin: '',
  firstDayOfMonth: 1,
  backupAuto: true,
};

const defaultCards: CreditCard[] = [
  {
    id: 'card-1',
    name: 'Nubank Ultravioleta',
    bank: 'Nubank',
    flag: 'Mastercard',
    limit: 12000,
    closingDay: 22,
    dueDay: 2,
    color: '#8A05BE',
  },
  {
    id: 'card-2',
    name: 'Inter Black',
    bank: 'Banco Inter',
    flag: 'Mastercard',
    limit: 8500,
    closingDay: 15,
    dueDay: 25,
    color: '#FF7A00',
  },
  {
    id: 'card-3',
    name: 'Itaú Click / Itaucard',
    bank: 'Itaú',
    flag: 'Visa',
    limit: 10000,
    closingDay: 20,
    dueDay: 28,
    color: '#EC7000',
  },
];

const defaultCategoryRules: CategoryRule[] = [
  {
    id: 'rule-1',
    merchantKeyword: 'netflix',
    category: 'Assinaturas',
    subCategory: 'Streaming',
    isRecurring: true,
    classificationNature: 'fixa',
    classificationPriority: 'supérflua',
  },
  {
    id: 'rule-2',
    merchantKeyword: 'spotify',
    category: 'Assinaturas',
    subCategory: 'Música',
    isRecurring: true,
    classificationNature: 'fixa',
    classificationPriority: 'supérflua',
  },
  {
    id: 'rule-3',
    merchantKeyword: 'academia',
    category: 'Saúde',
    subCategory: 'Fitness',
    isRecurring: true,
    classificationNature: 'fixa',
    classificationPriority: 'essencial',
  },
  {
    id: 'rule-4',
    merchantKeyword: 'mercado',
    category: 'Alimentação',
    subCategory: 'Supermercado',
    isRecurring: true,
    classificationNature: 'variável',
    classificationPriority: 'essencial',
  },
  {
    id: 'rule-5',
    merchantKeyword: 'aluguel',
    category: 'Moradia',
    subCategory: 'Aluguel',
    isRecurring: true,
    classificationNature: 'fixa',
    classificationPriority: 'essencial',
  },
  {
    id: 'rule-6',
    merchantKeyword: 'internet',
    category: 'Moradia',
    subCategory: 'Banda Larga',
    isRecurring: true,
    classificationNature: 'fixa',
    classificationPriority: 'essencial',
  },
];

const defaultInstallments: InstallmentPurchase[] = [
  {
    id: 'inst-1',
    title: 'iPhone 15 Pro',
    totalAmount: 6499,
    totalInstallments: 18,
    remainingInstallments: 6,
    paidAmount: 4332.66,
    installmentValue: 361.07,
    cardId: 'card-1',
    startDate: '2025-09-10',
    category: 'Compras',
  },
  {
    id: 'inst-2',
    title: 'Smart TV OLED 55',
    totalAmount: 4200,
    totalInstallments: 10,
    remainingInstallments: 3,
    paidAmount: 2940,
    installmentValue: 420,
    cardId: 'card-2',
    startDate: '2025-11-05',
    category: 'Compras',
  },
];

const defaultInvestments: Investment[] = [
  {
    id: 'inv-1',
    name: 'Tesouro Selic 2029',
    category: 'Tesouro',
    amountApplied: 12000,
    currentValuation: 13450,
    returnRate: '100% Selic',
    institution: 'Tesouro Direto',
    monthlyContribution: 800,
    notes: 'Reserva de emergência principal',
    lastUpdated: '2026-08-01',
  },
  {
    id: 'inv-2',
    name: 'CDB Banco Inter 102% CDI',
    category: 'CDB',
    amountApplied: 8000,
    currentValuation: 8720,
    returnRate: '102% CDI',
    institution: 'Banco Inter',
    monthlyContribution: 500,
    notes: 'Liquidez diária',
    lastUpdated: '2026-08-01',
  },
  {
    id: 'inv-3',
    name: 'HGLG11 - Logística',
    category: 'FIIs',
    amountApplied: 5000,
    currentValuation: 5380,
    returnRate: 'Dividend Yield 0.85%/mês',
    institution: 'XP Investimentos',
    monthlyContribution: 300,
    notes: 'Renda passiva mensal',
    lastUpdated: '2026-08-01',
  },
];

const defaultAssets: Asset[] = [
  {
    id: 'asset-1',
    name: 'Conta Corrente Inter',
    category: 'Conta Digital',
    value: 2870,
    description: 'Saldo operacional',
  },
  {
    id: 'asset-2',
    name: 'Conta Nubank',
    category: 'Conta Digital',
    value: 1450,
    description: 'Reserva mensal',
  },
  {
    id: 'asset-3',
    name: 'Carteira de Investimentos',
    category: 'Investimentos',
    value: 27550,
    description: 'Total investido acumulado',
  },
  {
    id: 'asset-4',
    name: 'Veículo Hyundai HB20 2023',
    category: 'Carro',
    value: 62000,
    description: 'Tabela FIPE atualizada',
  },
];

const defaultBudgets: Budget[] = [
  { category: 'Alimentação', monthlyLimit: 1400 },
  { category: 'Transporte', monthlyLimit: 500 },
  { category: 'Moradia', monthlyLimit: 1800 },
  { category: 'Lazer', monthlyLimit: 600 },
  { category: 'Assinaturas', monthlyLimit: 250 },
  { category: 'Saúde', monthlyLimit: 400 },
];

const defaultGoals: Goal[] = [
  {
    id: 'goal-1',
    title: 'Reserva de Emergência',
    targetAmount: 20000,
    currentAmount: 13450,
    category: 'Emergência',
    targetDate: '2026-12-31',
    monthlyContributionTarget: 1000,
  },
  {
    id: 'goal-2',
    title: 'Viagem de Fim de Ano',
    targetAmount: 8000,
    currentAmount: 3200,
    category: 'Viagem',
    targetDate: '2026-11-30',
    monthlyContributionTarget: 800,
  },
];

const defaultFixedBills: FixedBill[] = [
  { id: 'bill-1', title: 'Aluguel do Apê', amount: 1450, category: 'Moradia', dueDateDay: 5, isPaid: true },
  { id: 'bill-2', title: 'Condomínio', amount: 380, category: 'Moradia', dueDateDay: 10, isPaid: true },
  { id: 'bill-3', title: 'Energia Elétrica', amount: 165, category: 'Moradia', dueDateDay: 15, isPaid: false },
  { id: 'bill-4', title: 'Internet Fibra 500MB', amount: 120, category: 'Moradia', dueDateDay: 20, isPaid: false },
  { id: 'bill-5', title: 'Academia SmartFit', amount: 119.9, category: 'Saúde', dueDateDay: 25, isPaid: false },
];

const defaultSubscriptions: SubscriptionItem[] = [
  { id: 'sub-1', name: 'Netflix 4K', monthlyCost: 55.9, renewalDay: 12, isAutoDetected: true, category: 'Lazer', active: true },
  { id: 'sub-2', name: 'Spotify Family', monthlyCost: 34.9, renewalDay: 18, isAutoDetected: true, category: 'Lazer', active: true },
  { id: 'sub-3', name: 'Amazon Prime', monthlyCost: 19.9, renewalDay: 5, isAutoDetected: true, category: 'Lazer', active: true },
  { id: 'sub-4', name: 'Google One 200GB', monthlyCost: 11.9, renewalDay: 28, isAutoDetected: true, category: 'Serviços', active: true },
];

const defaultTransactions: Transaction[] = [
  {
    id: 'tx-1',
    type: 'income',
    amount: 5800,
    description: 'Salário Mensal - Tech Corp',
    date: '2026-08-01',
    category: 'salário',
    isRecurring: true,
    accountDestination: 'Conta Corrente Inter',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tx-2',
    type: 'income',
    amount: 650,
    description: 'Vale Alimentação Sodexo',
    date: '2026-08-01',
    category: 'renda extra',
    isRecurring: true,
    accountDestination: 'Vale Alimentação',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tx-3',
    type: 'income',
    amount: 850,
    description: 'Freelance UI Design',
    date: '2026-07-28',
    category: 'freelances',
    isRecurring: false,
    accountDestination: 'Conta Nubank',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tx-4',
    type: 'expense',
    amount: 320.5,
    description: 'Mercado Pão de Açúcar',
    merchant: 'Pão de Açúcar',
    date: '2026-08-01',
    category: 'Alimentação',
    subCategory: 'Supermercado',
    isRecurring: true,
    classificationNature: 'variável',
    classificationPriority: 'essencial',
    paymentMethod: 'Cartão de Crédito',
    cardId: 'card-1',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tx-5',
    type: 'expense',
    amount: 55.9,
    description: 'Assinatura Netflix',
    merchant: 'Netflix',
    date: '2026-08-01',
    category: 'Assinaturas',
    isRecurring: true,
    classificationNature: 'fixa',
    classificationPriority: 'supérflua',
    paymentMethod: 'Cartão de Crédito',
    cardId: 'card-1',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tx-6',
    type: 'expense',
    amount: 1450,
    description: 'Aluguel do Mês',
    merchant: 'Imobiliária',
    date: '2026-08-01',
    category: 'Moradia',
    isRecurring: true,
    classificationNature: 'fixa',
    classificationPriority: 'essencial',
    paymentMethod: 'PIX',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tx-7',
    type: 'expense',
    amount: 85.4,
    description: 'Almoço Restaurante Silva',
    merchant: 'Restaurante Silva',
    date: '2026-07-31',
    category: 'Alimentação',
    subCategory: 'Restaurante',
    isRecurring: false,
    classificationNature: 'variável',
    classificationPriority: 'supérflua',
    paymentMethod: 'Cartão de Débito',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tx-8',
    type: 'expense',
    amount: 1600,
    description: 'Aporte Mensal Tesouro & CDB',
    date: '2026-08-01',
    category: 'Investimento',
    isRecurring: true,
    classificationNature: 'fixa',
    classificationPriority: 'essencial',
    classificationTag: 'investimento',
    paymentMethod: 'TED',
    createdAt: new Date().toISOString(),
  },
];

export function getInitialFullData(): CompleteBackupData {
  return {
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    settings: defaultSettings,
    transactions: defaultTransactions,
    categoryRules: defaultCategoryRules,
    creditCards: defaultCards,
    installments: defaultInstallments,
    investments: defaultInvestments,
    assets: defaultAssets,
    budgets: defaultBudgets,
    goals: defaultGoals,
    fixedBills: defaultFixedBills,
    subscriptions: defaultSubscriptions,
  };
}

export class StorageService {
  private static async openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      request.onupgradeneeded = (e: any) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('appData')) {
          db.createObjectStore('appData', { keyPath: 'id' });
        }
      };
    });
  }

  public static async loadData(): Promise<CompleteBackupData> {
    let fromIdb: CompleteBackupData | null = null;
    let fromLocal: CompleteBackupData | null = null;

    // 1. IndexedDB
    try {
      const db = await this.openDB();
      const tx = db.transaction('appData', 'readonly');
      const store = tx.objectStore('appData');
      const req = store.get('main_backup');

      const result = await new Promise<any>((resolve) => {
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      });

      if (result && result.data) {
        fromIdb = result.data as CompleteBackupData;
      }
    } catch (e) {
      console.warn('IndexedDB read failed', e);
    }

    // 2. LocalStorage
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        fromLocal = JSON.parse(raw) as CompleteBackupData;
      }
    } catch (e) {
      console.warn('LocalStorage read failed', e);
    }

    // 3. Reconcile: se ambos existem, usa o mais recente por `exportDate` em
    // vez de sempre confiar cegamente no IndexedDB — se uma das duas
    // gravações tivesse falhado silenciosamente no passado, o outro storage
    // pode estar mais atualizado.
    if (fromIdb && fromLocal) {
      const idbDate = new Date(fromIdb.exportDate || 0).getTime();
      const localDate = new Date(fromLocal.exportDate || 0).getTime();
      return localDate > idbDate ? fromLocal : fromIdb;
    }
    if (fromIdb) return fromIdb;
    if (fromLocal) return fromLocal;

    // 4. Nenhum dos dois tinha dados: primeira execução, cria o dataset inicial.
    const initial = getInitialFullData();
    await this.saveData(initial);
    return initial;
  }

  public static async getAllData(): Promise<CompleteBackupData> {
    return this.loadData();
  }

  /**
   * Retorna `true` se os dados foram efetivamente persistidos em pelo menos
   * um dos dois storages. Antes, o `put()` do IndexedDB não era aguardado
   * nem tinha tratamento de erro — se a transação falhasse (comum em modo
   * anônimo, quota excedida, ou Safari com IndexedDB desabilitado), o app
   * seguia como se tivesse salvo normalmente e o usuário só percebia a
   * perda de dados ao recarregar a página.
   */
  public static async saveData(data: CompleteBackupData): Promise<boolean> {
    data.exportDate = new Date().toISOString();
    let localOk = false;
    let idbOk = false;

    // 1. LocalStorage (síncrono, mais confiável como fallback rápido)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      localOk = true;
    } catch (e) {
      console.warn('LocalStorage write error', e);
    }

    // 2. IndexedDB (aguardando a transação de verdade)
    try {
      const db = await this.openDB();
      idbOk = await new Promise<boolean>((resolve) => {
        const tx = db.transaction('appData', 'readwrite');
        const store = tx.objectStore('appData');
        store.put({ id: 'main_backup', data, updatedAt: new Date().toISOString() });
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => {
          console.warn('IndexedDB transaction error', tx.error);
          resolve(false);
        };
        tx.onabort = () => {
          console.warn('IndexedDB transaction aborted', tx.error);
          resolve(false);
        };
      });
    } catch (e) {
      console.warn('IndexedDB write error', e);
    }

    return localOk || idbOk;
  }

  public static async saveAllData(data: CompleteBackupData): Promise<boolean> {
    return this.saveData(data);
  }

  public static exportJSON(data: CompleteBackupData): string {
    return JSON.stringify(data, null, 2);
  }

  public static downloadBackupFile(data: CompleteBackupData): void {
    const jsonStr = this.exportJSON(data);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inteligencia_financeira_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
