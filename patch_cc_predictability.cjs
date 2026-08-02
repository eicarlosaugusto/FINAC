const fs = require('fs');

let code = fs.readFileSync('src/components/CreditCardsView.tsx', 'utf8');

const regex = /<span className="text-\[10px\] text-slate-500 mt-1 block text-right">\s*\{limitPercentage\}% do limite em uso\s*<\/span>\s*<\/div>/;

const newBlock = `<span className="text-[10px] text-slate-500 mt-1 block text-right">
                      {limitPercentage}% do limite em uso
                    </span>
                  </div>

                  {/* Future Predictability */}
                  <div className="pt-4 mt-4 border-t border-slate-800/60">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Previsão de Faturas Futuras</span>
                    <div className="grid grid-cols-4 gap-2">
                      {Array.from({ length: 4 }).map((_, i) => {
                        const today = new Date();
                        const targetMonth = new Date(today.getFullYear(), today.getMonth() + i, 1);
                        
                        let projectedVal = 0;
                        
                        // Add installments
                        installments.forEach(inst => {
                          if (inst.cardId === card.id) {
                            const startDate = new Date(inst.startDate);
                            // Adjusting for day of month might be tricky, simple month diff:
                            const diffMonths = (targetMonth.getFullYear() - startDate.getFullYear()) * 12 + (targetMonth.getMonth() - startDate.getMonth());
                            if (diffMonths >= 0 && diffMonths < inst.totalInstallments) {
                              projectedVal += inst.installmentValue;
                            }
                          }
                        });

                        // Add fixed bills and subscriptions
                        fixedBills.forEach(b => {
                          if (b.linkedCardId === card.id) {
                            projectedVal += b.amount;
                          }
                        });

                        subscriptions.forEach(s => {
                          if (s.active && s.linkedCardId === card.id) {
                            projectedVal += s.monthlyCost;
                          }
                        });

                        // If it's the current month, take the max between the projected recurring and the actual used limit so far.
                        if (i === 0) {
                          projectedVal = Math.max(projectedVal, card.nextMonthTotal || card.usedLimit || 0);
                        }

                        const monthName = targetMonth.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase();
                        
                        return (
                          <div key={i} className="bg-slate-950 rounded-lg p-2 flex flex-col items-center justify-center border border-slate-800/80">
                            <span className="text-[9px] text-slate-500 font-bold mb-0.5">{monthName}</span>
                            <span className="text-xs font-black text-slate-200">
                              {projectedVal > 0 ? (
                                <span className={i === 0 ? 'text-rose-400' : 'text-slate-300'}>
                                  {Math.round(projectedVal).toLocaleString('pt-BR')}
                                </span>
                              ) : (
                                <span className="text-slate-600">-</span>
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>`;

code = code.replace(regex, newBlock);
fs.writeFileSync('src/components/CreditCardsView.tsx', code);
console.log('Patched CC predictability');
