const fs = require('fs');

let ccCode = fs.readFileSync('src/components/CreditCardsView.tsx', 'utf8');

ccCode = ccCode.replace(
  "import { CreditCard, InstallmentPurchase, Transaction } from '../types/finance';",
  "import { CreditCard, InstallmentPurchase, Transaction, FixedBill, SubscriptionItem } from '../types/finance';"
);

ccCode = ccCode.replace(
  /interface CreditCardsViewProps \{\n  cards: CreditCard\[\];\n  installments: InstallmentPurchase\[\];\n  transactions: Transaction\[\];/,
  `interface CreditCardsViewProps {
  cards: CreditCard[];
  installments: InstallmentPurchase[];
  transactions: Transaction[];
  fixedBills: FixedBill[];
  subscriptions: SubscriptionItem[];`
);

ccCode = ccCode.replace(
  /export const CreditCardsView: React\.FC<CreditCardsViewProps> = \(\{\n  cards,\n  installments,\n  transactions,/,
  `export const CreditCardsView: React.FC<CreditCardsViewProps> = ({
  cards,
  installments,
  transactions,
  fixedBills,
  subscriptions,`
);

fs.writeFileSync('src/components/CreditCardsView.tsx', ccCode);

let appCode = fs.readFileSync('src/App.tsx', 'utf8');

appCode = appCode.replace(
  /<CreditCardsView\n\s*cards=\{data\.creditCards\}\n\s*installments=\{data\.installments\}\n\s*transactions=\{data\.transactions\}/,
  `<CreditCardsView
            cards={data.creditCards}
            installments={data.installments}
            transactions={data.transactions}
            fixedBills={data.fixedBills}
            subscriptions={data.subscriptions}`
);

fs.writeFileSync('src/App.tsx', appCode);

console.log('Fixed cc props');
