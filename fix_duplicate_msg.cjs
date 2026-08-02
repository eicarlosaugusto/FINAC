const fs = require('fs');
let code = fs.readFileSync('src/components/OCRInvoiceModal.tsx', 'utf8');
code = code.replace(
  '<span>Possível duplicata já lançada — {dupFlag.reason}</span>',
  '<span>Lançamento (recorrente/parcelado) já cadastrado ou duplicata — {dupFlag.reason}</span>'
);
fs.writeFileSync('src/components/OCRInvoiceModal.tsx', code);
console.log('Fixed duplicate msg');
