import React, { useState, useRef } from 'react';
import { Bot, Send, Sparkles, Loader2, User, ArrowRight, Lightbulb, Users, Plus, Trash2, CheckCircle2, Split, CreditCard as CardIcon, Check, Paperclip, FileText, X, Image as ImageIcon } from 'lucide-react';
import { CompleteBackupData, CreditCard, FixedBill, SpecialExpenseRule, Transaction } from '../types/finance';

interface AIAssistantViewProps {
  data: CompleteBackupData;
  onAddSpecialRule?: (rule: SpecialExpenseRule) => void;
  onDeleteSpecialRule?: (ruleId: string) => void;
  onAddTransaction?: (tx: Transaction) => void;
  onAddCard?: (card: CreditCard) => void;
  onAddFixedBill?: (bill: FixedBill) => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  attachedFileName?: string;
  actionsExecuted?: string[];
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({
  data,
  onAddSpecialRule,
  onDeleteSpecialRule,
  onAddTransaction,
  onAddCard,
  onAddFixedBill,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Olá! Sou seu Assistente de Inteligência Financeira Pessoal com Capacidade de Execução em Tempo Real e Leitor OCR de Comprovantes.\n\nAgora você pode **enviar fotos, recibos, cupons fiscais e PDFs de extratos** clicando no ícone de clipe 📎 no chat!\n\nVocê também pode:\n- *"Cadastrar cartão Itaú Visa com limite de 5000 e vencimento dia 10"*\n- *"Lançar gasto de R$ 150 de Mercado no Vale Alimentação"*\n- *"Adicionar conta de luz R$ 180 dia 15"*\n- *"50% do meu vale alimentação é da minha Tia Carmen"*',
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Attached File State
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [attachedFile, setAttachedFile] = useState<{
    file: File;
    base64: string;
    mimeType: string;
  } | null>(null);

  // Special Rule Form State
  const [isAddingRule, setIsAddingRule] = useState(false);
  const [ruleTitle, setRuleTitle] = useState('Vale Alimentação - Tia Carmen');
  const [ruleSource, setRuleSource] = useState('Vale Alimentação');
  const [rulePersonName, setRulePersonName] = useState('Tia Carmen');
  const [rulePersonPct, setRulePersonPct] = useState(50);
  const [ruleEstAmount, setRuleEstAmount] = useState(800);

  const quickQuestions = [
    'Cadastrar cartão Itaú Visa com limite de R$ 5.000 e vencimento dia 10',
    'Lançar gasto de R$ 150 no Mercado no Vale Alimentação (VA/VR)',
    'Adicionar conta de Luz de R$ 180 no dia 15 nas Despesas Fixas',
    '50% do meu vale alimentação de R$ 800 é gasto pela Tia Carmen',
  ];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        const base64Data = result.split(',')[1] || result;
        setAttachedFile({
          file,
          base64: base64Data,
          mimeType: file.type || 'image/png',
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateRuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddSpecialRule) return;

    const newRule: SpecialExpenseRule = {
      id: `rule-${Date.now()}`,
      title: ruleTitle,
      baseSource: ruleSource,
      userSharePercentage: 100 - rulePersonPct,
      otherPartyName: rulePersonName,
      otherPartySharePercentage: rulePersonPct,
      monthlyEstimatedTotal: Number(ruleEstAmount),
      notes: `A divisão automatizada destina ${rulePersonPct}% (${(ruleEstAmount * rulePersonPct) / 100} R$) para ${rulePersonName}.`,
    };

    onAddSpecialRule(newRule);
    setIsAddingRule(false);

    const aiMsg: ChatMessage = {
      id: `ai-${Date.now()}`,
      sender: 'assistant',
      text: `✅ **Regra Cadastrada com Sucesso!**\n\nForam configurados os parâmetros para **${newRule.title}**:\n- Total Estimado: R$ ${newRule.monthlyEstimatedTotal.toFixed(2)}\n- Sua parte (${newRule.userSharePercentage}%): R$ ${((newRule.monthlyEstimatedTotal * newRule.userSharePercentage) / 100).toFixed(2)}\n- Parte ${newRule.otherPartyName} (${newRule.otherPartySharePercentage}%): R$ ${((newRule.monthlyEstimatedTotal * newRule.otherPartySharePercentage) / 100).toFixed(2)}\n\nEsta divisão é considerada automaticamente na sua capacidade real de compra!`,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, aiMsg]);
  };

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if ((!textToSend.trim() && !attachedFile) || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend || (attachedFile ? `[Arquivo Enviado: ${attachedFile.file.name}]` : ''),
      attachedFileName: attachedFile?.file.name,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    const filePayload = attachedFile ? { fileBase64: attachedFile.base64, mimeType: attachedFile.mimeType } : {};
    
    setInputQuery('');
    setAttachedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: textToSend,
          ...filePayload,
          financialContext: {
            settings: data.settings,
            specialRules: data.specialRules || [],
            transactionsSummary: {
              total: data.transactions.length,
              sample: data.transactions.slice(-25),
            },
            investments: data.investments,
            budgets: data.budgets,
            goals: data.goals,
            subscriptions: data.subscriptions,
            fixedBills: data.fixedBills,
          },
        }),
      });

      if (!res.ok) throw new Error('Erro na resposta do assistente');

      const result = await res.json();
      const executedActionLabels: string[] = [];

      // Process Actions
      if (result.actions && Array.isArray(result.actions)) {
        for (const act of result.actions) {
          if (act.type === 'add_card' && act.cardPayload && onAddCard) {
            const c = act.cardPayload;
            const newCard: CreditCard = {
              id: `card-ai-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
              name: c.name || 'Novo Cartão',
              bank: c.bank || 'Banco',
              flag: (c.flag as any) || 'Mastercard',
              limit: Number(c.limit) || 1000,
              closingDay: Number(c.closingDay) || 20,
              dueDay: Number(c.dueDay) || 10,
              color: c.color || '#4F46E5',
            };
            onAddCard(newCard);
            executedActionLabels.push(`💳 Cartão ${newCard.name} (${newCard.bank}) adicionado com limite de R$ ${newCard.limit.toLocaleString('pt-BR')}`);
          } else if (act.type === 'add_transaction' && act.transactionPayload && onAddTransaction) {
            const t = act.transactionPayload;
            const txType = t.type === 'income' ? 'income' : 'expense';
            const newTx: Transaction = {
              id: `tx-ai-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
              type: txType,
              amount: Number(t.amount) || 0,
              description: t.description || 'Lançamento via IA',
              category: t.category || 'Outros',
              paymentMethod: (t.paymentMethod as any) || 'PIX',
              isRecurring: !!t.isRecurring,
              date: new Date().toISOString().split('T')[0],
              createdAt: new Date().toISOString(),
            };
            onAddTransaction(newTx);
            executedActionLabels.push(`💸 ${txType === 'income' ? 'Receita' : 'Despesa'} de R$ ${newTx.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} ("${newTx.description}") gravada nas Transações`);
          } else if (act.type === 'add_fixed_bill' && act.fixedBillPayload && onAddFixedBill) {
            const b = act.fixedBillPayload;
            const newBill: FixedBill = {
              id: `bill-ai-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
              title: b.title || 'Conta Fixa',
              amount: Number(b.amount) || 0,
              dueDateDay: Number(b.dueDateDay) || 10,
              category: b.category || 'Moradia',
              isPaid: false,
            };
            onAddFixedBill(newBill);
            executedActionLabels.push(`📅 Conta Fixa "${newBill.title}" de R$ ${newBill.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} agendada para o dia ${newBill.dueDateDay}`);
          } else if (act.type === 'add_special_rule' && act.specialRulePayload && onAddSpecialRule) {
            const r = act.specialRulePayload;
            const newRule: SpecialExpenseRule = {
              id: `rule-ai-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
              title: r.title || 'Regra Especial',
              baseSource: r.baseSource || 'Renda',
              userSharePercentage: 100 - (Number(r.otherPartySharePercentage) || 50),
              otherPartyName: r.otherPartyName || 'Terceiro',
              otherPartySharePercentage: Number(r.otherPartySharePercentage) || 50,
              monthlyEstimatedTotal: Number(r.monthlyEstimatedTotal) || 1000,
            };
            onAddSpecialRule(newRule);
            executedActionLabels.push(`🤝 Regra Especial "${newRule.title}" (${newRule.otherPartyName} ${newRule.otherPartySharePercentage}%) salva`);
          }
        }
      }

      let responseText = result.answer || 'Ação processada com sucesso!';
      if (executedActionLabels.length > 0) {
        responseText += `\n\n---\n⚡ **Ação(ões) executada(s) em tempo real no sistema:**\n` + executedActionLabels.map(l => `- ✓ ${l}`).join('\n');
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        text: responseText,
        actionsExecuted: executedActionLabels,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: 'Desculpe, ocorreu uma falha ao comunicar com a inteligência de IA. Verifique sua conexão e tente novamente.',
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center shrink-0">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Assistente IA & Leitor OCR Multimodal</span>
              <span className="px-2 py-0.5 text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full font-bold">
                OCR & Divisão
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Envie comprovantes por chat, gerencie vale alimentação e regras de divisão não padrão
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAddingRule(!isAddingRule)}
          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{isAddingRule ? 'Fechar Cadastro' : 'Cadastrar Acordo / Divisão'}</span>
        </button>
      </div>

      {/* Special Expense Rules Section */}
      {isAddingRule && (
        <form
          onSubmit={handleCreateRuleSubmit}
          className="p-5 bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-500/40 rounded-2xl space-y-4 shadow-xl"
        >
          <div className="flex items-center gap-2 text-indigo-300 font-bold text-sm">
            <Split className="w-5 h-5 text-indigo-400" />
            <span>Cadastrar Regra de Divisão Não Padrão</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Título da Regra</label>
              <input
                type="text"
                value={ruleTitle}
                onChange={(e) => setRuleTitle(e.target.value)}
                placeholder="Ex: Vale Alimentação - Tia Carmen"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Fonte / Benefício Base</label>
              <input
                type="text"
                value={ruleSource}
                onChange={(e) => setRuleSource(e.target.value)}
                placeholder="Ex: Vale Alimentação, Cartão, Mercado"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Nome do Envolvido / Terceiro</label>
              <input
                type="text"
                value={rulePersonName}
                onChange={(e) => setRulePersonName(e.target.value)}
                placeholder="Ex: Tia Carmen, Parceiro, Irmão"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">% Utilizado pelo Terceiro</label>
              <input
                type="number"
                min="1"
                max="100"
                value={rulePersonPct}
                onChange={(e) => setRulePersonPct(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 font-bold text-amber-400"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Valor Total Estimado / Mês (R$)</label>
              <input
                type="number"
                value={ruleEstAmount}
                onChange={(e) => setRuleEstAmount(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 font-bold"
                required
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg transition-all"
              >
                Salvar Regra de Divisão
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Existing Rules Pills */}
      {data.specialRules && data.specialRules.length > 0 && (
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <Users className="w-4 h-4 text-indigo-400" />
            <span>Acordos & Regras Especiais Ativas:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {data.specialRules.map((rule) => (
              <div
                key={rule.id}
                className="p-3 bg-slate-950 border border-indigo-500/30 rounded-xl flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-bold text-white block">{rule.title}</span>
                  <span className="text-[11px] text-slate-400">
                    {rule.otherPartyName} fica com {rule.otherPartySharePercentage}% (R${' '}
                    {((rule.monthlyEstimatedTotal * rule.otherPartySharePercentage) / 100).toFixed(2)}) de R${' '}
                    {rule.monthlyEstimatedTotal}
                  </span>
                </div>
                {onDeleteSpecialRule && (
                  <button
                    onClick={() => onDeleteSpecialRule(rule.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors"
                    title="Excluir regra"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggested Quick Questions */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <span className="text-xs font-semibold text-slate-400 shrink-0 flex items-center gap-1">
          <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> Pergunta Rápida:
        </span>
        {quickQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500 text-xs text-slate-300 hover:text-white transition-all shrink-0 whitespace-nowrap"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Conversation Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  msg.sender === 'user'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-indigo-600 text-white'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[85%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-emerald-600/20 border border-emerald-500/30 text-white rounded-tr-none'
                    : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none'
                }`}
              >
                {msg.attachedFileName && (
                  <div className="mb-2 p-2 bg-emerald-950/80 border border-emerald-500/40 rounded-xl flex items-center gap-2 text-emerald-300 text-xs font-bold">
                    <FileText className="w-4 h-4" />
                    <span>Arquivo: {msg.attachedFileName}</span>
                  </div>
                )}
                <div className="whitespace-pre-wrap">{msg.text}</div>
                <span className="text-[10px] text-slate-500 block mt-2 text-right">
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-indigo-400 p-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Analisando documento por OCR e calculando impacto no orçamento...</span>
            </div>
          )}
        </div>

        {/* Attached File Preview Badge */}
        {attachedFile && (
          <div className="mt-2 px-3 py-2 bg-indigo-950/80 border border-indigo-500/40 rounded-xl flex items-center justify-between text-xs text-indigo-200">
            <div className="flex items-center gap-2">
              <Paperclip className="w-4 h-4 text-indigo-400" />
              <span className="font-bold truncate max-w-[200px]">{attachedFile.file.name}</span>
              <span className="text-[10px] text-indigo-400">({(attachedFile.file.size / 1024).toFixed(1)} KB)</span>
            </div>
            <button
              onClick={() => {
                setAttachedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="p-1 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Input bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="mt-3 flex items-center gap-2 pt-3 border-t border-slate-800"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept="image/*,application/pdf"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-3 bg-slate-950 border border-slate-800 hover:border-indigo-500 rounded-xl text-slate-400 hover:text-indigo-300 transition-all"
            title="Anexar comprovante / fatura em PDF ou Imagem para OCR"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <input
            type="text"
            placeholder="Digite ou envie um comprovante por foto/PDF (ex: 50% VR Tia Carmen)..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            className="flex-1 px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={isLoading || (!inputQuery.trim() && !attachedFile)}
            className="px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
