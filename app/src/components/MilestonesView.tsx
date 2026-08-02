import React, { useState } from 'react';
import {
  Award,
  ShieldCheck,
  TrendingUp,
  Sparkles,
  Target,
  Zap,
  Wallet,
  CheckCircle2,
  Flame,
  Star,
  Lock,
  ChevronRight,
  Info,
} from 'lucide-react';
import { CompleteBackupData } from '../types/finance';
import { MilestonesEngine, BadgeMilestone } from '../services/milestonesEngine';

interface MilestonesViewProps {
  data: CompleteBackupData;
}

export const MilestonesView: React.FC<MilestonesViewProps> = ({ data }) => {
  const { badges, levelInfo } = MilestonesEngine.evaluateMilestones(data);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeBadgeTip, setActiveBadgeTip] = useState<BadgeMilestone | null>(null);
  const [celebrationMsg, setCelebrationMsg] = useState<string | null>(null);

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'Award': return Award;
      case 'ShieldCheck': return ShieldCheck;
      case 'TrendingUp': return TrendingUp;
      case 'Sparkles': return Sparkles;
      case 'Target': return Target;
      case 'Zap': return Zap;
      case 'Wallet': return Wallet;
      case 'CheckCircle2': return CheckCircle2;
      case 'Flame': return Flame;
      default: return Star;
    }
  };

  const filteredBadges = selectedCategory === 'all'
    ? badges
    : badges.filter((b) => b.category === selectedCategory);

  const handleCelebrate = (badge: BadgeMilestone) => {
    setActiveBadgeTip(badge);
    if (badge.isUnlocked) {
      setCelebrationMsg(`🎉 Parabéns! Conquista "${badge.title}" desbloqueada! +${badge.rewardXP} XP acumulados.`);
      setTimeout(() => setCelebrationMsg(null), 4000);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Celebration Alert Floating Banner */}
      {celebrationMsg && (
        <div className="p-4 bg-gradient-to-r from-amber-500/20 via-emerald-500/20 to-indigo-500/20 border border-amber-400/50 rounded-2xl text-amber-300 font-bold text-xs flex items-center justify-between shadow-2xl animate-bounce">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
            <span>{celebrationMsg}</span>
          </div>
        </div>
      )}

      {/* Gamified Level Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 border border-indigo-500/30 p-6 rounded-3xl shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-indigo-600 border border-amber-400/40 flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
              <Award className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  NÍVEL {levelInfo.level}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {levelInfo.unlockedBadgesCount} de {levelInfo.totalBadgesCount} Conquistas
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-white mt-0.5">{levelInfo.title}</h2>
            </div>
          </div>

          <div className="text-left sm:text-right bg-slate-950/80 p-3 rounded-2xl border border-slate-800 shrink-0">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Pontuação XP</span>
            <span className="text-xl font-extrabold text-emerald-400">{levelInfo.currentXP} <span className="text-xs text-slate-400 font-normal">/ {levelInfo.nextLevelXP} XP</span></span>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400 font-semibold">Progresso para o Nível {levelInfo.level + 1}</span>
            <span className="text-indigo-400 font-bold">{levelInfo.progressPercent}%</span>
          </div>
          <div className="w-full h-3 bg-slate-950 border border-slate-800 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-indigo-500 rounded-full transition-all duration-500 shadow-md"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 text-xs">
        {[
          { id: 'all', label: 'Todas as Conquistas' },
          { id: 'investments', label: 'Investimentos' },
          { id: 'savings', label: 'Poupança & Reserva' },
          { id: 'networth', label: 'Patrimônio' },
          { id: 'habits', label: 'Hábitos & Registro' },
          { id: 'goals', label: 'Metas' },
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-2 rounded-xl whitespace-nowrap font-bold transition-all ${
              selectedCategory === cat.id
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBadges.map((badge) => {
          const Icon = getIconComponent(badge.iconName);
          const percent = Math.min(100, Math.round((badge.currentProgress / badge.requiredProgress) * 100));

          return (
            <div
              key={badge.id}
              onClick={() => handleCelebrate(badge)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer space-y-3 relative overflow-hidden group ${
                badge.isUnlocked
                  ? 'bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-emerald-500/40 shadow-lg hover:border-emerald-400'
                  : 'bg-slate-900/60 border-slate-800 opacity-80 hover:opacity-100'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-md shrink-0 transition-transform group-hover:scale-105 ${
                      badge.isUnlocked
                        ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
                        : 'bg-slate-800 text-slate-500 border border-slate-700'
                    }`}
                  >
                    {badge.isUnlocked ? <Icon className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-xs leading-snug">{badge.title}</h3>
                    <span className="text-[10px] text-indigo-300 font-semibold">+ {badge.rewardXP} XP</span>
                  </div>
                </div>

                {badge.isUnlocked ? (
                  <span className="px-2 py-0.5 text-[9px] font-extrabold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                    Conquistado
                  </span>
                ) : (
                  <span className="px-2 py-0.5 text-[9px] font-extrabold rounded-full bg-slate-800 text-slate-400 border border-slate-700 shrink-0">
                    {percent}%
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">{badge.description}</p>

              {/* Progress Bar inside Card */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>
                    {badge.unit === 'R$'
                      ? `R$ ${badge.currentProgress.toLocaleString('pt-BR')}`
                      : `${badge.currentProgress} ${badge.unit}`}{' '}
                    / {badge.unit === 'R$' ? `R$ ${badge.requiredProgress.toLocaleString('pt-BR')}` : `${badge.requiredProgress} ${badge.unit}`}
                  </span>
                  <span>{percent}%</span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      badge.isUnlocked ? 'bg-emerald-500' : 'bg-indigo-500/60'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>

              {/* Tip box on hover/active */}
              <div className="pt-2 border-t border-slate-800/80 text-[10px] text-slate-400 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="truncate">{badge.tipText}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Badge Modal Tip Detail */}
      {activeBadgeTip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-slate-100">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold ${
                  activeBadgeTip.isUnlocked
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-indigo-400 font-bold block uppercase tracking-wider">
                  Detalhes da Conquista (+{activeBadgeTip.rewardXP} XP)
                </span>
                <h3 className="text-base font-extrabold text-white">{activeBadgeTip.title}</h3>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{activeBadgeTip.description}</p>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1 text-xs">
              <span className="font-bold text-emerald-400 text-[11px] block">Dica de Educação Financeira:</span>
              <p className="text-slate-400 text-xs">{activeBadgeTip.tipText}</p>
            </div>

            <button
              onClick={() => setActiveBadgeTip(null)}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
