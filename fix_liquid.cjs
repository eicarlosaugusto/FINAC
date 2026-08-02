const fs = require('fs');
let code = fs.readFileSync('src/components/FinancialHealthView.tsx', 'utf8');

// First, remove lines 56 to 59
code = code.replace(
  /\/\/ 3\. Emergency Fund Liquidity \(In Months\)\n\s*const liquidAssets = summary\.availableBalance \+ summary\.totalInvested;\n\s*const estimatedMonthlyFixedCost = fixedCommittedTotal > 0 \? fixedCommittedTotal : \(monthlyExpense \|\| 2500\);\n\s*const emergencyMonths = Number\(\(liquidAssets \/ estimatedMonthlyFixedCost\)\.toFixed\(1\)\);/,
  ''
);

fs.writeFileSync('src/components/FinancialHealthView.tsx', code);
console.log('Fixed liquid');
