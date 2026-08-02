import React, { useState } from 'react';
import { Bell, AlertTriangle, CheckCircle2, TrendingUp, Info } from 'lucide-react';
import { CompleteBackupData } from '../types/finance';

interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'success' | 'info';
  title: string;
  message: string;
  timestamp: Date;
}

interface InternalAlertsCenterProps {
  data: CompleteBackupData;
}

export const InternalAlertsCenter: React.FC<InternalAlertsCenterProps> = ({ data }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Generate alerts dynamically based on data state
  const generateAlerts = (): Alert[] => {
    const alerts: Alert[] = [];
    const today = new Date();
    
    // Check credit card usage
    data.creditCards.forEach(card => {
      if (card.limit > 0) {
        const usagePct = ((card.usedLimit || 0) / card.limit) * 100;
        if (usagePct >= 90) {
          alerts.push({
            id: `card-limit-${card.id}`,
            type: 'critical',
            title: 'Limite Crítico!',
            message: `Cartão ${card.name} está ${usagePct.toFixed(0)}% comprometido.`,
            timestamp: new Date()
          });
        } else if (usagePct >= 75) {
          alerts.push({
            id: `card-limit-${card.id}`,
            type: 'warning',
            title: 'Alerta de Limite',
            message: `O uso do cartão ${card.name} atingiu ${usagePct.toFixed(0)}%.`,
            timestamp: new Date()
          });
        }
      }
      
      if (card.dueDay) {
        const due = new Date(today.getFullYear(), today.getMonth(), card.dueDay);
        const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 3600 * 24));
        if (diffDays >= 0 && diffDays <= 3) {
          alerts.push({
            id: `card-due-${card.id}`,
            type: 'warning',
            title: 'Vencimento Próximo',
            message: `A fatura do cartão ${card.name} vence em ${diffDays} dia(s).`,
            timestamp: new Date()
          });
        }
      }
    });

    // Success Alerts (e.g. Free balance available)
    if (alerts.length === 0) {
      alerts.push({
        id: 'all-good',
        type: 'success',
        title: 'Saúde Financeira',
        message: 'Nenhum alerta crítico. Seu fluxo de caixa está sob controle.',
        timestamp: new Date()
      });
    }

    return alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  };

  const alerts = generateAlerts();
  const unreadCount = alerts.filter(a => a.type === 'critical' || a.type === 'warning').length;

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg bg-slate-800/50 hover:bg-slate-700 text-slate-300 hover:text-white transition-all glass-card border-none"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-900 shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
        )}
      </button>

      {isOpen && (
        <div className="fixed sm:absolute top-20 sm:top-auto right-4 sm:right-0 left-4 sm:left-auto mt-0 sm:mt-3 sm:w-96 glass-card rounded-2xl shadow-2xl z-[60] overflow-hidden animate-in fade-in slide-in-from-top-4 border-slate-700/50 flex flex-col">
          <div className="p-4 border-b border-slate-700/50 flex items-center justify-between bg-slate-900/80">
            <h3 className="font-bold text-white text-sm">Central de Alertas</h3>
            <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-semibold">
              {alerts.length} Notificações
            </span>
          </div>
          
          <div className="max-h-80 overflow-y-auto custom-scrollbar bg-slate-900/90">
            {alerts.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-sm">
                Nenhum alerta no momento.
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-slate-800/50">
                {alerts.map(alert => (
                  <div key={alert.id} className="p-4 hover:bg-slate-800/30 transition-colors flex gap-3 items-start">
                    <div className={`mt-0.5 shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      alert.type === 'critical' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                      alert.type === 'warning' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      alert.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    }`}>
                      {alert.type === 'critical' ? <AlertTriangle className="w-4 h-4" /> :
                       alert.type === 'warning' ? <AlertTriangle className="w-4 h-4" /> :
                       alert.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> :
                       <Info className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className={`text-sm font-bold ${
                        alert.type === 'critical' ? 'text-red-400' :
                        alert.type === 'warning' ? 'text-amber-400' :
                        alert.type === 'success' ? 'text-emerald-400' :
                        'text-slate-200'
                      }`}>
                        {alert.title}
                      </h4>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {alert.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Backdrop for closing when clicking outside on mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 sm:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};
