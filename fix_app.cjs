const fs = require('fs');
let appTsx = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const handleAddTransaction = async \([\s\S]*?const handleSyncAccountBalance = async/m;

const replacement = `const handleAddTransaction = async (tx: Transaction) => {
    const updatedTransactions = [tx, ...data.transactions];
    let updatedCards = data.creditCards;

    if (tx.type === 'expense' && tx.cardId) {
      updatedCards = FinancialEngine.recalculateCardLimit(updatedCards, tx, 'add');
    }

    const updatedData = { ...data, transactions: updatedTransactions, creditCards: updatedCards };
    setData(updatedData);
    await StorageService.saveAllData(updatedData);
  };

  const handleAddMultipleTransactions = async (newTxs: Transaction[], skipLimitUpdate: boolean = false) => {
    const safeNum = (val: any) => {
      const n = typeof val === 'number' ? val : parseFloat(String(val).replace(',', '.'));
      return isNaN(n) ? 0 : n;
    };

    setData((prevData) => {
      if (!prevData) return prevData;

      const existingSourceRefs = new Set(
        prevData.transactions.map((t) => t.sourceRef).filter((ref): ref is string => !!ref)
      );

      const existingKeys = new Set(
        prevData.transactions.map(
          (t) => \`\${t.date}_\${safeNum(t.amount).toFixed(2)}_\${(t.merchant || t.description || '').toLowerCase().trim()}_\${t.type}\`
        )
      );

      const uniqueNewTxs = newTxs.filter((tx) => {
        if (tx.sourceRef && existingSourceRefs.has(tx.sourceRef)) {
          return false;
        }
        const key = \`\${tx.date}_\${safeNum(tx.amount).toFixed(2)}_\${(tx.merchant || tx.description || '').toLowerCase().trim()}_\${tx.type}\`;
        if (existingKeys.has(key)) {
          return false;
        }
        if (tx.sourceRef) existingSourceRefs.add(tx.sourceRef);
        existingKeys.add(key);
        return true;
      });

      const duplicatesCount = newTxs.length - uniqueNewTxs.length;

      if (uniqueNewTxs.length === 0) {
        setTimeout(() => alert(\`Todas as \${newTxs.length} transações deste arquivo/extrato já constam no seu aplicativo. Nenhuma duplicada foi criada.\`), 100);
        return prevData;
      }

      setTimeout(() => {
        if (duplicatesCount > 0) {
          alert(\`\${uniqueNewTxs.length} novas transações importadas com sucesso! (\${duplicatesCount} transação(ões) que já existiam foram ignoradas para evitar duplicidade).\`);
        } else {
          alert(\`\${uniqueNewTxs.length} novas transações importadas com sucesso!\`);
        }
      }, 100);

      let updatedCards = [...prevData.creditCards];
      if (!skipLimitUpdate) {
        uniqueNewTxs.forEach((tx) => {
          if (tx.type === 'expense' && tx.cardId) {
            updatedCards = FinancialEngine.recalculateCardLimit(updatedCards, tx, 'add');
          }
        });
      }

      const updatedTransactions = [...uniqueNewTxs, ...prevData.transactions];
      const updatedData = { ...prevData, transactions: updatedTransactions, creditCards: updatedCards };
      StorageService.saveAllData(updatedData).catch(console.error);
      return updatedData;
    });
  };

  const handleSyncAccountBalance = async`;

appTsx = appTsx.replace(regex, replacement);
fs.writeFileSync('src/App.tsx', appTsx);
console.log('App.tsx repaired.');
