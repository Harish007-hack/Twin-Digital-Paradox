import React, { useState } from 'react';
import { 
  Sliders, 
  Play, 
  RotateCcw, 
  Save, 
  Flame, 
  ShieldAlert, 
  AlertTriangle, 
  TrendingDown, 
  Check, 
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { Scenario, ScenarioParameters } from '../types';

interface ScenarioBuilderViewProps {
  activeScenario: Scenario | null;
  predefinedScenarios: Scenario[];
  onRunScenario: (scenario: Scenario) => void;
  onResetScenario: () => void;
  onSaveCustomScenario: (scenario: Scenario) => void;
}

export const ScenarioBuilderView: React.FC<ScenarioBuilderViewProps> = ({
  activeScenario,
  predefinedScenarios,
  onRunScenario,
  onResetScenario,
  onSaveCustomScenario,
}) => {
  const [name, setName] = useState('Custom Macro Stress Scenario');
  const [description, setDescription] = useState('Custom scenario modeling stagflationary pressures and credit tightening.');
  const [category, setCategory] = useState<Scenario['category']>('Custom');

  // Parameters
  const [inflationChange, setInflationChange] = useState(4.0);
  const [rateChange, setRateChange] = useState(1.5);
  const [gdpChange, setGdpChange] = useState(-1.0);
  const [oilPriceChange, setOilPriceChange] = useState(20.0);
  const [marketShock, setMarketShock] = useState(-12.0);
  const [volatilityChange, setVolatilityChange] = useState(14.0);

  const handleApplyPredefined = (sc: Scenario) => {
    setName(sc.name);
    setDescription(sc.description);
    setCategory(sc.category);
    setInflationChange(sc.parameters.inflationChange);
    setRateChange(sc.parameters.rateChange);
    setGdpChange(sc.parameters.gdpChange);
    setOilPriceChange(sc.parameters.oilPriceChange);
    setMarketShock(sc.parameters.marketShock);
    setVolatilityChange(sc.parameters.volatilityChange);
    onRunScenario(sc);
  };

  const handleRunCustom = () => {
    const custom: Scenario = {
      id: `custom-${Date.now()}`,
      name,
      description,
      category: 'Custom',
      isPredefined: false,
      expectedRegime: inflationChange > 3 ? 'Stagflation Shock' : 'Custom Shock',
      parameters: {
        inflationChange: Number(inflationChange),
        rateChange: Number(rateChange),
        gdpChange: Number(gdpChange),
        unemploymentChange: gdpChange < 0 ? Math.abs(gdpChange) * 0.8 : 0,
        oilPriceChange: Number(oilPriceChange),
        marketShock: Number(marketShock),
        volatilityChange: Number(volatilityChange),
        correlationShift: 0.2,
      },
    };
    onRunScenario(custom);
  };

  const handleSave = () => {
    const custom: Scenario = {
      id: `saved-${Date.now()}`,
      name,
      description,
      category: 'Custom',
      isPredefined: false,
      expectedRegime: 'Custom Macro Scenario',
      parameters: {
        inflationChange: Number(inflationChange),
        rateChange: Number(rateChange),
        gdpChange: Number(gdpChange),
        unemploymentChange: gdpChange < 0 ? Math.abs(gdpChange) * 0.8 : 0,
        oilPriceChange: Number(oilPriceChange),
        marketShock: Number(marketShock),
        volatilityChange: Number(volatilityChange),
        correlationShift: 0.2,
      },
    };
    onSaveCustomScenario(custom);
    handleRunCustom();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-amber-400 font-semibold tracking-wider uppercase">EVENT ENGINE</span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">Hypothetical Stress Testing</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Scenario Builder & Financial Stress Engine</h2>
          <p className="text-xs text-slate-400">
            Define macroeconomic and capital market shocks to simulate their downstream impact on portfolio returns, Value-at-Risk, and multi-agent committee consensus.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeScenario && (
            <button
              onClick={onResetScenario}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Baseline</span>
            </button>
          )}

          <button
            onClick={handleRunCustom}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer shadow-md"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run Digital Twin Simulation</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Predefined library (left) + Custom Parameter Form (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Predefined Scenarios List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Institutional Predefined Scenarios</span>
            </h3>
            <span className="text-xs text-slate-500 font-mono">5 Tested Models</span>
          </div>

          <div className="space-y-2.5">
            {predefinedScenarios.map((sc) => {
              const isSelected = activeScenario?.id === sc.id;
              return (
                <div
                  key={sc.id}
                  onClick={() => handleApplyPredefined(sc)}
                  className={`p-3.5 rounded-lg border transition cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-amber-950/40 border-amber-500/80 shadow-md ring-1 ring-amber-500/40'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase text-slate-400 px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800">
                      {sc.category}
                    </span>
                    {isSelected && (
                      <span className="text-[11px] font-mono text-amber-400 font-semibold flex items-center gap-1">
                        <Check className="w-3 h-3" /> Active Shock
                      </span>
                    )}
                  </div>

                  <h4 className="text-xs font-bold text-slate-100">{sc.name}</h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{sc.description}</p>

                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-800/80">
                    <span className="text-slate-300">Inf {sc.parameters.inflationChange >= 0 ? '+' : ''}{sc.parameters.inflationChange}%</span>
                    <span>·</span>
                    <span className="text-slate-300">Rate {sc.parameters.rateChange >= 0 ? '+' : ''}{sc.parameters.rateChange}%</span>
                    <span>·</span>
                    <span className="text-slate-300">Oil {sc.parameters.oilPriceChange >= 0 ? '+' : ''}{sc.parameters.oilPriceChange}%</span>
                    <span>·</span>
                    <span className="text-rose-400">Equity {sc.parameters.marketShock}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Custom Scenario Form (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-blue-400" />
                <span>Custom Shock Calibration</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Adjust sensitivity parameters to test non-linear institutional transmission channels.
              </p>
            </div>
            <button
              onClick={handleSave}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded text-xs font-mono flex items-center gap-1 cursor-pointer"
            >
              <Save className="w-3 h-3" /> Save Scenario
            </button>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Scenario Title</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Description / Thesis</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500 font-sans"
                />
              </div>
            </div>

            {/* Parameter Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              {/* Inflation Change */}
              <div className="space-y-1.5 p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300">Inflation Shock (CPI Delta)</span>
                  <span className="text-amber-400 font-bold">{inflationChange >= 0 ? `+${inflationChange}` : inflationChange}%</span>
                </div>
                <input
                  type="range"
                  min="-4"
                  max="10"
                  step="0.5"
                  value={inflationChange}
                  onChange={(e) => setInflationChange(Number(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>-4.0% Deflation</span>
                  <span>+10.0% Stagflation Spike</span>
                </div>
              </div>

              {/* Interest Rate Change */}
              <div className="space-y-1.5 p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300">Interest Rate Shock (Fed Funds)</span>
                  <span className="text-blue-400 font-bold">{rateChange >= 0 ? `+${rateChange}` : rateChange}%</span>
                </div>
                <input
                  type="range"
                  min="-3"
                  max="5"
                  step="0.25"
                  value={rateChange}
                  onChange={(e) => setRateChange(Number(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>-3.0% Easing</span>
                  <span>+5.0% Hawkish Volcker</span>
                </div>
              </div>

              {/* GDP Change */}
              <div className="space-y-1.5 p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300">GDP Growth Change</span>
                  <span className={gdpChange < 0 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                    {gdpChange >= 0 ? `+${gdpChange}` : gdpChange}%
                  </span>
                </div>
                <input
                  type="range"
                  min="-6"
                  max="4"
                  step="0.5"
                  value={gdpChange}
                  onChange={(e) => setGdpChange(Number(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>-6.0% Severe Contraction</span>
                  <span>+4.0% Boom</span>
                </div>
              </div>

              {/* Oil Price Change */}
              <div className="space-y-1.5 p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300">WTI Crude Oil Shock</span>
                  <span className="text-amber-400 font-bold">{oilPriceChange >= 0 ? `+${oilPriceChange}` : oilPriceChange}%</span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="80"
                  step="5"
                  value={oilPriceChange}
                  onChange={(e) => setOilPriceChange(Number(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>-50% Collapse</span>
                  <span>+80% Embargo Spike</span>
                </div>
              </div>

              {/* Market Equity Shock */}
              <div className="space-y-1.5 p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300">Broad Equity Market Shock</span>
                  <span className={marketShock < 0 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                    {marketShock >= 0 ? `+${marketShock}` : marketShock}%
                  </span>
                </div>
                <input
                  type="range"
                  min="-40"
                  max="20"
                  step="2"
                  value={marketShock}
                  onChange={(e) => setMarketShock(Number(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>-40% Market Crash</span>
                  <span>+20% Melt-Up</span>
                </div>
              </div>

              {/* Volatility Change (VIX points) */}
              <div className="space-y-1.5 p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300">VIX Volatility Shift</span>
                  <span className="text-rose-400 font-bold">+{volatilityChange} pts</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  step="2"
                  value={volatilityChange}
                  onChange={(e) => setVolatilityChange(Number(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>+0 pts (Unchanged)</span>
                  <span>+40 pts (Panic Freeze)</span>
                </div>
              </div>
            </div>

            {/* Expected Transmission Feedback */}
            <div className="p-3.5 bg-blue-950/20 border border-blue-900/40 rounded-lg space-y-1 text-xs">
              <div className="font-semibold text-blue-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                <span>Deterministic Sensitivity Transmission:</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Interest rate increase of <strong>+{rateChange}%</strong> exerts <strong>-{(rateChange * 1.85).toFixed(1)}%</strong> DCF multiple pressure on Technology (XLK), while oil increase of <strong>+{oilPriceChange}%</strong> provides <strong>+{(oilPriceChange * 0.65).toFixed(1)}%</strong> revenue upside for Energy (XLE). Gold acts as an inflation debasement hedge.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
