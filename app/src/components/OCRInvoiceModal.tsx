import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  ScanLine,
  Upload,
  FileText,
  Check,
  AlertCircle,
  AlertTriangle,
  Sparkles,
  Loader2,
  ArrowRight,
  CreditCard as CardIcon,
  Calendar,
  Percent,
  Clock,
  Copy,
  CheckCircle2,
  Building2,
  Trash2,
  Landmark,
  Wallet,
  Pencil,
  Save,
  FileSpreadsheet,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';
import { Transaction, CreditCard, InstallmentPurchase, CategoryRule } from '../types/finance';
import { FinancialEngine } from '../services/financialEngine';
import { StatementParserService } from '../services/statementParsers';

interface OCRInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  cards: CreditCard[];
  categoryRules?: CategoryRule[];
  defaultDocType?: 'fatura' | 'extrato';
  defaultCardId?: string;
  existingTransactions?: Transaction[];
  onAddMultipleTransactions: (txs: Transaction[], skipLimitUpdate?: boolean) => void;
  onUpdateCard?: (card: CreditCard) => void;
  onAddCard?: (card: CreditCard) => void;
  onAddInstallment?: (inst: InstallmentPurchase, skipLimitUpdate?: boolean) => void;
  onSyncAccountBalance?: (bankName: string, balance: number) => void;
}

// Helper functions for bulletproof number and date parsing
function parseNumberSafely(val: any): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  if (typeof val === 'string') {
    let cleaned = val.replace(/R\$\s?/gi, '').trim();
    if (cleaned.includes(',') && cleaned.includes('.')) {
      if (cleaned.indexOf('.') < cleaned.indexOf(',')) {
        cleaned = cleaned.replace(/\./g, '').replace(',', '.');
      } else {
        cleaned = cleaned.replace(/,/g, '');
      }
    } else if (cleaned.includes(',')) {
      cleaned = cleaned.replace(',', '.');
    }
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  }
  return 0;
}

function parseDateSafely(val: any): string {
  if (!val || typeof val !== 'string') return new Date().toISOString().slice(0, 10);
  const trimmed = val.trim();
  const brMatch = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (brMatch) {
    const day = brMatch[1].padStart(2, '0');
    const month = brMatch[2].padStart(2, '0');
    let year = brMatch[3];
    if (year.length === 2) year = `20${year}`;
    return `${year}-${month}-${day}`;
  }
  const isoMatch = trimmed.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (isoMatch) {
    const year = isoMatch[1];
    const month = isoMatch[2].padStart(2, '0');
    const day = isoMatch[3].padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return new Date().toISOString().slice(0, 10);
}

function tryExtractJSON(text: string): any | null {
  if (!text || typeof text !== 'string') return null;
  let raw = text.trim();

  // Clean markdown codeblocks
  raw = raw.replace(/```json/gi, '').replace(/```/g, '').trim();

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed;
  } catch (e) {
    // Continue
  }

  // Find substring bounded by {}
  const firstBrace = raw.indexOf('{');
  const lastBrace = raw.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const substring = raw.substring(firstBrace, lastBrace + 1);
    try {
      const parsed = JSON.parse(substring);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch (e) {
      // Continue
    }
  }

  // Find substring bounded by []
  const firstBracket = raw.indexOf('[');
  const lastBracket = raw.lastIndexOf(']');
  if (firstBracket !== -1 && lastBracket > firstBracket) {
    const substring = raw.substring(firstBracket, lastBracket + 1);
    try {
      const parsedArray = JSON.parse(substring);
      if (Array.isArray(parsedArray)) {
        return { docType: 'fatura', items: parsedArray };
      }
    } catch (e) {
      // Continue
    }
  }

  return null;
}

function normalizeExtractedResult(data: any): any {
  if (!data || typeof data !== 'object') return null;

  const rawItems = Array.isArray(data)
    ? data
    : data.lancamentos ||
      data.items ||
      data.lançamentos ||
      data.transacoes ||
      data.compras ||
      data.itemsToImport ||
      data.despesas ||
      [];

  const items = (Array.isArray(rawItems) ? rawItems : []).map((item: any) => {
    const rawAmount = parseNumberSafely(item.amount ?? item.valor ?? item.value ?? 0);
    const typeStr = (item.type || item.tipo || '').toString().toLowerCase();
    const isIncome =
      typeStr === 'income' ||
      typeStr === 'receita' ||
      typeStr === 'entrada' ||
      typeStr === 'credito' ||
      rawAmount < 0;
    const absAmount = Math.abs(rawAmount);

    const merchant =
      item.estabelecimento ||
      item.merchant ||
      item.description ||
      item.descricao ||
      item.nome ||
      item.title ||
      (isIncome ? 'Entrada' : 'Despesa');
    const date = parseDateSafely(item.date || item.data || item.dataMovimentacao);
    
    // Check "tipo" for parcelado
    let totalInstallments = item.totalInstallments || item.total_parcelas || item.totalParcelas || 1;
    let currentInstallment = item.currentInstallment || item.parcela_atual || item.parcelaAtual || 1;
    if (typeStr === 'parcelado' && totalInstallments === 1) {
      // If it says parcelado but didn't pass the count, we assume 1.
    }

    return {
      type: isIncome ? 'income' : 'expense',
      merchant,
      amount: absAmount,
      date,
      category: item.category || item.categoria || 'Outros',
      subCategory: item.subCategory || item.subcategoria,
      isRecurring: Boolean(item.isRecurring || item.recorrente),
      installments: item.installments || item.parcelas || null,
      currentInstallment: parseNumberSafely(currentInstallment),
      totalInstallments: parseNumberSafely(totalInstallments),
      installmentValue: parseNumberSafely(item.installmentValue || item.valorParcela || absAmount),
      confidence: item.confidence || 0.98,
    };
  });

  return {
    docType: data.docType || (data.accountBalance != null ? 'extrato' : 'fatura'),
    cardId: data.cartao_id || data.cardId,
    cardName: data.cardName || data.nomeCartao || data.cartao || '',
    bankName: data.bankName || data.banco || '',
    totalAmount: (data.valor_total_fatura != null || data.totalAmount != null || data.valorTotal != null || data.total != null) ? parseNumberSafely(data.valor_total_fatura ?? data.totalAmount ?? data.valorTotal ?? data.total) : undefined,
    dueDate: (data.dueDate || data.mes_fatura) ? parseDateSafely(data.dueDate || (data.mes_fatura + '-10')) : undefined,
    closingDate: data.closingDate ? parseDateSafely(data.closingDate) : undefined,
    totalLimit: (data.totalLimit != null || data.limiteTotal != null) ? parseNumberSafely(data.totalLimit ?? data.limiteTotal) : undefined,
    usedLimit: (data.usedLimit != null || data.limiteUsado != null) ? parseNumberSafely(data.usedLimit ?? data.limiteUsado) : undefined,
    availableLimit: (data.limite_atualizado_disponivel != null || data.availableLimit != null || data.limiteDisponivel != null) ? parseNumberSafely(data.limite_atualizado_disponivel ?? data.availableLimit ?? data.limiteDisponivel) : undefined,
    nextMonthTotal: (data.nextMonthTotal != null || data.proximaFatura != null) ? parseNumberSafely(data.nextMonthTotal ?? data.proximaFatura) : undefined,
    accountBalance: data.accountBalance != null ? parseNumberSafely(data.accountBalance) : undefined,
    items,
  };
}

export const OCRInvoiceModal: React.FC<OCRInvoiceModalProps> = ({
  isOpen,
  onClose,
  cards,
  categoryRules = [],
  defaultDocType = 'fatura',
  defaultCardId,
  existingTransactions = [],
  onAddMultipleTransactions,
  onUpdateCard,
  onAddCard,
  onAddInstallment,
  onSyncAccountBalance,
}) => {
  const [docType, setDocType] = useState<'fatura' | 'extrato'>(defaultDocType);
  const [activeTab, setActiveTab] = useState<'text' | 'image' | 'statement'>('text');
  const [invoiceText, setInvoiceText] = useState<string>('');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string>(defaultCardId || 'auto');
  const [bankNameInput, setBankNameInput] = useState<string>('Itaú');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [extractedResult, setExtractedResult] = useState<any>(null);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [warnMsgs, setWarnMsgs] = useState<string[]>([]);

  const [fileName, setFileName] = useState<string | null>(null);
  const [syncCardLimits, setSyncCardLimits] = useState<boolean>(true);
  const [importInstallments, setImportInstallments] = useState<boolean>(true);
  const [syncBankBalance, setSyncBankBalance] = useState<boolean>(true);
  const [copiedPromptType, setCopiedPromptType] = useState<'fatura' | 'extrato' | null>(null);

  // Edição em linha dos lançamentos extraídos, antes da confirmação da importação.
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<{
    merchant: string;
    amount: string;
    date: string;
    category: string;
    type: 'income' | 'expense';
  } | null>(null);

  // Mapa idx -> { isDuplicate, reason } calculado contra as transações já existentes.
  const [duplicateFlags, setDuplicateFlags] = useState<Record<number, { isDuplicate: boolean; reason?: string }>>({});
  const [reconciliationAcknowledged, setReconciliationAcknowledged] = useState(false);

  const isExtratoMode = docType === 'extrato';

  // Reconciliação: soma dos itens SELECIONADOS (despesas de fatura) vs. o total
  // declarado pela IA/documento. Só faz sentido no modo Fatura, onde totalAmount
  // é um valor único e confiável de conferência (no Extrato não há um "total"
  // comparável, já que há entradas e saídas misturadas).
  const reconciliation = useMemo(() => {
    if (!extractedResult || isExtratoMode) return null;
    if (!extractedResult.totalAmount) return null;
    const selectedItems = (extractedResult.items || []).filter((_: any, idx: number) =>
      selectedIndices.includes(idx)
    );
    return FinancialEngine.reconcileExtractedItems(selectedItems, extractedResult.totalAmount, 1.0);
  }, [extractedResult, selectedIndices, isExtratoMode]);

  // "Modo Conferência": se a diferença entre o total declarado e a soma dos itens
  // for grande (>2%), a importação fica bloqueada até o usuário confirmar
  // explicitamente que revisou e quer prosseguir mesmo assim.
  useEffect(() => {
    setReconciliationAcknowledged(false);
  }, [extractedResult]);

  const reconciliationBlocksImport =
    !!reconciliation && !reconciliation.isReconciled && reconciliation.diffPercent > 2 && !reconciliationAcknowledged;

  // Alerta de fatura fora do padrão histórico do cartão selecionado.
  const invoiceAnomaly = useMemo(() => {
    if (!extractedResult || isExtratoMode || !extractedResult.totalAmount) return null;
    const currentMonth = extractedResult.closingDate?.slice(0, 7) || extractedResult.dueDate?.slice(0, 7);
    return FinancialEngine.analyzeInvoiceAnomaly(
      existingTransactions,
      selectedCardId,
      extractedResult.totalAmount,
      currentMonth
    );
  }, [extractedResult, isExtratoMode, selectedCardId, existingTransactions]);

  // Sync state whenever modal opens or defaults change
  useEffect(() => {
    if (isOpen) {
      resetState();
      setDocType(defaultDocType);
      setActiveTab(defaultDocType === 'extrato' ? 'statement' : 'text');
      if (defaultCardId) {
        setSelectedCardId(defaultCardId);
      } else if (cards.length > 0) {
        setSelectedCardId(cards[0].id);
      }
    }
  }, [isOpen, defaultDocType, defaultCardId]);

  if (!isOpen) return null;

  const resetState = () => {
    setInvoiceText('');
    setImageBase64(null);
    setFileName(null);
    setExtractedResult(null);
    setSelectedIndices([]);
    setErrorMsg(null);
    setWarnMsgs([]);
    setIsLoading(false);
    setEditingIndex(null);
    setEditDraft(null);
    setDuplicateFlags({});
    setActiveTab('text');
  };

  // Analisa cada item extraído contra as transações já existentes no app,
  // usando o motor de similaridade (data +/- 3 dias, valor +/-1%, nome parecido).
  // Itens marcados como prováveis duplicatas começam DESMARCADOS na lista de
  // importação, mas o usuário pode reativá-los manualmente se forem legítimos
  // (ex: duas compras de mesmo valor no mesmo dia no mesmo estabelecimento).
  const computeDuplicateFlags = (items: any[]): Record<number, { isDuplicate: boolean; reason?: string }> => {
    const flags: Record<number, { isDuplicate: boolean; reason?: string }> = {};
    items.forEach((item, idx) => {
      const result = FinancialEngine.detectPotentialDuplicates(
        {
          amount: parseNumberSafely(item.amount),
          date: parseDateSafely(item.date),
          merchant: item.merchant,
          description: item.merchant,
        },
        existingTransactions
      );
      if (result.isDuplicate) {
        flags[idx] = { isDuplicate: true, reason: result.reason };
      }
    });
    return flags;
  };

  const handleCloseModal = () => {
    resetState();
    onClose();
  };

  const copyInvoicePrompt = () => {
    const prompt = `Você é um especialista em extração de dados financeiros de faturas de cartão de crédito brasileiras (Itaú, Bradesco, Nubank, Santander, Inter, C6, BTG, etc.).
Analise o PDF, imagem ou texto da fatura fornecida e retorne estritamente um objeto JSON válido (sem qualquer texto antes ou depois) com a seguinte estrutura:

{
  "docType": "fatura",
  "cardName": "Nome do Cartão ou Instituição (ex: Itaú Visa Platinum)",
  "bankName": "Nome do Banco Emissor (ex: Banco Itaú)",
  "totalAmount": 0.00,
  "dueDate": "YYYY-MM-DD",
  "closingDate": "YYYY-MM-DD",
  "totalLimit": 0.00,
  "usedLimit": 0.00,
  "availableLimit": 0.00,
  "nextMonthTotal": 0.00,
  "items": [
    {
      "type": "expense",
      "merchant": "Nome do Estabelecimento",
      "amount": 0.00,
      "date": "YYYY-MM-DD",
      "category": "Alimentação | Transporte | Moradia | Saúde | Educação | Lazer | Assinaturas | Compras | Outros",
      "subCategory": "Supermercado | Delivery | Restaurante | Combustível | App de Transporte | Farmácia | etc",
      "isRecurring": false,
      "installments": "Ex: 03/12 ou null",
      "currentInstallment": 3,
      "totalInstallments": 12,
      "confidence": 0.98
    }
  ]
}

Abaixo está a fatura. Processe e retorne SOMENTE o objeto JSON:`;

    navigator.clipboard.writeText(prompt);
    setCopiedPromptType('fatura');
    setTimeout(() => setCopiedPromptType(null), 3000);
  };

  const copyBankStatementPrompt = () => {
    const prompt = `Você é um especialista em análise de extratos bancários de contas correntes e digitais brasileiras (Banco Itaú, Bradesco, Santander, Nubank, Inter, Caixa, Banco do Brasil, etc.).
Analise o PDF, imagem ou texto do extrato bancário fornecido e extraia TODAS as movimentações financeiras de receitas (entradas/créditos) e despesas (saídas/débitos) dos meses presentes.

Retorne estritamente um objeto JSON válido (sem qualquer texto antes ou depois) com a seguinte estrutura:

{
  "docType": "extrato",
  "bankName": "Nome do Banco (ex: Banco Itaú)",
  "accountBalance": 0.00,
  "period": "Período do extrato (ex: 01/05/2026 a 31/05/2026)",
  "items": [
    {
      "type": "income ou expense",
      "merchant": "Descrição da movimentação / Nome do Pagador / Estabelecimento",
      "amount": 0.00,
      "date": "YYYY-MM-DD",
      "category": "Salário Líquido | Vale Alimentação / VR | Transferências | Rendimentos | Alimentação | Moradia | Transporte | Saúde | Lazer | Outros",
      "subCategory": "Pix Recebido | Pix Enviado | TED | Tarifa | Supermercado | Combustível | etc",
      "isRecurring": false,
      "confidence": 0.98
    }
  ]
}

Abaixo está o extrato bancário. Processe e retorne SOMENTE o objeto JSON:`;

    navigator.clipboard.writeText(prompt);
    setCopiedPromptType('extrato');
    setTimeout(() => setCopiedPromptType(null), 3000);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setImageBase64(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStatementFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setErrorMsg(null);
    setWarnMsgs([]);
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      const parsed = StatementParserService.parse(text, file.name);

      if (parsed.items.length === 0) {
        setErrorMsg(
          parsed.warnings[0] ||
            'Não foi possível extrair lançamentos deste arquivo. Confira se é um OFX/CSV válido exportado do seu banco.'
        );
        setWarnMsgs(parsed.warnings.slice(1));
        return;
      }

      const normalized = {
        docType: 'extrato',
        bankName: parsed.bankName || bankNameInput,
        accountBalance: parsed.accountBalance,
        items: parsed.items.map((it) => ({
          ...it,
          category: it.category || 'Outros',
          confidence: 1, // dado estruturado do banco: sem incerteza de leitura
        })),
      };

      setExtractedResult(normalized);
      setWarnMsgs(parsed.warnings);
      const flags = computeDuplicateFlags(normalized.items);
      setDuplicateFlags(flags);
      setSelectedIndices(
        normalized.items.map((_: any, idx: number) => idx).filter((idx: number) => !flags[idx]?.isDuplicate)
      );
    };
    reader.onerror = () => setErrorMsg('Erro ao ler o arquivo selecionado.');
    reader.readAsText(file);
  };

  const handleRunOCR = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setExtractedResult(null);

    // Fast-path: Check if user pasted JSON directly
    if (invoiceText.trim()) {
      const parsedLocal = tryExtractJSON(invoiceText);
      if (parsedLocal) {
        const normalized = normalizeExtractedResult(parsedLocal);
        if (normalized && normalized.items && normalized.items.length > 0) {
          // Force document type if user explicitly selected extrato vs fatura
          normalized.docType = docType;
          setExtractedResult(normalized);
          const flags = computeDuplicateFlags(normalized.items);
          setDuplicateFlags(flags);
          setSelectedIndices(
            normalized.items
              .map((_: any, idx: number) => idx)
              .filter((idx: number) => !flags[idx]?.isDuplicate)
          );

          if (docType === 'fatura' && (normalized.cardName || normalized.bankName)) {
            const matched = cards.find(
              (c) =>
                (normalized.cardName && c.name.toLowerCase().includes(normalized.cardName.toLowerCase())) ||
                (normalized.bankName && c.bank.toLowerCase().includes(normalized.bankName.toLowerCase())) ||
                (normalized.cardName && normalized.cardName.toLowerCase().includes(c.bank.toLowerCase()))
            );
            if (matched) {
              setSelectedCardId(matched.id);
            }
          }

          setIsLoading(false);
          return;
        }
      }
    }

    try {
      let bodyData: any = {};

      if (activeTab === 'image' && imageBase64) {
        const parts = imageBase64.split(',');
        const mimeType = parts[0].match(/:(.*?);/)?.[1] || 'image/png';
        const data = parts[1];
        bodyData = { imageBase64: data, mimeType, docType };
      } else {
        if (!invoiceText.trim()) {
          setErrorMsg(
            docType === 'extrato'
              ? 'Por favor cole o texto do extrato bancário.'
              : 'Por favor cole o texto da fatura do cartão.'
          );
          setIsLoading(false);
          return;
        }
        bodyData = { invoiceText, docType };
      }

      const res = await fetch('/api/ai/ocr-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });

      if (!res.ok) {
        throw new Error('Falha no processamento com IA');
      }

      const data = await res.json();
      const normalized = normalizeExtractedResult(data);
      normalized.docType = docType;

      setExtractedResult(normalized);

      if (docType === 'fatura' && (normalized?.cardName || normalized?.bankName)) {
        const matched = cards.find(
          (c) =>
            (normalized.cardName && c.name.toLowerCase().includes(normalized.cardName.toLowerCase())) ||
            (normalized.bankName && c.bank.toLowerCase().includes(normalized.bankName.toLowerCase())) ||
            (normalized.cardName && normalized.cardName.toLowerCase().includes(c.bank.toLowerCase()))
        );
        if (matched) {
          setSelectedCardId(matched.id);
        }
      }

      if (normalized?.items && Array.isArray(normalized.items)) {
        const flags = computeDuplicateFlags(normalized.items);
        setDuplicateFlags(flags);
        setSelectedIndices(
          normalized.items
            .map((_: any, idx: number) => idx)
            .filter((idx: number) => !flags[idx]?.isDuplicate)
        );
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(
        'Erro ao ler o documento. Verifique o arquivo, cole o texto ou use o botão para copiar o Prompt p/ IA Externa.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmImport = () => {
    if (!extractedResult) return;

    try {
      const isExtrato = docType === 'extrato' || extractedResult.docType === 'extrato';

      // 0. Sync Bank Account Balance if it's an extrato and accountBalance is provided
      if (
        isExtrato &&
        extractedResult.accountBalance != null &&
        syncBankBalance &&
        onSyncAccountBalance
      ) {
        onSyncAccountBalance(
          extractedResult.bankName || bankNameInput || 'Itaú',
          extractedResult.accountBalance
        );
      }

      // 1. Sync or create Card parameters automatically (ONLY if fatura)
      let targetCardId = selectedCardId;
      if (!isExtrato && syncCardLimits) {
        const { updatedCards, activeCard } = FinancialEngine.syncCardLimitsFromInvoice(
          cards,
          extractedResult,
          selectedCardId
        );
        targetCardId = activeCard.id;

        const isNewCard = !cards.some((c) => c.id === activeCard.id);
        if (isNewCard && onAddCard) {
          onAddCard(activeCard);
        } else if (onUpdateCard) {
          onUpdateCard(activeCard);
        }
      }

      // 2. Import Transactions
      if (extractedResult.items && Array.isArray(extractedResult.items)) {
        const itemsToImport = extractedResult.items.filter((_: any, idx: number) =>
          selectedIndices.includes(idx)
        );

        const newTransactions: Transaction[] = itemsToImport.map((item: any, i: number) => {
          const isIncome = item.type === 'income';
          const absAmount = parseNumberSafely(item.amount);

          const matched = FinancialEngine.crossMatchOCRItem(item, categoryRules, cards);

          return {
            id: `ocr-tx-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
            type: isIncome ? 'income' : 'expense',
            amount: absAmount,
            description:
              item.merchant || (isIncome ? 'Entrada Extrato Conta' : 'Compra Fatura Cartão'),
            merchant: item.merchant,
            date: parseDateSafely(item.date),
            category: matched.category,
            subCategory: matched.subCategory,
            classificationNature: matched.classificationNature,
            classificationPriority: matched.classificationPriority,
            isRecurring: item.isRecurring || false,
            paymentMethod: isExtrato ? 'PIX' : 'Cartão de Crédito',
            cardId: isExtrato ? undefined : targetCardId,
            createdAt: new Date().toISOString(),
            sourceRef: item.fitid || undefined,
            extractionConfidence: item.manuallyEdited ? 1 : item.confidence,
          };
        });

        if (newTransactions.length > 0) {
          const skipLimitUpdate = !isExtrato && syncCardLimits;
          onAddMultipleTransactions(newTransactions, skipLimitUpdate);
        }

        // 3. Import Installment Purchases if present (ONLY if fatura)
        if (!isExtrato && importInstallments && onAddInstallment) {
          itemsToImport.forEach((item: any, i: number) => {
            if (item.totalInstallments && item.totalInstallments > 1 && item.type !== 'income') {
              const current = item.currentInstallment || 1;
              const remaining = Math.max(1, item.totalInstallments - current + 1);
              const inst: InstallmentPurchase = {
                id: `ocr-inst-${Date.now()}-${i}`,
                title: item.merchant || 'Compra Parcelada',
                totalAmount: parseNumberSafely(item.amount) * item.totalInstallments,
                totalInstallments: item.totalInstallments,
                remainingInstallments: remaining,
                paidAmount: parseNumberSafely(item.amount) * (current - 1),
                installmentValue: parseNumberSafely(item.amount),
                cardId: targetCardId,
                startDate: parseDateSafely(item.date),
                category: item.category || 'Outros',
              };
              const skipLimitUpdate = !isExtrato && syncCardLimits;
              onAddInstallment(inst, skipLimitUpdate);
            }
          });
        }
      }
    } finally {
      // Reset all state after successful import so next open is clean
      resetState();
      onClose();
    }
  };

  const toggleSelectIndex = (index: number) => {
    setSelectedIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const startEditItem = (idx: number, item: any) => {
    setEditingIndex(idx);
    setEditDraft({
      merchant: item.merchant || '',
      amount: String(item.amount ?? 0),
      date: item.date || new Date().toISOString().slice(0, 10),
      category: item.category || 'Outros',
      type: item.type === 'income' ? 'income' : 'expense',
    });
  };

  const cancelEditItem = () => {
    setEditingIndex(null);
    setEditDraft(null);
  };

  const saveEditItem = () => {
    if (editingIndex === null || !editDraft || !extractedResult) return;
    const updatedItems = [...extractedResult.items];
    updatedItems[editingIndex] = {
      ...updatedItems[editingIndex],
      merchant: editDraft.merchant.trim() || 'Lançamento',
      amount: parseNumberSafely(editDraft.amount),
      date: parseDateSafely(editDraft.date),
      category: editDraft.category.trim() || 'Outros',
      type: editDraft.type,
      manuallyEdited: true,
    };
    setExtractedResult({ ...extractedResult, items: updatedItems });
    setEditingIndex(null);
    setEditDraft(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={handleCloseModal}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-md ${
              isExtratoMode
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
            }`}
          >
            {isExtratoMode ? <Landmark className="w-5 h-5" /> : <CardIcon className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-lg font-bold text-white leading-tight">
              {isExtratoMode
                ? 'Importador de Extrato Bancário (Conta Corrente)'
                : 'Importador de Fatura de Cartão de Crédito'}
            </h2>
            <p className="text-xs text-slate-400">
              {isExtratoMode
                ? 'Importe movimentações de saldo, PIX, salários e débitos da sua Conta Corrente'
                : 'Importe faturas de cartão de crédito para atualizar despesas, limite e vencimentos'}
            </p>
          </div>
        </div>

        {/* Top Mode Selector Tabs (Extrato vs Fatura Segregation) */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-950 rounded-xl border border-slate-800 mb-5">
          <button
            type="button"
            onClick={() => {
              setDocType('fatura');
              setExtractedResult(null);
              if (activeTab === 'statement') setActiveTab('text');
            }}
            className={`py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              !isExtratoMode
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <CardIcon className="w-4 h-4" />
            <span>💳 Fatura do Cartão de Crédito</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDocType('extrato');
              setExtractedResult(null);
            }}
            className={`py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              isExtratoMode
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Landmark className="w-4 h-4" />
            <span>🏦 Extrato de Conta Corrente</span>
          </button>
        </div>

        {/* Dynamic Context Parameters (Card Selection for Fatura OR Bank Name for Extrato) */}
        <div className="mb-4">
            {!isExtratoMode ? (
              <div className="bg-indigo-950/40 border border-indigo-800/50 p-3 rounded-xl text-xs space-y-1.5">
                <label className="block font-bold text-indigo-200">
                  Vincular Fatura ao Cartão de Crédito:
                </label>
                <select
                  value={selectedCardId}
                  onChange={(e) => setSelectedCardId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 font-medium"
                >
                  <option value="auto">✨ Autodetectar pelo documento</option>
                  {cards.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.bank}) - Vencimento dia {c.dueDay}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-indigo-300/80">
                  As compras desta fatura serão registradas como gastos neste cartão.
                </p>
              </div>
            ) : (
              <div className="bg-emerald-950/40 border border-emerald-800/50 p-3 rounded-xl text-xs space-y-1.5">
                <label className="block font-bold text-emerald-200">
                  Instituição / Banco da Conta Corrente:
                </label>
                <select
                  value={bankNameInput}
                  onChange={(e) => setBankNameInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500 font-medium"
                >
                  <option value="Itaú">Banco Itaú</option>
                  <option value="Nubank">Nubank</option>
                  <option value="Bradesco">Bradesco</option>
                  <option value="Santander">Santander</option>
                  <option value="Inter">Banco Inter</option>
                  <option value="C6 Bank">C6 Bank</option>
                  <option value="BTG Pactual">BTG Pactual</option>
                  <option value="Caixa">Caixa Econômica</option>
                  <option value="Banco do Brasil">Banco do Brasil</option>
                  <option value="Outro Banco">Outro Banco / Conta Digital</option>
                </select>
                <p className="text-[10px] text-emerald-300/80">
                  Os lançamentos serão associados à sua Conta Corrente e Saldo Livre (não afetará limites de cartão).
                </p>
              </div>
            )}
          </div>

        {/* Input Method Toggle (Text vs Image/PDF) */}
        {!extractedResult && (
          <div className="space-y-4">
            <div
              className={`grid ${isExtratoMode ? 'grid-cols-3' : 'grid-cols-2'} gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold`}
            >
              {isExtratoMode && (
                <button
                  onClick={() => setActiveTab('statement')}
                  className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'statement' ? 'bg-emerald-600 text-white' : 'text-slate-400'
                  }`}
                  title="Sem IA — leitura exata dos dados do banco, recomendado"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>OFX / CSV</span>
                </button>
              )}
              <button
                onClick={() => setActiveTab('text')}
                className={`py-2 rounded-lg flex items-center justify-center gap-2 transition-all ${
                  activeTab === 'text'
                    ? isExtratoMode
                      ? 'bg-emerald-600 text-white'
                      : 'bg-indigo-600 text-white'
                    : 'text-slate-400'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Colar Texto ou JSON</span>
              </button>
              <button
                onClick={() => setActiveTab('image')}
                className={`py-2 rounded-lg flex items-center justify-center gap-2 transition-all ${
                  activeTab === 'image'
                    ? isExtratoMode
                      ? 'bg-emerald-600 text-white'
                      : 'bg-indigo-600 text-white'
                    : 'text-slate-400'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>Upload PDF ou Foto</span>
              </button>
            </div>

            {isExtratoMode && activeTab === 'statement' && (
              <div className="space-y-3">
                <div className="p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-[11px] text-emerald-200 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                  <span>
                    <strong>Modo recomendado.</strong> Arquivos OFX (ou CSV) exportados direto do app/site do
                    banco são lidos de forma exata, sem IA — elimina o risco de valores ou lançamentos lidos
                    errado que acontece com fotos/PDF. A maioria dos bancos brasileiros oferece exportação OFX
                    em Extrato → Exportar → OFX.
                  </span>
                </div>
                <div className="border-2 border-dashed border-slate-800 bg-slate-950 p-6 rounded-xl text-center">
                  <input
                    type="file"
                    accept=".ofx,.qfx,.csv,.tsv,text/plain"
                    id="statementFileInput"
                    className="hidden"
                    onChange={handleStatementFileUpload}
                  />
                  <label
                    htmlFor="statementFileInput"
                    className="cursor-pointer flex flex-col items-center justify-center gap-2"
                  >
                    <FileSpreadsheet className="w-8 h-8 text-emerald-400" />
                    <span className="text-xs font-semibold text-slate-300">
                      Clique para selecionar o arquivo .OFX ou .CSV do extrato
                    </span>
                    <span className="text-[10px] text-slate-500">Exportado do internet banking ou app do banco</span>
                  </label>
                  {fileName && activeTab === 'statement' && (
                    <div className="mt-3 p-2 bg-emerald-950/60 border border-emerald-500/40 rounded-lg text-xs text-emerald-300 flex items-center justify-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>
                        Arquivo processado: <strong>{fileName}</strong>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'text' ? (
              <div className="space-y-3">
                {/* Prompts for External AI (ChatGPT / Claude / Gemini Web) */}
                <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                      <Sparkles
                        className={`w-3.5 h-3.5 ${
                          isExtratoMode ? 'text-emerald-400' : 'text-indigo-400'
                        }`}
                      />
                      Gerador de Prompt p/ IA Externa (ChatGPT/Claude):
                    </span>
                    {copiedPromptType && (
                      <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 animate-fadeIn">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Prompt copiado para a
                        área de transferência!
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400">
                    {isExtratoMode
                      ? 'Copie o prompt de extrato bancário para extrair movimentações de conta no ChatGPT/Claude e cole o JSON gerado abaixo.'
                      : 'Copie o prompt de fatura de cartão para processar faturas em PDF/Foto no ChatGPT/Claude e cole o JSON gerado abaixo.'}
                  </p>
                  <div className="flex gap-2 pt-1">
                    {!isExtratoMode ? (
                      <button
                        type="button"
                        onClick={copyInvoicePrompt}
                        className="w-full py-2 px-3 bg-indigo-950/60 hover:bg-indigo-900/60 border border-indigo-500/40 text-indigo-200 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all"
                      >
                        <Copy className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Copiar Prompt para Fatura do Cartão</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={copyBankStatementPrompt}
                        className="w-full py-2 px-3 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/40 text-emerald-200 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all"
                      >
                        <Copy className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copiar Prompt para Extrato Bancário ({bankNameInput})</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="relative">
                  <textarea
                    rows={6}
                    placeholder={
                      isExtratoMode
                        ? `Cole aqui o texto do Extrato Bancário (${bankNameInput}) ou o JSON retornado do ChatGPT/Claude...
Exemplo Extrato:
02/05 Pix Recebido Salário R$ 4.500,00
10/05 Pix Enviado Aluguel R$ 1.800,00
12/05 Supermercado Carrefour R$ 320,00`
                        : `Cole aqui o texto da Fatura do Cartão ou o JSON retornado do ChatGPT/Claude...
Exemplo Fatura:
10/05 Mercado Livre R$ 150,00
12/05 Posto Shell R$ 200,00`
                    }
                    value={invoiceText}
                    onChange={(e) => setInvoiceText(e.target.value)}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                  {invoiceText.trim().length > 0 && (
                    <button
                      type="button"
                      onClick={() => setInvoiceText('')}
                      className="absolute top-2 right-2 p-1 text-slate-500 hover:text-rose-400 bg-slate-900 rounded-md text-[10px] flex items-center gap-1 border border-slate-800 transition-colors"
                      title="Limpar caixa de texto"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Limpar</span>
                    </button>
                  )}
                </div>
              </div>
            ) : activeTab === 'image' ? (
              <div className="border-2 border-dashed border-slate-800 bg-slate-950 p-6 rounded-xl text-center">
                <input
                  type="file"
                  accept="image/*,application/pdf,.pdf"
                  id="ocrFileInput"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <label
                  htmlFor="ocrFileInput"
                  className="cursor-pointer flex flex-col items-center justify-center gap-2"
                >
                  <Upload
                    className={`w-8 h-8 ${isExtratoMode ? 'text-emerald-400' : 'text-indigo-400'}`}
                  />
                  <span className="text-xs font-semibold text-slate-300">
                    {isExtratoMode
                      ? 'Clique para selecionar PDF ou Imagem do Extrato Bancário'
                      : 'Clique para selecionar PDF ou Imagem da Fatura de Cartão'}
                  </span>
                  <span className="text-[10px] text-slate-500">Arquivos PDF, PNG, JPG até 15MB</span>
                </label>
                {imageBase64 && (
                  <div className="mt-3 p-2 bg-emerald-950/60 border border-emerald-500/40 rounded-lg text-xs text-emerald-300 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>
                        Arquivo selecionado:{' '}
                        <strong>
                          {fileName ||
                            (isExtratoMode
                              ? 'Extrato pronto para leitura'
                              : 'Fatura pronta para leitura')}
                        </strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setImageBase64(null);
                        setFileName(null);
                      }}
                      className="text-rose-400 hover:text-rose-300 text-[10px] font-bold"
                    >
                      Remover
                    </button>
                  </div>
                )}
              </div>
            ) : null}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {warnMsgs.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/60 text-amber-300 text-xs space-y-1">
                <div className="flex items-center gap-2 font-bold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Avisos da leitura do arquivo:</span>
                </div>
                <ul className="list-disc list-inside space-y-0.5 text-[11px] text-amber-200/90">
                  {warnMsgs.slice(0, 5).map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={resetState}
                className="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl transition-all"
              >
                Limpar Tudo
              </button>
              {!(isExtratoMode && activeTab === 'statement') && (
                <button
                  onClick={handleRunOCR}
                  disabled={isLoading}
                  className={`flex-1 py-3 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 ${
                    isExtratoMode
                      ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25'
                      : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/25'
                  }`}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>A IA está analisando o {isExtratoMode ? 'extrato' : 'fatura'}...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>
                        {isExtratoMode
                          ? 'Processar e Extrair Extrato com IA'
                          : 'Processar e Extrair Compras da Fatura com IA'}
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Extracted Confirm Display */}
        {extractedResult && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  {isExtratoMode ? (
                    <Landmark className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <CardIcon className="w-4 h-4 text-indigo-400" />
                  )}
                  <span className="font-bold text-white text-sm">
                    {isExtratoMode
                      ? `Extrato Bancário - ${extractedResult.bankName || bankNameInput}`
                      : extractedResult.cardName || 'Fatura de Cartão'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded font-medium text-[10px] ${
                      isExtratoMode
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    }`}
                  >
                    {isExtratoMode ? 'Conta Corrente' : extractedResult.bankName || 'Cartão'}
                  </span>
                </div>

                {!isExtratoMode && (
                  <div className="text-right">
                    <span className="text-slate-400">Total Fatura: </span>
                    <span className="font-extrabold text-emerald-400 text-sm">
                      R${' '}
                      {(extractedResult.totalAmount || 0).toLocaleString('pt-BR', {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                )}
              </div>

              {/* Metrics grid for Fatura OR Extrato */}
              {!isExtratoMode ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  {extractedResult.dueDate && (
                    <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Vencimento</span>
                      <span className="font-bold text-slate-200">{extractedResult.dueDate}</span>
                    </div>
                  )}
                  {extractedResult.closingDate && (
                    <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Fechamento/Corte</span>
                      <span className="font-bold text-slate-200">{extractedResult.closingDate}</span>
                    </div>
                  )}
                  {extractedResult.totalLimit > 0 && (
                    <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Limite do Cartão</span>
                      <span className="font-bold text-indigo-300">
                        R$ {extractedResult.totalLimit.toLocaleString('pt-BR')}
                      </span>
                    </div>
                  )}
                  {extractedResult.availableLimit > 0 && (
                    <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Limite Disponível</span>
                      <span className="font-bold text-emerald-300">
                        R$ {extractedResult.availableLimit.toLocaleString('pt-BR')}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                extractedResult.accountBalance != null && (
                  <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-emerald-300 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-emerald-400 uppercase font-semibold block">
                        Saldo Atual em Conta Detectado
                      </span>
                      <span className="text-lg font-bold">
                        R${' '}
                        {extractedResult.accountBalance.toLocaleString('pt-BR', {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-xs bg-emerald-900/60 px-3 py-1.5 rounded-lg border border-emerald-500/30">
                      <input
                        type="checkbox"
                        checked={syncBankBalance}
                        onChange={(e) => setSyncBankBalance(e.target.checked)}
                        className="w-4 h-4 rounded text-emerald-500 focus:ring-0"
                      />
                      <span>Atualizar Saldo Livre</span>
                    </label>
                  </div>
                )
              )}

              {/* Toggles for Card Fatura only */}
              {!isExtratoMode && (
                <div className="pt-2 border-t border-slate-800/80 flex flex-col gap-2">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-300 text-xs">
                    <input
                      type="checkbox"
                      checked={syncCardLimits}
                      onChange={(e) => setSyncCardLimits(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600"
                    />
                    <span>Atualizar limite/vencimento do cartão com estes dados</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-300 text-xs">
                    <input
                      type="checkbox"
                      checked={importInstallments}
                      onChange={(e) => setImportInstallments(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600"
                    />
                    <span>Cadastrar parcelas futuras no controle de compras</span>
                  </label>
                </div>
              )}
            </div>

            {/* Banner de Reconciliação: confere se a soma dos lançamentos bate com o
                total declarado da fatura. Isto é o que evita o "desencontro de
                informações" — se a IA perdeu ou leu errado um lançamento, aparece aqui. */}
            {reconciliation && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  reconciliation.isReconciled
                    ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                    : 'bg-rose-950/50 border-rose-700/60 text-rose-300'
                }`}
              >
                {reconciliation.isReconciled ? (
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                )}
                <div className="flex-1">
                  {reconciliation.isReconciled ? (
                    <span>
                      <strong>Conferido:</strong> a soma dos lançamentos selecionados (R${' '}
                      {reconciliation.itemsSum.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}) bate com o
                      total da fatura.
                    </span>
                  ) : (
                    <span>
                      <strong>Atenção — valores não batem:</strong> a soma dos lançamentos selecionados é R${' '}
                      {reconciliation.itemsSum.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}, mas a
                      fatura declara total de R${' '}
                      {(reconciliation.declaredTotal || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}{' '}
                      (diferença de R$ {reconciliation.diff.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      , {reconciliation.diffPercent.toFixed(1)}%). Prováveis causas: um lançamento não foi lido
                      pela IA, algum item está desmarcado, ou a fatura tem mais páginas do que as coladas/
                      enviadas. Revise a lista abaixo antes de importar.
                    </span>
                  )}
                </div>
              </div>
            )}

            {reconciliation && !reconciliation.isReconciled && reconciliation.diffPercent > 2 && (
              <label className="flex items-start gap-2 p-3 rounded-xl bg-rose-950/30 border border-rose-800/50 text-[11px] text-rose-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reconciliationAcknowledged}
                  onChange={(e) => setReconciliationAcknowledged(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded text-rose-500 focus:ring-0 shrink-0"
                />
                <span>
                  Revisei a lista de lançamentos abaixo, entendo que os valores não batem exatamente com o total
                  da fatura, e quero importar mesmo assim.
                </span>
              </label>
            )}

            {invoiceAnomaly?.isAnomaly && (
              <div className="p-3 rounded-xl border border-amber-700/60 bg-amber-950/40 text-amber-200 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  <strong>Fatura fora do padrão:</strong> este total (R${' '}
                  {(extractedResult.totalAmount || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}) está{' '}
                  {invoiceAnomaly.percentAboveAverage.toFixed(0)}% acima da média das últimas{' '}
                  {invoiceAnomaly.monthsConsidered} faturas deste cartão (média de R${' '}
                  {invoiceAnomaly.average.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}). Pode ser uma
                  compra grande legítima, uma fatura com mais dias, ou um lançamento duplicado/indevido — vale
                  conferir.
                </span>
              </div>
            )}

            <div className="p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-xs text-emerald-300 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>
                  {extractedResult.items?.length || 0} lançamentos identificados no{' '}
                  {isExtratoMode ? 'extrato' : 'fatura'}
                </span>
              </div>
              <span className="font-bold">
                Selecionados: {selectedIndices.length} de {extractedResult.items?.length || 0}
              </span>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2 pr-1 text-xs">
              {extractedResult.items?.map((item: any, idx: number) => {
                const isChecked = selectedIndices.includes(idx);
                const isEditing = editingIndex === idx;
                const dupFlag = duplicateFlags[idx];
                const lowConfidence =
                  item.confidence != null && item.confidence < 0.75 && !item.manuallyEdited;

                if (isEditing && editDraft) {
                  return (
                    <div key={idx} className="p-3 rounded-xl border border-indigo-500/60 bg-slate-950 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={editDraft.merchant}
                          onChange={(e) => setEditDraft({ ...editDraft, merchant: e.target.value })}
                          placeholder="Estabelecimento / Descrição"
                          className="col-span-2 px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                        />
                        <input
                          type="number"
                          step="0.01"
                          value={editDraft.amount}
                          onChange={(e) => setEditDraft({ ...editDraft, amount: e.target.value })}
                          placeholder="Valor"
                          className="px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                        />
                        <input
                          type="date"
                          value={editDraft.date}
                          onChange={(e) => setEditDraft({ ...editDraft, date: e.target.value })}
                          className="px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                        />
                        <input
                          value={editDraft.category}
                          onChange={(e) => setEditDraft({ ...editDraft, category: e.target.value })}
                          placeholder="Categoria"
                          className="px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                        />
                        <select
                          value={editDraft.type}
                          onChange={(e) => setEditDraft({ ...editDraft, type: e.target.value as 'income' | 'expense' })}
                          className="px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                        >
                          <option value="expense">Despesa</option>
                          <option value="income">Receita</option>
                        </select>
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          onClick={cancelEditItem}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-semibold"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={saveEditItem}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-[11px] font-bold flex items-center gap-1"
                        >
                          <Save className="w-3 h-3" />
                          Salvar
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                      dupFlag?.isDuplicate
                        ? 'bg-amber-950/30 border-amber-700/50'
                        : isChecked
                        ? 'bg-slate-950 border-emerald-500/50'
                        : 'bg-slate-950/40 border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-3 cursor-pointer flex-1 min-w-0" onClick={() => toggleSelectIndex(idx)}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="w-4 h-4 rounded text-emerald-500 focus:ring-0 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-white flex items-center gap-1.5 flex-wrap">
                          <span className="truncate">{item.merchant}</span>
                          {item.type === 'income' ? (
                            <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                              RECEITA (+)
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.2 rounded bg-rose-500/10 text-rose-300 text-[10px] font-medium">
                              DESPESA (-)
                            </span>
                          )}
                          {lowConfidence && (
                            <span
                              title="A IA teve baixa confiança nesta leitura — revise antes de importar"
                              className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold flex items-center gap-0.5"
                            >
                              <AlertTriangle className="w-2.5 h-2.5" /> CONFERIR
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {item.date} • Categoria:{' '}
                          <strong className="text-indigo-300">{item.category}</strong>
                          {item.installments && ` (${item.installments})`}
                        </div>
                        {dupFlag?.isDuplicate && (
                          <div className="text-[10px] text-amber-400 mt-0.5 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            <span>Lançamento (recorrente/parcelado) já cadastrado ou duplicata — {dupFlag.reason}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div
                          className={`font-bold ${
                            item.type === 'income' ? 'text-emerald-400' : 'text-slate-200'
                          }`}
                        >
                          {item.type === 'income' ? '+' : ''} R${' '}
                          {(item.amount || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          startEditItem(idx, item);
                        }}
                        title="Editar este lançamento"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={resetState}
                className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl transition-all"
              >
                Voltar / Limpar
              </button>
              <button
                onClick={handleConfirmImport}
                disabled={reconciliationBlocksImport || selectedIndices.length === 0}
                title={
                  reconciliationBlocksImport
                    ? 'Marque a confirmação acima após revisar a diferença de valores para liberar a importação'
                    : undefined
                }
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-1.5 transition-all"
              >
                <span>Confirmar e Importar {selectedIndices.length} Lançamentos</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
