const fs = require('fs');
let code = fs.readFileSync('src/components/FinancialHealthView.tsx', 'utf8');

// Indicator 1: Taxa de Poupança -> Link to Dashboard
code = code.replace(
  /<li>Automatize aportes mensais para o Tesouro ou CDB no dia do pagamento.<\/li>\n              <\/ul>\n            <\/div>\n          <\/div>\n        <\/div>/,
  `<li>Automatize aportes mensais para o Tesouro ou CDB no dia do pagamento.</li>
              </ul>
            </div>
            <button 
              onClick={() => onNavigateTab('dashboard')}
              className="w-full mt-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              Analisar no Dashboard <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>`
);

fs.writeFileSync('src/components/FinancialHealthView.tsx', code);
console.log('Patched health view indicator 1');
