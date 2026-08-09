import React from 'react';
import { X, CheckCircle, Code, Layout, Sparkles, ShoppingBag, TrendingUp, ShieldCheck, Download } from 'lucide-react';
import { Service, ThemeColor } from '../types';
import { themeMap } from '../utils/theme';
import { handlePlayStoreRedirect } from '../utils/playstore';

interface ServiceModalProps {
  service: Service | null;
  onClose: () => void;
  onSelectService?: (serviceTitle: string) => void;
  themeColor: ThemeColor;
}

const getIcon = (name: string) => {
  switch (name) {
    case 'Code': return <Code className="w-6 h-6" />;
    case 'Layout': return <Layout className="w-6 h-6" />;
    case 'Sparkles': return <Sparkles className="w-6 h-6" />;
    case 'ShoppingBag': return <ShoppingBag className="w-6 h-6" />;
    case 'TrendingUp': return <TrendingUp className="w-6 h-6" />;
    case 'ShieldCheck': return <ShieldCheck className="w-6 h-6" />;
    default: return <Code className="w-6 h-6" />;
  }
};

export const ServiceModal: React.FC<ServiceModalProps> = ({
  service,
  onClose,
  onSelectService,
  themeColor,
}) => {
  if (!service) return null;

  const theme = themeMap[themeColor];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in" id="service-modal-overlay">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 relative space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          id="btn-close-service-modal"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-2xl ${theme.bgLight} ${theme.textPrimary}`}>
            {getIcon(service.iconName)}
          </div>
          <div>
            {service.badge && (
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${theme.badgeBg}`}>
                {service.badge}
              </span>
            )}
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {service.title}
            </h3>
          </div>
        </div>

        {/* Description */}
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
          {service.detailedInfo}
        </p>

        {/* Features Checklist */}
        <div className="space-y-3 pt-2">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            O que está incluso neste serviço:
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {service.features.map((feat, idx) => (
              <div key={idx} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
          <button
            id="btn-cancel-service-modal"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Fechar
          </button>
          <button
            id="btn-request-service"
            onClick={() => {
              onClose();
              handlePlayStoreRedirect();
            }}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wider flex items-center gap-2 shadow-md cursor-pointer ${theme.primary}`}
          >
            <span>Baixar na Play Store</span>
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
