import React, { useState } from 'react';
import { 
  Users, 
  BrainCircuit, 
  Sparkles, 
  ShieldAlert, 
  TrendingUp, 
  TrendingDown, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  RefreshCw, 
  Activity,
  Layers,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { AgentOutput, DecisionFusionResult, DigitalTwinState, Scenario } from '../types';

interface AICommitteeViewProps {
  agents: AgentOutput[];
  decisionFusion: DecisionFusionResult;
  digitalTwin: DigitalTwinState;
  onRunDeliberation: () => Promise<void>;
  isDeliberating: boolean;
  onNavigateToTab: (tab: string) => void;
}

export const AICommitteeView: React.FC<AICommitteeViewProps> = ({
  agents,
  decisionFusion,
  digitalTwin,
  onRunDeliberation,
  isDeliberating,
  onNavigateToTab,
}) => {
  const [selectedAgentId, setSelectedAgentId] = useState<string>('portfolio_manager');
  const [showWorkflow, setShowWorkflow] = useState<boolean>(true);

  const selectedAgent = agents.find(a => a.id === selectedAgentId) || agents[agents.length - 1];

  const getBadgeColor = (view: AgentOutput['view']) => {
    switch (view) {
      case 'Strongly Bullish':
      case 'Bullish':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'Strongly Bearish':
      case 'Bearish':
      case 'High Risk':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
      case 'Defensive':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      default:
        return 'text-slate-400 bg-slate-800 border-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-400 font-semibold tracking-wider uppercase">MULTI-AGENT INTELLIGENCE</span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">9 Specialized Autonomous Roles</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Institutional Investment Committee Room</h2>
          <p className="text-xs text-slate-400">
            Independent AI agents analyze deterministic financial conditions in parallel and feed structured signals into the Decision Fusion Engine.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onRunDeliberation}
            disabled={isDeliberating}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white rounded-lg text-xs font-medium flex items-center gap-2 transition cursor-pointer shadow-md"
          >
            {isDeliberating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Committee Deliberating with Gemini...</span>
              </>
            ) : (
              <>
                <BrainCircuit className="w-3.5 h-3.5" />
                <span>Run Committee Deliberation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Visual Workflow Diagram */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-300 font-mono uppercase flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            <span>Multi-Agent Collaborative Architecture</span>
          </h3>
          <button
            onClick={() => setShowWorkflow(!showWorkflow)}
            className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 font-mono cursor-pointer"
          >
            {showWorkflow ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{showWorkflow ? 'Hide Diagram' : 'Show Diagram'}</span>
          </button>
        </div>

        {showWorkflow && (
          <div className="p-4 bg-slate-950/80 border border-slate-800/80 rounded-lg overflow-x-auto">
            <div className="min-w-[760px] flex items-center justify-between gap-2 text-xs font-mono">
              {/* Step 1 */}
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-center w-36 space-y-1">
                <div className="text-[10px] text-amber-400 uppercase font-bold">1. Input</div>
                <div className="font-semibold text-slate-200">Scenario Shock</div>
                <div className="text-[10px] text-slate-500">Event Engine</div>
              </div>

              <ArrowRight className="w-4 h-4 text-slate-600 flex-shrink-0" />

              {/* Step 2 */}
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-center w-36 space-y-1">
                <div className="text-[10px] text-blue-400 uppercase font-bold">2. Digital Twin</div>
                <div className="font-semibold text-slate-200">State Transition</div>
                <div className="text-[10px] text-slate-500">Macro/Market Sync</div>
              </div>

              <ArrowRight className="w-4 h-4 text-slate-600 flex-shrink-0" />

              {/* Step 3: Parallel Agents */}
              <div className="p-2.5 rounded bg-blue-950/40 border border-blue-800/80 text-center w-48 space-y-1">
                <div className="text-[10px] text-emerald-400 uppercase font-bold">3. Parallel Execution</div>
                <div className="font-semibold text-slate-100">6 Domain Analysts</div>
                <div className="text-[10px] text-slate-400">Macro · Fund · Tech · Risk · Sent · Sect</div>
              </div>

              <ArrowRight className="w-4 h-4 text-slate-600 flex-shrink-0" />

              {/* Step 4: Hedging */}
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-center w-36 space-y-1">
                <div className="text-[10px] text-purple-400 uppercase font-bold">4. Derivatives</div>
                <div className="font-semibold text-slate-200">Hedging Agent</div>
                <div className="text-[10px] text-slate-500">Puts · Futures</div>
              </div>

              <ArrowRight className="w-4 h-4 text-slate-600 flex-shrink-0" />

              {/* Step 5: Decision Fusion */}
              <div className="p-2.5 rounded bg-emerald-950/40 border border-emerald-800 text-center w-44 space-y-1">
                <div className="text-[10px] text-emerald-300 uppercase font-bold">5. Decision Fusion</div>
                <div className="font-semibold text-emerald-200">Weighted Consensus</div>
                <div className="text-[10px] text-emerald-400">Conflict Detection</div>
              </div>

              <ArrowRight className="w-4 h-4 text-slate-600 flex-shrink-0" />

              {/* Step 6: Chair */}
              <div className="p-2.5 rounded bg-slate-900 border border-slate-700 text-center w-36 space-y-1">
                <div className="text-[10px] text-amber-400 uppercase font-bold">6. Mandate</div>
                <div className="font-semibold text-slate-100">Portfolio Mgr</div>
                <div className="text-[10px] text-slate-400">Execution Plan</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Grid: 9 Agent Cards (Left 2 cols) + Selected Agent Inspector (Right 1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agent Cards Grid */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {agents.map((agent) => {
            const isSelected = selectedAgentId === agent.id;
            return (
              <div
                key={agent.id}
                onClick={() => setSelectedAgentId(agent.id)}
                className={`p-4 rounded-xl border transition cursor-pointer flex flex-col justify-between space-y-3 ${
                  isSelected
                    ? 'bg-slate-900 border-blue-500 ring-1 ring-blue-500/50 shadow-lg'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-mono text-xs font-bold text-blue-400">
                      {agent.avatarInitials}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-100 line-clamp-1">{agent.name}</h4>
                      <p className="text-[11px] text-slate-400 line-clamp-1">{agent.role}</p>
                    </div>
                  </div>

                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border whitespace-nowrap ${getBadgeColor(agent.view)}`}>
                    {agent.view}
                  </span>
                </div>

                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                  {agent.recommendation}
                </p>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-400">
                    Conf: <strong className="text-slate-200">{(agent.confidence * 100).toFixed(0)}%</strong>
                  </span>

                  <span className="text-slate-400">
                    Score: <strong className={agent.directionalScore < 0 ? 'text-rose-400' : 'text-emerald-400'}>
                      {agent.directionalScore >= 0 ? `+${agent.directionalScore.toFixed(2)}` : agent.directionalScore.toFixed(2)}
                    </strong>
                  </span>

                  <span className="text-blue-400 flex items-center gap-0.5 text-[10px]">
                    Inspect <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Agent Inspector Panel */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="border-b border-slate-800 pb-3 flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono text-blue-400 uppercase tracking-wider">AGENT INSPECTOR</div>
              <h3 className="text-sm font-bold text-white mt-0.5">{selectedAgent.name}</h3>
              <p className="text-xs text-slate-400">{selectedAgent.role}</p>
            </div>
            <span className={`text-xs font-mono px-2.5 py-1 rounded border ${getBadgeColor(selectedAgent.view)}`}>
              {selectedAgent.view}
            </span>
          </div>

          {/* Directional Score Bar */}
          <div className="space-y-1.5 p-3 bg-slate-950 border border-slate-800 rounded-lg">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">Directional Stance</span>
              <span className={selectedAgent.directionalScore < 0 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                {selectedAgent.directionalScore >= 0 ? `+${selectedAgent.directionalScore.toFixed(2)}` : selectedAgent.directionalScore.toFixed(2)}
              </span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full relative overflow-hidden flex">
              <div className="w-1/2 h-full flex justify-end">
                {selectedAgent.directionalScore < 0 && (
                  <div
                    className="h-full bg-rose-500 rounded-l-full"
                    style={{ width: `${Math.abs(selectedAgent.directionalScore) * 100}%` }}
                  ></div>
                )}
              </div>
              <div className="w-1/2 h-full">
                {selectedAgent.directionalScore > 0 && (
                  <div
                    className="h-full bg-emerald-500 rounded-r-full"
                    style={{ width: `${selectedAgent.directionalScore * 100}%` }}
                  ></div>
                )}
              </div>
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>-1.0 Bearish / Risk</span>
              <span>0.0 Neutral</span>
              <span>+1.0 Bullish</span>
            </div>
          </div>

          {/* Recommendation */}
          <div className="space-y-1">
            <div className="text-[11px] font-mono text-slate-400 uppercase">Operational Directive</div>
            <p className="text-xs text-slate-200 font-medium bg-slate-950/60 p-3 rounded border border-slate-800/80 leading-relaxed">
              {selectedAgent.recommendation}
            </p>
          </div>

          {/* Analytical Reasoning */}
          <div className="space-y-1">
            <div className="text-[11px] font-mono text-slate-400 uppercase">Analytical Reasoning</div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {selectedAgent.reasoning}
            </p>
          </div>

          {/* Key Quantitative Metrics */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
            <div className="text-[11px] font-mono text-slate-400 uppercase">Agent Fact Base & Calculations</div>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              {Object.entries(selectedAgent.metrics).map(([key, val]) => (
                <div key={key} className="p-2 bg-slate-950 border border-slate-800/60 rounded">
                  <div className="text-[10px] text-slate-500 truncate">{key}</div>
                  <div className="font-semibold text-slate-200 mt-0.5 truncate">{val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Evidence Bullets */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
            <div className="text-[11px] font-mono text-slate-400 uppercase">Supporting Evidence</div>
            <ul className="space-y-1 text-xs text-slate-300">
              {selectedAgent.keyEvidence.map((ev, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-blue-400 font-mono text-[11px]">•</span>
                  <span className="text-[11px] leading-relaxed text-slate-300">{ev}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
