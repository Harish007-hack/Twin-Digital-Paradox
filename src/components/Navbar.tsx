import React from 'react';
import { 
  Activity, 
  RotateCcw, 
  Cpu, 
  ShieldAlert, 
  Layers, 
  Sliders, 
  Users, 
  FileText, 
  TrendingDown, 
  PieChart,
  UserCheck
} from 'lucide-react';
import { DigitalTwinState, Scenario } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  digitalTwin: DigitalTwinState;
  activeScenario: Scenario | null;
  onResetScenario: () => void;
  userRole: string;
  setUserRole: (role: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  digitalTwin,
  activeScenario,
  onResetScenario,
  userRole,
  setUserRole,
}) => {
  const tabs = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: Activity },
    { id: 'portfolio', label: 'Portfolio Analytics', icon: PieChart },
    { id: 'twin', label: 'Digital Twin Environment', icon: Layers },
    { id: 'scenarios', label: 'Scenario Simulator', icon: Sliders },
    { id: 'committee', label: 'AI Committee (9 Agents)', icon: Users },
    { id: 'decision', label: 'Decision Report & Fusion', icon: FileText },
    { id: 'hedging', label: 'Hedging & Benchmark', icon: TrendingDown },
  ];

  const currentAUM = digitalTwin.isSimulated
    ? digitalTwin.portfolio.simulatedTotalValue
    : digitalTwin.portfolio.totalValue;

  const returnPct = digitalTwin.isSimulated
    ? (digitalTwin.portfolio.simulatedReturn * 100)
    : 0;

  return (
    <header className="border-b border-slate-800 bg-slate-950/95 sticky top-0 z-40 backdrop-blur">
      {/* Top institutional status bar */}
      <div className="px-4 py-2 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 font-mono font-semibold tracking-wider text-slate-100">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>INSTITUTIONAL DIGITAL TWIN</span>
            <span className="text-slate-600">/</span>
            <span className="text-blue-400 font-normal">DECISION INTELLIGENCE PLATFORM</span>
          </div>

          <span className="text-slate-700 hidden sm:inline">|</span>

          <div className="hidden md:flex items-center gap-2 text-slate-400">
            <span>AUM:</span>
            <span className="font-mono text-slate-200 font-medium">
              ${(currentAUM / 1_000_000).toFixed(2)}M USD
            </span>
            {digitalTwin.isSimulated && (
              <span className={`font-mono font-semibold ${returnPct < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                ({returnPct >= 0 ? '+' : ''}{returnPct.toFixed(2)}% under shock)
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {activeScenario ? (
            <div className="flex items-center gap-2 px-2.5 py-1 bg-amber-950/50 border border-amber-800/70 text-amber-300 rounded text-xs">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>Stress Scenario: <strong>{activeScenario.name}</strong></span>
              <button
                onClick={onResetScenario}
                className="ml-1 text-amber-200 hover:text-white flex items-center gap-1 font-mono text-[11px] underline cursor-pointer"
                title="Reset simulation to baseline state"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
              <span>Baseline Market Regime: <strong>Late-Cycle Restrictive</strong></span>
            </div>
          )}

          <div className="flex items-center gap-1 text-slate-400 pl-2 border-l border-slate-800">
            <UserCheck className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-0.5 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="pm">Dr. Sterling (Senior PM)</option>
              <option value="cro">Elena Rostova (Chief Risk Officer)</option>
              <option value="quant">Alex Chen (Lead Quant)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main navigation tabs */}
      <nav className="px-4 flex items-center gap-1 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-3 px-3.5 border-b-2 text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'border-blue-500 text-blue-400 bg-slate-900/40'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
};
