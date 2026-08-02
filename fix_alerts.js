const fs = require('fs');
let code = fs.readFileSync('src/components/InternalAlertsCenter.tsx', 'utf8');

code = code.replace(
  '<div className="absolute right-0 mt-3 w-80 sm:w-96 glass-card rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 border-slate-700/50">',
  '<div className="fixed sm:absolute top-16 sm:top-auto right-4 sm:right-0 left-4 sm:left-auto mt-0 sm:mt-3 sm:w-96 glass-card rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 border-slate-700/50 max-h-[80vh] flex flex-col">'
);
fs.writeFileSync('src/components/InternalAlertsCenter.tsx', code);
