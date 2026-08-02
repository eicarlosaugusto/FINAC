export type TransactionType = 'income' | 'expense';

export type IncomeCategory =
  | 'salário'
  | 'renda extra'
  | 'freelances'
  | 'investimentos'
  | 'restituição'
  | 'presentes'
  | 'vendas'
  | 'outros';

export type ExpenseCategory =
  | 'Alimentação'
  | 'Transporte'
  | 'Moradia'
  | 'Saúde'
  | 'Educação'
  | 'Lazer'
  | 'Tia Carmen'
  | 'Animais'
  | 'Assinaturas'
  | 'Vestuário'
  | 'Cuidados Pessoais'
  | 'Serviços'
  | 'Impostos & Taxas'
  | 'Investimento'
  | 'Outros';

export interface SpecialExpenseRule {
  id: string;
  title: string; // Ex: "Vale Alimentação Tia Carmen"
  baseSource: string; // Ex: "Vale Alimentação"
  userSharePercentage: number; // Ex: 50%
  otherPartyName: string; // Ex: "Tia Carmen"
  otherPartySharePercentage: number; // Ex: 50%
  monthlyEstimatedTotal: number; // Ex: 800
  notes?: string;
  linkedCardId?: string;
}

export type ExpenseClassificationNature = 'fixa' | 'variável';
export type ExpenseClassificationPriority = 'essencial' | 'supérflua';
export type ExpenseClassificationTag = 'investimento' | 'educação' | 'lazer' | 'outros';

export type PaymentMethod = 'PIX' | 'Cartão de Crédito' | 'Cartão de Débito' | 'Boleto' | 'Dinheiro' | 'TED' | 'Vale Alimentação' | 'Vale Refeição' | 'Outro';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  merchant?: string;
  date: string; // YYYY-MM-DD
  category: string;
  subCategory?: string;
  isRecurring: boolean;
  classificationNature?: ExpenseClassificationNature;
  classificationPriority?: ExpenseClassificationPriority;
  classificationTag?: ExpenseClassificationTag;
  paymentMethod?: PaymentMethod;
  cardId?: string;
  accountDestination?: string;
  installmentsCount?: number;
  currentInstallment?: number;
  notes?: string;
  createdAt: string;
  // Identificador de origem da importação (ex: FITID do OFX, ou hash da fatura/extrato
  // de onde veio). Usado para deduplicação exata em reimportações do mesmo arquivo.
  sourceRef?: string;
  // Confiança da extração (0 a 1) quando o lançamento veio de OCR/IA. Ausente = manual/OFX (100%).
  extractionConfidence?: number;
}

export interface CategoryRule {
  id: string;
  merchantKeyword: string;
  category: string;
  subCategory?: string;
  isRecurring: boolean;
  classificationNature?: ExpenseClassificationNature;
  classificationPriority?: ExpenseClassificationPriority;
}

export interface CreditCard {
  id: string;
  name: string;
  bank: string;
  flag: 'Visa' | 'Mastercard' | 'Elo' | 'Amex' | 'Hipercard' | 'Outro';
  limit: number;
  closingDay: number; // 1 to 31
  dueDay: number; // 1 to 31
  color: string;
  usedLimit?: number;
  availableLimit?: number;
  nextMonthTotal?: number;
  lastInvoiceDate?: string;
}

export interface InstallmentPurchase {
  id: string;
  title: string;
  totalAmount: number;
  totalInstallments: number;
  remainingInstallments: number;
  paidAmount: number;
  installmentValue: number;
  cardId: string;
  startDate: string;
  category: string;
}

export type InvestmentCategory =
  | 'Tesouro'
  | 'CDB'
  | 'LCI'
  | 'LCA'
  | 'Ações'
  | 'ETFs'
  | 'FIIs'
  | 'Cripto'
  | 'Poupança'
  | 'Fundos'
  | 'Outros';

export interface Investment {
  id: string;
  name: string;
  category: InvestmentCategory;
  amountApplied: number;
  currentValuation: number;
  returnRate: string; // e.g., "100% CDI", "12% a.a."
  institution: string;
  monthlyContribution: number;
  notes?: string;
  lastUpdated: string;
}

export type AssetCategory =
  | 'Dinheiro'
  | 'Conta Corrente'
  | 'Conta Digital'
  | 'Investimentos'
  | 'Carro'
  | 'Moto'
  | 'Imóveis'
  | 'Outros bens';

export interface Asset {
  id: string;
  name: string;
  category: AssetCategory;
  value: number;
  description?: string;
}

export interface Budget {
  category: string;
  monthlyLimit: number;
}

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  category: string;
  targetDate: string; // YYYY-MM-DD
  monthlyContributionTarget: number;
}

export interface FixedBill {
  id: string;
  title: string;
  amount: number;
  category: string;
  dueDateDay: number; // Day of month 1..31
  isPaid: boolean;
  notes?: string;
  linkedCardId?: string;
}

export interface SubscriptionItem {
  id: string;
  name: string;
  monthlyCost: number;
  renewalDay: number;
  isAutoDetected: boolean;
  category: string;
  active: boolean;
  linkedCardId?: string;
}

export interface UserSettings {
  currency: string;
  theme: 'dark' | 'light';
  salary: number; // Salário fixo mensal
  salaryPayDay?: number; // Dia do pagamento (ex: 5)
  foodVoucher: number; // Vale alimentação disponível
  foodVoucherPayDay?: number; // Dia em que o vale alimentação cai no mês (ex: 1, 15, 30)
  savingsGoalTarget: number; // Meta de economia mensal R$
  pin?: string;
  isPinEnabled: boolean;
  firstDayOfMonth: number;
  backupAuto: boolean;
  isOnboardingCompleted?: boolean;
  cdiRateAnnual?: number; // Ex: 10.5%
}

export interface FinancialScoreBreakdown {
  score: number; // 0 to 100
  savingsRateScore: number; // 0-20
  expenseControlScore: number; // 0-20
  budgetAdherenceScore: number; // 0-20
  emergencyFundScore: number; // 0-20
  investmentDiversificationScore: number; // 0-20
  levelLabel: 'Excelente' | 'Muito Bom' | 'Bom' | 'Em Atenção' | 'Crítico';
  suggestions: string[];
}

export interface FinancialInsightCard {
  id: string;
  title: string;
  description: string;
  highlightText: string;
  type: 'alert' | 'success' | 'info' | 'tip';
  metricChange?: string;
}

export interface CompleteBackupData {
  version: string;
  exportDate: string;
  settings: UserSettings;
  transactions: Transaction[];
  categoryRules: CategoryRule[];
  creditCards: CreditCard[];
  installments: InstallmentPurchase[];
  investments: Investment[];
  assets: Asset[];
  budgets: Budget[];
  goals: Goal[];
  fixedBills: FixedBill[];
  subscriptions: SubscriptionItem[];
  specialRules?: SpecialExpenseRule[];
  customCategories?: string[];
}
