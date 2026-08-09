import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Search, Sparkles, HelpCircle, Download } from 'lucide-react';
import { FaqItem, ThemeColor } from '../types';
import { themeMap } from '../utils/theme';
import { handlePlayStoreRedirect } from '../utils/playstore';

interface FaqProps {
  faqItems: FaqItem[];
  themeColor: ThemeColor;
  onOpenContact?: () => void;
}

export const Faq: React.FC<FaqProps> = ({
  faqItems,
  themeColor,
  onOpenContact,
}) => {
  const [openId, setOpenId] = useState<string | null>(faqItems[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');

  const theme = themeMap[themeColor];

  const filteredFaqs = faqItems.filter((item) =>
    item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleItem = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section id="faq" className="py-20 md:py-28 bg-white dark:bg-slate-900 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <Sparkles className={`w-3.5 h-3.5 ${theme.textPrimary}`} />
            <span>Perguntas Frequentes</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Tire Suas Dúvidas Sobre Nossos Serviços
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg">
            Respostas claras e diretas para as perguntas mais comuns.
          </p>
        </div>

        {/* Search Input */}
        <div className="mt-8 max-w-md mx-auto relative" id="faq-search-box">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar uma pergunta..."
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>

        {/* FAQ Accordions List */}
        <div className="mt-10 space-y-4" id="faq-list">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 overflow-hidden transition-all duration-200"
                >
                  <button
                    id={`faq-btn-${faq.id}`}
                    onClick={() => toggleItem(faq.id)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 focus:outline-none cursor-pointer"
                  >
                    <span className="font-bold text-slate-900 dark:text-white text-base sm:text-lg">
                      {faq.question}
                    </span>
                    <div className={`p-1.5 rounded-full bg-white dark:bg-slate-700 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                      <ChevronDown className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                    </div>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="px-6 pb-6 pt-1 text-slate-600 dark:text-slate-300 text-sm leading-relaxed border-t border-slate-200/40 dark:border-slate-700/40">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          ) : (
            <div className="text-center py-10 bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 text-slate-500">
              <HelpCircle className="w-10 h-10 mx-auto text-slate-400 mb-2" />
              <p>Nenhuma pergunta encontrada com o termo "{searchQuery}".</p>
            </div>
          )}
        </div>

        {/* Play Store CTA */}
        <div className="mt-12 text-center p-8 rounded-2xl bg-teal-950/40 border border-teal-800/50 space-y-3">
          <h3 className="text-lg font-bold text-white">
            Pronto para começar seu acompanhamento?
          </h3>
          <p className="text-sm text-slate-300 max-w-xl mx-auto">
            Instale o aplicativo Protocolo na Google Play Store e alcance sua máxima performance física.
          </p>
          <button
            id="btn-faq-playstore-download"
            onClick={handlePlayStoreRedirect}
            className={`mt-2 px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 shadow-md hover:scale-105 transition-transform cursor-pointer ${theme.primary}`}
          >
            <Download className="w-4 h-4" />
            <span>Baixar na Play Store</span>
          </button>
        </div>

      </div>
    </section>
  );
};
