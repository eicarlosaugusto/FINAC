const fs = require('fs');
let code = fs.readFileSync('src/components/OCRInvoiceModal.tsx', 'utf8');

code = code.replace(
  `                  {cards.map((c) => (
                    <option value="auto">✨ Autodetectar pelo documento</option>
                  {cards.map((c) => (
                    <option key={c.id} value={c.id}>`,
  `                  <option value="auto">✨ Autodetectar pelo documento</option>
                  {cards.map((c) => (
                    <option key={c.id} value={c.id}>`
);

fs.writeFileSync('src/components/OCRInvoiceModal.tsx', code);
console.log('Fixed Dropdown TSX syntax');
