import React, { useState } from 'react';
import { ArrowUp, Send, CheckCircle2, Download } from 'lucide-react';
import { ThemeColor } from '../types';
import { themeMap } from '../utils/theme';
import { AppLogo } from './AppLogo';
import { handlePlayStoreRedirect } from '../utils/playstore';

interface FooterProps {
  themeColor: ThemeColor;
  companyName: string;
  companyEmail?: string;
  companyPhone?: string;
}

export const Footer: React.FC<FooterProps> = ({
  themeColor,
  companyName,
}) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const theme = themeMap[themeColor];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setSubscribed(true);
      setNewsletterEmail('');
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-800 relative" id="main-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-12 border-b border-slate-800">
          
          {/* Brand Col */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <AppLogo size={40} />
              <div>
                <span className="text-xl font-extrabold tracking-wider text-white font-mono uppercase block">
                  {companyName || 'PROTOCOLO'}
                </span>
                <span className="text-[10px] tracking-widest text-teal-400 font-mono block -mt-1 uppercase">
                  NUTRIÇÃO &amp; TREINO
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Plataforma científica para prescrição, acompanhamento de macros e progressão de carga de alta performance.
            </p>

            <div className="pt-2">
              <button
                id="btn-footer-playstore-download"
                onClick={handlePlayStoreRedirect}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 shadow-md hover:scale-105 transition-transform cursor-pointer ${theme.primary}`}
              >
                <Download className="w-4 h-4" />
                <span>Baixar na Play Store</span>
              </button>
            </div>
          </div>

          {/* Links Col 1 */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-teal-400 font-mono">Navegação</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><a href="#inicio" className="hover:text-white transition-colors">Início</a></li>
              <li><a href="#servicos" className="hover:text-white transition-colors">Recursos</a></li>
              <li><a href="#portfolio" className="hover:text-white transition-colors">Telas do App</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors">Perguntas Frequentes</a></li>
              <li><a href="#informacoes" className="hover:text-white transition-colors">Informações do App</a></li>
            </ul>
          </div>

          {/* Links Col 2 */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">Funcionalidades</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><a href="#servicos" className="hover:text-white transition-colors">Cálculo de TDEE &amp; Macros</a></li>
              <li><a href="#servicos" className="hover:text-white transition-colors">Calculadora de RPE</a></li>
              <li><a href="#servicos" className="hover:text-white transition-colors">Substituição de Alimentos</a></li>
              <li><a href="#servicos" className="hover:text-white transition-colors">Exportação PDF</a></li>
              <li><a href="#servicos" className="hover:text-white transition-colors">Ofensiva Diária</a></li>
            </ul>
          </div>

          {/* Newsletter Col */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">Boletim de Performance</h4>
            <p className="text-xs text-slate-400">
              Receba estudos científicos, artigos sobre periodização e novidades da plataforma Protocolo.
            </p>

            {subscribed ? (
              <div className="p-3 rounded-xl bg-teal-950/80 border border-teal-500/30 text-teal-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-400" />
                <span>E-mail cadastrado no protocolo com sucesso!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Seu melhor e-mail"
                  className="bg-slate-900 border border-slate-800 text-white placeholder-slate-500 text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-500 flex-1"
                />
                <button
                  type="submit"
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1 shrink-0 cursor-pointer ${theme.primary}`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Cadastrar</span>
                </button>
              </form>
            )}
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="flex items-center gap-1">
            © {new Date().getFullYear()} PROTOCOLO — Nutrição &amp; Treino. Todos os direitos reservados.
          </p>

          <div className="flex items-center gap-4">
            <button
              onClick={scrollToTop}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer border border-slate-800"
              title="Voltar ao topo"
            >
              <ArrowUp className="w-4 h-4" />
              <span>Topo</span>
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
