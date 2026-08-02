const fs = require('fs');
let engineTs = fs.readFileSync('src/services/financialEngine.ts', 'utf8');

const newMethod = `  public static recalculateCardLimit(cards: CreditCard[], tx: Transaction, action: 'add' | 'remove'): CreditCard[] {
    return cards.map(c => {
      if (c.id === tx.cardId) {
        let used = c.usedLimit || 0;
        if (action === 'add') {
          used = used + tx.amount;
        } else {
          used = Math.max(0, used - tx.amount);
        }
        const avail = Math.max(0, c.limit - used);
        return { ...c, usedLimit: used, availableLimit: avail };
      }
      return c;
    });
  }

  // 1. Core Summary Calculation`;

engineTs = engineTs.replace('  // 1. Core Summary Calculation', newMethod);
fs.writeFileSync('src/services/financialEngine.ts', engineTs);
console.log('Engine patched.');
