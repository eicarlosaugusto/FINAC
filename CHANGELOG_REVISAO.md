# Revisão crítica e melhorias — Sistema de Inteligência Financeira Pessoal

Documento gerado após revisão de código do projeto. Resume o que foi encontrado,
por que causava os problemas relatados, e o que foi implementado.

## Diagnóstico: por que "os valores não batiam" em faturas/extratos

Três causas raiz identificadas lendo o fluxo completo de OCR (`OCRInvoiceModal.tsx`,
`server.ts`, `financialEngine.ts`):

1. **Nenhuma reconciliação entre o total declarado e a soma dos itens extraídos.**
   A IA extrai os lançamentos e o `totalAmount`, mas nada compara os dois. Se um item
   é perdido (comum em faturas de várias páginas ou PDFs digitalizados), o app não
   avisa — o usuário só percebe quando o saldo não fecha.

2. **Motor de detecção de duplicatas por similaridade existia mas nunca era chamado.**
   `FinancialEngine.detectPotentialDuplicates` (levenshtein + janela de datas + tolerância
   de valor) estava implementado e testável, mas nenhum componente o invocava. No lugar,
   a importação usava uma chave exata `data+valor+nome`, que:
   - não pega duplicatas com nome de estabelecimento ligeiramente diferente entre
     fatura e extrato (ex: "UBER *TRIP" vs "Uber do Brasil"),
   - **descarta silenciosamente** duas compras legítimas de mesmo valor no mesmo dia.

3. **Sem edição inline.** Um item extraído com valor/data errado só podia ser
   totalmente rejeitado, não corrigido.

Nenhum desses é "a IA erra às vezes" — são lacunas de arquitetura que amplificam
qualquer erro de OCR em vez de capturá-lo.

## O que foi implementado

### 1. Importação por OFX/CSV (novo — `src/services/statementParsers.ts`)
Parser 100% determinístico, sem IA, para extratos exportados diretamente do banco
(a maioria dos bancos BR oferece isso em Extrato → Exportar). Elimina a fonte do
erro pela raiz para quem tem essa opção disponível. Suporta:
- OFX 1.0 (SGML) e 2.0 (XML), com leitura de saldo (`LEDGERBAL`) e `FITID` (ID único
  do banco, usado para deduplicação **exata**, não heurística).
- CSV/TSV com detecção automática de delimitador e de colunas (data, valor, descrição,
  tipo), robusto a formatos de diferentes bancos.

### 2. Banner de reconciliação (`OCRInvoiceModal.tsx` + `financialEngine.ts`)
Novo método `FinancialEngine.reconcileExtractedItems`. Compara a soma dos itens
**selecionados** com o `totalAmount` da fatura, com tolerância de R$ 1,00. Mostra
banner verde (bate) ou vermelho (não bate, com a diferença em R$ e %).

### 3. Modo Conferência
Se a diferença for maior que 2%, o botão "Confirmar e Importar" fica **bloqueado**
até o usuário marcar explicitamente uma caixa de confirmação dizendo que revisou.
Evita importar uma fatura incompleta/errada sem perceber.

### 4. Duplicatas reais, visíveis e reversíveis
O motor de similaridade (antes órfão) agora roda em todo item extraído contra as
transações existentes. Itens sinalizados aparecem com badge âmbar e o motivo,
começam **desmarcados** (não descartados) para o usuário decidir. Também foi
adicionada dedup exata por `sourceRef` (FITID do OFX) como camada extra, antes do
fallback heurístico.

### 5. Edição inline dos lançamentos extraídos
Cada item agora tem um botão de lápis que abre edição de estabelecimento, valor,
data, categoria e tipo (receita/despesa) antes de confirmar a importação.

### 6. Badge de confiança baixa
O schema da IA já retornava um campo `confidence` que nunca era exibido. Itens com
confiança < 0.75 agora mostram badge "CONFERIR".

### 7. Alerta de fatura fora do padrão
Novo método `FinancialEngine.analyzeInvoiceAnomaly`: compara o total da fatura
importada com a média histórica de faturas daquele cartão (mínimo 2 meses de
histórico). Se estiver 30%+ acima da média, mostra aviso — pode ser fraude, erro
de leitura, ou só uma compra grande legítima, mas vale checar antes de confirmar.

### 8. Prompt da IA reforçado (`server.ts`)
Instruções explícitas para: nunca omitir um lançamento difícil de ler (marcar
confiança baixa em vez de pular), processar todas as páginas do documento,
autoconferir a soma contra o total antes de responder, e nunca confundir separador
de milhar com decimal no padrão brasileiro.

### 9. Campos novos no tipo `Transaction`
`sourceRef` (referência de origem, ex: FITID) e `extractionConfidence`, para
suportar a dedup exata e o rastreamento de confiança de importações futuras.

## O que **não** foi feito (fora do escopo desta rodada)

- **Importação por anexo de e-mail**: exigiria integração OAuth com Gmail/Outlook
  (backend novo, credenciais, consentimento do usuário) — não é um ajuste incremental
  no app atual. Alternativa já disponível: colar o texto do e-mail na aba "Colar
  Texto ou JSON", que já funciona.
- **Verificação de build completa** (`npm run build` / `tsc` com checagem de tipos
  real): este ambiente de revisão não tem acesso à rede para baixar `node_modules`.
  Validei a sintaxe de todos os arquivos alterados com o compilador TypeScript em
  modo `--noResolve` (sem checagem de tipos, só sintaxe/estrutura) e não há erros.
  Recomendo rodar `npm install && npm run lint` antes de publicar.

## Sugestões para uma próxima rodada (não implementadas ainda)

- Suporte a múltiplos arquivos de uma vez (fatura com várias páginas em PDFs
  separados).
- Regra de categorização por regex, não só por palavra-chave exata.
- Exportar relatório mensal em PDF (o `README`/skill de PDF já está disponível
  neste ambiente para isso).
