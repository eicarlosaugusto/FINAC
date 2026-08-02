const fs = require('fs');
let code = fs.readFileSync('src/components/OCRInvoiceModal.tsx', 'utf8');

// Replace the hiding logic
code = code.replace(
  /{!extractedResult && \(\s*<div className="mb-4">/,
  '<div className="mb-4">'
);
code = code.replace(
  /\n\s*\}\)\s*\{\/\* Input Method Toggle \(Text vs Image\/PDF\) \*\/\}/,
  '\n        {/* Input Method Toggle (Text vs Image/PDF) */}'
);

fs.writeFileSync('src/components/OCRInvoiceModal.tsx', code);
console.log('Fixed Modal');
