const fs = require('fs');
let appTsx = fs.readFileSync('src/App.tsx', 'utf8');

const importStatement = `import { SharedFileProcessor } from './components/SharedFileProcessor';\n`;
if (!appTsx.includes('SharedFileProcessor')) {
  appTsx = appTsx.replace("import { DashboardView } from './components/DashboardView';", importStatement + "import { DashboardView } from './components/DashboardView';");
}

const handleSharedFile = `
  const handleProcessSharedFile = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('Texto extraído e copiado! Cole-o na caixa de importação.');
      handleOpenOCR('fatura');
    } catch (err) {
      alert('Não foi possível copiar automaticamente, mas o modal foi aberto.');
      handleOpenOCR('fatura');
    }
  };
`;

if (!appTsx.includes('handleProcessSharedFile')) {
  appTsx = appTsx.replace("return (", handleSharedFile + "\n  return (");
}

if (!appTsx.includes('<SharedFileProcessor')) {
  appTsx = appTsx.replace("{/* Navigation Header */}", "<SharedFileProcessor onProcessSharedFile={handleProcessSharedFile} />\n      {/* Navigation Header */}");
}

fs.writeFileSync('src/App.tsx', appTsx);
console.log('App.tsx patched for SharedFileProcessor');
