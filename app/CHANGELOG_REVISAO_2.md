# Revisão 2 — Correção da causa raiz dos bugs reportados

Você marcou os 4 sintomas ao rodar o app: saldos que não batem entre telas,
dados que somem, OCR falhando e telas travando/em branco. Esta rodada focou
em achar e corrigir a **causa raiz** de cada um — não sintomas isolados.

## 0. Limpeza
Removidos 41 scripts `patch_*.cjs` / `fix_*.cjs` / `.js` soltos na raiz do
projeto. Eram scripts de edição usados em sessões anteriores de IA para
aplicar find-and-replace no código; já tinham sido aplicados e não fazem
parte do app (nada os importa). Zero risco em remover.

## 1. "Dados somem" + "saldos não batem" — causa raiz encontrada

**`src/App.tsx` tinha uma race condition clássica de "stale closure".**
Quase todos os ~30 handlers (`handleAddTransaction`, `handleUpdateCard`,
`handleToggleBillPaid` etc.) liam a variável `data` diretamente do
componente:

```ts
const updatedData = { ...data, transactions: [...] }; // `data` é a versão
setData(updatedData);                                  // "congelada" no
await StorageService.saveAllData(updatedData);          // momento do render
```

Se dois handlers rodassem em sequência rápida — muito comum aqui, já que o
app dispara `alert()`/`setTimeout` no meio de importações OCR, atualizações
de cartão em cascata (parcela → limite do cartão) e afins — o segundo lia
uma foto antiga de `data` e **sobrescrevia silenciosamente** a alteração do
primeiro, tanto na tela quanto no que era salvo. Isso explica tanto "dados
que somem" quanto "valores que ficam errados depois de salvar".

**Correção:** todo handler agora passa por uma única função central,
`updateData(prev => ...)`, que usa a forma funcional do `setState` do React
— cada atualização sempre parte do estado mais atual, nunca de uma cópia
desatualizada. Só essa mudança elimina a classe inteira desse bug.

Bônus encontrado na mesma varredura: `handleRestoreData` (usado ao restaurar
um backup) **nunca persistia** os dados restaurados — funcionava na tela,
mas ao atualizar a página voltava tudo ao estado anterior. Corrigido.

## 2. "Saldos não batem entre telas" — segunda causa raiz

Em `financialEngine.ts`, o "Saldo Livre" (`availableBalance`) era calculado
como:

```
saldo das contas líquidas + (receitas do mês - despesas do mês)
```

Isso soma duas vezes o mesmo dinheiro sempre que uma transação já estava
refletida no saldo da conta (por exemplo, depois de sincronizar um extrato
via OCR). Corrigido para usar apenas o saldo das contas líquidas — a fonte
única e mais confiável de "quanto dinheiro existe agora".

Além disso, `FinancialHealthView.tsx` tinha uma **segunda cópia
independente** dessa mesma fórmula (duplicada, não reaproveitada do
`financialEngine`), então mesmo corrigindo uma, a outra tela continuaria
mostrando um número diferente. Agora ambas as telas usam exatamente o mesmo
cálculo, de um único lugar.

## 3. "Dados somem" — segunda causa raiz (armazenamento)

Em `storage.ts`:
- A escrita no IndexedDB nunca era aguardada nem tinha tratamento de erro —
  se a transação falhasse (modo anônimo, quota do navegador, Safari com
  IndexedDB restrito), o app seguia como se tivesse salvo normalmente.
  Agora a função aguarda `tx.oncomplete`/`tx.onerror` de verdade e retorna
  se o salvamento funcionou ou não.
- A leitura sempre confiava cegamente no IndexedDB primeiro. Se uma escrita
  anterior tivesse falhado só num dos dois storages (IndexedDB ou
  LocalStorage), a leitura seguinte podia devolver a versão desatualizada.
  Agora compara a data de exportação dos dois e usa o mais recente.
- Adicionado um indicador visual discreto (canto inferior direito) que
  mostra "Salvando...", "Salvo" ou avisa claramente quando o salvamento
  falhou — antes não havia nenhum feedback, e a perda só era percebida ao
  recarregar a página.

## 4. "Telas travam / ficam em branco"

Sem nenhum Error Boundary, um erro de renderização em qualquer aba (ex: um
valor inesperado vindo de um backup antigo) derrubava o **app inteiro**
para uma tela branca. Adicionado `ErrorBoundary` envolvendo a área de
conteúdo: agora, se uma aba especifica quebrar, só ela mostra um aviso de
erro com botão de "tentar novamente" — navegação, dados e as outras abas
continuam funcionando normalmente.

## 5. OCR de fatura/extrato

O motor de OCR (`server.ts` + Gemini) depende de uma `GEMINI_API_KEY`
configurada em `.env.local` — sem ela, a leitura falha silenciosamente ou
retorna erro de autenticação. Confirme se a chave está configurada
(`.env.example` mostra o formato esperado). A lógica de reconciliação,
detecção de duplicatas e edição inline dos itens extraídos já tinha sido
implementada numa rodada anterior (ver `CHANGELOG_REVISAO.md`) — não foi
mexida nesta rodada. Se depois de confirmar a chave o problema persistir,
me diga o erro exato que aparece para eu investigar essa parte
especificamente.

## O que não deu pra verificar aqui
Este ambiente não tem acesso à rede, então não rodei `npm install` nem
`npm run dev`/`build` para testar de ponta a ponta. Validei a sintaxe de
todos os arquivos alterados com o compilador TypeScript (sem checagem de
tipos completa, que exigiria os pacotes instalados) e não há erros de
sintaxe. **Recomendo fortemente rodar `npm install && npm run dev` antes de
publicar**, e me avisar se algo quebrar — normalmente é rápido de
localizar com a mensagem de erro exata.

## Próxima rodada (não feito ainda, me diga se quer que eu continue)
- Limpeza mais profunda de código duplicado dentro dos componentes de view
  (vários têm lógica de cálculo repetida que poderia usar o
  `financialEngine` central, como o caso do item 2 acima).
- Passe de design/consistência visual entre as 15+ telas.
- Revisão dedicada do fluxo de OCR/parsing se o problema não for a chave de
  API.
