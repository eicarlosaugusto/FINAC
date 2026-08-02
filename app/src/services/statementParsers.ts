// ============================================================================
// StatementParserService
// ----------------------------------------------------------------------------
// Parser 100% determinístico (sem IA) para extratos bancários exportados em
// OFX (padrão universal de open banking/home-banking) ou CSV.
//
// Por quê isso existe:
// A extração via OCR/IA (Gemini) é probabilística — em faturas/extratos longos,
// digitalizados ou com tabelas densas, é comum a IA "ler errado" um valor,
// somar duas linhas como uma só, ou simplesmente pular um lançamento.
// Isso é a causa mais provável do "desencontro de informações" entre o total
// declarado da fatura/extrato e a soma dos lançamentos importados.
//
// OFX/CSV exportados diretamente do banco (app ou internet banking) são dados
// estruturados exatos — não há "leitura" envolvida, então não há erro de
// interpretação de valores. Sempre que o usuário tiver essa opção disponível
// no banco, ela deve ser preferida à foto/PDF + IA.
// ============================================================================

export interface ParsedStatementItem {
  type: 'income' | 'expense';
  merchant: string;
  amount: number;
  date: string; // YYYY-MM-DD
  fitid?: string; // Identificador único do banco (OFX) - permite dedup perfeito
  category?: string;
}

export interface ParsedStatement {
  docType: 'extrato';
  bankName?: string;
  accountBalance?: number;
  items: ParsedStatementItem[];
  warnings: string[];
  sourceFormat: 'ofx' | 'csv';
}

function toISODate(raw: string): string | null {
  const digits = raw.replace(/[^0-9]/g, '');
  if (digits.length >= 8) {
    // OFX: YYYYMMDD...
    const year = digits.slice(0, 4);
    const month = digits.slice(4, 6);
    const day = digits.slice(6, 8);
    const y = parseInt(year, 10);
    if (y > 1990 && y < 2100) {
      return `${year}-${month}-${day}`;
    }
  }
  // BR format DD/MM/YYYY or DD-MM-YYYY
  const brMatch = raw.trim().match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
  if (brMatch) {
    const day = brMatch[1].padStart(2, '0');
    const month = brMatch[2].padStart(2, '0');
    let year = brMatch[3];
    if (year.length === 2) year = `20${year}`;
    return `${year}-${month}-${day}`;
  }
  const isoMatch = raw.trim().match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
  }
  return null;
}

function parseBRNumber(raw: string): number {
  if (raw === undefined || raw === null) return NaN;
  let cleaned = raw.replace(/R\$\s?/gi, '').trim();
  const isNegative = /^-/.test(cleaned) || /\(.*\)/.test(cleaned) || /-\s*$/.test(cleaned);
  cleaned = cleaned.replace(/[()]/g, '').replace(/^-/, '').replace(/-$/, '').trim();

  if (cleaned.includes(',') && cleaned.includes('.')) {
    if (cleaned.indexOf('.') < cleaned.indexOf(',')) {
      // 1.234,56 -> BR thousand separator + decimal comma
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      // 1,234.56 -> US thousand separator + decimal point
      cleaned = cleaned.replace(/,/g, '');
    }
  } else if (cleaned.includes(',')) {
    cleaned = cleaned.replace(',', '.');
  }
  const num = parseFloat(cleaned);
  if (isNaN(num)) return NaN;
  return isNegative ? -Math.abs(num) : num;
}

export class StatementParserService {
  static detectFormat(raw: string, fileName?: string): 'ofx' | 'csv' | 'unknown' {
    const lower = (fileName || '').toLowerCase();
    if (lower.endsWith('.ofx') || lower.endsWith('.qfx')) return 'ofx';
    if (lower.endsWith('.csv') || lower.endsWith('.tsv')) return 'csv';
    if (/<OFX>|<STMTTRN>|OFXHEADER/i.test(raw)) return 'ofx';
    if (raw.split('\n').slice(0, 3).some((l) => (l.match(/[,;]/g) || []).length >= 2)) return 'csv';
    return 'unknown';
  }

  // ---------------------------------------------------------------------
  // OFX (SGML 1.0 or XML 2.0) parser
  // ---------------------------------------------------------------------
  static parseOFX(raw: string): ParsedStatement {
    const warnings: string[] = [];
    const getTag = (block: string, tag: string): string | undefined => {
      const re = new RegExp(`<${tag}>\\s*([^<\\r\\n]+)`, 'i');
      const m = block.match(re);
      return m ? m[1].trim() : undefined;
    };

    const bankName = getTag(raw, 'ORG') || getTag(raw, 'BANKID') || getTag(raw, 'FID') || undefined;

    let accountBalance: number | undefined;
    const ledgerBlockMatch = raw.match(/<LEDGERBAL>([\s\S]*?)(<\/LEDGERBAL>|<AVAILBAL>|<STMTTRN>|<\/BANKTRANLIST>)/i);
    if (ledgerBlockMatch) {
      const amt = getTag(ledgerBlockMatch[1], 'BALAMT');
      if (amt) accountBalance = parseBRNumber(amt);
    }

    // Split into transaction blocks. Works for both SGML (no closing tags,
    // relies on next <STMTTRN> as delimiter) and XML (has </STMTTRN>).
    const rawBlocks = raw.split(/<STMTTRN>/i).slice(1);
    if (rawBlocks.length === 0) {
      warnings.push(
        'Nenhum lançamento <STMTTRN> foi encontrado no arquivo OFX. Verifique se o arquivo não está corrompido ou é de um período vazio.'
      );
    }

    const items: ParsedStatementItem[] = [];
    for (const rawBlock of rawBlocks) {
      const block = rawBlock.split(/<\/STMTTRN>/i)[0];
      const trnType = (getTag(block, 'TRNTYPE') || '').toUpperCase();
      const amtStr = getTag(block, 'TRNAMT');
      const dateStr = getTag(block, 'DTPOSTED');
      const memo = getTag(block, 'MEMO') || getTag(block, 'NAME') || 'Lançamento sem descrição';
      const fitid = getTag(block, 'FITID');

      if (!amtStr || !dateStr) {
        warnings.push(`Um lançamento foi ignorado por falta de valor ou data: "${memo}".`);
        continue;
      }
      const amount = parseBRNumber(amtStr);
      const date = toISODate(dateStr);
      if (isNaN(amount) || !date) {
        warnings.push(`Um lançamento foi ignorado por valor/data inválidos: "${memo}".`);
        continue;
      }

      const isIncome = amount > 0 || trnType === 'CREDIT' || trnType === 'DEP';
      items.push({
        type: isIncome ? 'income' : 'expense',
        merchant: memo,
        amount: Math.abs(amount),
        date,
        fitid,
      });
    }

    return { docType: 'extrato', bankName, accountBalance, items, warnings, sourceFormat: 'ofx' };
  }

  // ---------------------------------------------------------------------
  // CSV / TSV parser — auto-detects delimiter and column mapping.
  // Supports typical Brazilian bank exports (Nubank, Inter, Itaú, C6, etc.)
  // ---------------------------------------------------------------------
  static parseCSV(raw: string): ParsedStatement {
    const warnings: string[] = [];
    const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      return {
        docType: 'extrato',
        items: [],
        warnings: ['Arquivo CSV vazio ou sem linhas suficientes (precisa de cabeçalho + ao menos 1 lançamento).'],
        sourceFormat: 'csv',
      };
    }

    const delimiter = (lines[0].match(/;/g)?.length || 0) >= (lines[0].match(/,/g)?.length || 0) ? ';' : ',';
    const splitLine = (l: string) => l.split(delimiter).map((c) => c.trim().replace(/^"|"$/g, ''));

    const header = splitLine(lines[0]).map((h) => h.toLowerCase());
    const findCol = (keywords: string[]) =>
      header.findIndex((h) => keywords.some((k) => h.includes(k)));

    const dateCol = findCol(['data', 'date', 'dt']);
    const amountCol = findCol(['valor', 'amount', 'vlr']);
    const descCol = findCol(['descri', 'histor', 'title', 'memo', 'lancamento', 'lançamento', 'estabelecimento']);
    const typeCol = findCol(['tipo', 'type', 'natureza']);
    const idCol = findCol(['id', 'identificador', 'fitid']);

    if (dateCol === -1 || amountCol === -1) {
      warnings.push(
        'Não foi possível identificar automaticamente as colunas de Data e Valor no CSV. Verifique se o arquivo tem cabeçalho (ex: "Data, Descrição, Valor").'
      );
      return { docType: 'extrato', items: [], warnings, sourceFormat: 'csv' };
    }

    const items: ParsedStatementItem[] = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = splitLine(lines[i]);
      if (cols.length <= Math.max(dateCol, amountCol)) continue;

      const date = toISODate(cols[dateCol]);
      const amount = parseBRNumber(cols[amountCol]);
      if (!date || isNaN(amount)) {
        warnings.push(`Linha ${i + 1} ignorada: valor ou data ilegível ("${lines[i].slice(0, 60)}").`);
        continue;
      }

      const merchant = descCol !== -1 ? cols[descCol] : `Lançamento ${i}`;
      const typeRaw = typeCol !== -1 ? cols[typeCol].toLowerCase() : '';
      const isIncome =
        amount > 0 ||
        typeRaw.includes('credit') ||
        typeRaw.includes('entrada') ||
        typeRaw.includes('receita');

      items.push({
        type: isIncome ? 'income' : 'expense',
        merchant: merchant || 'Lançamento sem descrição',
        amount: Math.abs(amount),
        date,
        fitid: idCol !== -1 ? cols[idCol] : undefined,
      });
    }

    return { docType: 'extrato', items, warnings, sourceFormat: 'csv' };
  }

  static parse(raw: string, fileName?: string): ParsedStatement {
    const format = this.detectFormat(raw, fileName);
    if (format === 'ofx') return this.parseOFX(raw);
    if (format === 'csv') return this.parseCSV(raw);
    return {
      docType: 'extrato',
      items: [],
      warnings: ['Formato de arquivo não reconhecido como OFX ou CSV. Use a aba de Texto/Imagem (OCR com IA) em vez disso.'],
      sourceFormat: 'csv',
    };
  }
}
