const fs = require('fs');
let code = fs.readFileSync('src/components/FinancialHealthView.tsx', 'utf8');

code = code.replace(
  'const totalAssetsVal = totalAssetsValueFromAssets + summary.totalInvested || 1;',
  `// Calculate each bucket first
  // Liquid / Caixa includes cash assets + current month balance delta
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

  // Other assets like Carro, Imóveis + Outros Investimentos
  const physicalAssetsVal = data.assets
    .filter((a) => !['Conta Corrente', 'Conta Digital', 'Dinheiro'].includes(a.category))
    .reduce((sum, a) => sum + a.value, 0) + 
    data.investments
    .filter((i) => !['Tesouro', 'CDB', 'LCI', 'LCA', 'Poupança', 'Fundos', 'FIIs', 'Ações', 'ETFs', 'Cripto'].includes(i.category))
    .reduce((sum, i) => sum + i.currentValuation, 0);
    
  const totalAssetsVal = calculatedLiquid + fixedIncomeVal + variableIncomeVal + physicalAssetsVal || 1;`
);

// Remove the redundant lines that we moved above
code = code.replace(
  /\/\/ Liquid \/ Caixa includes cash assets \+ current month balance delta\n\s*const liquidAccounts = data\.assets\n\s*\.filter\(\(a\) => a\.category === 'Conta Corrente' \|\| a\.category === 'Conta Digital' \|\| a\.category === 'Dinheiro'\)\n\s*\.reduce\(\(sum, a\) => sum \+ a\.value, 0\);\n\s*const calculatedLiquid = liquidAccounts \+ \(summary\.currentIncome - summary\.currentExpense\);\n/,
  ''
);

code = code.replace(
  /const fixedIncomeVal = data\.investments\n\s*\.filter\(\(i\) => \['Tesouro', 'CDB', 'LCI', 'LCA', 'Poupança', 'Fundos'\]\.includes\(i\.category\)\)\n\s*\.reduce\(\(sum, i\) => sum \+ i\.currentValuation, 0\);\n/,
  ''
);

code = code.replace(
  /const variableIncomeVal = data\.investments\n\s*\.filter\(\(i\) => \['FIIs', 'Ações', 'ETFs', 'Cripto'\]\.includes\(i\.category\)\)\n\s*\.reduce\(\(sum, i\) => sum \+ i\.currentValuation, 0\);\n/,
  ''
);

code = code.replace(
  /\/\/ Other assets like Carro, Imóveis \+ Outros Investimentos\n\s*const physicalAssetsVal = data\.assets\n\s*\.filter\(\(a\) => !\['Conta Corrente', 'Conta Digital', 'Dinheiro'\]\.includes\(a\.category\)\)\n\s*\.reduce\(\(sum, a\) => sum \+ a\.value, 0\) \+ \n\s*data\.investments\n\s*\.filter\(\(i\) => !\['Tesouro', 'CDB', 'LCI', 'LCA', 'Poupança', 'Fundos', 'FIIs', 'Ações', 'ETFs', 'Cripto'\]\.includes\(i\.category\)\)\n\s*\.reduce\(\(sum, i\) => sum \+ i\.currentValuation, 0\);\n/,
  ''
);

fs.writeFileSync('src/components/FinancialHealthView.tsx', code);
console.log('Fixed health calc logic 2');
