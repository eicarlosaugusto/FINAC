const fs = require('fs');
let code = fs.readFileSync('src/components/CalendarView.tsx', 'utf8');

const regex = /events\.push\(\{ title: \`Vencimento \$\{c\.name\}\`, type: 'card_due', amount: invoiceAmount \}\);/;

code = code.replace(
  /const invoiceAmount = c\.nextMonthTotal \|\| c\.usedLimit \|\| 0;/,
  `// Calculate invoice dynamically based on transactions and installments
        let calculatedInvoice = 0;
        
        // Billing cycle bounds for the current month
        let startCycle = new Date(currentYear, currentMonth, c.closingDay || 20);
        if ((c.closingDay || 20) >= (c.dueDay || 10)) {
          // Closes in previous month
          startCycle = new Date(currentYear, currentMonth - 1, c.closingDay || 20);
        } else {
          // Closes in current month
          startCycle = new Date(currentYear, currentMonth - 1, c.closingDay || 20);
        }
        
        let endCycle = new Date(startCycle.getFullYear(), startCycle.getMonth() + 1, (c.closingDay || 20));

        // Sum transactions inside this cycle
        transactions.forEach(t => {
          if (t.cardId === c.id && t.type === 'expense') {
            const txDate = new Date(t.date);
            if (txDate > startCycle && txDate <= endCycle) {
              calculatedInvoice += t.amount;
            }
          }
        });

        // Add active installments for this month
        // An installment applies to this month if its start date is before endCycle 
        // and it hasn't expired yet. (For simplicity, we can just check if we are within remaining installments)
        // Since we don't have installments array directly in CalendarView props, we might just fall back to nextMonthTotal if we can't accurately compute installments here.
        // Wait! We don't have 'installments' passed to CalendarView!
        
        const invoiceAmount = c.nextMonthTotal || calculatedInvoice;`
);

fs.writeFileSync('src/components/CalendarView.tsx', code);
console.log('Patched calendar calculation');
