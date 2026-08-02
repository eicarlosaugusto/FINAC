import React, { useState } from 'react';
import { Download, Upload, Shield, Check, Lock, AlertCircle, RefreshCw, RotateCcw, Sparkles, FileText, Award, Printer, ChevronRight } from 'lucide-react';
import { CompleteBackupData } from '../types/finance';
import { StorageService } from '../services/storage';
import { MilestonesEngine } from '../services/milestonesEngine';
import { FinancialEngine } from '../services/financialEngine';

interface BackupAndSettingsViewProps {
  data: CompleteBackupData;
  onRestoreData: (newData: CompleteBackupData) => void;
  onUpdateSettings: (newSettings: CompleteBackupData['settings']) => void;
  onOpenOnboardingWizard?: () => void;
}

export const BackupAndSettingsView: React.FC<BackupAndSettingsViewProps> = ({
  data,
  onRestoreData,
  onUpdateSettings,
  onOpenOnboardingWizard,
}) => {
  const [pin, setPin] = useState(data.settings.pin || '');
  const [usePin, setUsePin] = useState(data.settings.isPinEnabled || false);
  const [currency, setCurrency] = useState(data.settings.currency || 'BRL');
  const [isSuccessMsg, setIsSuccessMsg] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);

  const { badges, levelInfo } = MilestonesEngine.evaluateMilestones(data);
  const summary = FinancialEngine.computeSummary(data);

  const handleDownloadBackup = () => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_financeiro_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string;
        const parsedData = JSON.parse(content) as CompleteBackupData;

        if (!parsedData.transactions || !Array.isArray(parsedData.transactions)) {
          throw new Error('Formato de arquivo de backup inválido.');
        }

        await StorageService.saveAllData(parsedData);
        onRestoreData(parsedData);
        setIsSuccessMsg(true);
        setImportError(null);
      } catch (err: any) {
        setImportError(err.message || 'Erro ao carregar o arquivo de backup.');
      }
    };
    reader.readAsText(file);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = {
      ...data.settings,
      pin: pin,
      isPinEnabled: usePin,
      currency: currency,
    };
    onUpdateSettings(updated);
    setIsSuccessMsg(true);
    setTimeout(() => setIsSuccessMsg(false), 3000);
  };

  const handlePrintReport = () => {
    window.print();
  };

  const handleResetApp = async () => {
    if (window.confirm('Deseja zerar o sistema e iniciar a configuração guiada com o Assistente de IA?')) {
      if (onOpenOnboardingWizard) {
        onOpenOnboardingWizard();
      }
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
        <h2 className="text-lg font-bold text-white">Configurações, Segurança & Backup</h2>
        <p className="text-xs text-slate-400">
          Exporte e importe o arquivo de backup completo (.json), configure sua senha e recomece do zero quando quiser
        </p>
      </div>

      {/* Onboarding / Reset Section */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border border-indigo-500/30 rounded-2xl p-6 shadow-lg space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <h3 className="text-base font-bold text-white">Zerar Sistema & Diagnóstico Inicial com IA</h3>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Zere os dados para recalibrar seu orçamento do zero. O Assistente de IA entenderá sua renda, vale alimentação (com queda no último dia do mês), regras especiais (ex: Tia Carmen) e contas fixas para gerar um entendimento claro e automático de todas as suas despesas.
        </p>
        <button
          onClick={handleResetApp}
          className="py-3 px-5 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-xl transition-all flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Zerar Dados & Iniciar Configuração Guiada com IA</span>
        </button>
      </div>

      {/* Backup Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
        <h3 className="text-base font-bold text-white">Backup e Restauração de Dados</h3>
        <p className="text-xs text-slate-400">
          Seus dados estão armazenados localmente e com total privacidade no seu navegador.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Download Backup */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Download className="w-5 h-5 text-indigo-400" />
                <h4 className="text-xs font-bold text-white">Baixar Arquivo de Backup</h4>
              </div>
              <p className="text-[11px] text-slate-400">
                Gere um arquivo `.json` completo com todas as suas despesas, cartões, investimentos e metas para guardar com segurança.
              </p>
            </div>

            <button
              onClick={handleDownloadBackup}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Baixar Backup Agora</span>
            </button>
          </div>

          {/* Import Backup */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Upload className="w-5 h-5 text-emerald-400" />
                <h4 className="text-xs font-bold text-white">Restaurar / Subir Backup</h4>
              </div>
              <p className="text-[11px] text-slate-400">
                Selecione um arquivo de backup previamente baixado para restaurar todo o seu histórico no aplicativo.
              </p>
            </div>

            <div>
              <input
                type="file"
                accept=".json"
                id="backupFileInput"
                className="hidden"
                onChange={handleImportFile}
              />
              <label
                htmlFor="backupFileInput"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Subir Arquivo de Backup</span>
              </label>
            </div>
          </div>
        </div>

        {isSuccessMsg && (
          <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>Dados de backup processados e salvos com sucesso!</span>
          </div>
        )}

        {importError && (
          <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{importError}</span>
          </div>
        )}
      </div>

      {/* Report Generator Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Relatório Executivo em PDF</h3>
              <p className="text-xs text-slate-400">
                Gere um relatório completo da sua saúde financeira para salvar em PDF ou imprimir
              </p>
            </div>
          </div>
          <button
            onClick={handlePrintReport}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Gerar / Imprimir Relatório</span>
          </button>
        </div>

        <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px]">SALDO OPERACIONAL</span>
            <span className="text-white font-bold">R$ {summary.availableBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px]">TOTAL INVESTIDO</span>
            <span className="text-emerald-400 font-bold">R$ {summary.totalInvested.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px]">PATRIMÔNIO LÍQUIDO</span>
            <span className="text-indigo-400 font-bold">R$ {summary.totalNetWorth.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px]">LANÇAMENTOS TOTAL</span>
            <span className="text-white font-bold">{data.transactions.length} registros</span>
          </div>
        </div>
      </div>

      {/* Gamification Badges Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Conquistas & Badges (Gamificação)</h3>
              <p className="text-xs text-slate-400">
                Acompanhe o nível da sua inteligência financeira e conquistas desbloqueadas
              </p>
            </div>
          </div>
          <span className="px-3 py-1 bg-amber-500/20 text-amber-300 font-extrabold text-xs rounded-full border border-amber-500/30">
            Nível {levelInfo.level}: {levelInfo.title}
          </span>
        </div>

        {/* Level Progress Bar */}
        <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-300">XP Atual: {levelInfo.currentXP} XP</span>
            <span className="text-amber-400">Próximo Nível: {levelInfo.nextLevelXP} XP</span>
          </div>
          <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`p-3.5 rounded-xl border flex items-start gap-3 transition-all ${badge.isUnlocked ? 'bg-slate-950 border-amber-500/30 shadow-md shadow-amber-500/5' : 'bg-slate-950/40 border-slate-800/60 opacity-60'}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 font-bold ${badge.isUnlocked ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-600'}`}>
                <Award className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-bold text-white">{badge.title}</h4>
                  {badge.isUnlocked && (
                    <span className="text-[9px] font-extrabold text-emerald-400 uppercase">✓ Liberado</span>
                  )}
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">{badge.description}</p>
                <div className="text-[10px] font-semibold text-amber-400/90 pt-1">
                  +{badge.rewardXP} XP • Progresso: {badge.currentProgress}/{badge.requiredProgress} {badge.unit}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
        <h3 className="text-base font-bold text-white">Segurança e Proteção por PIN</h3>

        <form onSubmit={handleSaveSettings} className="space-y-4 text-xs max-w-md">
          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
            <div>
              <span className="font-bold text-white block">Ativar Proteção por PIN</span>
              <span className="text-[11px] text-slate-400">Exige senha de 4 dígitos ao abrir o aplicativo</span>
            </div>
            <input
              type="checkbox"
              checked={usePin}
              onChange={(e) => setUsePin(e.target.checked)}
              className="w-5 h-5 rounded text-indigo-600"
            />
          </div>

          {usePin && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">PIN de 4 dígitos</label>
              <input
                type="password"
                maxLength={4}
                placeholder="1234"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
              />
            </div>
          )}

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Moeda Padrão</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
            >
              <option value="BRL">Real Brasileiro (R$)</option>
              <option value="USD">Dólar Americano ($)</option>
              <option value="EUR">Euro (€)</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl"
          >
            Salvar Preferências
          </button>
        </form>
      </div>
    </div>
  );
};

