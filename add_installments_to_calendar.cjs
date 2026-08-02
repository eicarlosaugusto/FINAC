const fs = require('fs');

let appCode = fs.readFileSync('src/App.tsx', 'utf8');
appCode = appCode.replace(
  '<CalendarView\n            fixedBills={data.fixedBills}\n            cards={data.creditCards}\n            transactions={data.transactions}\n          />',
  '<CalendarView\n            fixedBills={data.fixedBills}\n            cards={data.creditCards}\n            transactions={data.transactions}\n            installments={data.installments}\n          />'
);
fs.writeFileSync('src/App.tsx', appCode);

let calCode = fs.readFileSync('src/components/CalendarView.tsx', 'utf8');

calCode = calCode.replace(
  "import { FixedBill, CreditCard, Transaction } from '../types/finance';",
  "import { FixedBill, CreditCard, Transaction, InstallmentPurchase } from '../types/finance';"
);

calCode = calCode.replace(
  /interface CalendarViewProps \{\n  fixedBills: FixedBill\[\];\n  cards: CreditCard\[\];\n  transactions: Transaction\[\];\n  salaryDay\?: number;\n\}/,
  `interface CalendarViewProps {
  fixedBills: FixedBill[];
  cards: CreditCard[];
  transactions: Transaction[];
  installments?: InstallmentPurchase[];
  salaryDay?: number;
}`
);

calCode = calCode.replace(
  /export const CalendarView: React\.FC<CalendarViewProps> = \(\{\n  fixedBills,\n  cards,\n  transactions,\n  salaryDay = 1,\n\}\) => \{/,
  `export const CalendarView: React.FC<CalendarViewProps> = ({
  fixedBills,
  cards,
  transactions,
  installments = [],
  salaryDay = 1,
}) => {`
);

calCode = calCode.replace(
  /const invoiceAmount = c\.nextMonthTotal \|\| calculatedInvoice;/,
  `
        // Calculate installments due in this month
        let installmentsTotal = 0;
        installments.forEach(inst => {
          if (inst.cardId === c.id) {
            // Very simplified: if the installment started before or during this month, and hasn't finished
            const startDate = new Date(inst.startDate);
            const instMonthDiff = (currentYear - startDate.getFullYear()) * 12 + (currentMonth - startDate.getMonth());
            // If the invoice closing is later than the start date, and we are within the total installments
            if (instMonthDiff >= 0 && instMonthDiff < inst.totalInstallments) {
              installmentsTotal += inst.installmentValue;
            }
          }
        });
        
        // Either use nextMonthTotal if it's the exact CURRENT month and it has been updated, 
        // OR calculate it dynamically (transactions + installments)
        // Since nextMonthTotal is just a snapshot, dynamically calculating is usually better 
        // to reflect newly added manual transactions.
        const invoiceAmount = calculatedInvoice + installmentsTotal;`
);

fs.writeFileSync('src/components/CalendarView.tsx', calCode);
console.log('Added installments to calendar');
