import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Star, Quote, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Testimonial, ThemeColor } from '../types';
import { themeMap } from '../utils/theme';

interface TestimonialsProps {
  testimonials: Testimonial[];
  themeColor: ThemeColor;
}

export const Testimonials: React.FC<TestimonialsProps> = ({
  testimonials,
  themeColor,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const theme = themeMap[themeColor];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const current = testimonials[currentIndex];

  return (
    <section id="depoimentos" className="py-20 md:py-28 bg-slate-50 dark:bg-slate-950 transition-colors relative overflow-hidden">
      {/* Decorative Blob */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] ${theme.bgLight} blur-[120px] rounded-full pointer-events-none`} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
            <Sparkles className={`w-3.5 h-3.5 ${theme.textPrimary}`} />
            <span>Depoimentos Reais</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            O que Nossos Clientes Dizem Sobre Nós
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg">
            A satisfação das empresas que confiam no nosso trabalho é o nosso maior selo de qualidade.
          </p>
        </div>

        {/* Featured Testimonial Spotlight */}
        <div className="mt-16 max-w-4xl mx-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-200/80 dark:border-slate-800 relative">
            <Quote className={`w-16 h-16 ${theme.textPrimary} opacity-10 absolute top-6 right-8 pointer-events-none`} />

            <div className="space-y-6">
              {/* Rating */}
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(current.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-current" />
                ))}
              </div>

              {/* Quote text */}
              <p className="text-lg sm:text-2xl font-medium text-slate-800 dark:text-slate-100 italic leading-relaxed">
                "{current.content}"
              </p>

              {/* Author Info */}
              <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-4">
                  <img
                    src={current.avatar}
                    alt={current.name}
                    className="w-14 h-14 rounded-full object-cover ring-2 ring-indigo-500/30"
                  />
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      {current.name}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {current.role} na <span className="font-semibold text-slate-700 dark:text-slate-300">{current.company}</span>
                    </p>
                  </div>
                </div>

                {/* Carousel Navigation Buttons */}
                <div className="flex items-center gap-2" id="testimonial-carousel-controls">
                  <button
                    id="btn-testimonial-prev"
                    onClick={handlePrev}
                    className="p-2.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
                    aria-label="Depoimento Anterior"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    id="btn-testimonial-next"
                    onClick={handleNext}
                    className="p-2.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
                    aria-label="Próximo Depoimento"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* Dots Indicator */}
          <div className="flex items-center justify-center gap-2 mt-6">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  currentIndex === idx
                    ? `w-8 bg-indigo-600`
                    : 'bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                }`}
                aria-label={`Ir para depoimento ${idx + 1}`}
              />
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
