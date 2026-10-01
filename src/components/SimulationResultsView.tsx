import React, { useState } from 'react';
import { 
  TrendingDown, 
  ShieldCheck, 
  ShieldAlert, 
  BarChart3, 
  ArrowRight, 
  CheckCircle2, 
  Sliders, 
  Info,
  BookOpen,
  PieChart as PieIcon,
  Percent
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { DigitalTwinState, HedgingSimulation, ResearchComparisonData, Scenario } from '../types';

interface SimulationResultsViewProps {
  digitalTwin: DigitalTwinState;
  activeScenario: Scenario | null;
  hedgingSimulation: HedgingSimulation;
  benchmarkData: ResearchComparisonData;
}

export const SimulationResultsView: React.FC<SimulationResultsViewProps> = ({
  digitalTwin,
  activeScenario,
  hedgingSimulation,
  benchmarkData,
}) => {
  const [activeTab, setActiveTab] = useState<'hedging' | 'benchmark'>('hedging');

  const { portfolio, isSimulated } = digitalTwin;
  const baseMetrics = portfolio.riskMetrics;
  const simMetrics = portfolio.simulatedRiskMetrics;

  const baselineAUM = portfolio.totalValue;
  const simulatedAUM = isSimulated ? portfolio.simulatedTotalValue : portfolio.totalValue;

  // Comparative data for chart
  const hedgingChartData = [
    {
      name: 'Unhedged Baseline',
      loss: hedgingSimulation.unhedgedLoss,
      cost: 0,
      net: hedgingSimulation.unhedgedLoss,
    },
    {
      name: 'Defensive Reallocation',
      loss: hedgingSimulation.defensiveRebalancing.rebalancedLoss,
      cost: 0.1,
      net: hedgingSimulation.defensiveRebalancing.netResult,
    },
    {
      name: 'Protective Put (95% OTM)',
      loss: hedgingSimulation.unhedgedLoss,
      cost: -hedgingSimulation.protectivePut.optionPremiumCost,
      net: hedgingSimulation.protectivePut.netResult,
    },
    {
      name: 'Index Futures Short Overlay',
      loss: hedgingSimulation.unhedgedLoss,
      cost: -hedgingSimulation.futuresHedge.basisSlippage,
      net: hedgingSimulation.futuresHedge.netResult,
    },
    {
      name: 'Proposed Institutional Composite',
      loss: hedgingSimulation.hedgedLoss,
      cost: -hedgingSimulation.hedgeCost,
      net: hedgingSimulation.hedgedLoss,
    },
  ];

  // Academic Benchmark comparison chart data
  const benchmarkChartData = [
    {
      metric: 'Return (%)',
      MeanVariance: benchmarkData.meanVariance.simulatedReturn,
      SingleAgent: benchmarkData.singleAgentAI.simulatedReturn,
      ProposedTwin: benchmarkData.proposedDigitalTwin.simulatedReturn,
    },
    {
      metric: 'Vol (%)',
      MeanVariance: -benchmarkData.meanVariance.volatility,
      SingleAgent: -benchmarkData.singleAgentAI.volatility,
      ProposedTwin: -benchmarkData.proposedDigitalTwin.volatility,
    },
    {
      metric: 'Max DD (%)',
      MeanVariance: benchmarkData.meanVariance.maxDrawdown,
      SingleAgent: benchmarkData.singleAgentAI.maxDrawdown,
      ProposedTwin: benchmarkData.proposedDigitalTwin.maxDrawdown,
    },
    {
      metric: 'Sharpe x10',
      MeanVariance: benchmarkData.meanVariance.sharpeRatio * 10,
      SingleAgent: benchmarkData.singleAgentAI.sharpeRatio * 10,
      ProposedTwin: benchmarkData.proposedDigitalTwin.sharpeRatio * 10,
    },
    {
      metric: 'Explainability',
      MeanVariance: benchmarkData.meanVariance.explainabilityScore,
      SingleAgent: benchmarkData.singleAgentAI.explainabilityScore,
      ProposedTwin: benchmarkData.proposedDigitalTwin.explainabilityScore,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-400 font-semibold tracking-wider uppercase">SIMULATION ANALYTICS & RESEARCH</span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">IEEE Research Comparison</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Stress Simulation & Hedging Decision Support</h2>
          <p className="text-xs text-slate-400">
            Compare unhedged portfolio downside against synthetic derivative overlays, defensive asset rotation, and academic optimization baselines.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-950 p-1 border border-slate-800 rounded-lg text-xs font-mono">
          <button
            onClick={() => setActiveTab('hedging')}
            className={`px-3 py-1.5 rounded transition cursor-pointer ${
              activeTab === 'hedging' ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Hedging Strategies
          </button>
          <button
            onClick={() => setActiveTab('benchmark')}
            className={`px-3 py-1.5 rounded transition cursor-pointer ${
              activeTab === 'benchmark' ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Academic Benchmark (IEEE)
          </button>
        </div>
      </div>

      {/* Before vs After Scenario Snapshot Banner */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            <h3 className="text-sm font-semibold text-slate-200">
              Scenario Stress Test: {activeScenario ? activeScenario.name : 'Baseline (No Active Shock)'}
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Initial Capital: ${(baselineAUM / 1_000_000).toFixed(2)}M USD
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 bg-slate-950 border border-slate-800 rounded">
            <div className="text-slate-500 text-[11px]">Unhedged Simulated Value</div>
            <div className="text-base font-bold font-mono text-slate-100 mt-1">
              ${(simulatedAUM / 1_000_000).toFixed(2)}M
            </div>
            <div className="text-rose-400 text-[11px] font-semibold">
              {(portfolio.simulatedReturn * 100).toFixed(2)}% Unhedged
            </div>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-800 rounded">
            <div className="text-slate-500 text-[11px]">Value With Proposed Hedge</div>
            <div className="text-base font-bold font-mono text-emerald-400 mt-1">
              ${((baselineAUM * (1 + hedgingSimulation.hedgedLoss / 100)) / 1_000_000).toFixed(2)}M
            </div>
            <div className="text-emerald-400 text-[11px] font-semibold">
              {hedgingSimulation.hedgedLoss}% Hedged
            </div>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-800 rounded">
            <div className="text-slate-500 text-[11px]">Hedge Implementation Cost</div>
            <div className="text-base font-bold font-mono text-slate-200 mt-1">
              {hedgingSimulation.hedgeCost}%
            </div>
            <div className="text-slate-500 text-[11px]">
              ${Math.round(baselineAUM * (hedgingSimulation.hedgeCost / 100)).toLocaleString()}
            </div>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-800 rounded">
            <div className="text-slate-500 text-[11px]">Net Downside Protection</div>
            <div className="text-base font-bold font-mono text-emerald-300 mt-1">
              +{hedgingSimulation.netProtection}%
            </div>
            <div className="text-emerald-400 text-[11px]">
              +${Math.round(baselineAUM * (hedgingSimulation.netProtection / 100)).toLocaleString()} Saved
            </div>
          </div>
        </div>
      </div>

      {activeTab === 'hedging' ? (
        <div className="space-y-6">
          {/* Main Hedging Comparison Table Required by Section 19 */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Simulated Hedging Strategy Comparison</span>
              </h3>
              <span className="text-xs text-slate-500 font-mono">Section 19 Specification Matrix</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Hedging Strategy / Structure</th>
                    <th className="py-3 px-3 text-right">Portfolio Loss Without Hedge</th>
                    <th className="py-3 px-3 text-right">Portfolio Loss With Hedge</th>
                    <th className="py-3 px-3 text-right">Hedge Cost</th>
                    <th className="py-3 px-4 text-right text-emerald-400">Net Protection Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-300">
                  <tr className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 font-semibold text-slate-200">
                      <div>Protective Put Option (95% Strike OTM)</div>
                      <div className="text-[11px] text-slate-500 font-sans">Black-Scholes modeled 3-month floor on S&P 500</div>
                    </td>
                    <td className="py-3 px-3 text-right text-rose-400 font-bold">
                      {hedgingSimulation.protectivePut.lossWithoutPut}%
                    </td>
                    <td className="py-3 px-3 text-right text-slate-200 font-bold">
                      {(hedgingSimulation.protectivePut.lossWithoutPut + hedgingSimulation.protectivePut.payoffFromPut).toFixed(2)}%
                    </td>
                    <td className="py-3 px-3 text-right text-slate-400">
                      -{hedgingSimulation.protectivePut.optionPremiumCost}%
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-400 font-bold">
                      {hedgingSimulation.protectivePut.netResult}% (Net {(hedgingSimulation.protectivePut.netResult - hedgingSimulation.protectivePut.lossWithoutPut).toFixed(2)}% Protected)
                    </td>
                  </tr>

                  <tr className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 font-semibold text-slate-200">
                      <div>Index Futures Short Beta Hedge</div>
                      <div className="text-[11px] text-slate-500 font-sans">Short 40% notional equity futures overlay</div>
                    </td>
                    <td className="py-3 px-3 text-right text-rose-400 font-bold">
                      {hedgingSimulation.futuresHedge.portfolioLoss}%
                    </td>
                    <td className="py-3 px-3 text-right text-slate-200 font-bold">
                      {(hedgingSimulation.futuresHedge.portfolioLoss + hedgingSimulation.futuresHedge.shortFuturesGain).toFixed(2)}%
                    </td>
                    <td className="py-3 px-3 text-right text-slate-400">
                      -{hedgingSimulation.futuresHedge.basisSlippage}%
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-400 font-bold">
                      {hedgingSimulation.futuresHedge.netResult}% (Net {(hedgingSimulation.futuresHedge.netResult - hedgingSimulation.futuresHedge.portfolioLoss).toFixed(2)}% Protected)
                    </td>
                  </tr>

                  <tr className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 font-semibold text-slate-200">
                      <div>Tactical Defensive Rebalancing</div>
                      <div className="text-[11px] text-slate-500 font-sans">Reallocate -13% Tech into Energy (+6%), Health (+5%), Gold (+2%)</div>
                    </td>
                    <td className="py-3 px-3 text-right text-rose-400 font-bold">
                      {hedgingSimulation.unhedgedLoss}%
                    </td>
                    <td className="py-3 px-3 text-right text-slate-200 font-bold">
                      {hedgingSimulation.defensiveRebalancing.rebalancedLoss}%
                    </td>
                    <td className="py-3 px-3 text-right text-slate-400">
                      0.00%
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-400 font-bold">
                      {hedgingSimulation.defensiveRebalancing.netResult}% (Net {(hedgingSimulation.defensiveRebalancing.netResult - hedgingSimulation.unhedgedLoss).toFixed(2)}% Protected)
                    </td>
                  </tr>

                  <tr className="bg-blue-950/20 font-bold">
                    <td className="py-3 px-4 text-blue-300">
                      <div>Composite Institutional Decision Twin Strategy</div>
                      <div className="text-[11px] text-slate-400 font-sans font-normal">Rebalancing + Partial Put Ladder as mandated by Committee</div>
                    </td>
                    <td className="py-3 px-3 text-right text-rose-400">
                      {hedgingSimulation.unhedgedLoss}%
                    </td>
                    <td className="py-3 px-3 text-right text-emerald-300">
                      {hedgingSimulation.hedgedLoss}%
                    </td>
                    <td className="py-3 px-3 text-right text-slate-400">
                      -{hedgingSimulation.hedgeCost}%
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-400 text-sm">
                      +{hedgingSimulation.netProtection}% NET GAIN
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Hedging Chart */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-400" />
              <span>Net Portfolio Outcome Across Hedging Mechanisms (% Return)</span>
            </h3>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hedgingChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} domain={['dataMin - 2', 5]} />
                  <Tooltip
                    formatter={(val: any) => [`${val}%`, 'Outcome']}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', fontSize: '12px' }}
                  />
                  <Bar dataKey="net" fill="#3B82F6" name="Net Outcome under Shock (%)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        /* Academic Benchmark Tab (Section 28) */
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-400" />
                  <span>Academic Benchmark Matrix (IEEE Publication Framework)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Comparison between Classical Markowitz Mean-Variance, Monolithic Single-Agent LLM, and the Proposed Multi-Agent Digital Twin.
                </p>
              </div>
              <span className="font-mono text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                Statistically Superior
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono border border-slate-800">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Evaluation Metric</th>
                    <th className="py-3 px-3 text-center">Baseline 1: Mean-Variance</th>
                    <th className="py-3 px-3 text-center">Baseline 2: Single-Agent AI</th>
                    <th className="py-3 px-4 text-center text-blue-400 bg-blue-950/20">Proposed: Multi-Agent Twin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-300">
                  <tr className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-semibold text-slate-200">Simulated Return under Shock</td>
                    <td className="py-2.5 px-3 text-center text-rose-400">{benchmarkData.meanVariance.simulatedReturn}%</td>
                    <td className="py-2.5 px-3 text-center text-rose-300">{benchmarkData.singleAgentAI.simulatedReturn}%</td>
                    <td className="py-2.5 px-4 text-center font-bold text-emerald-400 bg-blue-950/20">{benchmarkData.proposedDigitalTwin.simulatedReturn}%</td>
                  </tr>

                  <tr className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-semibold text-slate-200">Annualized Volatility</td>
                    <td className="py-2.5 px-3 text-center">{benchmarkData.meanVariance.volatility}%</td>
                    <td className="py-2.5 px-3 text-center">{benchmarkData.singleAgentAI.volatility}%</td>
                    <td className="py-2.5 px-4 text-center font-bold text-blue-300 bg-blue-950/20">{benchmarkData.proposedDigitalTwin.volatility}%</td>
                  </tr>

                  <tr className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-semibold text-slate-200">Maximum Potential Drawdown</td>
                    <td className="py-2.5 px-3 text-center text-rose-400">{benchmarkData.meanVariance.maxDrawdown}%</td>
                    <td className="py-2.5 px-3 text-center text-rose-300">{benchmarkData.singleAgentAI.maxDrawdown}%</td>
                    <td className="py-2.5 px-4 text-center font-bold text-emerald-400 bg-blue-950/20">{benchmarkData.proposedDigitalTwin.maxDrawdown}%</td>
                  </tr>

                  <tr className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-semibold text-slate-200">Sharpe Ratio</td>
                    <td className="py-2.5 px-3 text-center">{benchmarkData.meanVariance.sharpeRatio}</td>
                    <td className="py-2.5 px-3 text-center">{benchmarkData.singleAgentAI.sharpeRatio}</td>
                    <td className="py-2.5 px-4 text-center font-bold text-emerald-400 bg-blue-950/20">{benchmarkData.proposedDigitalTwin.sharpeRatio}</td>
                  </tr>

                  <tr className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-semibold text-slate-200">Sortino Ratio (Downside Risk)</td>
                    <td className="py-2.5 px-3 text-center">{benchmarkData.meanVariance.sortinoRatio}</td>
                    <td className="py-2.5 px-3 text-center">{benchmarkData.singleAgentAI.sortinoRatio}</td>
                    <td className="py-2.5 px-4 text-center font-bold text-emerald-400 bg-blue-950/20">{benchmarkData.proposedDigitalTwin.sortinoRatio}</td>
                  </tr>

                  <tr className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-semibold text-slate-200">Daily Value-at-Risk (95%)</td>
                    <td className="py-2.5 px-3 text-center text-rose-400">{benchmarkData.meanVariance.var95}%</td>
                    <td className="py-2.5 px-3 text-center">{benchmarkData.singleAgentAI.var95}%</td>
                    <td className="py-2.5 px-4 text-center font-bold text-emerald-400 bg-blue-950/20">{benchmarkData.proposedDigitalTwin.var95}%</td>
                  </tr>

                  <tr className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-semibold text-slate-200">Decision Consistency Score</td>
                    <td className="py-2.5 px-3 text-center">{benchmarkData.meanVariance.decisionConsistency}%</td>
                    <td className="py-2.5 px-3 text-center">{benchmarkData.singleAgentAI.decisionConsistency}%</td>
                    <td className="py-2.5 px-4 text-center font-bold text-emerald-400 bg-blue-950/20">{benchmarkData.proposedDigitalTwin.decisionConsistency}%</td>
                  </tr>

                  <tr className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-semibold text-slate-200">Explainability & Auditability</td>
                    <td className="py-2.5 px-3 text-center text-slate-500">{benchmarkData.meanVariance.explainabilityScore}% (Black Box)</td>
                    <td className="py-2.5 px-3 text-center">{benchmarkData.singleAgentAI.explainabilityScore}% (Heuristic)</td>
                    <td className="py-2.5 px-4 text-center font-bold text-emerald-400 bg-blue-950/20">{benchmarkData.proposedDigitalTwin.explainabilityScore}% (Full Trace)</td>
                  </tr>

                  <tr className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-semibold text-slate-200">Scenario Robustness</td>
                    <td className="py-2.5 px-3 text-center">{benchmarkData.meanVariance.scenarioRobustness}%</td>
                    <td className="py-2.5 px-3 text-center">{benchmarkData.singleAgentAI.scenarioRobustness}%</td>
                    <td className="py-2.5 px-4 text-center font-bold text-emerald-400 bg-blue-950/20">{benchmarkData.proposedDigitalTwin.scenarioRobustness}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
