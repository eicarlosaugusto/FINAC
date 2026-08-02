const fs = require('fs');
let appTsx = fs.readFileSync('src/App.tsx', 'utf8');

appTsx = appTsx.replace(
  /if \(txToDelete && txToDelete\.type === 'expense' && txToDelete\.paymentMethod === 'Cartão de Crédito' && txToDelete\.cardId\) \{\s*updatedCards = updatedCards\.map\([\s\S]*?\}\s*\}\);?\s*\}/,
  `if (txToDelete && txToDelete.type === 'expense' && txToDelete.cardId) {
      updatedCards = FinancialEngine.recalculateCardLimit(updatedCards, txToDelete, 'remove');
    }`
);

fs.writeFileSync('src/App.tsx', appTsx);
console.log('App.tsx delete transaction repaired.');
