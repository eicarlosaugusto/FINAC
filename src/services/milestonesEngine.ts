import { CompleteBackupData } from '../types/finance';

export interface BadgeMilestone {
  id: string;
  title: string;
  description: string;
  category: 'investments' | 'savings' | 'debt_free' | 'networth' | 'habits' | 'goals';
  iconName: 'Award' | 'ShieldCheck' | 'TrendingUp' | 'Sparkles' | 'Target' | 'Zap' | 'Wallet' | 'CheckCircle2' | 'Flame';
  requiredProgress: number;
  currentProgress: number;
  unit: string;
  isUnlocked: boolean;
  rewardXP: number;
  tipText: string;
}

export interface UserLevelInfo {
  level: number;
  title: string;
  currentXP: number;
  nextLevelXP: number;
  progressPercent: number;
  unlockedBadgesCount: number;
  totalBadgesCount: number;
}

export class MilestonesEngine {
  public static evaluateMilestones(data: CompleteBackupData): {
    badges: BadgeMilestone[];
    levelInfo: UserLevelInfo;
  } {
    // Computations from current backup data
    const totalInvested = data.investments.reduce((sum, inv) => sum + inv.currentValuation, 0);

    const liquidAccounts = data.assets
      .filter((a) => a.category === 'Conta Corrente' || a.category === 'Conta Digital' || a.category === 'Dinheiro')
      .reduce((sum, a) => sum + a.value, 0);

    const totalAssets = data.assets.reduce((sum, a) => sum + a.value, 0);
    const totalNetWorth = totalAssets + totalInvested;

    const currentMonthPrefix = new Date().toISOString().slice(0, 7);
    const currentMonthTxs = data.transactions.filter((t) => t.date.startsWith(currentMonthPrefix));

    const currentIncome = currentMonthTxs
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0) || data.settings.salary || 0;

    const currentExpense = currentMonthTxs
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const monthlySavings = currentIncome - currentExpense;
    const savingsRate = currentIncome > 0 ? Math.max(0, (monthlySavings / currentIncome) * 100) : 0;

    const monthlyCost = currentExpense || 2500;
    const emergencyReserves = totalInvested + liquidAccounts;
    const emergencyMonths = monthlyCost > 0 ? emergencyReserves / monthlyCost : 0;

    const totalTxs = data.transactions.length;
    const fixedBillsCount = data.fixedBills.length;
    const goalsCount = data.goals.length;
    const cardsCount = data.creditCards.length;

    // Badges List Definitions
    const badges: BadgeMilestone[] = [
      {
        id: 'badge-tx-10',
        title: 'Organizador Consciente',
        description: 'Registre pelo menos 10 lançamentos no aplicativo para construir histórico.',
        category: 'habits',
        iconName: 'Zap',
        requiredProgress: 10,
        currentProgress: Math.min(10, totalTxs),
        unit: 'lançamentos',
        isUnlocked: totalTxs >= 10,
        rewardXP: 100,
        tipText: 'A constância em registrar entradas e saídas garante previsão financeira realista!',
      },
      {
        id: 'badge-inv-1k',
        title: 'Primeira Semente (R$ 1.000 Investidos)',
        description: 'Acumule seus primeiros R$ 1.000 em investimentos ativos.',
        category: 'investments',
        iconName: 'TrendingUp',
        requiredProgress: 1000,
        currentProgress: Math.min(1000, totalInvested),
        unit: 'R$',
        isUnlocked: totalInvested >= 1000,
        rewardXP: 250,
        tipText: 'R$ 1.000 investidos no CDI rendem mais de R$ 10 por mês sem esforço!',
      },
      {
        id: 'badge-savings-20',
        title: 'Super Poupador (Taxa de Poupança > 20%)',
        description: 'Economize ao menos 20% da sua renda no mês atual.',
        category: 'savings',
        iconName: 'Flame',
        requiredProgress: 20,
        currentProgress: Math.min(20, Math.round(savingsRate)),
        unit: '%',
        isUnlocked: savingsRate >= 20,
        rewardXP: 200,
        tipText: 'Poupar 20% do salário garante independência financeira em menos tempo!',
      },
      {
        id: 'badge-emergency-3m',
        title: 'Reserva Blindada (3 Meses)',
        description: 'Construa uma reserva de emergência equivalente a 3 meses de custo de vida.',
        category: 'savings',
        iconName: 'ShieldCheck',
        requiredProgress: 3,
        currentProgress: Math.min(3, Math.round(emergencyMonths * 10) / 10),
        unit: 'meses',
        isUnlocked: emergencyMonths >= 3,
        rewardXP: 300,
        tipText: 'Uma reserva sólida evita que você recorra a juros de cheque especial em imprevistos.',
      },
      {
        id: 'badge-networth-10k',
        title: 'Patrimônio R$ 10.000',
        description: 'Alcance R$ 10.000 em patrimônio total acumulado (contas + investimentos + bens).',
        category: 'networth',
        iconName: 'Wallet',
        requiredProgress: 10000,
        currentProgress: Math.min(10000, totalNetWorth),
        unit: 'R$',
        isUnlocked: totalNetWorth >= 10000,
        rewardXP: 300,
        tipText: 'Seus primeiros R$ 10k abrem portas para novos ativos com maior rentabilidade.',
      },
      {
        id: 'badge-fixed-bills',
        title: 'Mestre da Previsibilidade',
        description: 'Cadastre ao menos 3 custos fixos para calcular seus compromissos recorrentes.',
        category: 'habits',
        iconName: 'CheckCircle2',
        requiredProgress: 3,
        currentProgress: Math.min(3, fixedBillsCount),
        unit: 'contas',
        isUnlocked: fixedBillsCount >= 3,
        rewardXP: 150,
        tipText: 'Mapear despesas fixas traz paz de espírito para saber exatamente quanto sobra.',
      },
      {
        id: 'badge-goals-created',
        title: 'Sonhador com Meta',
        description: 'Defina ao menos 1 meta financeira com prazo e valor objetivo.',
        category: 'goals',
        iconName: 'Target',
        requiredProgress: 1,
        currentProgress: Math.min(1, goalsCount),
        unit: 'meta',
        isUnlocked: goalsCount >= 1,
        rewardXP: 150,
        tipText: 'Metas com prazos claros aumentam em 3x as chances de conquista!',
      },
      {
        id: 'badge-networth-50k',
        title: 'Patrimônio R$ 50.000 (Marco de Prata)',
        description: 'Acumule R$ 50.000 em patrimônio acumulado.',
        category: 'networth',
        iconName: 'Award',
        requiredProgress: 50000,
        currentProgress: Math.min(50000, totalNetWorth),
        unit: 'R$',
        isUnlocked: totalNetWorth >= 50000,
        rewardXP: 500,
        tipText: 'Você já faz parte do grupo seletivo de brasileiros com reserva consistente!',
      },
      {
        id: 'badge-networth-100k',
        title: 'Patrimônio R$ 100.000 (Mestre Ouro)',
        description: 'Alcance a marca histórica de R$ 100.000 acumulados!',
        category: 'networth',
        iconName: 'Sparkles',
        requiredProgress: 100000,
        currentProgress: Math.min(100000, totalNetWorth),
        unit: 'R$',
        isUnlocked: totalNetWorth >= 100000,
        rewardXP: 1000,
        tipText: 'Juros compostos aceleram exponencialmente a partir deste marco!',
      },
    ];

    // Compute Level Progress
    const unlockedBadgesCount = badges.filter((b) => b.isUnlocked).length;
    const currentXP = badges
      .filter((b) => b.isUnlocked)
      .reduce((sum, b) => sum + b.rewardXP, 0);

    let level = 1;
    let title = 'Iniciante Financeiro';
    let nextLevelXP = 250;

    if (currentXP >= 1800) {
      level = 5;
      title = 'Mestre da Liberdade Financeira 👑';
      nextLevelXP = 2500;
    } else if (currentXP >= 1100) {
      level = 4;
      title = 'Estrategista de Elite 🚀';
      nextLevelXP = 1800;
    } else if (currentXP >= 600) {
      level = 3;
      title = 'Investidor Consciente 💡';
      nextLevelXP = 1100;
    } else if (currentXP >= 250) {
      level = 2;
      title = 'Organizador de Ativos 📈';
      nextLevelXP = 600;
    }

    const prevLevelThreshold = level === 1 ? 0 : level === 2 ? 250 : level === 3 ? 600 : level === 4 ? 1100 : 1800;
    const xpInCurrentLevel = currentXP - prevLevelThreshold;
    const xpNeededInCurrentLevel = nextLevelXP - prevLevelThreshold;
    const progressPercent = Math.min(100, Math.round((xpInCurrentLevel / xpNeededInCurrentLevel) * 100));

    return {
      badges,
      levelInfo: {
        level,
        title,
        currentXP,
        nextLevelXP,
        progressPercent,
        unlockedBadgesCount,
        totalBadgesCount: badges.length,
      },
    };
  }
}
