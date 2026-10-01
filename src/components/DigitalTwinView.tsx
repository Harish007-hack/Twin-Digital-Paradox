import React, { useState } from 'react';
import { 
  Layers, 
  Cpu, 
  ArrowDown, 
  ArrowRight, 
  Globe, 
  TrendingUp, 
  Briefcase, 
  ShieldAlert, 
  Zap, 
  Sliders, 
  Flame, 
  Activity,
  CheckCircle2
} from 'lucide-react';
import { DigitalTwinState, Scenario } from '../types';

interface DigitalTwinViewProps {
  digitalTwin: DigitalTwinState;
  onSelectScenario: (scenario: Scenario) => void;
  predefinedScenarios: Scenario[];
}

export const DigitalTwinView: React.FC<DigitalTwinViewProps> = ({
  digitalTwin,
  onSelectScenario,
  predefinedScenarios,
}) => {
  const [selectedLayer, setSelectedLayer] = useState<'all' | 'economy' | 'market' | 'sectors' | 'portfolio'>('all');

  const { isSimulated, activeScenario } = digitalTwin;
  const econ = isSimulated ? digitalTwin.simulatedEconomy : digitalTwin.economy;
  const mkt = isSimulated ? digitalTwin.simulatedMarket : digitalTwin.market;
  const port = digitalTwin.portfolio;
  const metrics = isSimulated ? port.simulatedRiskMetrics : port.riskMetrics;

  return (
    <div className="space-y-6">
      {/* Top Banner explaining the Digital Twin */}
      <div className="bg-slate-900/70 border border-slate-800 p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-mono text-blue-400">
            <Cpu className="w-4 h-4 text-blue-400 animate-pulse" />
            <span>CENTRALIZED FINANCIAL DIGITAL TWIN ENGINE</span>
            <span className="text-slate-600">·</span>
            <span>SYSTEM STATE MODEL</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Virtual Financial Market Simulation Environment
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            The Digital Twin maintains a synchronized synthetic representation of the global financial system. Shocks applied in the Event Engine propagate deterministically across macroeconomic variables, market microstructures, sector risk factors, and institutional portfolio holdings.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto font-mono text-xs">
          <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-slate-300">Twin Clock: <strong>2026.Q3</strong></span>
          </div>
          {isSimulated && (
            <div className="px-3 py-1.5 bg-amber-950/60 border border-amber-800 rounded text-amber-300 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Shock Propagated</span>
            </div>
          )}
        </div>
      </div>

      {/* Layer Filter Buttons */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-mono">
        <span className="text-slate-500 mr-2">Focus Layer:</span>
        {[
          { id: 'all', label: 'Full System View' },
          { id: 'economy', label: '1. Economic Environment' },
          { id: 'market', label: '2. Market Environment' },
          { id: 'sectors', label: '3. Sector & Assets' },
          { id: 'portfolio', label: '4. Portfolio State' },
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => setSelectedLayer(btn.id as any)}
            className={`px-3 py-1.5 rounded transition cursor-pointer ${
              selectedLayer === btn.id
                ? 'bg-blue-600 text-white font-medium'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Visual Digital Twin Architecture Flow Canvas */}
      <div className="space-y-4">
        {/* Layer 0: Active Scenario / Event Engine */}
        <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-900/60 rounded-xl p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-mono text-amber-400 uppercase tracking-wider">LAYER 0: EVENT ENGINE & SHOCKS</div>
                <h4 className="text-sm font-semibold text-slate-100">
                  {activeScenario ? activeScenario.name : 'Baseline Market Conditions (No Active Shock)'}
                </h4>
              </div>
            </div>

            {activeScenario && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-amber-200">
                <span className="bg-amber-950/80 px-2 py-1 rounded border border-amber-800/80">
                  Inf: +{activeScenario.parameters.inflationChange}%
                </span>
                <span className="bg-amber-950/80 px-2 py-1 rounded border border-amber-800/80">
                  Rate: +{activeScenario.parameters.rateChange}%
                </span>
                <span className="bg-amber-950/80 px-2 py-1 rounded border border-amber-800/80">
                  Oil: +{activeScenario.parameters.oilPriceChange}%
                </span>
                <span className="bg-amber-950/80 px-2 py-1 rounded border border-amber-800/80">
                  VIX: +{activeScenario.parameters.volatilityChange}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Downward Propagation Arrow */}
        <div className="flex justify-center -my-2 text-slate-600">
          <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            <ArrowDown className="w-3.5 h-3.5 text-blue-400" />
            <span>Macro Parameter Transmission</span>
          </div>
        </div>

        {/* Layer 1: Macroeconomic Environment */}
        {(selectedLayer === 'all' || selectedLayer === 'economy') && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded bg-blue-500/10 border border-blue-500/30 text-blue-400">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-mono text-blue-400 uppercase">LAYER 1</div>
                  <h3 className="text-sm font-semibold text-slate-100">Macroeconomic Environment</h3>
                </div>
              </div>
              <span className="font-mono text-xs text-slate-500">Exogenous Fundamentals</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">Headline CPI</div>
                <div className="text-base font-bold text-slate-100 mt-1">{econ.inflation.toFixed(1)}%</div>
                <div className="text-[10px] text-slate-500">Fed Target: 2.0%</div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">Fed Funds Policy</div>
                <div className="text-base font-bold text-slate-100 mt-1">{econ.interestRate.toFixed(2)}%</div>
                <div className="text-[10px] text-slate-500">Real: +{(econ.interestRate - econ.inflation).toFixed(2)}%</div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">10Y-2Y Yield Curve</div>
                <div className="text-base font-bold text-amber-400 mt-1">{econ.yieldCurveSpread} bps</div>
                <div className="text-[10px] text-slate-500">Recession Signal</div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">Annual GDP Growth</div>
                <div className="text-base font-bold text-slate-100 mt-1">{econ.gdpGrowth.toFixed(1)}%</div>
                <div className="text-[10px] text-slate-500">Potential: 2.2%</div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">Unemployment</div>
                <div className="text-base font-bold text-slate-100 mt-1">{econ.unemployment.toFixed(1)}%</div>
                <div className="text-[10px] text-slate-500">NAIRU: 4.2%</div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">WTI Crude Oil</div>
                <div className="text-base font-bold text-slate-100 mt-1">${econ.oilPrice.toFixed(1)}</div>
                <div className="text-[10px] text-slate-500">USD per barrel</div>
              </div>
            </div>
          </div>
        )}

        {/* Downward Propagation Arrow */}
        <div className="flex justify-center -my-2 text-slate-600">
          <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            <ArrowDown className="w-3.5 h-3.5 text-blue-400" />
            <span>Discount Rates & Volatility Coupling</span>
          </div>
        </div>

        {/* Layer 2: Financial Market Environment */}
        {(selectedLayer === 'all' || selectedLayer === 'market') && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-mono text-emerald-400 uppercase">LAYER 2</div>
                  <h3 className="text-sm font-semibold text-slate-100">Financial Market Environment</h3>
                </div>
              </div>
              <span className="font-mono text-xs text-slate-500">Asset Pricing & Liquidity</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">S&P 500 Benchmark</div>
                <div className="text-base font-bold text-slate-100 mt-1">{mkt.sp500Level}</div>
                <div className="text-[10px] text-slate-500">YTD: +{mkt.marketReturnYTD}%</div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">VIX Volatility Index</div>
                <div className={`text-base font-bold mt-1 ${mkt.vixVolatility > 22 ? 'text-rose-400' : 'text-slate-100'}`}>
                  {mkt.vixVolatility.toFixed(1)}
                </div>
                <div className="text-[10px] text-slate-500">{mkt.vixVolatility > 22 ? 'Vol Spike' : 'Normal Regime'}</div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">Market Trend Regime</div>
                <div className="text-base font-bold text-amber-400 mt-1">{mkt.marketTrend}</div>
                <div className="text-[10px] text-slate-500">Strength: {mkt.trendStrength}/100</div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">Liquidity Conditions</div>
                <div className="text-base font-bold text-slate-100 mt-1">{mkt.liquidityIndex} / 100</div>
                <div className="text-[10px] text-slate-500">Treasury Repo Depth</div>
              </div>
            </div>
          </div>
        )}

        {/* Downward Propagation Arrow */}
        <div className="flex justify-center -my-2 text-slate-600">
          <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            <ArrowDown className="w-3.5 h-3.5 text-blue-400" />
            <span>Sector Earnings Sensitivity & DCF Multiples</span>
          </div>
        </div>

        {/* Layer 3: Company & Sector Environment */}
        {(selectedLayer === 'all' || selectedLayer === 'sectors') && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded bg-purple-500/10 border border-purple-500/30 text-purple-400">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-mono text-purple-400 uppercase">LAYER 3</div>
                  <h3 className="text-sm font-semibold text-slate-100">Sectors & Asset Classes</h3>
                </div>
              </div>
              <span className="font-mono text-xs text-slate-500">Factor Sensitivities</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs font-mono">
              {Object.entries(digitalTwin.sectors).map(([secName, sec]) => (
                <div key={sec.symbol} className="p-3 bg-slate-950 border border-slate-800 rounded space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-100">{sec.symbol}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                      sec.outlook === 'Bullish' ? 'bg-emerald-500/20 text-emerald-300' :
                      sec.outlook === 'Bearish' ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {sec.outlook}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 font-sans truncate">{sec.name}</div>
                  <div className="space-y-1 text-[10px] text-slate-400 pt-1 border-t border-slate-800/80">
                    <div className="flex justify-between">
                      <span>Forward P/E:</span>
                      <strong className="text-slate-200">{sec.peRatio > 0 ? `${sec.peRatio}x` : 'N/A'}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Rate Sens:</span>
                      <strong className={sec.rateSensitivity > 1 ? 'text-rose-400' : 'text-slate-300'}>
                        {sec.rateSensitivity > 0 ? `-${sec.rateSensitivity}` : `+${Math.abs(sec.rateSensitivity)}`}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Inf Sens:</span>
                      <strong className={sec.inflationSensitivity > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {sec.inflationSensitivity >= 0 ? `+${sec.inflationSensitivity}` : sec.inflationSensitivity}
                      </strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Downward Propagation Arrow */}
        <div className="flex justify-center -my-2 text-slate-600">
          <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            <ArrowDown className="w-3.5 h-3.5 text-blue-400" />
            <span>Portfolio Weighting Aggregation & Value-at-Risk</span>
          </div>
        </div>

        {/* Layer 4: Portfolio State & Risk Budget */}
        {(selectedLayer === 'all' || selectedLayer === 'portfolio') && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded bg-blue-500/10 border border-blue-500/30 text-blue-400">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-mono text-blue-400 uppercase">LAYER 4</div>
                  <h3 className="text-sm font-semibold text-slate-100">Institutional Portfolio State</h3>
                </div>
              </div>
              <span className="font-mono text-xs text-slate-500">End State & Fiduciary Mandate</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">Total Portfolio Value</div>
                <div className="text-base font-bold text-slate-100 mt-1">
                  ${(isSimulated ? port.simulatedTotalValue / 1_000_000 : port.totalValue / 1_000_000).toFixed(2)}M
                </div>
                <div className="text-[10px] text-slate-500">
                  {isSimulated ? `${(port.simulatedReturn * 100).toFixed(2)}% Return` : 'Baseline Par'}
                </div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">Portfolio Risk Score</div>
                <div className={`text-base font-bold mt-1 ${metrics.riskScore > 70 ? 'text-rose-400' : 'text-slate-100'}`}>
                  {metrics.riskScore} / 100
                </div>
                <div className="text-[10px] text-slate-500">Composite Index</div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">Daily VaR (95%)</div>
                <div className="text-base font-bold text-amber-300 mt-1">{(metrics.var95 * 100).toFixed(2)}%</div>
                <div className="text-[10px] text-slate-500">${Math.round(port.totalValue * metrics.var95).toLocaleString()}</div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-500 text-[11px]">Cash & Liquidity Buffer</div>
                <div className="text-base font-bold text-slate-100 mt-1">
                  {port.holdings.find(h => h.symbol === 'USD_CASH')?.allocationPct.toFixed(1) || 10}%
                </div>
                <div className="text-[10px] text-slate-500">T-Bill / Repo Cash</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
