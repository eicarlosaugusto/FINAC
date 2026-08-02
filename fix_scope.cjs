const fs = require('fs');
let appTsx = fs.readFileSync('src/App.tsx', 'utf8');

appTsx = appTsx.replace(
`  const handleProcessSharedFile = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('Texto extraído e copiado! Cole-o na caixa de importação.');
      handleOpenOCR('fatura');
    } catch (err) {
      alert('Não foi possível copiar automaticamente, mas o modal foi aberto.');
      handleOpenOCR('fatura');
    }
  };

  return (
      <div className="min-h-screen`,
`return (
      <div className="min-h-screen`);
      
appTsx = appTsx.replace("const handleOpenQuickAdd = (type: TransactionType = 'expense') => {",
`  const handleProcessSharedFile = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('Texto extraído e copiado! Cole-o na caixa de importação.');
      handleOpenOCR('fatura');
    } catch (err) {
      alert('Não foi possível copiar automaticamente, mas o modal foi aberto.');
      handleOpenOCR('fatura');
    }
  };

  const handleOpenQuickAdd = (type: TransactionType = 'expense') => {`);

fs.writeFileSync('src/App.tsx', appTsx);
console.log('App.tsx scope fixed');
