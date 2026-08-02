const fs = require('fs');

let appCode = fs.readFileSync('src/App.tsx', 'utf8');
appCode = appCode.replace(
  /<SubscriptionsAndBillsView\n\s*fixedBills=\{data\.fixedBills\}\n\s*subscriptions=\{data\.subscriptions\}/,
  `<SubscriptionsAndBillsView
            cards={data.creditCards}
            fixedBills={data.fixedBills}
            subscriptions={data.subscriptions}`
);
fs.writeFileSync('src/App.tsx', appCode);

let subCode = fs.readFileSync('src/components/SubscriptionsAndBillsView.tsx', 'utf8');

subCode = subCode.replace(
  "import { FixedBill, SubscriptionItem } from '../types/finance';",
  "import { FixedBill, SubscriptionItem, CreditCard } from '../types/finance';"
);

subCode = subCode.replace(
  /interface SubscriptionsAndBillsViewProps \{\n  fixedBills: FixedBill\[\];\n  subscriptions: SubscriptionItem\[\];/,
  `interface SubscriptionsAndBillsViewProps {
  cards: CreditCard[];
  fixedBills: FixedBill[];
  subscriptions: SubscriptionItem[];`
);

subCode = subCode.replace(
  /export const SubscriptionsAndBillsView: React\.FC<SubscriptionsAndBillsViewProps> = \(\{\n  fixedBills,\n  subscriptions,/,
  `export const SubscriptionsAndBillsView: React.FC<SubscriptionsAndBillsViewProps> = ({
  cards,
  fixedBills,
  subscriptions,`
);

fs.writeFileSync('src/components/SubscriptionsAndBillsView.tsx', subCode);
console.log('Patched subs view props');
