import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

// Initialize Gemini Client server-side safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not defined in environment variables.');
  }
  return new GoogleGenAI({
    apiKey: apiKey || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// 1. Endpoint: AI Financial Assistant Q&A Chat & Real-Time Action Execution
app.post('/api/ai/assistant', async (req, res) => {
  try {
    const { question, financialContext, fileBase64, mimeType } = req.body;
    
    if (!question && !fileBase64) {
      return res.status(400).json({ error: 'Pergunta ou arquivo é obrigatório' });
    }

    const ai = getGeminiClient();

    const systemInstruction = `Você é o "Assistente de Inteligência Financeira Pessoal com Execução de Ações Real-Time e Leitor OCR de Comprovantes/Faturas".
Sua função é responder dúvidas financeiras, LER/ANALISAR arquivos e comprovantes por OCR e EXECUTAR comandos de cadastro, agendamento de despesas recorrentes e lançamentos quando o usuário solicitar ou enviar um arquivo!

SE O USUÁRIO ENVIAR UM ARQUIVO/COMPROVANTE OU PEDIR PARA:
1. Ler faturas, cupons fiscais ou extratos em PDF/imagem:
   -> Analise o documento via OCR, identifique valores, estabelecimentos, datas, itens ou forma de pagamento (Cartão, Pix, Vale Alimentação).
   -> Gere automaticamente a ação type="add_transaction" ou "add_card" correspondente.
2. Adicionar/Cadastrar Cartão de Crédito:
   -> Gere a ação type="add_card" no array actions com: name, bank, limit, closingDay, dueDay, flag, color.
3. Lançar/Adicionar Despesa ou Ganho/Receita:
   -> Gere a ação type="add_transaction" no array actions com: type ("expense" ou "income"), amount, description, category, paymentMethod ("Cartão de Crédito", "PIX", "Dinheiro", "Débito", "TED", "Vale Alimentação", "Outro"), isRecurring (boolean).
4. Agendar Despesa Recorrente / Fixa:
   -> Gere a ação type="add_fixed_bill" no array actions com: title, amount, dueDateDay, category.
5. Criar Acordo / Regra Especial de Repasse ou Desconto:
   -> Gere a ação type="add_special_rule" no array actions com: title, baseSource, otherPartyName, otherPartySharePercentage, monthlyEstimatedTotal.

Sua resposta deve conter a explicação/confirmação amigável no campo "answer" (em Markdown) e quais ações devem ser executadas no array "actions".

Contexto financeiro atual do usuário:
${JSON.stringify(financialContext || {}, null, 2)}`;

    const textPrompt = `Instrução ou Pergunta do usuário: "${question || 'Análise o arquivo/comprovante enviado via OCR e registre a transação ou extraia as informações financeiras.'}"`;

    let contents: any = textPrompt;
    if (fileBase64) {
      contents = {
        parts: [
          {
            inlineData: {
              mimeType: mimeType || 'image/png',
              data: fileBase64,
            },
          },
          { text: textPrompt },
        ],
      };
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING },
            actions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, description: 'add_card | add_transaction | add_fixed_bill | add_special_rule' },
                  cardPayload: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      bank: { type: Type.STRING },
                      limit: { type: Type.NUMBER },
                      closingDay: { type: Type.NUMBER },
                      dueDay: { type: Type.NUMBER },
                      flag: { type: Type.STRING },
                      color: { type: Type.STRING }
                    }
                  },
                  transactionPayload: {
                    type: Type.OBJECT,
                    properties: {
                      type: { type: Type.STRING },
                      amount: { type: Type.NUMBER },
                      description: { type: Type.STRING },
                      category: { type: Type.STRING },
                      paymentMethod: { type: Type.STRING },
                      isRecurring: { type: Type.BOOLEAN },
                      cardNameOrId: { type: Type.STRING }
                    }
                  },
                  fixedBillPayload: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      amount: { type: Type.NUMBER },
                      dueDateDay: { type: Type.NUMBER },
                      category: { type: Type.STRING }
                    }
                  },
                  specialRulePayload: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      baseSource: { type: Type.STRING },
                      otherPartyName: { type: Type.STRING },
                      otherPartySharePercentage: { type: Type.NUMBER },
                      monthlyEstimatedTotal: { type: Type.NUMBER }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/ai/assistant:', error);
    return res.status(500).json({ 
      error: 'Falha ao comunicar com o Assistente de IA.',
      details: error.message || String(error)
    });
  }
});

// 2. Endpoint: OCR & Fatura Parsing (Credit Card Invoice / Bank Statement - PDF, Image & Text)
app.post('/api/ai/ocr-invoice', async (req, res) => {
  try {
    const { invoiceText, imageBase64, mimeType } = req.body;

    if (!invoiceText && !imageBase64) {
      return res.status(400).json({ error: 'Nenhum texto, imagem ou PDF fornecido para análise.' });
    }

    const ai = getGeminiClient();

    const promptText = `Você é um especialista em extração e conciliação de faturas de cartão de crédito e extratos bancários de contas correntes e digitais brasileiras (Banco Itaú, Bradesco, Nubank, Santander, Inter, BTG, C6, Caixa, Banco do Brasil, etc).
Analise detalhadamente o documento PDF, imagem ou texto fornecido (seja uma Fatura de Cartão ou um Extrato Bancário) e extraia com máxima precisão TODAS as informações financeiras:

Se for Fatura de Cartão:
1. Identifique docType = "fatura"
2. Nome do cartão/instituição (ex: Itaú Visa Platinum)
3. Banco Emissor (ex: Banco Itaú)
4. Valor total da fatura (R$)
5. Data de vencimento (YYYY-MM-DD) e fechamento (YYYY-MM-DD)
6. Limite total, utilizado e disponível (R$)
7. Lançamentos e compras com parcelas (ex: 03/12). Todos os lançamentos de fatura têm type = "expense".

Se for Extrato Bancário (ex: Extrato Itaú em PDF ou texto):
1. Identifique docType = "extrato"
2. Banco/Instituição (ex: Banco Itaú Unibanco)
3. Saldo da conta e total movimentado
4. Lançamentos de ENTRADAS/RECEITAS (salário, vale alimentação, Pix recebido, rendimentos) com type = "income"
5. Lançamentos de SAÍDAS/DESPESAS (Pix enviado, compras no débito, tarifas, boletos pagos) com type = "expense"

REGRAS CRÍTICAS DE PRECISÃO (leia com atenção, erros aqui geram informações que não batem para o usuário):
- NUNCA pule ou omita um lançamento porque o texto está borrado, cortado ou difícil de ler. Extraia o lançamento mesmo assim, com sua melhor interpretação, e marque "confidence" baixo (ex: 0.4) nesse item para o usuário revisar manualmente. É preferível um item de baixa confiança a um item ausente.
- O documento pode ter VÁRIAS PÁGINAS. Processe TODAS as páginas fornecidas antes de responder — não pare na primeira página.
- Depois de extrair todos os "items", SOME os valores de todos os itens de despesa (fatura) e CONFIRA mentalmente se essa soma bate com o "totalAmount" que você identificou no cabeçalho/resumo do documento. Se a soma não bater, revise o documento novamente à procura de linhas puladas (parcelamentos, IOF, anuidade, encargos, juros) antes de responder.
- Para valores monetários, preserve o separador decimal correto do padrão brasileiro (R$ 1.234,56 = mil duzentos e trinta e quatro reais e cinquenta e seis centavos) — nunca confunda ponto de milhar com ponto decimal.
- "confidence" deve refletir honestamente sua certeza real sobre aquele item específico (0 a 1), não um valor fixo. Use valores abaixo de 0.75 sempre que houver ambiguidade genuína.

Retorne estritamente um objeto JSON com essa estrutura.`;

    let contents: any;

    if (imageBase64) {
      contents = {
        parts: [
          {
            inlineData: {
              mimeType: mimeType || 'image/png',
              data: imageBase64,
            },
          },
          { text: promptText },
        ],
      };
    } else {
      contents = `${promptText}\n\nTexto/Extrato da fatura:\n${invoiceText}`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            docType: { type: Type.STRING, description: 'fatura | extrato' },
            cardName: { type: Type.STRING },
            bankName: { type: Type.STRING },
            accountBalance: { type: Type.NUMBER, description: 'Saldo livre em conta corrente se for extrato bancario' },
            totalAmount: { type: Type.NUMBER },
            dueDate: { type: Type.STRING },
            closingDate: { type: Type.STRING },
            issueDate: { type: Type.STRING },
            totalLimit: { type: Type.NUMBER },
            usedLimit: { type: Type.NUMBER },
            availableLimit: { type: Type.NUMBER },
            nextMonthTotal: { type: Type.NUMBER },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, description: 'expense | income' },
                  merchant: { type: Type.STRING },
                  amount: { type: Type.NUMBER },
                  date: { type: Type.STRING },
                  category: { type: Type.STRING },
                  subCategory: { type: Type.STRING },
                  isRecurring: { type: Type.BOOLEAN },
                  installments: { type: Type.STRING },
                  currentInstallment: { type: Type.NUMBER },
                  totalInstallments: { type: Type.NUMBER },
                  installmentValue: { type: Type.NUMBER },
                  confidence: { type: Type.NUMBER },
                },
              },
            },
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/ai/ocr-invoice:', error);
    return res.status(500).json({ 
      error: 'Erro ao analisar fatura/extrato com IA.', 
      details: error.message || String(error)
    });
  }
});

// 3. Endpoint: AI Financial Health & Personal Advice Generator
app.post('/api/ai/insights', async (req, res) => {
  try {
    const { summaryData } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `Você é um motor de Inteligência Financeira. Com base nos dados financeiros do usuário, gere exatamente 3 a 5 sugestões práticas e personalizadas para economizar dinheiro, otimizar investimentos e melhorar o score financeiro.
Retorne um JSON com a lista de sugestões.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Gere insights financeiros estratégicos baseados nestes dados:\n${JSON.stringify(summaryData || {})}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scoreAnalysis: { type: Type.STRING },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  potentialSavings: { type: Type.NUMBER },
                  category: { type: Type.STRING },
                  priority: { type: Type.STRING, description: 'ALTA, MEDIA ou BAIXA' }
                },
              },
            },
          },
        },
      },
    });

    return res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    console.error('Error in /api/ai/insights:', error);
    return res.status(500).json({ error: 'Erro ao gerar insights com IA' });
  }
});

// 4. Endpoint: Purchase Impact & "What-If" Purchase Simulator
app.post('/api/ai/simulate-purchase', async (req, res) => {
  try {
    const { purchaseName, amount, installments, monthlyBudget, emergencyFund, userIncome } = req.body;
    const ai = getGeminiClient();

    const prompt = `Simule o impacto financeiro da seguinte compra:
- Produto/Serviço: ${purchaseName}
- Valor Total: R$ ${amount}
- Nº Parcelas: ${installments || 1}x
- Renda Mensal: R$ ${userIncome}
- Orçamento Mensal Restante: R$ ${monthlyBudget}
- Reserva de Emergência Atual: R$ ${emergencyFund}

Forneça um parecer claro sobre se é uma boa decisão, o impacto percentual na renda, sugestão de alternativa e prazo recomendado.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdict: { type: Type.STRING, description: 'RECOMENDADO, ATENCAO ou DESACONSELHADO' },
            headline: { type: Type.STRING },
            impactDescription: { type: Type.STRING },
            monthlyImpactAmount: { type: Type.NUMBER },
            incomePercentageImpact: { type: Type.NUMBER },
            alternativeStrategy: { type: Type.STRING },
          },
        },
      },
    });

    return res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    console.error('Error in /api/ai/simulate-purchase:', error);
    return res.status(500).json({ error: 'Erro ao simular compra com IA' });
  }
});

// 5. Endpoint: Natural Language Initial Setup & Reset Parser ("Zerar com IA")
app.post('/api/ai/parse-onboarding', async (req, res) => {
  try {
    const { textPrompt } = req.body;
    if (!textPrompt) {
      return res.status(400).json({ error: 'O texto de descrição financeira é obrigatório.' });
    }

    const ai = getGeminiClient();

    const systemInstruction = `Você é um motor estruturador de dados financeiros. 
Sua tarefa é analisar a descrição em linguagem natural do usuário sobre sua renda, vale alimentação, contas fixas e regras especiais (ex: divisão com Tia Carmen) e extrair dados estruturados limpos.
Separe ESTRITAMENTE o Salário do Vale Alimentação.
Identifique regras de divisão como "50% do vale alimentacao com Tia Carmen".`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Analise este texto de configuração inicial:\n"${textPrompt}"`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            salary: { type: Type.NUMBER },
            salaryPayDay: { type: Type.NUMBER },
            foodVoucher: { type: Type.NUMBER },
            foodVoucherPayDay: { type: Type.STRING, description: 'Ex: "último dia do mês" ou dia numérico' },
            bankAccountBalance: { type: Type.NUMBER },
            fixedBills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  amount: { type: Type.NUMBER },
                  dueDateDay: { type: Type.NUMBER },
                  category: { type: Type.STRING },
                },
              },
            },
            specialRules: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  baseSource: { type: Type.STRING },
                  otherPartyName: { type: Type.STRING },
                  otherPartySharePercentage: { type: Type.NUMBER },
                  monthlyEstimatedTotal: { type: Type.NUMBER },
                },
              },
            },
            summaryExplanation: { type: Type.STRING },
          },
        },
      },
    });

    return res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    console.error('Error in /api/ai/parse-onboarding:', error);
    return res.status(500).json({ error: 'Erro ao interpretar configuração com IA.' });
  }
});

// Vite & Static file serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sistema de Inteligência Financeira rodando na porta ${PORT}`);
  });
}

startServer();
