import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Sparkles, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { PricingPlan, ThemeColor } from '../types';
import { themeMap } from '../utils/theme';

interface PricingProps {
  plans: PricingPlan[];
  themeColor: ThemeColor;
  onSelectPlan: (planName: string, billingCycle: 'mensal' | 'anual') => void;
}

export const Pricing: React.FC<PricingProps> = ({
  plans,
  themeColor,
  onSelectPlan,
}) => {
  const [isAnnual, setIsAnnual] = useState(true);
  const theme = themeMap[themeColor];

  return (
    <section id="precos" className="py-20 md:py-28 bg-white dark:bg-slate-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <Sparkles className={`w-3.5 h-3.5 ${theme.textPrimary}`} />
            <span>Investimento Transparente</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Planos Sob Medida para Cada Etapa do seu Negócio
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg">
            Sem custos escondidos ou surpresas. Escolha o plano ideal e comece a escalar hoje mesmo.
          </p>

          {/* Toggle Mensal/Anual */}
          <div className="pt-6 flex items-center justify-center gap-4" id="billing-cycle-toggle">
            <span className={`text-sm font-medium ${!isAnnual ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-500'}`}>
              Cobrança Mensal
            </span>

            <button
              id="btn-toggle-annual"
              onClick={() => setIsAnnual(!isAnnual)}
              className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                isAnnual ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform ${
                  isAnnual ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>

            <div className="flex items-center gap-2">
              <span className={`text-sm font-medium ${isAnnual ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-500'}`}>
                Anual
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300/50">
                Economize até 20%
              </span>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch" id="pricing-grid">
          {plans.map((plan, idx) => {
            const price = isAnnual ? plan.priceAnnual : plan.priceMonthly;
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className={`rounded-2xl p-8 flex flex-col justify-between transition-all duration-300 relative ${
                  plan.popular
                    ? `bg-slate-900 text-white dark:bg-slate-800 border-2 ${theme.borderPrimary} shadow-2xl scale-105 z-10`
                    : 'bg-slate-50 dark:bg-slate-800/40 text-slate-900 dark:text-white border border-slate-200/80 dark:border-slate-800 hover:shadow-lg'
                }`}
              >
                {/* Popular badge */}
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white shadow-md bg-gradient-to-r ${theme.gradient}`}>
                      ★ O Mais Recomendado
                    </span>
                  </div>
                )}

                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-2xl font-bold">{plan.name}</h3>
                      <p className={`text-xs mt-1 ${plan.popular ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                        {plan.description}
                      </p>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="my-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold">R$</span>
                      <span className="text-5xl font-extrabold tracking-tight">{price}</span>
                      <span className={`text-sm ${plan.popular ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                        /mês
                      </span>
                    </div>
                    {isAnnual && (
                      <p className="text-xs text-emerald-500 font-semibold mt-1">
                        Faturado anualmente (economize R$ {(plan.priceMonthly - plan.priceAnnual) * 12}/ano)
                      </p>
                    )}
                  </div>

                  <div className={`w-full h-px my-6 ${plan.popular ? 'bg-slate-700' : 'bg-slate-200 dark:bg-slate-700'}`} />

                  {/* Features */}
                  <div className="space-y-3">
                    <p className={`text-xs font-bold uppercase tracking-wider ${plan.popular ? 'text-slate-400' : 'text-slate-500'}`}>
                      Recursos inclusos:
                    </p>
                    <ul className="space-y-3">
                      {plan.features.map((feature, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-3 text-sm">
                          <Check className={`w-4 h-4 shrink-0 mt-0.5 ${plan.popular ? 'text-emerald-400' : 'text-emerald-500'}`} />
                          <span className={plan.popular ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300'}>
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* CTA Button */}
                <div className="mt-8 pt-6">
                  <button
                    id={`btn-select-plan-${plan.id}`}
                    onClick={() => onSelectPlan(plan.name, isAnnual ? 'anual' : 'mensal')}
                    className={`w-full py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer ${
                      plan.popular
                        ? `${theme.primary}`
                        : 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white'
                    }`}
                  >
                    <span>{plan.ctaText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

              </motion.div>
            );
          })}
        </div>

        {/* Security & Guarantee Note */}
        <div className="mt-12 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">Garantia de Satisfação de 100%</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">Acompanhamento contínuo e aprovação de protótipo antes do desenvolvimento final.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Entrega Rápida & Suporte Dedicado</span>
          </div>
        </div>

      </div>
    </section>
  );
};
