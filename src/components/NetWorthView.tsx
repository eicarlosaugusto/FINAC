import React, { useState } from 'react';
import { Landmark, Plus, Car, Home, Wallet, ArrowLeftRight, Trash2, Edit3, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Asset, AssetCategory } from '../types/finance';
import { CashTransferModal } from './CashTransferModal';

interface NetWorthViewProps {
  assets: Asset[];
  totalInvestments: number;
  onAddAsset: (asset: Asset) => void;
  onUpdateAsset?: (asset: Asset) => void;
  onDeleteAsset?: (assetId: string) => void;
  onExecuteCashTransfer?: (fromAssetId: string, toAssetId: string, amount: number) => void;
  onUpdateAssetValue?: (assetId: string, newValue: number) => void;
}

export const NetWorthView: React.FC<NetWorthViewProps> = ({
  assets,
  totalInvestments,
  onAddAsset,
  onUpdateAsset,
  onDeleteAsset,
  onExecuteCashTransfer,
  onUpdateAssetValue,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [showCashModal, setShowCashModal] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<AssetCategory>('Carro');
  const [value, setValue] = useState('');
  const [description, setDescription] = useState('');

  const handleOpenAdd = () => {
    setEditingAsset(null);
    setName('');
    setCategory('Carro');
    setValue('');
    setDescription('');
    setShowModal(true);
  };

  const handleOpenEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setName(asset.name);
    setCategory(asset.category);
    setValue(asset.value.toString());
    setDescription(asset.description || '');
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    const numValue = parseFloat(value) || 0;

    if (editingAsset) {
      const updatedAsset: Asset = {
        ...editingAsset,
        name,
        category,
        value: numValue,
        description,
      };
      if (onUpdateAsset) {
        onUpdateAsset(updatedAsset);
      } else if (onUpdateAssetValue) {
        onUpdateAssetValue(editingAsset.id, numValue);
      }
    } else {
      const newAsset: Asset = {
        id: `asset-${Date.now()}`,
        name,
        category,
        value: numValue,
        description,
      };
      onAddAsset(newAsset);
    }

    setShowModal(false);
    setEditingAsset(null);
    setName('');
    setValue('');
  };

  const bankAccounts = assets.filter(
    (a) => a.category === 'Conta Corrente' || a.category === 'Conta Digital'
  );
  const dineroVivoAsset = assets.find(
    (a) => a.category === 'Dinheiro' || a.name.toLowerCase().includes('dinheiro') || a.name.toLowerCase().includes('espécie')
  );

  const totalAssetsValue = assets.reduce((sum, a) => sum + a.value, 0);
  const netWorthTotal = totalAssetsValue + totalInvestments;

  const getCategoryIcon = (cat: AssetCategory) => {
    switch (cat) {
      case 'Carro':
      case 'Moto':
        return <Car className="w-5 h-5 text-indigo-400" />;
      case 'Imóveis':
        return <Home className="w-5 h-5 text-emerald-400" />;
      case 'Investimentos':
        return <Landmark className="w-5 h-5 text-purple-400" />;
      default:
        return <Wallet className="w-5 h-5 text-teal-400" />;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-white">Gestão e Evolução Patrimonial</h2>
          <p className="text-xs text-slate-400">
            Contas digitais, investimentos, dinheiro em espécie, veículos e imóveis
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCashModal(true)}
            className="px-3.5 py-2 bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-teal-600/25 transition-all"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Gerenciar Caixa & Saques</span>
          </button>

          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-indigo-600/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Bem / Ativo</span>
          </button>
        </div>
      </div>

      {/* Conta Itaú vs Dinheiro Vivo Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 bg-slate-900 border border-indigo-500/30 rounded-2xl shadow-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">
                Conta Corrente / Itaú
              </span>
              <h3 className="text-base font-extrabold text-white">
                R$ {(bankAccounts.reduce((s, b) => s + b.value, 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </h3>
            </div>
          </div>
          <button
            onClick={() => setShowCashModal(true)}
            className="text-[11px] text-indigo-300 hover:text-white font-semibold bg-indigo-950/80 px-2.5 py-1.5 rounded-lg border border-indigo-800"
          >
            Movimentar
          </button>
        </div>

        <div className="p-4 bg-slate-900 border border-emerald-500/30 rounded-2xl shadow-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                Dinheiro Vivo (Espécie)
              </span>
              <h3 className="text-base font-extrabold text-white">
                R$ {(dineroVivoAsset?.value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </h3>
            </div>
          </div>
          <button
            onClick={() => setShowCashModal(true)}
            className="text-[11px] text-emerald-300 hover:text-white font-semibold bg-emerald-950/80 px-2.5 py-1.5 rounded-lg border border-emerald-800"
          >
            Sacar / Depositar
          </button>
        </div>
      </div>

      {/* Patrimônio Acumulado Header Card */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
          Patrimônio Líquido Total
        </span>
        <div className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
          R$ {netWorthTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </div>
        <p className="text-xs text-slate-300 mt-2">
          Somatório de saldo operacional + carteira de investimentos + bens físicos
        </p>
      </div>

      {/* Assets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {assets.map((asset) => (
          <div
            key={asset.id}
            className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-lg flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center">
                {getCategoryIcon(asset.category)}
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">{asset.name}</h4>
                <span className="text-[11px] text-slate-400">{asset.category}</span>
                {asset.description && (
                  <p className="text-[10px] text-slate-500 mt-0.5">{asset.description}</p>
                )}
              </div>
            </div>

            <div className="text-right flex items-center gap-2">
              <div>
                <div className="text-sm font-bold text-white">
                  R$ {asset.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <button
                onClick={() => handleOpenEdit(asset)}
                className="p-1.5 text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-lg transition-all"
                title="Editar bem / saldo"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              {onDeleteAsset && (
                <button
                  onClick={() => onDeleteAsset(asset.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                  title="Excluir este bem"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Asset Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">
              {editingAsset ? 'Editar Bem / Ativo' : 'Cadastrar Novo Bem / Ativo'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nome do Bem</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Veículo HB20 2023, Terreno, Conta..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Categoria</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  >
                    <option value="Conta Digital">Conta Digital</option>
                    <option value="Conta Corrente">Conta Corrente</option>
                    <option value="Dinheiro">Dinheiro Espécie</option>
                    <option value="Investimentos">Investimentos</option>
                    <option value="Carro">Carro</option>
                    <option value="Moto">Moto</option>
                    <option value="Imóveis">Imóveis</option>
                    <option value="Outros bens">Outros bens</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Valor Estimado (R$)</label>
                  <input
                    type="number"
                    required
                    placeholder="15000"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Observações / Detalhes</label>
                <input
                  type="text"
                  placeholder="Ex: Tabela FIPE atualizada..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl"
                >
                  Salvar Bem
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cash Transfer Modal */}
      <CashTransferModal
        isOpen={showCashModal}
        onClose={() => setShowCashModal(false)}
        assets={assets}
        onExecuteTransfer={(fromId, toId, amt) => {
          if (onExecuteCashTransfer) {
            onExecuteCashTransfer(fromId, toId, amt);
          }
        }}
        onUpdateAssetValue={onUpdateAssetValue}
      />
    </div>
  );
};
