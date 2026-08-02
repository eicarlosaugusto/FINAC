const fs = require('fs');
let appTsx = fs.readFileSync('src/App.tsx', 'utf8');

appTsx = appTsx.replace(
  /if \(tx\.type === 'expense' && tx\.paymentMethod === 'Cartão de Crédito' && tx\.cardId\) \{([\s\S]*?)\}/,
  `if (tx.type === 'expense' && tx.cardId) {
      updatedCards = FinancialEngine.recalculateCardLimit(updatedCards, tx, 'add');
    }`
);

appTsx = appTsx.replace(
  /if \(txToDelete && txToDelete\.type === 'expense' && txToDelete\.paymentMethod === 'Cartão de Crédito' && txToDelete\.cardId\) \{([\s\S]*?)\}/,
  `if (txToDelete && txToDelete.type === 'expense' && txToDelete.cardId) {
      updatedCards = FinancialEngine.recalculateCardLimit(updatedCards, txToDelete, 'remove');
    }`
);

appTsx = appTsx.replace(
  /if \(tx\.type === 'expense' && tx\.paymentMethod === 'Cartão de Crédito' && tx\.cardId\) \{([\s\S]*?)\}/g,
  `if (tx.type === 'expense' && tx.cardId) {
            updatedCards = FinancialEngine.recalculateCardLimit(updatedCards, tx, 'add');
          }`
);

fs.writeFileSync('src/App.tsx', appTsx);
console.log('App.tsx patched for recalculateCardLimit');
