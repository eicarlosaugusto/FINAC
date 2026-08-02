import {
  CompleteBackupData,
  FinancialScoreBreakdown,
  FinancialInsightCard,
  Transaction,
  CategoryRule,
  CreditCard,
  InstallmentPurchase,
  Investment,
  Asset,
  Goal,
  Budget,
  SubscriptionItem,
  FixedBill,
} from '../types/finance';

export class FinancialEngine {
  public static recalculateCardLimit(cards: CreditCard[], tx: Transaction, action: 'add' | 'remove'): CreditCard[] {
    return cards.map(c => {
      if (c.id === tx.cardId) {
        let used = c.usedLimit || 0;
        if (action === 'add') {
          used = used + tx.amount;
        } else {
          used = Math.max(0, used - tx.amount);
        }
        const avail = Math.max(0, c.limit - used);
        return { ...c, usedLimit: used, availableLimit: avail };
      }
      return c;
    });
  }

  // 1. Auto-learn / Classify Merchant Name
  public static classifyMerchant(
    merchantOrDesc: string,
    rules: CategoryRule[]
  ): {
    category: string;
    subCategory?: string;
    isRecurring: boolean;
    classificationNature?: 'fixa' | 'variável';
    classificationPriority?: 'essencial' | 'supérflua';
    matchedRule?: CategoryRule;
  } {
    const text = merchantOrDesc.toLowerCase().trim();

    for (const rule of rules) {
      if (text.includes(rule.merchantKeyword.toLowerCase())) {
        return {
          category: rule.category,
          subCategory: rule.subCategory,
          isRecurring: rule.isRecurring,
          classificationNature: rule.classificationNature,
          classificationPriority: rule.classificationPriority,
          matchedRule: rule,
        };
      }
    }

    // Default smart heuristics for well known Brazilian merchants
    if (text.includes('netflix')) return { category: 'Assinaturas', subCategory: 'Streaming', isRecurring: true, classificationNature: 'fixa', classificationPriority: 'supérflua' };
    if (text.includes('spotify')) return { category: 'Assinaturas', subCategory: 'Música', isRecurring: true, classificationNature: 'fixa', classificationPriority: 'supérflua' };
    if (text.includes('academia') || text.includes('smartfit')) return { category: 'Saúde', subCategory: 'Fitness', isRecurring: true, classificationNature: 'fixa', classificationPriority: 'essencial' };
    if (text.includes('mercado') || text.includes('pao de acucar') || text.includes('carrefour') || text.includes('atacadao')) return { category: 'Alimentação', subCategory: 'Supermercado', isRecurring: true, classificationNature: 'variável', classificationPriority: 'essencial' };
    if (text.includes('aluguel')) return { category: 'Moradia', subCategory: 'Aluguel', isRecurring: true, classificationNature: 'fixa', classificationPriority: 'essencial' };
    if (text.includes('internet') || text.includes('claro') || text.includes('vivo')) return { category: 'Moradia', subCategory: 'Internet', isRecurring: true, classificationNature: 'fixa', classificationPriority: 'essencial' };
    if (text.includes('uber') || text.includes('99') || text.includes('postor') || text.includes('shell')) return { category: 'Transporte', subCategory: 'App / Combustível', isRecurring: false, classificationNature: 'variável', classificationPriority: 'essencial' };
    if (text.includes('ifood') || text.includes('delivery') || text.includes('rappi')) return { category: 'Alimentação', subCategory: 'Delivery', isRecurring: false, classificationNature: 'variável', classificationPriority: 'supérflua' };

    return {
      category: 'Outros',
      isRecurring: false,
      classificationNature: 'variável',
      classificationPriority: 'supérflua',
    };
  }

  // 2. Compute Dashboard Summary Indicators
  public static computeSummary(data: CompleteBackupData) {
    const currentMonthPrefix = new Date().toISOString().slice(0, 7); // YYYY-MM
    const prevMonth = new Date();
    prevMonth.setMonth(prevMonth.getMonth() - 1);
    const prevMonthPrefix = prevMonth.toISOString().slice(0, 7);

    // Current Month Transactions
    const currentTxs = data.transactions.filter((t) => t.date.startsWith(currentMonthPrefix));
    const prevTxs = data.transactions.filter((t) => t.date.startsWith(prevMonthPrefix));

    const currentIncome = currentTxs
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const prevIncome = prevTxs
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const currentExpense = currentTxs
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const prevExpense = prevTxs
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    // Total Invested
    const totalInvested = data.investments.reduce((sum, inv) => sum + inv.currentValuation, 0);

    // Total Assets / Net Worth
    const totalAssetsValue = data.assets.reduce((sum, a) => sum + a.value, 0);

    // Saldo Disponível (Liquid cash accounts + net current balance)
    const liquidAccounts = data.assets
      .filter((a) => a.category === 'Conta Corrente' || a.category === 'Conta Digital' || a.category === 'Dinheiro')
      .reduce((sum, a) => sum + a.value, 0);

    // Saldo Livre = soma das contas líquidas do usuário (fonte única de verdade).
    // Antes este valor somava também (receitas - despesas) do mês por cima do saldo
    // das contas, o que causava contagem em dobro sempre que uma transação já
    // estava refletida no saldo da conta (ex: após sincronizar extrato via OCR) —
    // essa era a causa raiz dos "saldos que não batem" entre Dashboard e Saúde
    // Financeira. `monthlyNetFlow` abaixo mantém a movimentação do mês disponível
    // separadamente, sem misturar as duas coisas.
    const availableBalance = liquidAccounts;

    // Salary & Food voucher calculation
    const monthlySalary = data.settings.salary || currentIncome;
    const baseFoodVoucher = data.settings.foodVoucher || 0;

    // Calculate Food Voucher (VA/VR) Income and Expense for current month
    const foodVoucherIncomeTxs = currentTxs
      .filter((t) => t.type === 'income' && (
        t.category.toLowerCase().includes('vale') ||
        t.category.toLowerCase().includes('vr') ||
        t.category.toLowerCase().includes('va') ||
        t.description.toLowerCase().includes('vale') ||
        t.description.toLowerCase().includes('vr') ||
        t.description.toLowerCase().includes('va')
      ))
      .reduce((sum, t) => sum + t.amount, 0);

    const foodVoucherIncome = foodVoucherIncomeTxs > 0 ? foodVoucherIncomeTxs : baseFoodVoucher;

    const foodVoucherExpense = currentTxs
      .filter((t) => t.type === 'expense' && (
        t.category.toLowerCase().includes('vale') ||
        t.category.toLowerCase().includes('vr') ||
        t.category.toLowerCase().includes('va') ||
        t.paymentMethod?.toLowerCase().includes('vale') ||
        t.paymentMethod?.toLowerCase().includes('vr') ||
        t.description.toLowerCase().includes('tia carmen')
      ))
      .reduce((sum, t) => sum + t.amount, 0);

    const foodVoucherBalance = Math.max(0, foodVoucherIncome - foodVoucherExpense);
    const cashBalance = Math.max(0, availableBalance - foodVoucherBalance);

    // Monthly Savings
    const monthlySavings = currentIncome - currentExpense;

    // Budget utilization
    const totalBudgetLimit = data.budgets.reduce((sum, b) => sum + b.monthlyLimit, 0);
    const budgetUsagePercent = totalBudgetLimit > 0 ? Math.round((currentExpense / totalBudgetLimit) * 100) : 0;

    // Savings goal percentage
    const targetSavings = data.settings.savingsGoalTarget || 1500;
    const savingsGoalPercent = targetSavings > 0 ? Math.min(100, Math.round((Math.max(0, monthlySavings) / targetSavings) * 100)) : 0;

    // Changes compared to last month
    const expenseChangePercent = prevExpense > 0 ? Math.round(((currentExpense - prevExpense) / prevExpense) * 100) : 0;
    const balanceChangePercent = prevIncome > 0 ? Math.round(((currentIncome - currentExpense - (prevIncome - prevExpense)) / prevIncome) * 100) : 0;

    return {
      availableBalance,
      cashBalance,
      foodVoucherBalance,
      monthlySalary,
      foodVoucherIncome,
      foodVoucher: baseFoodVoucher,
      currentExpense,
      currentIncome,
      totalInvested,
      totalNetWorth: totalAssetsValue + totalInvested,
      monthlySavings,
      budgetUsagePercent,
      savingsGoalPercent,
      targetSavings,
      totalBudgetLimit,
      expenseChangePercent,
      balanceChangePercent,
    };
  }

  // 3. Compute Financial Score (0 to 100)
  public static calculateFinancialScore(data: CompleteBackupData): FinancialScoreBreakdown {
    const summary = this.computeSummary(data);

    // 1) Savings Rate (max 20 pts)
    const savingsRate = summary.currentIncome > 0 ? (summary.monthlySavings / summary.currentIncome) * 100 : 0;
    let savingsRateScore = 0;
    if (savingsRate >= 30) savingsRateScore = 20;
    else if (savingsRate >= 20) savingsRateScore = 16;
    else if (savingsRate >= 10) savingsRateScore = 12;
    else if (savingsRate > 0) savingsRateScore = 6;

    // 2) Expense Control (max 20 pts)
    let expenseControlScore = 20;
    if (summary.currentExpense > summary.currentIncome) expenseControlScore = 0;
    else if (summary.currentExpense > summary.currentIncome * 0.9) expenseControlScore = 8;
    else if (summary.currentExpense > summary.currentIncome * 0.7) expenseControlScore = 14;

    // 3) Budget Adherence (max 20 pts)
    let budgetAdherenceScore = 20;
    if (summary.budgetUsagePercent > 100) budgetAdherenceScore = 5;
    else if (summary.budgetUsagePercent > 85) budgetAdherenceScore = 12;
    else if (summary.budgetUsagePercent > 70) budgetAdherenceScore = 16;

    // 4) Emergency Fund Coverage (max 20 pts)
    // Emergency fund = Liquid assets + Tesouro/CDB vs 6x monthly expenses
    const emergencyReserves = summary.totalInvested + summary.availableBalance;
    const monthlyCost = summary.currentExpense || 3000;
    const emergencyMonths = emergencyReserves / monthlyCost;
    let emergencyFundScore = 0;
    if (emergencyMonths >= 6) emergencyFundScore = 20;
    else if (emergencyMonths >= 3) emergencyFundScore = 15;
    else if (emergencyMonths >= 1) emergencyFundScore = 10;
    else if (emergencyMonths > 0) emergencyFundScore = 5;

    // 5) Diversification & Debt control (max 20 pts)
    const investmentCategoriesCount = new Set(data.investments.map((i) => i.category)).size;
    let investmentDiversificationScore = Math.min(20, investmentCategoriesCount * 5 + 5);

    const totalScore = savingsRateScore + expenseControlScore + budgetAdherenceScore + emergencyFundScore + investmentDiversificationScore;

    let levelLabel: 'Excelente' | 'Muito Bom' | 'Bom' | 'Em Atenção' | 'Crítico' = 'Bom';
    if (totalScore >= 85) levelLabel = 'Excelente';
    else if (totalScore >= 70) levelLabel = 'Muito Bom';
    else if (totalScore >= 50) levelLabel = 'Bom';
    else if (totalScore >= 35) levelLabel = 'Em Atenção';
    else levelLabel = 'Crítico';

    const suggestions: string[] = [];
    if (savingsRateScore < 16) suggestions.push('Aumente sua taxa de poupança investindo pelo menos 20% da sua renda assim que receber.');
    if (emergencyFundScore < 15) suggestions.push('Sua reserva de emergência cobre menos de 3 meses de custos fixos. Foque em aportes no Tesouro Selic ou CDB.');
    if (budgetAdherenceScore < 16) suggestions.push('Atenção aos limites de orçamento das categorias de maior gasto (Alimentação / Lazer).');
    if (investmentDiversificationScore < 15) suggestions.push('Diversifique seus investimentos entre Renda Fixa (CDB/Tesouro) e Renda Variável (FIIs/Ações).');

    return {
      score: totalScore,
      savingsRateScore,
      expenseControlScore,
      budgetAdherenceScore,
      emergencyFundScore,
      investmentDiversificationScore,
      levelLabel,
      suggestions,
    };
  }

  // Dynamic calculation of recommended monthly investment target based on financial health score & debt ratio
  public static computeDynamicAporteTarget(data: CompleteBackupData) {
    const summary = this.computeSummary(data);
    const scoreBreakdown = this.calculateFinancialScore(data);
    const fixedBillsTotal = data.fixedBills.reduce((acc, b) => acc + b.amount, 0);
    const installmentsTotal = data.installments.reduce((acc, i) => acc + i.installmentValue, 0);

    const salary = summary.monthlySalary || 5000;
    const committedRate = salary > 0 ? ((fixedBillsTotal + installmentsTotal) / salary) * 100 : 0;

    let targetPercentage = 15;
    let reason = 'Saúde financeira moderada. Recomenda-se aportar 15% da renda.';

    if (scoreBreakdown.score >= 80 && committedRate < 35) {
      targetPercentage = 25;
      reason = 'Excelente saúde financeira e baixo comprometimento fixo! Meta recomendada de 25% de aporte para acelerar independência.';
    } else if (scoreBreakdown.score >= 60 && committedRate < 50) {
      targetPercentage = 18;
      reason = 'Boa saúde financeira. Meta recomendada de 18% da renda para patrimônio crescente.';
    } else if (committedRate >= 60 || scoreBreakdown.score < 45) {
      targetPercentage = 8;
      reason = 'Atenção ao risco: Comprometimento alto de faturas/contas. Meta ajustada para 8% preservando liquidez para dívidas.';
    } else {
      targetPercentage = 12;
      reason = 'Equilíbrio financeiro em construção. Meta recomendada de 12% da renda.';
    }

    const recommendedAmount = Math.round((salary * targetPercentage) / 100);

    return {
      recommendedPercentage: targetPercentage,
      recommendedAmount,
      reason,
      score: scoreBreakdown.score,
      committedRate: Math.round(committedRate),
    };
  }

  // 4. Generate Smart Insight Cards from real transaction patterns
  public static generateSmartInsights(data: CompleteBackupData): FinancialInsightCard[] {
    const insights: FinancialInsightCard[] = [];
    const currentMonthPrefix = new Date().toISOString().slice(0, 7);

    // Weekend vs Weekday spending calculation
    const currentTxs = data.transactions.filter((t) => t.type === 'expense' && t.date.startsWith(currentMonthPrefix));
    let weekendTotal = 0;
    let weekendCount = 0;
    let weekdayTotal = 0;
    let weekdayCount = 0;

    currentTxs.forEach((t) => {
      const day = new Date(t.date).getDay();
      if (day === 0 || day === 6) {
        weekendTotal += t.amount;
        weekendCount++;
      } else {
        weekdayTotal += t.amount;
        weekdayCount++;
      }
    });

    const weekendAvg = weekendCount > 0 ? weekendTotal / weekendCount : 0;
    const weekdayAvg = weekdayCount > 0 ? weekdayTotal / weekdayCount : 0;

    if (weekendAvg > weekdayAvg && weekdayAvg > 0) {
      const pctHigher = Math.round(((weekendAvg - weekdayAvg) / weekdayAvg) * 100);
      insights.push({
        id: 'ins-weekend',
        title: 'Média de Fim de Semana',
        description: 'Seus gastos médios aos sábados e domingos estão mais elevados.',
        highlightText: `Sua média aos finais de semana é ${pctHigher}% maior que nos dias úteis.`,
        type: 'info',
        metricChange: `+${pctHigher}%`,
      });
    }

    // Delivery & Restaurant check
    const deliveryExpenses = currentTxs
      .filter((t) => t.subCategory === 'Delivery' || t.merchant?.toLowerCase().includes('ifood') || t.description.toLowerCase().includes('delivery'))
      .reduce((sum, t) => sum + t.amount, 0);

    if (deliveryExpenses > 250) {
      const potentialCut = Math.round(deliveryExpenses * 0.3);
      insights.push({
        id: 'ins-delivery',
        title: 'Oportunidade de Economia em Delivery',
        description: `Você gastou R$ ${deliveryExpenses.toFixed(2)} em entregas este mês.`,
        highlightText: `Se reduzir 30% dos pedidos, economizará R$ ${potentialCut} por mês (R$ ${(potentialCut * 12).toLocaleString('pt-BR')} no ano).`,
        type: 'alert',
        metricChange: `R$ ${potentialCut}/mês`,
      });
    }

    // Auto Detected Subscriptions Total
    const subTotal = data.subscriptions.filter((s) => s.active).reduce((sum, s) => sum + s.monthlyCost, 0);
    if (subTotal > 0) {
      insights.push({
        id: 'ins-subs',
        title: 'Gestão de Assinaturas Ativas',
        description: `Você possui ${data.subscriptions.length} assinaturas recorrentes identificadas.`,
        highlightText: `Total de R$ ${subTotal.toFixed(2)}/mês em assinaturas digitais e serviços.`,
        type: 'success',
        metricChange: `R$ ${subTotal.toFixed(2)}`,
      });
    }

    return insights;
  }

  // 5. Financial Simulators
  public static simulateCompoundInterest(
    initialAmount: number,
    monthlyDeposit: number,
    annualRatePercent: number,
    years: number
  ) {
    const months = years * 12;
    const monthlyRate = Math.pow(1 + annualRatePercent / 100, 1 / 12) - 1;

    let balance = initialAmount;
    let totalInvested = initialAmount;
    const evolution: { month: number; totalInvested: number; totalInterest: number; balance: number }[] = [];

    for (let m = 1; m <= months; m++) {
      const interest = balance * monthlyRate;
      balance += interest + monthlyDeposit;
      totalInvested += monthlyDeposit;

      if (m % 12 === 0 || m === months) {
        evolution.push({
          month: m,
          totalInvested: Math.round(totalInvested),
          totalInterest: Math.round(balance - totalInvested),
          balance: Math.round(balance),
        });
      }
    }

    return {
      finalBalance: Math.round(balance),
      totalInvested: Math.round(totalInvested),
      totalInterestEarned: Math.round(balance - totalInvested),
      evolution,
    };
  }

  public static simulateEarlyPayoffSavings(
    installmentAmount: number,
    remainingInstallments: number,
    monthlyInterestDiscountRate: number = 0.012
  ) {
    let totalNormalPay = installmentAmount * remainingInstallments;
    let totalDiscountedPay = 0;

    for (let i = 1; i <= remainingInstallments; i++) {
      // Discount present value
      const presentValue = installmentAmount / Math.pow(1 + monthlyInterestDiscountRate, i);
      totalDiscountedPay += presentValue;
    }

    const totalSavings = totalNormalPay - totalDiscountedPay;

    return {
      totalNormalPay: Math.round(totalNormalPay),
      totalDiscountedPay: Math.round(totalDiscountedPay),
      totalSavings: Math.round(totalSavings),
      savingsPercentage: Math.round((totalSavings / totalNormalPay) * 100),
    };
  }

  // 6. Process Automatic Rules (Food Voucher auto-credit, Special Rule transfers, etc.)
  public static processAutomaticRules(data: CompleteBackupData): CompleteBackupData {
    const currentMonthPrefix = new Date().toISOString().slice(0, 7); // YYYY-MM
    let updatedTransactions = [...(data.transactions || [])];
    let hasChanges = false;

    // A. Food Voucher Auto-Credit (e.g., R$ 840 / settings.foodVoucher)
    const foodVoucherConfig = data.settings.foodVoucher || 0;
    if (foodVoucherConfig > 0) {
      const hasFoodVoucherIncome = updatedTransactions.some(
        (t) =>
          t.type === 'income' &&
          t.date.startsWith(currentMonthPrefix) &&
          (t.category.toLowerCase().includes('vale') ||
            t.category.toLowerCase().includes('vr') ||
            t.category.toLowerCase().includes('va') ||
            t.description.toLowerCase().includes('vale'))
      );

      if (!hasFoodVoucherIncome) {
        const autoVoucherTx: Transaction = {
          id: `auto-va-${currentMonthPrefix}`,
          type: 'income',
          amount: foodVoucherConfig,
          description: 'Crédito Vale Alimentação (VA/VR)',
          date: `${currentMonthPrefix}-01`,
          category: 'Vale Alimentação / VR',
          paymentMethod: 'Outro',
          isRecurring: true,
          createdAt: new Date().toISOString(),
        };
        updatedTransactions.unshift(autoVoucherTx);
        hasChanges = true;
      }
    }

    // B. Special Rule Transfer (e.g. 50% vale alimentação para Tia Carmen)
    const specialRules = data.specialRules || [
      {
        id: 'rule-tia-carmen',
        title: 'Repasse 50% Vale Alimentação - Tia Carmen',
        baseSource: 'vale alimentação',
        userSharePercentage: 50,
        otherPartyName: 'Tia Carmen',
        otherPartySharePercentage: 50,
        monthlyEstimatedTotal: (foodVoucherConfig || 840) * 0.5,
      },
    ];

    for (const rule of specialRules) {
      if (
        rule.baseSource?.toLowerCase().includes('vale') ||
        rule.baseSource?.toLowerCase().includes('food') ||
        rule.title?.toLowerCase().includes('vale') ||
        rule.title?.toLowerCase().includes('carmen')
      ) {
        const sharePct = rule.otherPartySharePercentage || 50;
        const baseAmount = foodVoucherConfig || 840;
        const transferAmount = (baseAmount * sharePct) / 100;

        const recipientName = rule.otherPartyName || 'Tia Carmen';

        const hasRuleExpense = updatedTransactions.some(
          (t) =>
            t.type === 'expense' &&
            t.date.startsWith(currentMonthPrefix) &&
            (t.description.toLowerCase().includes(recipientName.toLowerCase()) ||
              t.merchant?.toLowerCase().includes(recipientName.toLowerCase()))
        );

        if (!hasRuleExpense && transferAmount > 0) {
          const lastDayOfMonth = new Date(
            new Date().getFullYear(),
            new Date().getMonth() + 1,
            0
          ).getDate();

          const autoRuleTx: Transaction = {
            id: `auto-rule-${rule.id || 'carmen'}-${currentMonthPrefix}`,
            type: 'expense',
            amount: transferAmount,
            description: `Transferência ${recipientName} - Vale Alimentação (${sharePct}%)`,
            date: `${currentMonthPrefix}-${String(lastDayOfMonth).padStart(2, '0')}`,
            category: 'Vale Alimentação / VR',
            paymentMethod: 'PIX',
            isRecurring: true,
            createdAt: new Date().toISOString(),
          };
          updatedTransactions.unshift(autoRuleTx);
          hasChanges = true;
        }
      }
    }

    let updatedAssets = [...(data.assets || [])];
    let assetsChanged = false;

    if (!hasChanges && !assetsChanged) return data;

    return {
      ...data,
      assets: updatedAssets,
      transactions: updatedTransactions,
      specialRules: data.specialRules && data.specialRules.length > 0 ? data.specialRules : specialRules,
    };
  }

  // 7. Calculate historical average for utility bills (Luz, Água, Gás, Internet, etc.)
  public static calculateUtilityAverage(
    transactions: Transaction[],
    titleOrCategory: string
  ): { average: number; count: number; lastValue: number } {
    if (!transactions || transactions.length === 0 || !titleOrCategory) {
      return { average: 0, count: 0, lastValue: 0 };
    }

    const keyword = titleOrCategory.toLowerCase().trim();
    const matches = transactions.filter(
      (t) =>
        t.type === 'expense' &&
        (t.description.toLowerCase().includes(keyword) ||
          t.category.toLowerCase().includes(keyword) ||
          (t.merchant && t.merchant.toLowerCase().includes(keyword)) ||
          (keyword.includes('energia') && (t.description.toLowerCase().includes('luz') || t.description.toLowerCase().includes('coelba') || t.description.toLowerCase().includes('enel') || t.description.toLowerCase().includes('cpfl') || t.description.toLowerCase().includes('cemig'))) ||
          (keyword.includes('luz') && (t.description.toLowerCase().includes('energia') || t.description.toLowerCase().includes('coelba') || t.description.toLowerCase().includes('enel'))) ||
          (keyword.includes('água') && (t.description.toLowerCase().includes('saneamento') || t.description.toLowerCase().includes('embasa') || t.description.toLowerCase().includes('sabesp'))))
    );

    if (matches.length === 0) {
      return { average: 0, count: 0, lastValue: 0 };
    }

    const totalSum = matches.reduce((acc, curr) => acc + curr.amount, 0);
    const count = matches.length;
    const average = Math.round((totalSum / count) * 100) / 100;
    const lastValue = matches[0].amount;

    return { average, count, lastValue };
  }

  // 8. Safely Update Bank Account Balance from Extrato (Isolated from Dinheiro Vivo)
  public static updateBankBalanceFromExtrato(
    assets: Asset[],
    bankName: string,
    balance: number
  ): Asset[] {
    const cleanBank = (bankName || 'Itaú').trim();
    let found = false;

    // Search for asset matching bank name, excluding 'Dinheiro' category
    const updated = assets.map((a) => {
      if (a.category !== 'Dinheiro') {
        const matchesName =
          a.name.toLowerCase().includes(cleanBank.toLowerCase()) ||
          cleanBank.toLowerCase().includes(a.name.toLowerCase()) ||
          (a.description && a.description.toLowerCase().includes(cleanBank.toLowerCase()));

        if (matchesName && !found) {
          found = true;
          return { ...a, value: balance, description: `Saldo atualizado via extrato (${cleanBank})` };
        }
      }
      return a;
    });

    if (found) return updated;

    // If no explicit match, find any non-Dinheiro bank account (Conta Corrente / Conta Digital)
    let fallbackFound = false;
    const fallbackUpdated = updated.map((a) => {
      if (!fallbackFound && (a.category === 'Conta Corrente' || a.category === 'Conta Digital')) {
        fallbackFound = true;
        return {
          ...a,
          name: a.name.toLowerCase().includes('conta') ? a.name : `Conta ${cleanBank}`,
          value: balance,
          description: `Saldo sincronizado via extrato (${cleanBank})`,
        };
      }
      return a;
    });

    if (fallbackFound) return fallbackUpdated;

    // Otherwise create brand new bank account asset
    const newAsset: Asset = {
      id: `asset-bank-${Date.now()}`,
      name: `Conta ${cleanBank}`,
      category: 'Conta Corrente',
      value: balance,
      description: `Saldo inicial via extrato (${cleanBank})`,
    };

    return [...assets, newAsset];
  }

  // 9. Execute Transfer Between Accounts (e.g. Itaú -> Dinheiro Vivo, or Dinheiro Vivo -> Itaú)
  public static executeCashTransfer(
    assets: Asset[],
    fromAssetId: string,
    toAssetId: string,
    amount: number
  ): Asset[] {
    if (amount <= 0 || !fromAssetId || !toAssetId || fromAssetId === toAssetId) {
      return assets;
    }

    return assets.map((a) => {
      if (a.id === fromAssetId) {
        return { ...a, value: Math.max(0, a.value - amount) };
      }
      if (a.id === toAssetId) {
        return { ...a, value: a.value + amount };
      }
      return a;
    });
  }

  // 10. Cross-Match OCR Transaction Items with User Rules & Credit Cards
  public static crossMatchOCRItem(
    item: any,
    rules: CategoryRule[],
    cards: CreditCard[]
  ): {
    category: string;
    subCategory?: string;
    classificationNature?: 'fixa' | 'variável';
    classificationPriority?: 'essencial' | 'supérflua';
    matchedCard?: CreditCard;
  } {
    const merchantName = item.merchant || item.description || '';
    const classification = this.classifyMerchant(merchantName, rules);

    let matchedCard: CreditCard | undefined;
    if (item.cardName || item.bankName) {
      const extCard = (item.cardName || '').toLowerCase().trim();
      const extBank = (item.bankName || '').toLowerCase().trim();

      matchedCard = cards.find(
        (c) =>
          (extCard && c.name.toLowerCase().includes(extCard)) ||
          (extBank && c.bank.toLowerCase().includes(extBank)) ||
          (extCard && extCard.includes(c.bank.toLowerCase())) ||
          (extBank && extBank.includes(c.name.toLowerCase()))
      );
    }

    return {
      category: item.category && item.category !== 'Outros' ? item.category : classification.category,
      subCategory: item.subCategory || classification.subCategory,
      classificationNature: classification.classificationNature,
      classificationPriority: classification.classificationPriority,
      matchedCard,
    };
  }

  // 11. Synchronize Card Limits from OCR Invoice Confirmation
  public static syncCardLimitsFromInvoice(
    cards: CreditCard[],
    extractedResult: {
      cardId?: string;
      cardName?: string;
      bankName?: string;
      totalAmount?: number;
      totalLimit?: number;
      usedLimit?: number;
      availableLimit?: number;
      nextMonthTotal?: number;
      dueDate?: string;
      closingDate?: string;
    },
    selectedCardId?: string
  ): { updatedCards: CreditCard[]; activeCard: CreditCard } {
    let dueDayNumber = 10;
    if (extractedResult.dueDate) {
      const parts = String(extractedResult.dueDate).split(/[\/\-]/);
      if (parts.length === 3) {
        dueDayNumber = parts[0].length === 4 ? parseInt(parts[2], 10) : parseInt(parts[0], 10);
      }
    }
    if (isNaN(dueDayNumber) || dueDayNumber < 1 || dueDayNumber > 31) dueDayNumber = 10;

    let closingDayNumber = 20;
    if (extractedResult.closingDate) {
      const parts = String(extractedResult.closingDate).split(/[\/\-]/);
      if (parts.length === 3) {
        closingDayNumber = parts[0].length === 4 ? parseInt(parts[2], 10) : parseInt(parts[0], 10);
      }
    }
    if (isNaN(closingDayNumber) || closingDayNumber < 1 || closingDayNumber > 31) closingDayNumber = 20;

    let matchedIndex = -1;

    // 0. Prioritize the user's explicit selection from the UI Dropdown
    if (selectedCardId && selectedCardId !== 'new') {
      matchedIndex = cards.findIndex((c) => c.id === selectedCardId);
    }

    // 1. Explicit card_id match from extraction
    if (matchedIndex < 0 && extractedResult.cardId) {
      matchedIndex = cards.findIndex(c => c.id === extractedResult.cardId);
    }

    // 2. Then search by extracted bankName or cardName if present
    if (matchedIndex < 0) {
      const extBank = (extractedResult.bankName || '').toLowerCase().trim();
      const extCard = (extractedResult.cardName || '').toLowerCase().trim();

      if (extBank || extCard) {
        matchedIndex = cards.findIndex(
          (c) =>
            (extCard && c.name.toLowerCase().includes(extCard)) ||
            (extBank && c.bank.toLowerCase().includes(extBank)) ||
            (extCard && extCard.includes(c.bank.toLowerCase())) ||
            (extBank && extBank.includes(c.name.toLowerCase()))
        );
      }
    }

    let updatedCards = [...cards];
    let activeCard: CreditCard;

    if (matchedIndex >= 0) {
      const existing = cards[matchedIndex];
      const newLimit = (extractedResult.totalLimit && Number(extractedResult.totalLimit) > 0) ? Number(extractedResult.totalLimit) : existing.limit;
      const newUsed = extractedResult.usedLimit != null ? Number(extractedResult.usedLimit) : (extractedResult.totalAmount != null ? Number(extractedResult.totalAmount) : existing.usedLimit ?? 0);
      const newAvailable = extractedResult.availableLimit != null ? Number(extractedResult.availableLimit) : Math.max(0, newLimit - newUsed);

      activeCard = {
        ...existing,
        limit: isNaN(newLimit) ? existing.limit : newLimit,
        usedLimit: isNaN(newUsed) ? existing.usedLimit : newUsed,
        availableLimit: isNaN(newAvailable) ? existing.availableLimit : newAvailable,
        nextMonthTotal: Number(extractedResult.nextMonthTotal) || existing.nextMonthTotal || 0,
        dueDay: dueDayNumber || existing.dueDay,
        closingDay: closingDayNumber || existing.closingDay,
        lastInvoiceDate: extractedResult.dueDate || new Date().toISOString().split('T')[0],
      };
      updatedCards[matchedIndex] = activeCard;
    } else {
      // Create new card automatically for Itaú or whatever bank was uploaded
      const cardName = extractedResult.cardName || (extractedResult.bankName ? `Cartão ${extractedResult.bankName}` : 'Itaú Click / Itaucard');
      const bankName = extractedResult.bankName || 'Itaú';
      const newLimit = Number(extractedResult.totalLimit) || 10000;
      const newUsed = Number(extractedResult.usedLimit) || Number(extractedResult.totalAmount) || 0;
      const newAvailable = Number(extractedResult.availableLimit) || Math.max(0, newLimit - newUsed);

      activeCard = {
        id: `card-ocr-${Date.now()}`,
        name: cardName,
        bank: bankName,
        flag: cardName.toLowerCase().includes('visa') ? 'Visa' : 'Mastercard',
        limit: newLimit,
        usedLimit: newUsed,
        availableLimit: newAvailable,
        nextMonthTotal: Number(extractedResult.nextMonthTotal) || 0,
        dueDay: dueDayNumber || 28,
        closingDay: closingDayNumber || 20,
        color: bankName.toLowerCase().includes('itaú') || bankName.toLowerCase().includes('itau') ? '#EC7000' : '#4F46E5',
        lastInvoiceDate: extractedResult.dueDate || new Date().toISOString().split('T')[0],
      };
      updatedCards.push(activeCard);
    }

    return { updatedCards, activeCard };
  }

  // 12. String Sanitization Pipeline (NLP Cleaning)
  public static sanitizeMerchantName(rawName: string): string {
    if (!rawName) return '';
    let clean = rawName.toUpperCase();
    clean = clean.replace(/\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/g, '');
    clean = clean.replace(/\b\d{14}\b/g, '');
    clean = clean.replace(/^(PAG\*|PAGAR\.ME\*|SUMUP\*|MERCADOPAGO\*|MP\*|ZETTLE\*|ST\*|EBN\*|DL\*|PAY\*|SQ\*)/i, '');
    clean = clean.replace(/\s+\d{4,}\b/g, '');
    clean = clean.replace(/[^A-Z0-9À-Ú\s]/g, ' ');
    clean = clean.replace(/\s+/g, ' ').trim();
    return clean || rawName;
  }

  // 13. Levenshtein Distance for Fuzzy Entity Matching
  public static levenshteinDistance(a: string, b: string): number {
    const matrix: number[][] = [];
    const lenA = a.length;
    const lenB = b.length;

    for (let i = 0; i <= lenB; i++) matrix[i] = [i];
    for (let j = 0; j <= lenA; j++) matrix[0][j] = j;

    for (let i = 1; i <= lenB; i++) {
      for (let j = 1; j <= lenA; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    return matrix[lenB][lenA];
  }

  public static calculateStringSimilarity(str1: string, str2: string): number {
    const s1 = this.sanitizeMerchantName(str1).toLowerCase();
    const s2 = this.sanitizeMerchantName(str2).toLowerCase();
    if (!s1 || !s2) return 0;
    if (s1 === s2) return 1.0;
    if (s1.includes(s2) || s2.includes(s1)) return 0.85;

    const maxLen = Math.max(s1.length, s2.length);
    if (maxLen === 0) return 1.0;
    const dist = this.levenshteinDistance(s1, s2);
    return Math.max(0, (maxLen - dist) / maxLen);
  }

  // 13.5 Reconciliation: confere se a soma dos lançamentos extraídos bate com o
  // total declarado pela fatura/extrato (campo totalAmount / accountBalance).
  // Esta é a checagem que faltava no fluxo de OCR: sem ela, itens que a IA
  // "perdeu" ou leu com valor errado passam despercebidos e o usuário só nota
  // a inconsistência dias depois, olhando o saldo da conta não bater.
  public static reconcileExtractedItems(
    items: Array<{ type: 'income' | 'expense'; amount: number }>,
    declaredTotal?: number | null,
    toleranceReais: number = 1.0
  ): { itemsSum: number; declaredTotal: number | null; diff: number; diffPercent: number; isReconciled: boolean } {
    const itemsSum = items.reduce((sum, it) => {
      const amt = Math.abs(Number(it.amount) || 0);
      return it.type === 'income' ? sum - amt : sum + amt;
      // Nota: para faturas de cartão todos os itens costumam ser "expense", então
      // itemsSum vira simplesmente a soma das compras, que é o que comparamos
      // com totalAmount. Para extratos, o chamador deve comparar separadamente
      // receitas e despesas se quiser uma checagem mais fina.
    }, 0);

    if (declaredTotal === undefined || declaredTotal === null || declaredTotal === 0) {
      return { itemsSum, declaredTotal: null, diff: 0, diffPercent: 0, isReconciled: true };
    }

    const diff = Math.abs(itemsSum - declaredTotal);
    const diffPercent = declaredTotal !== 0 ? (diff / Math.abs(declaredTotal)) * 100 : 0;
    const isReconciled = diff <= toleranceReais;

    return { itemsSum, declaredTotal, diff, diffPercent, isReconciled };
  }

  // 13.6 Anomaly Detection: compara o total da fatura recém-importada com a média
  // histórica de faturas daquele mesmo cartão, para avisar o usuário de gastos
  // fora do padrão (útil tanto para pegar fraude/erro quanto para dar um alerta
  // de orçamento na hora certa, antes de confirmar a importação).
  public static analyzeInvoiceAnomaly(
    existingTransactions: Transaction[],
    cardId: string | undefined,
    newTotal: number | undefined,
    excludeMonth?: string // 'YYYY-MM' do próprio mês sendo importado, para não se comparar com ele mesmo
  ): { average: number; monthsConsidered: number; percentAboveAverage: number; isAnomaly: boolean } {
    if (!cardId || !newTotal || newTotal <= 0) {
      return { average: 0, monthsConsidered: 0, percentAboveAverage: 0, isAnomaly: false };
    }

    const byMonth = new Map<string, number>();
    existingTransactions
      .filter((t) => t.cardId === cardId && t.type === 'expense')
      .forEach((t) => {
        const month = t.date.slice(0, 7);
        if (excludeMonth && month === excludeMonth) return;
        byMonth.set(month, (byMonth.get(month) || 0) + t.amount);
      });

    const monthTotals = Array.from(byMonth.values());
    const monthsConsidered = monthTotals.length;

    if (monthsConsidered < 2) {
      // Histórico insuficiente para uma comparação estatisticamente honesta.
      return { average: 0, monthsConsidered, percentAboveAverage: 0, isAnomaly: false };
    }

    const average = monthTotals.reduce((s, v) => s + v, 0) / monthsConsidered;
    const percentAboveAverage = average > 0 ? ((newTotal - average) / average) * 100 : 0;
    const isAnomaly = percentAboveAverage >= 30; // 30%+ acima da média histórica

    return { average, monthsConsidered, percentAboveAverage, isAnomaly };
  }

  // 14. Anti-Duplicity & Soft Merge Zone
  public static detectPotentialDuplicates(
    candidate: Partial<Transaction>,
    existingTransactions: Transaction[]
  ): { isDuplicate: boolean; similarTx?: Transaction; similarityScore: number; reason?: string } {
    if (!candidate.amount || !candidate.date) {
      return { isDuplicate: false, similarityScore: 0 };
    }

    const candMerchant = candidate.merchant || candidate.description || '';
    const candAmount = Math.abs(candidate.amount);
    const candDate = new Date(candidate.date).getTime();

    for (const tx of existingTransactions) {
      const txAmount = Math.abs(tx.amount);
      const amountDiffRatio = Math.abs(candAmount - txAmount) / Math.max(1, candAmount);

      if (amountDiffRatio <= 0.01) {
        const txDate = new Date(tx.date).getTime();
        const daysDiff = Math.abs(candDate - txDate) / (1000 * 3600 * 24);

        if (daysDiff <= 3) {
          const txMerchant = tx.merchant || tx.description || '';
          const similarity = this.calculateStringSimilarity(candMerchant, txMerchant);

          if (similarity >= 0.65 || daysDiff === 0) {
            return {
              isDuplicate: true,
              similarTx: tx,
              similarityScore: similarity,
              reason: `Possível duplicidade: "${tx.description}" em ${tx.date} por R$ ${tx.amount.toFixed(2)} (${Math.round(similarity * 100)}% similar).`,
            };
          }
        }
      }
    }

    return { isDuplicate: false, similarityScore: 0 };
  }

  // 15. Methodologies: 50/30/20 Rule Breakdown
  public static calculate50_30_20Breakdown(data: CompleteBackupData): {
    needsTotal: number;
    wantsTotal: number;
    savingsTotal: number;
    needsPercentage: number;
    wantsPercentage: number;
    savingsPercentage: number;
    totalIncome: number;
  } {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthlyTxs = data.transactions.filter((t) => t.date.startsWith(currentMonth));

    const totalIncome = monthlyTxs
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0) || data.settings.salary || 1;

    let needsTotal = 0;
    let wantsTotal = 0;
    let savingsTotal = 0;

    for (const tx of monthlyTxs) {
      if (tx.type !== 'expense') continue;

      if (
        tx.category === 'Investimento' ||
        tx.classificationTag === 'investimento' ||
        tx.category === 'Poupança'
      ) {
        savingsTotal += tx.amount;
      } else if (
        tx.classificationPriority === 'essencial' ||
        ['Moradia', 'Alimentação', 'Saúde', 'Transporte', 'Educação'].includes(tx.category)
      ) {
        needsTotal += tx.amount;
      } else {
        wantsTotal += tx.amount;
      }
    }

    return {
      needsTotal,
      wantsTotal,
      savingsTotal,
      needsPercentage: Math.round((needsTotal / totalIncome) * 100),
      wantsPercentage: Math.round((wantsTotal / totalIncome) * 100),
      savingsPercentage: Math.round((savingsTotal / totalIncome) * 100),
      totalIncome,
    };
  }

  // 16. Time-Series Projections (Next 12 Months Cash Flow)
  public static project12MonthsCashFlow(data: CompleteBackupData): Array<{
    monthKey: string;
    label: string;
    projectedIncome: number;
    projectedFixedExpenses: number;
    projectedVariableExpenses: number;
    netBalance: number;
    accumulatedCash: number;
  }> {
    const monthlySalary = data.settings.salary || 0;
    const foodVoucher = data.settings.foodVoucher || 0;
    const fixedBillsTotal = data.fixedBills.reduce((sum, b) => sum + b.amount, 0);

    const expenseTxs = data.transactions.filter((t) => t.type === 'expense');
    const recentAvgVariable = expenseTxs.length > 0
      ? expenseTxs.reduce((sum, t) => sum + t.amount, 0) / Math.max(1, Math.min(6, expenseTxs.length / 5))
      : 1500;

    const projections = [];
    let currentAccumulated = data.assets
      .filter((a) => a.category === 'Conta Corrente' || a.category === 'Conta Digital' || a.category === 'Dinheiro')
      .reduce((s, a) => s + a.value, 0);

    const today = new Date();

    for (let i = 0; i < 12; i++) {
      const projDate = new Date(today.getFullYear(), today.getMonth() + i, 1);
      const monthKey = projDate.toISOString().slice(0, 7);
      const label = projDate.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }).toUpperCase();

      const projIncome = monthlySalary + foodVoucher;
      const projFixed = fixedBillsTotal;
      const projVar = recentAvgVariable;
      const net = projIncome - (projFixed + projVar);

      currentAccumulated += net;

      projections.push({
        monthKey,
        label,
        projectedIncome: projIncome,
        projectedFixedExpenses: projFixed,
        projectedVariableExpenses: projVar,
        netBalance: net,
        accumulatedCash: Math.max(0, currentAccumulated),
      });
    }

    return projections;
  }
}
