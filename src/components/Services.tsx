import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Code, Layout, Sparkles, ShoppingBag, TrendingUp, ShieldCheck, ArrowRight, Check } from 'lucide-react';
import { Service, ThemeColor } from '../types';
import { themeMap } from '../utils/theme';
import { ServiceModal } from './ServiceModal';
import { handlePlayStoreRedirect } from '../utils/playstore';

interface ServicesProps {
  services: Service[];
  themeColor: ThemeColor;
  onSelectServiceForContact: (title: string) => void;
}

const renderIcon = (iconName: string) => {
  switch (iconName) {
    case 'Code': return <Code className="w-6 h-6" />;
    case 'Layout': return <Layout className="w-6 h-6" />;
    case 'Sparkles': return <Sparkles className="w-6 h-6" />;
    case 'ShoppingBag': return <ShoppingBag className="w-6 h-6" />;
    case 'TrendingUp': return <TrendingUp className="w-6 h-6" />;
    case 'ShieldCheck': return <ShieldCheck className="w-6 h-6" />;
    default: return <Code className="w-6 h-6" />;
  }
};

export const Services: React.FC<ServicesProps> = ({
  services,
  themeColor,
  onSelectServiceForContact,
}) => {
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const theme = themeMap[themeColor];

  return (
    <section id="servicos" className="py-20 md:py-28 bg-white dark:bg-slate-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <Sparkles className={`w-3.5 h-3.5 ${theme.textPrimary}`} />
            <span>Nossas Soluções</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Serviços Especializados para Acelerar seu Sucesso
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg">
            Do planejamento ao lançamento, criamos a infraestrutura e o design ideais para destacar sua marca no mercado digital.
          </p>
        </div>

        {/* Services Grid */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" id="services-grid">
          {services.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-700/60 hover:shadow-xl hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
            >
              {/* Top Accent Line */}
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${theme.gradient} opacity-0 group-hover:opacity-100 transition-opacity`} />

              <div>
                {/* Icon & Badge */}
                <div className="flex items-center justify-between mb-6">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${theme.bgLight} ${theme.textPrimary} transition-transform group-hover:scale-110`}>
                    {renderIcon(service.iconName)}
                  </div>
                  {service.badge && (
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${theme.badgeBg}`}>
                      {service.badge}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {service.title}
                </h3>

                {/* Description */}
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                  {service.description}
                </p>

                {/* Feature Checklist */}
                <ul className="space-y-2 mb-8">
                  {service.features.slice(0, 3).map((feat, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Link */}
              <div className="pt-4 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                <button
                  id={`btn-service-details-${service.id}`}
                  onClick={() => setSelectedService(service)}
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Saber Mais</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  id={`btn-service-select-${service.id}`}
                  onClick={handlePlayStoreRedirect}
                  className={`text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer ${theme.textPrimary}`}
                >
                  Baixar na Play Store
                </button>
              </div>

            </motion.div>
          ))}
        </div>

      </div>

      {/* Detail Modal */}
      <ServiceModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onSelectService={(serviceTitle) => {
          setSelectedService(null);
          onSelectServiceForContact(serviceTitle);
        }}
        themeColor={themeColor}
      />
    </section>
  );
};
