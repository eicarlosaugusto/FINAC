const fs = require('fs');
let code = fs.readFileSync('src/components/PredictabilityWidget.tsx', 'utf8');

code = code.replace(
  '  // Base it on actual monthly income excluding food voucher\n  const baseIncome = Math.max(summary.monthlySalary, summary.currentIncome);\n  const incomeWithoutVA = Math.max(0, baseIncome - summary.foodVoucherIncome);',
  '  const monthlySalary = summary.monthlySalary || 5000;'
);

code = code.replace(
  '  const monthlySalary = summary.monthlySalary || 5000;\n  const fixedBillsTotal = data.fixedBills.reduce((acc, b) => acc + b.amount, 0);\n  const installmentsTotal = data.installments.reduce((acc, i) => acc + i.installmentValue, 0);\n  const targetSavings = dynamicAporte.recommendedAmount; // Connected to Financial Health Score!\n\n  // Livre Líquido Real para Gastos Variáveis\n  const totalFreeCash = Math.max(0, monthlySalary - fixedBillsTotal - installmentsTotal - targetSavings);',
  `  const baseIncome = Math.max(summary.monthlySalary, summary.currentIncome);
  // @ts-ignore
  const incomeWithoutVA = Math.max(0, baseIncome - (summary.foodVoucherIncome || 0));
  
  const fixedBillsTotal = data.fixedBills.reduce((acc, b) => acc + b.amount, 0);
  const installmentsTotal = data.installments.reduce((acc, i) => acc + i.installmentValue, 0);
  const targetSavings = dynamicAporte.recommendedAmount;

  // Livre Líquido Real para Gastos Variáveis
  const totalFreeCash = Math.max(0, incomeWithoutVA - fixedBillsTotal - installmentsTotal - targetSavings);`
);

// If selected category is 'Alimentação', the limit should be the food voucher income, not a percentage of total free cash.
code = code.replace(
  '  const categoryTetoCalculado = Math.round((totalFreeCash * currentAllocation.pct) / 100);',
  `  // @ts-ignore
  const categoryTetoCalculado = selectedCategory === 'Alimentação' && summary.foodVoucherIncome > 0 
    // @ts-ignore
    ? summary.foodVoucherIncome 
    : Math.round((totalFreeCash * currentAllocation.pct) / 100);`
);

fs.writeFileSync('src/components/PredictabilityWidget.tsx', code);
console.log('Fixed predictability widget logic');
