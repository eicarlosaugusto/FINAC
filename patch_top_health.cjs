const fs = require('fs');
let code = fs.readFileSync('src/components/FinancialHealthView.tsx', 'utf8');

code = code.replace(
  '<div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-md space-y-1">',
  `<div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-md space-y-1 cursor-pointer hover:border-emerald-500/50 hover:bg-slate-800/80 transition-all" onClick={() => onNavigateTab('dashboard')}>`
);

code = code.replace(
  '<div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-md space-y-1">',
  `<div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-md space-y-1 cursor-pointer hover:border-emerald-500/50 hover:bg-slate-800/80 transition-all" onClick={() => onNavigateTab('transactions')}>`
);

code = code.replace(
  '<div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-md space-y-1">',
  `<div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-md space-y-1 cursor-pointer hover:border-teal-500/50 hover:bg-slate-800/80 transition-all" onClick={() => onNavigateTab('networth')}>`
);

code = code.replace(
  '<div className="bg-slate-900 border border-indigo-500/30 p-4 rounded-xl shadow-md space-y-1 bg-indigo-950/20">',
  `<div className="bg-slate-900 border border-indigo-500/30 p-4 rounded-xl shadow-md space-y-1 bg-indigo-950/20 cursor-pointer hover:border-indigo-400/80 hover:bg-indigo-900/40 transition-all" onClick={() => onNavigateTab('investments')}>`
);

fs.writeFileSync('src/components/FinancialHealthView.tsx', code);
console.log('Patched top health indicators');
