import React, { useState, useEffect } from 'react';
import { Menu, X, Download } from 'lucide-react';
import { ThemeColor } from '../types';
import { themeMap } from '../utils/theme';
import { AppLogo } from './AppLogo';
import { handlePlayStoreRedirect } from '../utils/playstore';

interface NavbarProps {
  themeColor: ThemeColor;
  companyName: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  themeColor,
  companyName,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('inicio');

  const theme = themeMap[themeColor];

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }

      // Intersection detection for nav active state
      const sections = ['inicio', 'servicos', 'portfolio', 'faq', 'informacoes'];
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Início', href: '#inicio', id: 'inicio' },
    { name: 'Recursos', href: '#servicos', id: 'servicos' },
    { name: 'Telas do App', href: '#portfolio', id: 'portfolio' },
    { name: 'Dúvidas', href: '#faq', id: 'faq' },
    { name: 'Informações', href: '#informacoes', id: 'informacoes' },
  ];

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-slate-950/90 backdrop-blur-md shadow-md border-b border-slate-800/80 py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('inicio');
            }}
            className="flex items-center gap-3 group cursor-pointer"
            id="nav-logo-link"
          >
            <div className="relative flex items-center justify-center transition-transform group-hover:scale-105 drop-shadow-[0_0_12px_rgba(45,212,191,0.3)]">
              <AppLogo size={42} />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold tracking-wider text-white font-mono uppercase">
                {companyName || 'PROTOCOLO'}
              </span>
              <span className="text-[10px] tracking-widest text-teal-400 font-mono -mt-1 uppercase">
                NUTRIÇÃO &amp; TREINO
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-900/90 p-1.5 rounded-full border border-slate-800" id="desktop-nav">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  id={`nav-link-${link.id}`}
                  onClick={() => scrollTo(link.id)}
                  className={`px-4 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-full transition-all duration-200 cursor-pointer ${
                    isActive
                      ? `bg-teal-500 text-slate-950 font-bold shadow-sm`
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {link.name}
                </button>
              );
            })}
          </nav>

          {/* Action Tools */}
          <div className="hidden lg:flex items-center gap-3" id="desktop-actions">
            <button
              id="btn-nav-cta-download"
              onClick={handlePlayStoreRedirect}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer ${theme.primary}`}
            >
              <Download className="w-4 h-4" />
              <span>Baixar na Play Store</span>
            </button>
          </div>

          {/* Mobile buttons */}
          <div className="flex lg:hidden items-center gap-2" id="mobile-actions">
            <button
              id="btn-mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-200 hover:bg-slate-800 cursor-pointer"
              aria-label="Abrir Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-950/95 backdrop-blur-xl border-b border-slate-800 px-4 pt-3 pb-6 mt-3 space-y-2 shadow-xl" id="mobile-menu-drawer">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollTo(link.id)}
              className="w-full text-left px-4 py-3 text-sm font-semibold uppercase tracking-wider text-slate-200 hover:bg-slate-900 rounded-xl transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>{link.name}</span>
            </button>
          ))}
          <div className="pt-2">
            <button
              onClick={handlePlayStoreRedirect}
              className={`w-full py-3 rounded-xl font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer ${theme.primary}`}
            >
              <Download className="w-4 h-4" />
              <span>Baixar na Play Store</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

