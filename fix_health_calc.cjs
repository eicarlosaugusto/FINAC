const fs = require('fs');
let code = fs.readFileSync('src/components/FinancialHealthView.tsx', 'utf8');

const regexAssetCalc = /\/\/ 4\. Asset Allocation Breakdown[\s\S]*?const physicalAssetsPerc = Math\.max\(0, 100 - \(liquidPerc \+ fixedIncomePerc \+ variableIncomePerc\)\);/;
const newCalc = `// 4. Asset Allocation Breakdown
  const totalAssetsValueFromAssets = data.assets.reduce((sum, a) => sum + a.value, 0);
  const totalAssetsVal = totalAssetsValueFromAssets + summary.totalInvested || 1;

  // Liquid / Caixa includes cash assets + current month balance delta
  const liquidAccounts = data.assets
    .filter((a) => a.category === 'Conta Corrente' || a.category === 'Conta Digital' || a.category === 'Dinheiro')
    .reduce((sum, a) => sum + a.value, 0);
  const calculatedLiquid = liquidAccounts + (summary.currentIncome - summary.currentExpense);
  
  const liquidPerc = Math.round((calculatedLiquid / totalAssetsVal) * 100);

  const fixedIncomeVal = data.investments
    .filter((i) => ['Tesouro', 'CDB', 'LCI', 'LCA', 'Poupança', 'Fundos'].includes(i.category))
    .reduce((sum, i) => sum + i.currentValuation, 0);
  const fixedIncomePerc = Math.round((fixedIncomeVal / totalAssetsVal) * 100);

  const variableIncomeVal = data.investments
    .filter((i) => ['FIIs', 'Ações', 'ETFs', 'Cripto'].includes(i.category))
    .reduce((sum, i) => sum + i.currentValuation, 0);
  const variableIncomePerc = Math.round((variableIncomeVal / totalAssetsVal) * 100);

  // Other assets like Carro, Imóveis + Outros Investimentos
  const physicalAssetsVal = data.assets
    .filter((a) => !['Conta Corrente', 'Conta Digital', 'Dinheiro'].includes(a.category))
    .reduce((sum, a) => sum + a.value, 0) + 
    data.investments
    .filter((i) => !['Tesouro', 'CDB', 'LCI', 'LCA', 'Poupança', 'Fundos', 'FIIs', 'Ações', 'ETFs', 'Cripto'].includes(i.category))
    .reduce((sum, i) => sum + i.currentValuation, 0);
    
  const physicalAssetsPerc = Math.round((physicalAssetsVal / totalAssetsVal) * 100);

  // 3. Emergency Fund Liquidity (In Months)
  // Only high-liquidity investments + liquid cash
  const highLiquidityInvestments = data.investments
    .filter((i) => ['Tesouro', 'CDB', 'Poupança'].includes(i.category))
    .reduce((sum, i) => sum + i.currentValuation, 0);
  const liquidAssets = calculatedLiquid + highLiquidityInvestments;
  const estimatedMonthlyFixedCost = fixedCommittedTotal > 0 ? fixedCommittedTotal : (summary.currentExpense || 2500);
  const emergencyMonths = Number((liquidAssets / estimatedMonthlyFixedCost).toFixed(1));`;

code = code.replace(regexAssetCalc, newCalc);
fs.writeFileSync('src/components/FinancialHealthView.tsx', code);
console.log('Fixed health calc');
