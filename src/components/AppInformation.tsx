import React from 'react';
import { motion } from 'motion/react';
import {
  Apple,
  Dumbbell,
  BarChart3,
  FileText,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Download,
  Sparkles,
  Smartphone,
  Check,
  Flame,
  Award
} from 'lucide-react';
import { ThemeColor } from '../types';
import { themeMap } from '../utils/theme';
import { handlePlayStoreRedirect } from '../utils/playstore';

interface AppInformationProps {
  themeColor: ThemeColor;
}

export const AppInformation: React.FC<AppInformationProps> = ({ themeColor }) => {
  const theme = themeMap[themeColor];

  const benefitsList = [
    {
      icon: Apple,
      title: 'Substituição Ativa de Alimentos',
      description:
        'Troque alimentos mantendo o aporte de proteínas, carboidratos e calorias idêntico. O algoritmo recalcula as gramas em tempo real.',
      badge: 'Nutrição Exata'
    },
    {
      icon: Dumbbell,
      title: 'Registro de Treinos & Escala RPE',
      description:
        'Acompanhe séries, repetições, carga (kg) e Taxa de Esforço Percebido (RPE 7-9) para garantir estímulo máximo hipertrófico.',
      badge: 'Treino Científico'
    },
    {
      icon: BarChart3,
      title: 'Volume Semanal por Grupo Muscular',
      description:
        'Monitore a contagem de séries diretas semanais por grupo muscular e permaneça na faixa ideal de 10 a 20 séries para ganhos consistentes.',
      badge: 'Hipertrofia Sem Falhas'
    },
    {
      icon: FileText,
      title: 'Relatório Biológico em PDF em 1 Clique',
      description:
        'Gere um dossiê limpo de 2 páginas em PDF contendo histórico de cargas, aderência e dieta para enviar ao seu profissional.',
      badge: 'Exportação em PDF'
    },
    {
      icon: Zap,
      title: 'Operação 100% Offline',
      description:
        'Anote seus treinos no subsolo da academia ou sem rede. Seus dados ficam salvos localmente e sincronizam assim que houver conexão.',
      badge: 'Sem Falhas de Sinal'
    },
    {
      icon: Award,
      title: 'Ofensiva Diária & Medalhas de Consistência',
      description:
        'Gamificação focada em manter sequências ininterruptas de dieta e treinos cumpridos sem enrolação.',
      badge: 'Foco Total'
    }
  ];

  return (
    <section id="informacoes" className="py-20 md:py-28 bg-slate-950 text-slate-100 relative overflow-hidden">
      {/* Background Subtle Gradient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-teal-500/5 blur-[160px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Title Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-900 border border-slate-800 text-teal-400">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono uppercase tracking-wider">Recursos &amp; Benefícios Gerais</span>
          </div>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            Tudo o que você precisa para <span className={`bg-clip-text text-transparent bg-gradient-to-r ${theme.gradient}`}>dominar sua rotina</span>
          </h2>
          
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            Conheça os pilares do aplicativo Protocolo. Uma plataforma projetada do zero para atletas, entusiastas de musculação e pessoas que buscam máxima precisão nutricional e de treino.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" id="benefits-grid">
          {benefitsList.map((item, idx) => {
            const IconComp = item.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="bg-slate-900/80 rounded-2xl p-6 sm:p-8 border border-slate-800 hover:border-slate-700 transition-all duration-300 space-y-4 group flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${theme.bgLight} ${theme.textPrimary}`}>
                      <IconComp className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md bg-slate-800 text-teal-400 border border-slate-700/80">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white group-hover:text-teal-300 transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-slate-300 text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center gap-2 text-xs font-semibold text-teal-400">
                  <CheckCircle2 className="w-4 h-4 text-teal-400" />
                  <span>Incluso no Aplicativo</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Big Download Banner Card */}
        <div className="mt-20 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 rounded-3xl p-8 sm:p-12 border border-slate-800 shadow-2xl relative overflow-hidden text-center md:text-left" id="playstore-download-banner">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
            <div className="md:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <Smartphone className="w-3.5 h-3.5" />
                <span>Google Play Store</span>
              </div>

              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                Instale o Protocolo no seu Celular Android
              </h3>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
                Comece hoje mesmo a monitorar suas refeições, registrar suas cargas e gerar relatórios em PDF para acompanhamento médico e nutricional.
              </p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-medium text-slate-300 pt-2">
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-teal-400" />
                  <span>Compatível com Android</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-teal-400" />
                  <span>Sem Anúncios Invasivos</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-teal-400" />
                  <span>Atualizações Frequentes</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col items-center justify-center gap-4">
              <button
                id="btn-banner-playstore-download"
                onClick={handlePlayStoreRedirect}
                className={`w-full py-4 px-8 rounded-2xl text-base font-bold uppercase tracking-wider flex items-center justify-center gap-3 shadow-xl hover:scale-105 transition-all duration-200 cursor-pointer ${theme.primary}`}
              >
                <Download className="w-5 h-5" />
                <span>Baixar na Play Store</span>
              </button>

              <p className="text-[11px] text-slate-400 font-mono text-center">
                Você será redirecionado para a loja oficial do Google Play.
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
