const fs = require('fs');
let code = fs.readFileSync('src/services/financialEngine.ts', 'utf8');

code = code.replace(
  /cashBalance,\n\s*foodVoucherBalance,\n\s*monthlySalary,\n\s*foodVoucher: baseFoodVoucher,/,
  `cashBalance,
      foodVoucherBalance,
      monthlySalary,
      foodVoucherIncome,
      foodVoucher: baseFoodVoucher,`
);

fs.writeFileSync('src/services/financialEngine.ts', code);
console.log('Updated engine summary return');
