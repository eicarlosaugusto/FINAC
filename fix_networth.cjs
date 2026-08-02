const fs = require('fs');
let code = fs.readFileSync('src/components/NetWorthView.tsx', 'utf8');
code = code.replace(
  'const netWorthTotal = totalAssetsValue;',
  'const netWorthTotal = totalAssetsValue + totalInvestments;'
);
fs.writeFileSync('src/components/NetWorthView.tsx', code);
console.log('Fixed networth total');
