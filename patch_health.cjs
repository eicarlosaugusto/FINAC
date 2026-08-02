const fs = require('fs');
let code = fs.readFileSync('src/components/FinancialHealthView.tsx', 'utf8');

// Indicator 1: Taxa de Poupança -> Link to Dashboard
code = code.replace(
  /<li>Aguarde 24h a 48h antes de fazer compras impulsivas.<\/li>\n              <\/ul>\n            <\/div>\n          <\/div>\n        <\/div>/,
  `<li>Aguarde 24h a 48h antes de fazer compras impulsivas.</li>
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

// Indicator 2: Comprometimento -> Link to Despesas
code = code.replace(
  /<li>Priorize amortizar antecipadamente parcelas de maior valor para liberar fluxo de caixa mensal imediatamente.<\/li>\n              <\/ul>\n            <\/div>\n          <\/div>\n        <\/div>/,
  `<li>Priorize amortizar antecipadamente parcelas de maior valor para liberar fluxo de caixa mensal imediatamente.</li>
              </ul>
            </div>
            <button 
              onClick={() => onNavigateTab('transactions')}
              className="w-full mt-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              Revisar Gastos Recorrentes <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>`
);

// Indicator 3: Liquidez -> Link to Networth (Patrimônio)
code = code.replace(
  /<li>Direcione 100% dos bônus e restituições de IRPF até atingir 6 meses.<\/li>\n              <\/ul>\n            <\/div>\n          <\/div>\n        <\/div>/,
  `<li>Direcione 100% dos bônus e restituições de IRPF até atingir 6 meses.</li>
              </ul>
            </div>
            <button 
              onClick={() => onNavigateTab('networth')}
              className="w-full mt-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              Configurar Saldos em Patrimônio <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>`
);

// Indicator 4: Portfolio -> Link to Investments
code = code.replace(
  /<li>Rebalanceie aportando nos ativos que estão abaixo da sua meta estipulada.<\/li>\n              <\/ul>\n            <\/div>\n          <\/div>\n        <\/div>/,
  `<li>Rebalanceie aportando nos ativos que estão abaixo da sua meta estipulada.</li>
              </ul>
            </div>
            <button 
              onClick={() => onNavigateTab('investments')}
              className="w-full mt-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              Ver e Cadastrar Investimentos <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>`
);

fs.writeFileSync('src/components/FinancialHealthView.tsx', code);
console.log('Patched health view');
