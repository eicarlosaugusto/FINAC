import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Send, CheckCircle2, Mail, Phone, MapPin, Sparkles, MessageSquare, Clock } from 'lucide-react';
import { ThemeColor } from '../types';
import { themeMap } from '../utils/theme';

interface ContactProps {
  themeColor: ThemeColor;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
  prefilledService?: string;
  prefilledPlan?: string;
}

export const Contact: React.FC<ContactProps> = ({
  themeColor,
  companyEmail,
  companyPhone,
  companyAddress,
  prefilledService = '',
  prefilledPlan = '',
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: prefilledService || 'Website Institucional',
    budget: 'R$ 2.000 a R$ 5.000',
    message: prefilledPlan ? `Gostaria de solicitar um orçamento para o plano: ${prefilledPlan}` : '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const theme = themeMap[themeColor];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate sending contact form data
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1000);
  };

  const handleWhatsAppDirect = () => {
    const text = encodeURIComponent(
      `Olá! Gostaria de um orçamento para o meu projeto.\n*Nome:* ${formData.name || 'Cliente'}\n*Serviço:* ${formData.service}\n*Orçamento estimado:* ${formData.budget}`
    );
    window.open(`https://wa.me/5511987654321?text=${text}`, '_blank');
  };

  return (
    <section id="contato" className="py-20 md:py-28 bg-slate-50 dark:bg-slate-950 transition-colors relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Info Column */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                <Sparkles className={`w-3.5 h-3.5 ${theme.textPrimary}`} />
                <span>Vamos Conversar</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Pronto para transformar seu projeto em realidade?
              </h2>
              <p className="text-slate-600 dark:text-slate-300 text-base">
                Preencha o formulário ou fale diretamente com um de nossos especialistas. Respondemos em menos de 2 horas em horário comercial!
              </p>
            </div>

            {/* Direct Contact Badges */}
            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                <div className={`p-3 rounded-xl ${theme.bgLight} ${theme.textPrimary}`}>
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">E-mail Direto</h4>
                  <a href={`mailto:${companyEmail}`} className="text-sm font-semibold text-slate-900 dark:text-white hover:underline">
                    {companyEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                <div className={`p-3 rounded-xl ${theme.bgLight} ${theme.textPrimary}`}>
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Atendimento WhatsApp</h4>
                  <a href={`https://wa.me/5511987654321`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-slate-900 dark:text-white hover:underline">
                    {companyPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                <div className={`p-3 rounded-xl ${theme.bgLight} ${theme.textPrimary}`}>
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Escritório Central</h4>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {companyAddress}
                  </p>
                </div>
              </div>
            </div>

            {/* SLA Badge */}
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 flex items-center gap-3">
              <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <p className="text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                <strong>Atendimento Ágil:</strong> Orçamentos enviados no mesmo dia útil!
              </p>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-200/80 dark:border-slate-800">
              
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-10 space-y-4"
                  id="contact-success-state"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Mensagem Enviada com Sucesso!
                  </h3>
                  <p className="text-slate-600 dark:text-slate-300 text-sm max-w-md mx-auto">
                    Obrigado pelo contato, <strong>{formData.name}</strong>. Nossa equipe analisará as informações e entrará em contato em breve.
                  </p>
                  
                  <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      id="btn-whatsapp-direct"
                      onClick={handleWhatsAppDirect}
                      className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-2 shadow-md w-full sm:w-auto justify-center cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Falar Agora pelo WhatsApp</span>
                    </button>
                    <button
                      id="btn-send-another-message"
                      onClick={() => setSubmitted(false)}
                      className="px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 w-full sm:w-auto"
                    >
                      Enviar Outra Mensagem
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" id="contact-form">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
                    Solicitar Orçamento Gratuito
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Seu Nome *
                      </label>
                      <input
                        id="input-contact-name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Ex: João Silva"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        E-mail de Contato *
                      </label>
                      <input
                        id="input-contact-email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="joao@empresa.com.br"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Telefone / WhatsApp *
                      </label>
                      <input
                        id="input-contact-phone"
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="(11) 99999-8888"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Serviço Desejado
                      </label>
                      <select
                        id="select-contact-service"
                        value={formData.service}
                        onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="Desenvolvimento Web de Alta Performance">Desenvolvimento Web / Site</option>
                        <option value="Design UI/UX & Prototipagem">Design UI/UX & Protótipo</option>
                        <option value="Identidade Visual & Branding">Identidade Visual / Marca</option>
                        <option value="Lojas Virtuais & E-commerce">Loja Virtual / E-commerce</option>
                        <option value="SEO & Otimização de Conversão">SEO & Otimização Google</option>
                        <option value="Plano Personalizado / Consultoria">Plano Personalizado</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Investimento Estimado
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {['Até R$ 2.000', 'R$ 2.000 a R$ 5.000', 'Acima de R$ 5.000'].map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setFormData({ ...formData, budget: b })}
                          className={`py-2 px-3 text-xs rounded-xl border font-medium transition-all ${
                            formData.budget === b
                              ? `${theme.primary} shadow-sm border-transparent`
                              : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Detalhes do Projeto
                    </label>
                    <textarea
                      id="textarea-contact-message"
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Descreva brevemente seus objetivos, prazos ou referências..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <button
                    id="btn-submit-contact-form"
                    type="submit"
                    disabled={loading}
                    className={`w-full py-4 rounded-xl text-base font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all cursor-pointer ${theme.primary}`}
                  >
                    {loading ? (
                      <span className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        <span>Enviar Solicitação de Orçamento</span>
                      </>
                    )}
                  </button>
                </form>
              )}

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
