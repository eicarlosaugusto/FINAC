const fs = require('fs');
let code = fs.readFileSync('src/types/finance.ts', 'utf8');

code = code.replace(
  '  notes?: string;\n}',
  '  notes?: string;\n  linkedCardId?: string;\n}'
);

code = code.replace(
  '  active: boolean;\n}',
  '  active: boolean;\n  linkedCardId?: string;\n}'
);

fs.writeFileSync('src/types/finance.ts', code);
