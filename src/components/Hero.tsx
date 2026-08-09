import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles, Star, ShieldCheck, Dumbbell, Apple, FileText, Download } from 'lucide-react';
import { ThemeColor } from '../types';
import { themeMap } from '../utils/theme';
import { AppLogo } from './AppLogo';
import { handlePlayStoreRedirect } from '../utils/playstore';

interface HeroProps {
  themeColor: ThemeColor;
  tagline: string;
  description: string;
  stats: Array<{ label: string; value: string }>;
  onOpenContact?: () => void;
  onViewProjects?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  themeColor,
  tagline,
  description,
  stats,
  onViewProjects,
}) => {
  const theme = themeMap[themeColor];

  const scrollToInfo = () => {
    const el = document.getElementById('informacoes') || document.getElementById('servicos');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="inicio" className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden bg-slate-950 text-slate-100">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className={`absolute top-1/3 right-10 w-[400px] h-[400px] ${theme.bgLight} blur-[100px] rounded-full pointer-events-none`} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-900 border border-slate-800 text-teal-400 shadow-sm" id="hero-badge">
              <span className="flex h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono uppercase tracking-wider">Protocolo Biológico — Nutrição &amp; Treino</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
              Traga <span className={`bg-clip-text text-transparent bg-gradient-to-r ${theme.gradient}`}>disciplina clínica</span> para seu treino &amp; dieta.
            </h1>

            {/* Description */}
            <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              {description}
            </p>

            {/* Bullet points */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-4 text-sm font-medium text-slate-300 pt-1">
              <div className="flex items-center gap-1.5 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
                <Apple className="w-4 h-4 text-amber-400" />
                <span>Substituições Ativas de Macros</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
                <Dumbbell className="w-4 h-4 text-teal-400" />
                <span>Escala RPE &amp; Ficha A/B/C</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
                <FileText className="w-4 h-4 text-teal-400" />
                <span>Relatórios em PDF Exportáveis</span>
              </div>
            </div>

            {/* CTAs */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4" id="hero-ctas">
              <button
                id="btn-hero-primary-download"
                onClick={handlePlayStoreRedirect}
                className={`w-full sm:w-auto px-8 py-4 rounded-xl text-base font-bold uppercase tracking-wider flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer ${theme.primary}`}
              >
                <Download className="w-5 h-5" />
                <span>Baixar na Play Store</span>
              </button>

              <button
                id="btn-hero-secondary-learn"
                onClick={scrollToInfo}
                className="w-full sm:w-auto px-7 py-4 rounded-xl text-base font-semibold text-slate-200 bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-all duration-200 flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Conhecer Recursos</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            {/* Client Ratings */}
            <div className="pt-6 border-t border-slate-800 flex items-center justify-center lg:justify-start gap-4">
              <div className="flex -space-x-2 overflow-hidden">
                <img className="inline-block h-8 w-8 rounded-full ring-2 ring-slate-900" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop" alt="Atleta Carlos" />
                <img className="inline-block h-8 w-8 rounded-full ring-2 ring-slate-900" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop" alt="Atleta Dr Roberto" />
                <img className="inline-block h-8 w-8 rounded-full ring-2 ring-slate-900" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop" alt="Atleta Fernanda" />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                  <span className="text-xs font-bold text-slate-200 ml-1">4.9 ★</span>
                </div>
                <p className="text-xs text-slate-400">Aprovado por nutricionistas e personals</p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Visual App Graphic Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 relative"
            id="hero-graphic"
          >
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Main App Preview Card */}
              <div className="bg-slate-900 rounded-2xl p-5 shadow-2xl border border-slate-800 space-y-4">
                {/* App Header Bar */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <AppLogo size={32} />
                    <div>
                      <p className="text-xs font-bold text-white tracking-wide font-mono uppercase">PROTOCOLO</p>
                      <p className="text-[10px] text-teal-400 font-mono">Nutrição &amp; Treino v2.2</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 text-[10px] font-mono bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded">
                      OFENSIVA: 5d
                    </span>
                  </div>
                </div>

                {/* Simulated App Card Dashboard */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Ofensiva Treino</span>
                      <Dumbbell className="w-3.5 h-3.5 text-teal-400" />
                    </div>
                    <p className="text-xl font-mono font-bold text-teal-400">3 DIAS</p>
                    <p className="text-[10px] text-slate-500">Recorde: 14d seguidos</p>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Ofensiva Dieta</span>
                      <Apple className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                    <p className="text-xl font-mono font-bold text-amber-400">5 DIAS</p>
                    <p className="text-[10px] text-slate-500">Recorde: 18d seguidos</p>
                  </div>
                </div>

                {/* Simulated Diet / Workout Status Bar */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-200">Volume Semanal Muscular</span>
                    <span className="text-teal-400 font-mono">14 séries (Ideal)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-teal-400 to-amber-400 w-[70%]" />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>Peito: 14s</span>
                    <span>Costas: 22s</span>
                    <span>Deltoides: 14s</span>
                  </div>
                </div>

                {/* Simulated PDF Banner */}
                <div className="relative rounded-xl overflow-hidden aspect-[16/9] group border border-slate-800">
                  <img
                    src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800&auto=format&fit=crop"
                    alt="Atleta Treinando Protocolo"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent flex items-end p-3.5">
                    <div className="text-white space-y-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-500 text-slate-950 uppercase tracking-widest">
                        Exportação em 1 Clique
                      </span>
                      <p className="text-xs font-bold">Relatório Biológico PDF para Nutricionistas</p>
                    </div>
                  </div>
                </div>

                {/* Floating Metric Badge 1 */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  className="absolute -bottom-6 -left-6 bg-slate-800 p-3.5 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 hidden sm:flex"
                >
                  <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center text-teal-400 font-bold font-mono">
                    RPE
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-slate-100">Escala RPE 7-9</p>
                    <p className="text-slate-400">Esforço percebido real</p>
                  </div>
                </motion.div>

                {/* Floating Badge 2 */}
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
                  className="absolute -top-6 -right-6 bg-slate-800 p-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2.5 hidden sm:flex"
                >
                  <ShieldCheck className="w-6 h-6 text-amber-400" />
                  <div className="text-xs">
                    <p className="font-bold text-slate-100">100% Preciso</p>
                    <p className="text-slate-400">Macros &amp; Balanço Calórico</p>
                  </div>
                </motion.div>

              </div>
            </div>
          </motion.div>

        </div>

        {/* Stats Row */}
        <div className="mt-16 pt-10 border-t border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-6 text-center" id="hero-stats">
          {stats.map((stat, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <p className={`text-3xl sm:text-4xl font-extrabold font-mono ${theme.textPrimary}`}>{stat.value}</p>
              <p className="text-xs sm:text-sm text-slate-400 font-medium mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

