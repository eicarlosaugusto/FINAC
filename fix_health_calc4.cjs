const fs = require('fs');
let code = fs.readFileSync('src/components/FinancialHealthView.tsx', 'utf8');

const regex = /\/\/ 4\. Asset Allocation Breakdown[\s\S]*?const physicalAssetsPerc = Math\.round\(\(physicalAssetsVal \/ totalAssetsVal\) \* 100\);/;

const newBlock = `// 4. Asset Allocation Breakdown
  const liquidAccounts = data.assets
    .filter((a) => a.category === 'Conta Corrente' || a.category === 'Conta Digital' || a.category === 'Dinheiro')
    .reduce((sum, a) => sum + a.value, 0);
  const calculatedLiquid = liquidAccounts + (summary.currentIncome - summary.currentExpense);

  const fixedIncomeVal = data.investments
    .filter((i) => ['Tesouro', 'CDB', 'LCI', 'LCA', 'Poupança', 'Fundos'].includes(i.category))
    .reduce((sum, i) => sum + i.currentValuation, 0);

  const variableIncomeVal = data.investments
    .filter((i) => ['FIIs', 'Ações', 'ETFs', 'Cripto'].includes(i.category))
    .reduce((sum, i) => sum + i.currentValuation, 0);

  const physicalAssetsVal = data.assets
    .filter((a) => !['Conta Corrente', 'Conta Digital', 'Dinheiro'].includes(a.category))
    .reduce((sum, a) => sum + a.value, 0) + 
    data.investments
    .filter((i) => !['Tesouro', 'CDB', 'LCI', 'LCA', 'Poupança', 'Fundos', 'FIIs', 'Ações', 'ETFs', 'Cripto'].includes(i.category))
    .reduce((sum, i) => sum + i.currentValuation, 0);

  const totalAssetsVal = calculatedLiquid + fixedIncomeVal + variableIncomeVal + physicalAssetsVal || 1;

  const liquidPerc = Math.round((calculatedLiquid / totalAssetsVal) * 100);
  const fixedIncomePerc = Math.round((fixedIncomeVal / totalAssetsVal) * 100);
  const variableIncomePerc = Math.round((variableIncomeVal / totalAssetsVal) * 100);
  const physicalAssetsPerc = Math.round((physicalAssetsVal / totalAssetsVal) * 100);`;

code = code.replace(regex, newBlock);

fs.writeFileSync('src/components/FinancialHealthView.tsx', code);
console.log('Fixed completely');
