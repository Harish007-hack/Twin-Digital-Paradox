import React, { useState } from 'react';
import { X, Plus, DollarSign, Percent } from 'lucide-react';
import { AssetClass, Holding } from '../types';

interface AddAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddHolding: (holding: Omit<Holding, 'id' | 'unrealizedPnL' | 'simulatedReturn' | 'simulatedPrice'>) => void;
}

const ASSET_CLASSES: AssetClass[] = [
  'Equities - Large Cap',
  'Equities - Technology',
  'Equities - Financials',
  'Equities - Healthcare',
  'Equities - Energy',
  'Fixed Income - Treasuries',
  'Commodities - Gold',
  'Cash & Equivalents',
];

export const AddAssetModal: React.FC<AddAssetModalProps> = ({
  isOpen,
  onClose,
  onAddHolding,
}) => {
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [assetClass, setAssetClass] = useState<AssetClass>('Equities - Large Cap');
  const [quantity, setQuantity] = useState(1000);
  const [currentPrice, setCurrentPrice] = useState(100);
  const [beta, setBeta] = useState(1.0);
  const [rateSensitivity, setRateSensitivity] = useState(1.0);
  const [inflationSensitivity, setInflationSensitivity] = useState(0.0);
  const [duration, setDuration] = useState(0);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol || !name) return;

    onAddHolding({
      symbol: symbol.toUpperCase(),
      name,
      assetClass,
      quantity: Number(quantity),
      avgPrice: Number(currentPrice),
      currentPrice: Number(currentPrice),
      allocationPct: 0, // recalculated dynamically
      targetAllocationPct: 0,
      beta: Number(beta),
      duration: assetClass === 'Fixed Income - Treasuries' ? Number(duration) : undefined,
      rateSensitivity: Number(rateSensitivity),
      inflationSensitivity: Number(inflationSensitivity),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-400" />
            <span>Add Asset to Institutional Portfolio</span>
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 font-mono mb-1">Ticker Symbol</label>
              <input
                type="text"
                required
                placeholder="e.g. NVDA or TLT"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-slate-100 uppercase focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Asset Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Nvidia Corporation"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Asset Class Classification</label>
            <select
              value={assetClass}
              onChange={(e) => setAssetClass(e.target.value as AssetClass)}
              className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
            >
              {ASSET_CLASSES.map((cls) => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 font-mono mb-1">Quantity (Units)</label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-slate-100 focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-mono mb-1">Current Price ($ USD)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={currentPrice}
                onChange={(e) => setCurrentPrice(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-slate-100 focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-slate-400 font-mono text-[11px] mb-1">Beta (vs S&P)</label>
              <input
                type="number"
                step="0.05"
                value={beta}
                onChange={(e) => setBeta(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-mono text-[11px] mb-1">Rate Sens (+100bps)</label>
              <input
                type="number"
                step="0.1"
                value={rateSensitivity}
                onChange={(e) => setRateSensitivity(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-mono text-[11px] mb-1">Inf Sens (+100bps)</label>
              <input
                type="number"
                step="0.1"
                value={inflationSensitivity}
                onChange={(e) => setInflationSensitivity(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          {assetClass === 'Fixed Income - Treasuries' && (
            <div>
              <label className="block text-slate-400 font-mono text-[11px] mb-1">Effective Duration (Years)</label>
              <input
                type="number"
                step="0.5"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-1.5 text-slate-100 focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          )}

          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded font-medium cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Asset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
