const fs = require('fs');
let code = fs.readFileSync('src/components/PredictabilityWidget.tsx', 'utf8');

code = code.replace(
  '  const monthlySalary = summary.monthlySalary || 5000;',
  `  // Base it on actual monthly income excluding food voucher
  const baseIncome = Math.max(summary.monthlySalary, summary.currentIncome);
  const incomeWithoutVA = Math.max(0, baseIncome - summary.foodVoucherIncome);`
);

// We need to fix summary.foodVoucherIncome in financialEngine, wait, summary doesn't export foodVoucherIncome.
