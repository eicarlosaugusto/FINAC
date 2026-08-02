const fs = require('fs');
let code = fs.readFileSync('src/services/financialEngine.ts', 'utf8');

code = code.replace(
`    let matchedIndex = -1;

    // 0. Explicit card_id match
    if (extractedResult.cardId) {
      matchedIndex = cards.findIndex(c => c.id === extractedResult.cardId);
    }

    // 1. Then search by extracted bankName or cardName if present
    if (matchedIndex < 0) {
      const extBank = (extractedResult.bankName || '').toLowerCase().trim();
      const extCard = (extractedResult.cardName || '').toLowerCase().trim();

      if (extBank || extCard) {
        matchedIndex = cards.findIndex(
          (c) =>
            (extCard && c.name.toLowerCase().includes(extCard)) ||
            (extBank && c.bank.toLowerCase().includes(extBank)) ||
            (extCard && extCard.includes(c.bank.toLowerCase())) ||
            (extBank && extBank.includes(c.name.toLowerCase()))
        );
      }
    }

    // 2. If no card matched by bank/name, fallback to selectedCardId if user selected an existing card
    if (matchedIndex < 0 && selectedCardId && selectedCardId !== 'new') {
      matchedIndex = cards.findIndex((c) => c.id === selectedCardId);
    }`,
`    let matchedIndex = -1;

    // 0. Prioritize the user's explicit selection from the UI Dropdown
    if (selectedCardId && selectedCardId !== 'new') {
      matchedIndex = cards.findIndex((c) => c.id === selectedCardId);
    }

    // 1. Explicit card_id match from extraction
    if (matchedIndex < 0 && extractedResult.cardId) {
      matchedIndex = cards.findIndex(c => c.id === extractedResult.cardId);
    }

    // 2. Then search by extracted bankName or cardName if present
    if (matchedIndex < 0) {
      const extBank = (extractedResult.bankName || '').toLowerCase().trim();
      const extCard = (extractedResult.cardName || '').toLowerCase().trim();

      if (extBank || extCard) {
        matchedIndex = cards.findIndex(
          (c) =>
            (extCard && c.name.toLowerCase().includes(extCard)) ||
            (extBank && c.bank.toLowerCase().includes(extBank)) ||
            (extCard && extCard.includes(c.bank.toLowerCase())) ||
            (extBank && extBank.includes(c.name.toLowerCase()))
        );
      }
    }`
);

fs.writeFileSync('src/services/financialEngine.ts', code);
console.log('Fixed financial engine');
