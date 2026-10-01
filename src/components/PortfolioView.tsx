import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  Sliders, 
  ShieldCheck, 
  PieChart as PieIcon, 
  ArrowRight, 
  DollarSign, 
  Percent,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Holding, Portfolio, DecisionFusionResult } from '../types';
import { AddAssetModal } from './AddAssetModal';

interface PortfolioViewProps {
  portfolio: Portfolio;
  isSimulated: boolean;
  onUpdateHoldings: (updatedHoldings: Holding[]) => void;
  decisionFusion: DecisionFusionResult;
}

const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899', '#64748B', '#06B6D4', '#EAB308'];

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  portfolio,
  isSimulated,
  onUpdateHoldings,
  decisionFusion,
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState<number>(0);
  const [editPrice, setEditPrice] = useState<number>(0);

  const metrics = isSimulated ? portfolio.simulatedRiskMetrics : portfolio.riskMetrics;
  const totalVal = isSimulated ? portfolio.simulatedTotalValue : portfolio.totalValue;

  const handleStartEdit = (h: Holding) => {
    setEditingId(h.id);
    setEditQty(h.quantity);
    setEditPrice(h.currentPrice);
  };

  const handleSaveEdit = (id: string) => {
    const updated = portfolio.holdings.map(h => {
      if (h.id === id) {
        return {
          ...h,
          quantity: Number(editQty),
          currentPrice: Number(editPrice),
          simulatedPrice: Number(editPrice),
        };
      }
      return h;
    });

    // Recalculate allocation percentages
    const newTotal = updated.reduce((sum, item) => sum + item.quantity * item.currentPrice, 0);
    const reallocated = updated.map(h => ({
      ...h,
      allocationPct: newTotal > 0 ? Number(((h.quantity * h.currentPrice / newTotal) * 100).toFixed(2)) : 0,
    }));

    onUpdateHoldings(reallocated);
    setEditingId(null);
  };

  const handleDeleteHolding = (id: string) => {
    const filtered = portfolio.holdings.filter(h => h.id !== id);
    const newTotal = filtered.reduce((sum, item) => sum + item.quantity * item.currentPrice, 0);
    const reallocated = filtered.map(h => ({
      ...h,
      allocationPct: newTotal > 0 ? Number(((h.quantity * h.currentPrice / newTotal) * 100).toFixed(2)) : 0,
    }));
    onUpdateHoldings(reallocated);
  };

  const handleAddHolding = (newHoldingData: any) => {
    const newId = `hold-${Date.now()}`;
    const newHolding: Holding = {
      ...newHoldingData,
      id: newId,
      simulatedPrice: newHoldingData.currentPrice,
      unrealizedPnL: 0,
      simulatedReturn: 0,
    };

    const combined = [...portfolio.holdings, newHolding];
    const newTotal = combined.reduce((sum, item) => sum + item.quantity * item.currentPrice, 0);
    const reallocated = combined.map(h => ({
      ...h,
      allocationPct: newTotal > 0 ? Number(((h.quantity * h.currentPrice / newTotal) * 100).toFixed(2)) : 0,
    }));

    onUpdateHoldings(reallocated);
  };

  const handleApplyCommitteeRebalancing = () => {
    // Apply recommended weights
    const targetMap = new Map(decisionFusion.recommendedAllocation.map(r => [r.symbol, r.recommendedWeight]));
    const totalAUM = portfolio.totalValue;

    const rebalanced = portfolio.holdings.map(h => {
      const targetWeight = targetMap.get(h.symbol) ?? h.allocationPct;
      const targetHoldingValue = totalAUM * (targetWeight / 100);
      const newQuantity = Math.round(targetHoldingValue / h.currentPrice);

      return {
        ...h,
        quantity: newQuantity,
        allocationPct: targetWeight,
        targetAllocationPct: targetWeight,
      };
    });

    onUpdateHoldings(rebalanced);
  };

  const pieData = portfolio.holdings.map(h => ({
    name: h.symbol,
    fullName: h.name,
    value: isSimulated ? Number((h.simulatedPrice * h.quantity).toFixed(2)) : Number((h.currentPrice * h.quantity).toFixed(2)),
    pct: h.allocationPct,
  }));

  return (
    <div className="space-y-6">
      {/* Portfolio Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-400 font-semibold tracking-wider uppercase">Institutional Mandate</span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">Global Multi-Asset Alpha</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">{portfolio.name}</h2>
          <p className="text-xs text-slate-400 font-mono">
            Base Currency: {portfolio.baseCurrency} · Benchmark: S&P 500 / US Aggregate 60/40 · Rebalance: Active Tactical
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleApplyCommitteeRebalancing}
            className="px-3.5 py-2 bg-blue-600/90 hover:bg-blue-600 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Apply AI Committee Rebalancing</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Asset</span>
          </button>
        </div>
      </div>

      {/* Portfolio Risk & Exposure Snapshot */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-lg">
          <div className="text-[11px] font-mono text-slate-400">Total Portfolio Value</div>
          <div className="text-base font-bold font-mono text-slate-100 mt-1">${(totalVal / 1_000_000).toFixed(2)}M</div>
          <div className="text-[10px] text-slate-500 font-mono">AUM Nominal</div>
        </div>

        <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-lg">
          <div className="text-[11px] font-mono text-slate-400">Weighted Beta</div>
          <div className="text-base font-bold font-mono text-slate-100 mt-1">β {metrics.portfolioBeta.toFixed(2)}</div>
          <div className="text-[10px] text-slate-500 font-mono">Market sensitivity</div>
        </div>

        <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-lg">
          <div className="text-[11px] font-mono text-slate-400">Concentration (HHI)</div>
          <div className="text-base font-bold font-mono text-slate-100 mt-1">{metrics.concentrationHHI}</div>
          <div className="text-[10px] text-slate-500 font-mono">{metrics.concentrationHHI > 2500 ? 'High Concentration' : 'Diversified'}</div>
        </div>

        <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-lg">
          <div className="text-[11px] font-mono text-slate-400">Daily VaR (95%)</div>
          <div className="text-base font-bold font-mono text-amber-300 mt-1">{(metrics.var95 * 100).toFixed(2)}%</div>
          <div className="text-[10px] text-slate-500 font-mono">${Math.round(totalVal * metrics.var95).toLocaleString()}</div>
        </div>

        <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-lg">
          <div className="text-[11px] font-mono text-slate-400">Daily CVaR (95%)</div>
          <div className="text-base font-bold font-mono text-rose-400 mt-1">{(metrics.cvar95 * 100).toFixed(2)}%</div>
          <div className="text-[10px] text-slate-500 font-mono">Expected Shortfall</div>
        </div>

        <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-lg">
          <div className="text-[11px] font-mono text-slate-400">Sharpe Ratio</div>
          <div className="text-base font-bold font-mono text-slate-100 mt-1">{metrics.sharpeRatio.toFixed(2)}</div>
          <div className="text-[10px] text-slate-500 font-mono">Sortino: {metrics.sortinoRatio.toFixed(2)}</div>
        </div>
      </div>

      {/* Main Holdings Table & Allocation Graph */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Holdings Table (3 Cols) */}
        <div className="lg:col-span-3 bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">Current Portfolio Constituents ({portfolio.holdings.length})</h3>
            <span className="text-xs text-slate-500 font-mono">Editable Allocations & Parameters</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Asset / Symbol</th>
                  <th className="py-3 px-3">Class</th>
                  <th className="py-3 px-3 text-right">Quantity</th>
                  <th className="py-3 px-3 text-right">Price</th>
                  <th className="py-3 px-3 text-right">Market Value</th>
                  <th className="py-3 px-3 text-right">Allocation</th>
                  <th className="py-3 px-3 text-right">Beta / Sens</th>
                  {isSimulated && <th className="py-3 px-3 text-right text-amber-300">Sim PnL</th>}
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {portfolio.holdings.map((h) => {
                  const isEditing = editingId === h.id;
                  const holdingVal = isSimulated ? h.simulatedPrice * h.quantity : h.currentPrice * h.quantity;

                  return (
                    <tr key={h.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-100">{h.symbol}</div>
                        <div className="text-[11px] text-slate-500 font-sans truncate max-w-[160px]">{h.name}</div>
                      </td>

                      <td className="py-3 px-3">
                        <span className="text-[11px] text-slate-400 font-sans">{h.assetClass}</span>
                      </td>

                      <td className="py-3 px-3 text-right font-medium">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editQty}
                            onChange={(e) => setEditQty(Number(e.target.value))}
                            className="w-20 bg-slate-950 border border-blue-500 rounded px-1.5 py-0.5 text-right text-xs"
                          />
                        ) : (
                          h.quantity.toLocaleString()
                        )}
                      </td>

                      <td className="py-3 px-3 text-right">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.1"
                            value={editPrice}
                            onChange={(e) => setEditPrice(Number(e.target.value))}
                            className="w-16 bg-slate-950 border border-blue-500 rounded px-1.5 py-0.5 text-right text-xs"
                          />
                        ) : (
                          `$${h.currentPrice.toFixed(2)}`
                        )}
                        {isSimulated && !isEditing && (
                          <div className="text-[10px] text-slate-500">
                            Sim: ${h.simulatedPrice.toFixed(2)}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3 text-right font-semibold text-slate-200">
                        ${Math.round(holdingVal).toLocaleString()}
                      </td>

                      <td className="py-3 px-3 text-right">
                        <div className="font-semibold text-blue-400">{h.allocationPct.toFixed(1)}%</div>
                        <div className="text-[10px] text-slate-500">
                          Rec: {decisionFusion.recommendedAllocation.find(r => r.symbol === h.symbol)?.recommendedWeight ?? h.allocationPct}%
                        </div>
                      </td>

                      <td className="py-3 px-3 text-right text-[11px]">
                        <div>β {h.beta.toFixed(2)}</div>
                        <div className="text-slate-500 text-[10px]">
                          Rate {h.rateSensitivity > 0 ? `-${h.rateSensitivity}` : '0.0'}
                        </div>
                      </td>

                      {isSimulated && (
                        <td className="py-3 px-3 text-right">
                          <span className={`font-semibold ${h.simulatedReturn < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                            {h.simulatedReturn >= 0 ? '+' : ''}{(h.simulatedReturn * 100).toFixed(1)}%
                          </span>
                        </td>
                      )}

                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {isEditing ? (
                            <button
                              onClick={() => handleSaveEdit(h.id)}
                              className="p-1 text-emerald-400 hover:text-emerald-300 hover:bg-slate-800 rounded cursor-pointer"
                              title="Save changes"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleStartEdit(h)}
                              className="p-1 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded cursor-pointer"
                              title="Edit quantity / price"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => handleDeleteHolding(h.id)}
                            className="p-1 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded cursor-pointer"
                            title="Remove asset"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Allocation Donut & Rebalance Targets */}
        <div className="space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
            <h4 className="text-xs font-semibold text-slate-300 font-mono uppercase mb-3 flex items-center gap-1.5">
              <PieIcon className="w-3.5 h-3.5 text-blue-400" />
              <span>Asset Weightings</span>
            </h4>

            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={68}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => [`$${Number(val).toLocaleString()}`, 'Value']}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', fontSize: '11px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-800 text-[11px] font-mono">
              {portfolio.holdings.map((h, i) => (
                <div key={h.id} className="flex items-center justify-between text-slate-300">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                    <span className="font-semibold">{h.symbol}</span>
                  </div>
                  <span className="text-slate-400">{h.allocationPct.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-semibold text-slate-300 font-mono uppercase flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-emerald-400" />
              <span>Recommended Target Drift</span>
            </h4>
            <div className="space-y-2 text-xs font-mono">
              {decisionFusion.recommendedAllocation.map((rec) => (
                <div key={rec.symbol} className="flex items-center justify-between border-b border-slate-800/60 pb-1.5">
                  <div>
                    <span className="font-semibold text-slate-200">{rec.symbol}</span>
                    <span className="text-slate-500 text-[10px] ml-1">({rec.currentWeight}% → {rec.recommendedWeight}%)</span>
                  </div>
                  <span className={`font-semibold ${rec.deltaWeight < 0 ? 'text-rose-400' : rec.deltaWeight > 0 ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {rec.deltaWeight > 0 ? `+${rec.deltaWeight}%` : `${rec.deltaWeight}%`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AddAssetModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddHolding={handleAddHolding}
      />
    </div>
  );
};
