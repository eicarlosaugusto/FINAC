const fs = require('fs');
let content = fs.readFileSync('src/components/DashboardView.tsx', 'utf8');

// Find the start of the Welcome Banner
const startMarker = '{/* Welcome Banner & Quick AI Assistant Prompt */}';
const endMarker = '{/* Gamification / Milestones Level Banner */}';

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
  console.log('Markers not found!');
  process.exit(1);
}

const newHeroSection = `
      {/* Advanced Hero Section: Score & Free Balance (Above the Fold) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 1. Saldo Livre & Ações Rápidas (Main Focus) */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden group border-slate-700/50">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none transition-opacity group-hover:bg-emerald-500/20" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                Livre para Gastos
              </span>
              <span className="text-xs text-slate-400 font-medium tracking-wide">
                MÊS ATUAL
              </span>
            </div>
            
            <div 
              className="cursor-pointer"
              onClick={() => {
                setBankBalanceInput(bankAccountAsset ? String(bankAccountAsset.value) : '');
                setCashBalanceInput(cashAsset ? String(cashAsset.value) : '');
                setIsEditBankModalOpen(true);
              }}
              title="Editar saldos em conta ou espécie"
            >
              <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-white via-emerald-100 to-emerald-400 tracking-tight leading-none mb-2 hover:scale-[1.01] transition-transform origin-left">
                R$ {summary.cashBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </h1>
              <p className="text-sm text-emerald-400/80 font-medium flex items-center gap-1.5">
                <Edit3 className="w-4 h-4" /> Clique para atualizar saldos ou importar extrato
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 sm:flex sm:flex-row gap-3">
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 backdrop-blur-sm">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block mb-1">Total Consolidado</span>
                <span className="text-lg font-bold text-white">R$ {summary.availableBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 backdrop-blur-sm">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block mb-1">Gasto no Mês</span>
                <span className="text-lg font-bold text-rose-400">R$ {summary.currentExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Health Score & IA Diagnostics */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between border-slate-700/50 relative overflow-hidden group">
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-indigo-500/10 to-transparent pointer-events-none" />
          
          <div className="relative z-10 flex flex-col h-full">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-indigo-400" /> Saúde Financeira
              </span>
              <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                IA SCORE
              </span>
            </div>
            
            <div className="flex-1 flex flex-col justify-center items-center py-4">
              <div className="relative flex items-center justify-center">
                {/* Score Circle (Simplified CSS implementation) */}
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle cx="64" cy="64" r="56" className="stroke-slate-800" strokeWidth="8" fill="none" />
                  <circle cx="64" cy="64" r="56" className="stroke-indigo-500 transition-all duration-1000 ease-out" strokeWidth="8" fill="none" strokeDasharray="351.85" strokeDashoffset={351.85 - (351.85 * scoreBreakdown.score) / 100} strokeLinecap="round" />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-4xl font-black text-white tracking-tighter">{scoreBreakdown.score}</span>
                  <span className="text-[10px] font-bold text-indigo-400 tracking-wider">/ 100</span>
                </div>
              </div>
              <h3 className="text-lg font-bold text-white mt-4">{scoreBreakdown.levelLabel}</h3>
            </div>
            
            <button 
              onClick={() => setActiveTab('health')}
              className="w-full mt-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-[0_0_15px_rgba(79,70,229,0.3)] transition-all flex items-center justify-center gap-2"
            >
              <Bot className="w-4 h-4" />
              <span>Ver Diagnóstico & Plano</span>
            </button>
          </div>
        </div>

      </div>

`;

const before = content.substring(0, startIndex);
const after = content.substring(endIndex);

fs.writeFileSync('src/components/DashboardView.tsx', before + newHeroSection + after);
console.log('Dashboard patched successfully.');
