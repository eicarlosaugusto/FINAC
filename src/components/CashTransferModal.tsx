import React, { useState } from 'react';
import { X, ArrowLeftRight, Landmark, Wallet, Check, DollarSign, ArrowDown, ArrowUp } from 'lucide-react';
import { Asset, Transaction } from '../types/finance';

interface CashTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  assets: Asset[];
  onExecuteTransfer: (fromAssetId: string, toAssetId: string, amount: number, notes?: string) => void;
  onUpdateAssetValue?: (assetId: string, newValue: number) => void;
}

export const CashTransferModal: React.FC<CashTransferModalProps> = ({
  isOpen,
  onClose,
  assets,
  onExecuteTransfer,
  onUpdateAssetValue,
}) => {
  const [transferType, setTransferType] = useState<'withdraw' | 'deposit' | 'adjust'>('withdraw');
  const [amount, setAmount] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const bankAccounts = assets.filter(
    (a) => a.category === 'Conta Corrente' || a.category === 'Conta Digital'
  );

  const dineroVivoAsset = assets.find(
    (a) => a.category === 'Dinheiro' || a.name.toLowerCase().includes('dinheiro') || a.name.toLowerCase().includes('espécie')
  ) || assets[0];

  const [selectedBankId, setSelectedBankId] = useState<string>(bankAccounts[0]?.id || '');
  const [adjustAssetId, setAdjustAssetId] = useState<string>(dineroVivoAsset?.id || '');
  const [adjustValue, setAdjustValue] = useState<string>('');

  if (!isOpen) return null;

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount.replace(',', '.')) || 0;
    if (val <= 0) return;

    if (transferType === 'withdraw') {
      // From Bank Account -> Dinheiro Vivo
      if (!selectedBankId || !dineroVivoAsset) return;
      onExecuteTransfer(
        selectedBankId,
        dineroVivoAsset.id,
        val,
        notes || `Saque do Banco para Dinheiro Vivo (R$ ${val.toFixed(2)})`
      );
    } else if (transferType === 'deposit') {
      // From Dinheiro Vivo -> Bank Account
      if (!selectedBankId || !dineroVivoAsset) return;
      onExecuteTransfer(
        dineroVivoAsset.id,
        selectedBankId,
        val,
        notes || `Depósito de Dinheiro Vivo na Conta Bancária (R$ ${val.toFixed(2)})`
      );
    } else if (transferType === 'adjust') {
      // Direct Adjustment
      const newVal = parseFloat(adjustValue.replace(',', '.')) || 0;
      if (onUpdateAssetValue && adjustAssetId) {
        onUpdateAssetValue(adjustAssetId, newVal);
      }
    }

    setAmount('');
    setNotes('');
    onClose();
  };

  const selectedBank = bankAccounts.find((b) => b.id === selectedBankId) || bankAccounts[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30 flex items-center justify-center shrink-0">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Movimentação e Gestão de Caixa</h3>
            <p className="text-xs text-slate-400">
              Gerencie a separação entre Conta Bancária (Itaú/Digital) e Dinheiro Vivo
            </p>
          </div>
        </div>

        {/* Current Balances Header Badges */}
        <div className="grid grid-cols-2 gap-3 p-3 bg-slate-950 border border-slate-800 rounded-xl">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold uppercase text-indigo-400 flex items-center gap-1">
              <Landmark className="w-3 h-3" />
              {selectedBank?.name || 'Conta Bancária'}
            </span>
            <div className="text-sm font-extrabold text-white">
              R$ {(selectedBank?.value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="space-y-0.5 border-l border-slate-800 pl-3">
            <span className="text-[10px] font-bold uppercase text-emerald-400 flex items-center gap-1">
              <Wallet className="w-3 h-3" />
              Dinheiro Vivo
            </span>
            <div className="text-sm font-extrabold text-white">
              R$ {(dineroVivoAsset?.value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTransferType('withdraw')}
            className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
              transferType === 'withdraw'
                ? 'bg-amber-600 text-white font-bold shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowDown className="w-3.5 h-3.5" />
            <span>Saque</span>
          </button>

          <button
            type="button"
            onClick={() => setTransferType('deposit')}
            className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
              transferType === 'deposit'
                ? 'bg-emerald-600 text-white font-bold shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>Depósito</span>
          </button>

          <button
            type="button"
            onClick={() => setTransferType('adjust')}
            className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
              transferType === 'adjust'
                ? 'bg-indigo-600 text-white font-bold shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Ajuste</span>
          </button>
        </div>

        <form onSubmit={handleTransferSubmit} className="space-y-3 text-xs pt-1">
          {transferType !== 'adjust' ? (
            <>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Selecione a Conta Bancária
                </label>
                <select
                  value={selectedBankId}
                  onChange={(e) => setSelectedBankId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-medium focus:outline-none focus:border-indigo-500"
                >
                  {bankAccounts.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} (Saldo: R$ {b.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  {transferType === 'withdraw'
                    ? 'Valor a sacar da conta para o Dinheiro Vivo (R$)'
                    : 'Valor a depositar do Dinheiro Vivo na conta (R$)'}
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full text-lg font-bold px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  autoFocus
                />
              </div>

              <div className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-[11px] text-slate-400">
                {transferType === 'withdraw' ? (
                  <p>
                    💡 O valor digitado será <strong>descontado da conta {selectedBank?.name}</strong> e{' '}
                    <strong>acrescentado ao seu saldo de Dinheiro Vivo</strong>. O extrato do banco não
                    interferirá no seu dinheiro vivo.
                  </p>
                ) : (
                  <p>
                    💡 O valor digitado será <strong>descontado do Dinheiro Vivo</strong> e{' '}
                    <strong>depositado na conta {selectedBank?.name}</strong>.
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Selecione a Conta para Ajuste Direto
                </label>
                <select
                  value={adjustAssetId}
                  onChange={(e) => {
                    setAdjustAssetId(e.target.value);
                    const target = assets.find((a) => a.id === e.target.value);
                    if (target) setAdjustValue(target.value.toString());
                  }}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-medium focus:outline-none focus:border-indigo-500"
                >
                  {assets
                    .filter((a) => a.category === 'Conta Corrente' || a.category === 'Conta Digital' || a.category === 'Dinheiro')
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} (Atual: R$ {a.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Novo Saldo Real Corrigido (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0,00"
                  value={adjustValue}
                  onChange={(e) => setAdjustValue(e.target.value)}
                  className="w-full text-lg font-bold px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  autoFocus
                />
              </div>
            </>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>Confirmar Movimentação</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
