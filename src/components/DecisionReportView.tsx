import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  CheckCircle2, 
  AlertTriangle, 
  Sliders, 
  ShieldCheck, 
  Sparkles, 
  BrainCircuit, 
  ArrowRight,
  TrendingDown,
  Info
} from 'lucide-react';
import { AgentOutput, DecisionFusionResult, DigitalTwinState, Scenario } from '../types';

interface DecisionReportViewProps {
  decisionFusion: DecisionFusionResult;
  agents: AgentOutput[];
  digitalTwin: DigitalTwinState;
  activeScenario: Scenario | null;
  onUpdateWeights: (weights: Record<string, number>) => void;
}

export const DecisionReportView: React.FC<DecisionReportViewProps> = ({
  decisionFusion,
  agents,
  digitalTwin,
  activeScenario,
  onUpdateWeights,
}) => {
  const [showWeightSliders, setShowWeightSliders] = useState(false);
  const [weights, setWeights] = useState(decisionFusion.agentWeights);
  const [copied, setCopied] = useState(false);

  const memo = decisionFusion.executiveMemorandum;
  const portfolio = digitalTwin.portfolio;

  const handleWeightChange = (agentId: string, val: number) => {
    const updated = { ...weights, [agentId]: val };
    setWeights(updated);
    onUpdateWeights(updated);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportJSON = () => {
    const reportData = {
      timestamp: new Date().toISOString(),
      reportTitle: 'Institutional Investment Committee Decision Memorandum',
      scenario: activeScenario,
      portfolioState: {
        aum: portfolio.totalValue,
        simulatedReturn: portfolio.simulatedReturn,
        riskMetrics: digitalTwin.isSimulated ? portfolio.simulatedRiskMetrics : portfolio.riskMetrics,
      },
      decisionFusion,
      agentFindings: agents.map(a => ({
        id: a.id,
        name: a.name,
        role: a.role,
        view: a.view,
        confidence: a.confidence,
        directionalScore: a.directionalScore,
        recommendation: a.recommendation,
        metrics: a.metrics,
      })),
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `investment-committee-memo-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-5 rounded-xl print:hidden">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-400 font-semibold tracking-wider uppercase">DECISION FUSION & EXPLAINABLE AI</span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">Formal Memorandum</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Institutional Investment Committee Report</h2>
          <p className="text-xs text-slate-400">
            Synthesized multi-agent deliberation, mathematical consensus decomposition, conflict resolution audit, and execution directives.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowWeightSliders(!showWeightSliders)}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{showWeightSliders ? 'Hide Weights' : 'Configure Agent Weights'}</span>
          </button>

          <button
            onClick={handleExportJSON}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer shadow-md"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Configurable Agent Weights Panel (collapsible) */}
      {showWeightSliders && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4 print:hidden">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div>
              <h3 className="text-xs font-bold font-mono text-slate-200 uppercase">Agent Decision Weights Calibration</h3>
              <p className="text-xs text-slate-400">Adjust the influence of each domain agent in the final decision fusion score.</p>
            </div>
            <button
              onClick={() => {
                const defaults = { macro: 0.15, fundamental: 0.15, technical: 0.10, sentiment: 0.10, risk: 0.20, sector: 0.10, hedging: 0.10, portfolio_manager: 0.10 };
                setWeights(defaults);
                onUpdateWeights(defaults);
              }}
              className="text-xs text-blue-400 hover:underline font-mono cursor-pointer"
            >
              Reset to Recommended
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
            {Object.entries(weights).map(([agentKey, w]) => (
              <div key={agentKey} className="space-y-1 bg-slate-950 p-2.5 rounded border border-slate-800">
                <div className="flex justify-between text-slate-300">
                  <span className="capitalize">{agentKey.replace('_', ' ')}:</span>
                  <span className="text-blue-400 font-bold">{Math.round(w * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.40"
                  step="0.05"
                  value={w}
                  onChange={(e) => handleWeightChange(agentKey, Number(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Printable Institutional Committee Document */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 md:p-8 space-y-6 shadow-xl print:bg-white print:text-black print:border-none print:shadow-none">
        {/* Memo Header */}
        <div className="border-b border-slate-800 pb-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 print:text-slate-600">
            <span>MEMORANDUM // STRICTLY CONFIDENTIAL</span>
            <span>DATE: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>

          <div className="text-xl md:text-2xl font-bold text-white tracking-tight print:text-black">
            INSTITUTIONAL INVESTMENT COMMITTEE DECISION BRIEFING
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 print:text-slate-700 pt-1">
            <div>
              <span className="text-slate-500">SUBJECT:</span> Macro Scenario Stress Response & Fiduciary Reallocation
            </div>
            <span>·</span>
            <div>
              <span className="text-slate-500">PORTFOLIO:</span> {portfolio.name} ($10.00M AUM)
            </div>
            <span>·</span>
            <div>
              <span className="text-slate-500">ACTIVE SHOCK:</span> {activeScenario?.name || 'Baseline Late-Cycle Regime'}
            </div>
          </div>
        </div>

        {/* 1. Consensus Verdict Box */}
        <div className="p-5 rounded-xl bg-slate-950/80 border border-blue-900/50 space-y-3 print:bg-slate-50 print:border-slate-300">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[11px] font-mono text-blue-400 uppercase tracking-wider print:text-blue-700">
                COMMITTEE DECISION FUSION STANCE
              </div>
              <div className="text-2xl font-bold text-white print:text-black">
                {decisionFusion.consensus}
              </div>
            </div>

            <div className="flex items-center gap-3 font-mono text-xs">
              <div className="px-3 py-1.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/40">
                Confidence: {(decisionFusion.confidenceScore * 100).toFixed(1)}%
              </div>
              <div className={`px-3 py-1.5 rounded border ${
                decisionFusion.riskLevel === 'Critical'
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              }`}>
                Risk Level: {decisionFusion.riskLevel}
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-200 leading-relaxed font-sans print:text-slate-800">
            {memo?.summary || decisionFusion.explanation}
          </p>
        </div>

        {/* 2. Key Macro Drivers */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold font-mono text-slate-300 uppercase tracking-wider print:text-black">
            1. Core Macroeconomic & Risk Drivers
          </h3>
          <ul className="space-y-2 text-xs text-slate-300 print:text-slate-700">
            {(memo?.keyDrivers || []).map((driver, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-blue-400 font-bold font-mono">•</span>
                <span className="leading-relaxed">{driver}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 3. Explainability Matrix: Agent Decomposition */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold font-mono text-slate-300 uppercase tracking-wider print:text-black">
              2. Multi-Agent Signal Fusion & Explainability Audit
            </h3>
            <span className="text-xs font-mono text-slate-500">{decisionFusion.consensusAlignment}% Majority Consensus</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border border-slate-800 print:border-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800 print:bg-slate-100 print:text-slate-700">
                <tr>
                  <th className="py-2.5 px-3">Agent</th>
                  <th className="py-2.5 px-3">View Stance</th>
                  <th className="py-2.5 px-3 text-right">Directional Score</th>
                  <th className="py-2.5 px-3 text-right">Confidence</th>
                  <th className="py-2.5 px-3 text-right">Model Weight</th>
                  <th className="py-2.5 px-3 text-right">Weighted Signal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300 print:text-slate-800 print:divide-slate-200">
                {decisionFusion.contributions.map((c) => (
                  <tr key={c.agentId} className="hover:bg-slate-800/30">
                    <td className="py-2 px-3 font-semibold text-slate-200 print:text-black">
                      {c.agentName}
                    </td>
                    <td className="py-2 px-3">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                        c.score < -0.3 ? 'text-rose-400 bg-rose-500/10' :
                        c.score > 0.2 ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-400 bg-slate-800'
                      }`}>
                        {c.view}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right font-semibold">
                      {c.score >= 0 ? `+${c.score.toFixed(2)}` : c.score.toFixed(2)}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-400">
                      {(c.confidence * 100).toFixed(0)}%
                    </td>
                    <td className="py-2 px-3 text-right text-slate-400">
                      {(c.weight * 100).toFixed(0)}%
                    </td>
                    <td className={`py-2 px-3 text-right font-bold ${
                      c.weightedContribution < 0 ? 'text-rose-400' : 'text-emerald-400'
                    }`}>
                      {c.weightedContribution >= 0 ? `+${c.weightedContribution.toFixed(3)}` : c.weightedContribution.toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4. Conflict Analysis Log */}
        <div className="space-y-2 p-4 bg-slate-950/60 border border-slate-800 rounded-lg print:border-slate-300">
          <h3 className="text-xs font-bold font-mono text-slate-300 uppercase tracking-wider flex items-center gap-1.5 print:text-black">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>3. Conflict Detection & Resolution Log</span>
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed print:text-slate-700">
            {memo?.conflictAnalysis || decisionFusion.conflicts.join(' ')}
          </p>
        </div>

        {/* 5. Recommended Rebalancing Actions */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold font-mono text-slate-300 uppercase tracking-wider print:text-black">
            4. Recommended Asset Allocation Mandate
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border border-slate-800 print:border-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800 print:bg-slate-100 print:text-slate-700">
                <tr>
                  <th className="py-2.5 px-3">Asset Symbol</th>
                  <th className="py-2.5 px-3">Asset Name</th>
                  <th className="py-2.5 px-3 text-right">Current %</th>
                  <th className="py-2.5 px-3 text-right">Target %</th>
                  <th className="py-2.5 px-3 text-right">Delta</th>
                  <th className="py-2.5 px-4 font-sans">Investment Rationale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300 print:text-slate-800 print:divide-slate-200">
                {decisionFusion.recommendedAllocation.map((rec) => (
                  <tr key={rec.symbol} className="hover:bg-slate-800/30">
                    <td className="py-2 px-3 font-bold text-slate-200 print:text-black">{rec.symbol}</td>
                    <td className="py-2 px-3 text-slate-400">{rec.name}</td>
                    <td className="py-2 px-3 text-right">{rec.currentWeight.toFixed(1)}%</td>
                    <td className="py-2 px-3 text-right font-semibold text-blue-400">{rec.recommendedWeight.toFixed(1)}%</td>
                    <td className={`py-2 px-3 text-right font-bold ${
                      rec.deltaWeight < 0 ? 'text-rose-400' : rec.deltaWeight > 0 ? 'text-emerald-400' : 'text-slate-400'
                    }`}>
                      {rec.deltaWeight > 0 ? `+${rec.deltaWeight}%` : `${rec.deltaWeight}%`}
                    </td>
                    <td className="py-2 px-4 text-[11px] font-sans text-slate-300 leading-snug">{rec.rationale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 6. Hedging Directives */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold font-mono text-slate-300 uppercase tracking-wider print:text-black">
            5. Derivative & Synthetic Hedging Implementation
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {decisionFusion.hedgingDirectives.map((h, i) => (
              <div key={i} className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg space-y-1.5 text-xs font-mono print:border-slate-300">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200 print:text-black">{h.instrument}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">{h.status}</span>
                </div>
                <p className="text-[11px] font-sans text-slate-400">{h.mechanism}</p>
                <div className="flex justify-between text-[11px] pt-1 border-t border-slate-800 text-slate-400">
                  <span>Cost: <strong>{h.costPct}%</strong></span>
                  <span>Protection: <strong className="text-emerald-400">+{h.downsideProtectionPct}%</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Academic Footnote */}
        <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-500 font-mono space-y-1 print:border-slate-300">
          <div className="text-slate-400 font-semibold">IEEE RESEARCH CITATION & AUDITABILITY NOTE:</div>
          <p className="leading-relaxed">
            {memo?.academicCitationNote || 'This decision artifact was generated by a collaborative multi-agent architecture operating over a synchronized Financial Digital Twin state model. All quantitative risk measures are deterministic.'}
          </p>
        </div>
      </div>
    </div>
  );
};
