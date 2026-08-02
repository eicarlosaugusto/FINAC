const fs = require('fs');
let appTsx = fs.readFileSync('src/App.tsx', 'utf8');

// Replace handleAddTransaction logic
appTsx = appTsx.replace(
  /if \(tx\.type === 'expense' && tx\.paymentMethod === 'Cartão de Crédito' && tx\.cardId\) \{\s*updatedCards = updatedCards\.map\([\s\S]*?\}\s*\}\);?\s*\}/,
  `if (tx.type === 'expense' && tx.cardId) {
      updatedCards = FinancialEngine.recalculateCardLimit(updatedCards, tx, 'add');
    }`
);

// Replace handleDeleteTransaction logic
appTsx = appTsx.replace(
  /if \(txToDelete && txToDelete\.type === 'expense' && txToDelete\.paymentMethod === 'Cartão de Crédito' && txToDelete\.cardId\) \{\s*updatedCards = updatedCards\.map\([\s\S]*?\}\s*\}\);?\s*\}/,
  `if (txToDelete && txToDelete.type === 'expense' && txToDelete.cardId) {
      updatedCards = FinancialEngine.recalculateCardLimit(updatedCards, txToDelete, 'remove');
    }`
);

// Replace handleAddMultipleTransactions logic
appTsx = appTsx.replace(
  /if \(tx\.type === 'expense' && tx\.paymentMethod === 'Cartão de Crédito' && tx\.cardId\) \{\s*updatedCards = updatedCards\.map\([\s\S]*?\}\s*\}\);?\s*\}/,
  `if (tx.type === 'expense' && tx.cardId) {
            updatedCards = FinancialEngine.recalculateCardLimit(updatedCards, tx, 'add');
          }`
);

fs.writeFileSync('src/App.tsx', appTsx);
console.log('App.tsx patched for recalculateCardLimit');
