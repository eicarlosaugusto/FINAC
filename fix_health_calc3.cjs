const fs = require('fs');
let code = fs.readFileSync('src/components/FinancialHealthView.tsx', 'utf8');

// I need to ensure totalAssetsVal is defined after calculatedLiquid, fixedIncomeVal, variableIncomeVal, physicalAssetsVal.
// Wait, the variables are defined in the new calculation block. Where was totalAssetsVal used before its declaration?
// Oh! In liquidPerc! Let's just reorganize that whole block.

const regex = /\/\/ Calculate each bucket first[\s\S]*?const totalAssetsVal = calculatedLiquid \+ fixedIncomeVal \+ variableIncomeVal \+ physicalAssetsVal \|\| 1;/;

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
`;

code = code.replace(regex, newBlock);

fs.writeFileSync('src/components/FinancialHealthView.tsx', code);
console.log('Fixed block scope issue');
