const fs = require('fs');
let code = fs.readFileSync('src/components/DashboardView.tsx', 'utf8');

code = code.replace(
  "import { PredictabilityWidget } from './PredictabilityWidget';",
  "import { PredictabilityWidget } from './PredictabilityWidget';\nimport { MonthlyProjectionsWidget } from './MonthlyProjectionsWidget';"
);

// We need to place it before PredictabilityWidget, or after the Hero Section.
code = code.replace(
  '{/* Predictability Widget */}',
  '<MonthlyProjectionsWidget data={data} />\n\n      {/* Predictability Widget */}'
);

fs.writeFileSync('src/components/DashboardView.tsx', code);
console.log('Patched dashboard view');
