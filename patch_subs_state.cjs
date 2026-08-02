const fs = require('fs');

let code = fs.readFileSync('src/components/SubscriptionsAndBillsView.tsx', 'utf8');

// Add new state variables
code = code.replace(
  "const [newCategory, setNewCategory] = useState('Moradia');",
  "const [newCategory, setNewCategory] = useState('Moradia');\n  const [newLinkedCardId, setNewLinkedCardId] = useState('');"
);

code = code.replace(
  "const [subCategory, setSubCategory] = useState('Assinaturas');",
  "const [subCategory, setSubCategory] = useState('Assinaturas');\n  const [subLinkedCardId, setSubLinkedCardId] = useState('');"
);

// handleCreateBill
code = code.replace(
  "dueDateDay: parseInt(newDueDate) || 10,\n      category: newCategory,\n      isPaid: false,\n    };",
  "dueDateDay: parseInt(newDueDate) || 10,\n      category: newCategory,\n      isPaid: false,\n      linkedCardId: newLinkedCardId || undefined,\n    };"
);

// handleCreateSub
code = code.replace(
  "category: subCategory,\n      active: true,\n    };",
  "category: subCategory,\n      active: true,\n      linkedCardId: subLinkedCardId || undefined,\n    };"
);

fs.writeFileSync('src/components/SubscriptionsAndBillsView.tsx', code);
console.log('Patched subs state');
