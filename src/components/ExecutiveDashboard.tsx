import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Zap, 
  ArrowRight, 
  PieChart as PieIcon, 
  Activity, 
  BarChart3,
  Flame,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { AgentOutput, DecisionFusionResult, DigitalTwinState, Scenario } from '../types';
import { D3YieldCurve } from './D3YieldCurve';

interface ExecutiveDashboardProps {
  digitalTwin: DigitalTwinState;
  decisionFusion: DecisionFusionResult;
  agents: AgentOutput[];
  onSelectScenario: (scenario: Scenario) => void;
  predefinedScenarios: Scenario[];
  onNavigateToTab: (tab: string) => void;
}

const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899', '#64748B'];

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({
  digitalTwin,
  decisionFusion,
  agents,
  onSelectScenario,
  predefinedScenarios,
  onNavigateToTab,
}) => {
  const { portfolio, isSimulated } = digitalTwin;
  const metrics = isSimulated ? portfolio.simulatedRiskMetrics : portfolio.riskMetrics;
  const econ = isSimulated ? digitalTwin.simulatedEconomy : digitalTwin.economy;
  const mkt = isSimulated ? digitalTwin.simulatedMarket : digitalTwin.market;

  const currentVal = isSimulated ? portfolio.simulatedTotalValue : portfolio.totalValue;
  const simReturn = isSimulated ? portfolio.simulatedReturn : 0;

  // Chart data for allocation
  const allocationData = portfolio.holdings.map(h => ({
    name: h.symbol,
    fullName: h.name,
    value: isSimulated ? Number((h.simulatedPrice * h.quantity).toFixed(2)) : Number((h.currentPrice * h.quantity).toFixed(2)),
    pct: h.allocationPct,
  }));

  // Historical / projection curve data
  const performanceCurve = [
    { period: 'T-90D', baseline: 9.4, simulated: 9.4 },
    { period: 'T-60D', baseline: 9.7, simulated: 9.7 },
    { period: 'T-30D', baseline: 9.85, simulated: 9.85 },
    { period: 'T-0D', baseline: 10.0, simulated: 10.0 },
    { 
      period: isSimulated ? 'Shock +30D' : 'Proj +30D', 
      baseline: 10.15, 
      simulated: isSimulated ? Number((currentVal / 1_000_000).toFixed(2)) : 10.15 
    },
    { 
      period: isSimulated ? 'Shock +90D' : 'Proj +90D', 
      baseline: 10.35, 
      simulated: isSimulated ? Number(((currentVal * (1 + simReturn * 0.3)) / 1_000_000).toFixed(2)) : 10.35 
    },
  ];

  return (
    <div className="space-y-6">
      {/* Disclaimer Banner Required by Specification */}
      <div className="bg-slate-900/90 border border-slate-800 px-4 py-2.5 rounded-lg flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-300">INSTITUTIONAL RESEARCH PROTOTYPE:</span>
          <span>Digital Twin simulation for investment committee research and stress scenario decision support. Not intended as automated trade execution or guaranteed financial advice.</span>
        </div>
        <span className="font-mono text-slate-500 text-[11px] hidden lg:inline">IEEE COMPLIANT ARCHITECTURE</span>
      </div>

      {/* Top Key Performance Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">Total AUM</div>
          <div className="text-xl font-bold font-mono text-slate-100 mt-1">
            ${(currentVal / 1_000_000).toFixed(2)}M
          </div>
          <div className="flex items-center gap-1 text-xs mt-1 font-mono">
            {isSimulated ? (
              <span className={simReturn < 0 ? 'text-rose-400 flex items-center' : 'text-emerald-400 flex items-center'}>
                {simReturn < 0 ? <ArrowDownRight className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                {(simReturn * 100).toFixed(2)}% under shock
              </span>
            ) : (
              <span className="text-emerald-400 flex items-center">
                <ArrowUpRight className="w-3.5 h-3.5" /> +0.00% (Baseline)
              </span>
            )}
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">Risk Score</div>
          <div className="text-xl font-bold font-mono text-slate-100 mt-1 flex items-center gap-2">
            <span>{metrics.riskScore}</span>
            <span className="text-xs font-normal text-slate-500">/ 100</span>
          </div>
          <div className="text-xs mt-1">
            {metrics.riskScore > 70 ? (
              <span className="text-rose-400 font-medium">Critical / High Risk</span>
            ) : metrics.riskScore > 50 ? (
              <span className="text-amber-400 font-medium">Moderate Risk</span>
            ) : (
              <span className="text-emerald-400 font-medium">Controlled Risk</span>
            )}
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">Annualized Volatility</div>
          <div className="text-xl font-bold font-mono text-slate-100 mt-1">
            {(metrics.volatility * 100).toFixed(1)}%
          </div>
          <div className="text-xs text-slate-400 mt-1 font-mono">
            VIX: {mkt.vixVolatility.toFixed(1)}
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">Value at Risk (95% 1-D)</div>
          <div className="text-xl font-bold font-mono text-slate-100 mt-1 text-amber-300">
            {(metrics.var95 * 100).toFixed(2)}%
          </div>
          <div className="text-xs text-slate-400 mt-1 font-mono">
            ${Math.round(currentVal * metrics.var95).toLocaleString()}
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">Expected Shortfall (CVaR)</div>
          <div className="text-xl font-bold font-mono text-slate-100 mt-1 text-rose-400">
            {(metrics.cvar95 * 100).toFixed(2)}%
          </div>
          <div className="text-xs text-slate-400 mt-1 font-mono">
            Tail loss risk
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">Sharpe / Beta</div>
          <div className="text-xl font-bold font-mono text-slate-100 mt-1">
            {metrics.sharpeRatio.toFixed(2)} <span className="text-xs font-normal text-slate-500">/ β {metrics.portfolioBeta.toFixed(2)}</span>
          </div>
          <div className="text-xs text-slate-400 mt-1 font-mono">
            Sortino: {metrics.sortinoRatio.toFixed(2)}
          </div>
        </div>
      </div>

      {/* AI Decision Consensus Core Card */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-blue-950/40 border border-blue-900/60 rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-96 bg-blue-500/5 blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono tracking-wider text-blue-400 uppercase">
              <Zap className="w-3.5 h-3.5 text-blue-400" />
              <span>AI Investment Committee Consensus</span>
              <span className="text-slate-600">·</span>
              <span>Decision Fusion Engine</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="text-2xl font-bold text-white tracking-tight">
                {decisionFusion.consensus}
              </h2>
              <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Confidence: {(decisionFusion.confidenceScore * 100).toFixed(0)}%
              </span>
              <span className={`font-mono text-xs px-2.5 py-0.5 rounded border ${
                decisionFusion.riskLevel === 'Critical'
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
              }`}>
                Risk Level: {decisionFusion.riskLevel}
              </span>
            </div>

            <p className="text-slate-300 text-sm leading-relaxed">
              {decisionFusion.portfolioAction}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 pt-1">
              <div>
                <span className="text-slate-500">Regime:</span>{' '}
                <strong className="text-slate-200">
                  {agents.find(a => a.id === 'regime')?.metrics['Identified Regime'] || 'Monetary Tightening'}
                </strong>
              </div>
              <span className="text-slate-700">|</span>
              <div>
                <span className="text-slate-500">Agreement:</span>{' '}
                <strong className="text-slate-200">{decisionFusion.consensusAlignment}% Committee Alignment</strong>
              </div>
              <span className="text-slate-700">|</span>
              <div>
                <span className="text-slate-500">Decision Score:</span>{' '}
                <strong className="text-blue-300">{decisionFusion.decisionScore.toFixed(2)} (-1.0 to +1.0)</strong>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 min-w-[240px]">
            <button
              onClick={() => onNavigateToTab('decision')}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition cursor-pointer shadow-md"
            >
              <span>View Committee Memorandum</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigateToTab('committee')}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>Inspect 9 AI Agent Cards</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Charts & Macro Environment */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Asset Allocation Breakdown */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-blue-400" />
              <span>Portfolio Allocation Breakdown</span>
            </h3>
            <span className="font-mono text-xs text-slate-500">6 Holdings</span>
          </div>

          <div className="h-56 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={allocationData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {allocationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Value']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center pointer-events-none">
              <div className="text-xs text-slate-400 font-mono">Total AUM</div>
              <div className="text-sm font-bold font-mono text-slate-100">
                ${(currentVal / 1_000_000).toFixed(1)}M
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            {portfolio.holdings.map((h, i) => (
              <div key={h.id} className="flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                  <span className="font-semibold text-slate-200">{h.symbol}</span>
                  <span className="text-slate-500 text-[11px] truncate max-w-[120px]">{h.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-400">{h.allocationPct.toFixed(1)}%</span>
                  {isSimulated && (
                    <span className={h.simulatedReturn < 0 ? 'text-rose-400' : 'text-emerald-400'}>
                      {(h.simulatedReturn * 100).toFixed(1)}%
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center Column: Projected Portfolio Stress Trajectory */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              <span>Portfolio Stress Trajectory ($ Millions)</span>
            </h3>
            <span className="font-mono text-xs text-slate-500">
              {isSimulated ? 'Under Active Scenario' : 'Baseline vs Projections'}
            </span>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceCurve}>
                <defs>
                  <linearGradient id="baselineGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="simGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="period" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={['dataMin - 0.5', 'dataMax + 0.5']} />
                <Tooltip
                  formatter={(val: any) => [`$${val}M`, 'Portfolio Value']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="baseline" stroke="#3B82F6" fillOpacity={1} fill="url(#baselineGrad)" name="Baseline Trajectory" />
                {isSimulated && (
                  <Area type="monotone" dataKey="simulated" stroke="#EF4444" fillOpacity={1} fill="url(#simGrad)" name="Simulated Shock Value" />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-lg text-xs space-y-1.5">
            <div className="text-slate-300 font-semibold flex items-center justify-between">
              <span>Tail-Risk Drawdown Limit:</span>
              <span className="font-mono text-rose-400">{(metrics.maxDrawdown * 100).toFixed(1)}% Max Potential</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Under extreme scenario assumptions, unhedged losses can cascade due to multiple compression and beta amplification. The AI committee recommends synthetic put ladders to limit losses.
            </p>
          </div>
        </div>

        {/* Right Column: Macroeconomic & Market Snapshot */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" />
              <span>Digital Twin Macro State</span>
            </h3>
            <span className="font-mono text-[11px] text-blue-400">Live Parameters</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="p-2.5 bg-slate-950/60 border border-slate-800/80 rounded">
              <div className="text-slate-500 text-[11px]">CPI Inflation</div>
              <div className="text-slate-200 font-bold text-sm mt-0.5">{econ.inflation.toFixed(1)}%</div>
              <div className="text-[10px] text-slate-500">Target: 2.0%</div>
            </div>

            <div className="p-2.5 bg-slate-950/60 border border-slate-800/80 rounded">
              <div className="text-slate-500 text-[11px]">Fed Funds Rate</div>
              <div className="text-slate-200 font-bold text-sm mt-0.5">{econ.interestRate.toFixed(2)}%</div>
              <div className="text-[10px] text-slate-500">Real: +{(econ.interestRate - econ.inflation).toFixed(2)}%</div>
            </div>

            <div className="p-2.5 bg-slate-950/60 border border-slate-800/80 rounded">
              <div className="text-slate-500 text-[11px]">10Y-2Y Spread</div>
              <div className="text-amber-400 font-bold text-sm mt-0.5">{econ.yieldCurveSpread} bps</div>
              <div className="text-[10px] text-slate-500">Inverted Curve</div>
            </div>

            <div className="p-2.5 bg-slate-950/60 border border-slate-800/80 rounded">
              <div className="text-slate-500 text-[11px]">GDP Growth</div>
              <div className="text-slate-200 font-bold text-sm mt-0.5">{econ.gdpGrowth.toFixed(1)}%</div>
              <div className="text-[10px] text-slate-500">Annualized</div>
            </div>

            <div className="p-2.5 bg-slate-950/60 border border-slate-800/80 rounded">
              <div className="text-slate-500 text-[11px]">WTI Crude Oil</div>
              <div className="text-slate-200 font-bold text-sm mt-0.5">${econ.oilPrice.toFixed(1)}</div>
              <div className="text-[10px] text-slate-500">USD/bbl</div>
            </div>

            <div className="p-2.5 bg-slate-950/60 border border-slate-800/80 rounded">
              <div className="text-slate-500 text-[11px]">VIX Volatility</div>
              <div className="text-slate-200 font-bold text-sm mt-0.5">{mkt.vixVolatility.toFixed(1)}</div>
              <div className="text-[10px] text-slate-500">{mkt.vixVolatility > 20 ? 'Elevated' : 'Subdued'}</div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80">
            <button
              onClick={() => onNavigateToTab('twin')}
              className="w-full py-2 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 rounded text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <span>Explore Digital Twin Environment</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* D3-based Interactive Yield Curve Visualization */}
      <D3YieldCurve
        activeScenario={digitalTwin.activeScenario}
        isSimulated={isSimulated}
      />

      {/* Predefined Stress Scenarios Quick-Launcher */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Instant Stress Test Scenarios</span>
            </h3>
            <p className="text-xs text-slate-400">
              Select a predefined institutional macro scenario to simulate through the Digital Twin and invoke multi-agent committee deliberation.
            </p>
          </div>
          <button
            onClick={() => onNavigateToTab('scenarios')}
            className="text-xs text-blue-400 hover:text-blue-300 font-mono flex items-center gap-1 cursor-pointer"
          >
            <span>Open Custom Scenario Builder</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3 pt-2">
          {predefinedScenarios.map((sc) => {
            const isCurrent = digitalTwin.activeScenario?.id === sc.id;
            return (
              <div
                key={sc.id}
                className={`p-3.5 rounded-lg border transition cursor-pointer flex flex-col justify-between ${
                  isCurrent
                    ? 'bg-amber-950/40 border-amber-500/80 shadow-md ring-1 ring-amber-500/50'
                    : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-800/60'
                }`}
                onClick={() => onSelectScenario(sc)}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-500 uppercase">{sc.category}</span>
                    {isCurrent && <span className="text-amber-400 font-bold">ACTIVE</span>}
                  </div>
                  <h4 className="text-xs font-semibold text-slate-200 line-clamp-1">{sc.name}</h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{sc.description}</p>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-500">
                    Inf {sc.parameters.inflationChange >= 0 ? '+' : ''}{sc.parameters.inflationChange}% · Rate {sc.parameters.rateChange >= 0 ? '+' : ''}{sc.parameters.rateChange}%
                  </span>
                  <span className="text-blue-400 flex items-center gap-0.5">
                    Run <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
