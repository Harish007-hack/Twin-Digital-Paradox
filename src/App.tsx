import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { PortfolioView } from './components/PortfolioView';
import { DigitalTwinView } from './components/DigitalTwinView';
import { ScenarioBuilderView } from './components/ScenarioBuilderView';
import { AICommitteeView } from './components/AICommitteeView';
import { DecisionReportView } from './components/DecisionReportView';
import { SimulationResultsView } from './components/SimulationResultsView';

import { 
  createInitialDigitalTwinState, 
  PREDEFINED_SCENARIOS, 
  INITIAL_HOLDINGS 
} from './services/digitalTwinState';
import { simulatePortfolioShock, calculatePortfolioRiskMetrics } from './services/financialMath';
import { runAllAgents } from './services/multiAgentSystem';
import { fuseAgentDecisions, DEFAULT_AGENT_WEIGHTS } from './services/decisionFusionEngine';
import { runHedgingSimulation } from './services/hedgingSimulation';
import { getResearchBenchmarkComparison } from './services/researchBenchmark';
import { DigitalTwinState, Scenario, Holding, AgentOutput, DecisionFusionResult } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [userRole, setUserRole] = useState<string>('pm');
  const [digitalTwin, setDigitalTwin] = useState<DigitalTwinState>(() => createInitialDigitalTwinState());
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);
  const [predefinedScenarios, setPredefinedScenarios] = useState<Scenario[]>(PREDEFINED_SCENARIOS);
  const [agentWeights, setAgentWeights] = useState<Record<string, number>>(DEFAULT_AGENT_WEIGHTS);
  const [isDeliberating, setIsDeliberating] = useState<boolean>(false);

  // Compute multi-agent outputs
  const [agents, setAgents] = useState<AgentOutput[]>(() => runAllAgents(digitalTwin, null));
  const [decisionFusion, setDecisionFusion] = useState<DecisionFusionResult>(() => 
    fuseAgentDecisions(agents, digitalTwin, null, agentWeights)
  );
  const [hedgingSimulation, setHedgingSimulation] = useState(() => 
    runHedgingSimulation(digitalTwin.portfolio, null)
  );
  const [benchmarkData] = useState(() => getResearchBenchmarkComparison());

  // Function to re-run financial simulation when a scenario is selected or holdings change
  const applyScenarioSimulation = (scenario: Scenario | null, currentHoldings: Holding[]) => {
    if (!scenario) {
      // Revert to baseline
      const baseMetrics = calculatePortfolioRiskMetrics(currentHoldings, 10000000, 0.05);
      const resetTwin: DigitalTwinState = {
        ...digitalTwin,
        isSimulated: false,
        activeScenario: null,
        simulatedEconomy: { ...digitalTwin.economy },
        simulatedMarket: { ...digitalTwin.market },
        portfolio: {
          ...digitalTwin.portfolio,
          totalValue: 10000000,
          simulatedTotalValue: 10000000,
          holdings: currentHoldings.map(h => ({
            ...h,
            simulatedPrice: h.currentPrice,
            simulatedReturn: 0,
          })),
          riskMetrics: baseMetrics,
          simulatedRiskMetrics: { ...baseMetrics },
          simulatedReturn: 0,
        },
      };

      const newAgents = runAllAgents(resetTwin, null);
      const newFusion = fuseAgentDecisions(newAgents, resetTwin, null, agentWeights);
      const newHedging = runHedgingSimulation(resetTwin.portfolio, null);

      setDigitalTwin(resetTwin);
      setActiveScenario(null);
      setAgents(newAgents);
      setDecisionFusion(newFusion);
      setHedgingSimulation(newHedging);
      return;
    }

    // Propagate shock through holdings deterministically
    const shockResult = simulatePortfolioShock(currentHoldings, scenario.parameters, 0.05);

    // Update simulated economy and market state
    const simEconomy = {
      ...digitalTwin.economy,
      inflation: Math.max(0.1, digitalTwin.economy.inflation + scenario.parameters.inflationChange),
      interestRate: Math.max(0.0, digitalTwin.economy.interestRate + scenario.parameters.rateChange),
      gdpGrowth: Number((digitalTwin.economy.gdpGrowth + scenario.parameters.gdpChange).toFixed(1)),
      oilPrice: Math.max(10, digitalTwin.economy.oilPrice * (1 + scenario.parameters.oilPriceChange / 100)),
      yieldCurveSpread: digitalTwin.economy.yieldCurveSpread - Math.round(scenario.parameters.rateChange * 15),
    };

    const simMarket = {
      ...digitalTwin.market,
      vixVolatility: Math.max(10, digitalTwin.market.vixVolatility + scenario.parameters.volatilityChange),
      marketTrend: (scenario.parameters.marketShock < -10 ? 'Bearish' : scenario.parameters.marketShock > 5 ? 'Bullish' : 'Sideways') as any,
      sp500Level: Math.round(digitalTwin.market.sp500Level * (1 + scenario.parameters.marketShock / 100)),
    };

    const updatedTwin: DigitalTwinState = {
      ...digitalTwin,
      isSimulated: true,
      activeScenario: scenario,
      simulatedEconomy: simEconomy,
      simulatedMarket: simMarket,
      portfolio: {
        ...digitalTwin.portfolio,
        holdings: shockResult.simulatedHoldings,
        simulatedTotalValue: shockResult.simulatedTotalValue,
        simulatedReturn: shockResult.portfolioSimulatedReturn,
        simulatedRiskMetrics: shockResult.simulatedMetrics,
      },
    };

    const newAgents = runAllAgents(updatedTwin, scenario);
    const newFusion = fuseAgentDecisions(newAgents, updatedTwin, scenario, agentWeights);
    const newHedging = runHedgingSimulation(updatedTwin.portfolio, scenario);

    setDigitalTwin(updatedTwin);
    setActiveScenario(scenario);
    setAgents(newAgents);
    setDecisionFusion(newFusion);
    setHedgingSimulation(newHedging);
  };

  const handleSelectScenario = (sc: Scenario) => {
    applyScenarioSimulation(sc, digitalTwin.portfolio.holdings);
  };

  const handleResetScenario = () => {
    applyScenarioSimulation(null, digitalTwin.portfolio.holdings);
  };

  const handleUpdateHoldings = (updatedHoldings: Holding[]) => {
    const totalAUM = updatedHoldings.reduce((sum, h) => sum + h.quantity * h.currentPrice, 0);
    const baseMetrics = calculatePortfolioRiskMetrics(updatedHoldings, totalAUM, 0.05);

    const updatedTwin: DigitalTwinState = {
      ...digitalTwin,
      portfolio: {
        ...digitalTwin.portfolio,
        holdings: updatedHoldings,
        totalValue: totalAUM,
        riskMetrics: baseMetrics,
      },
    };

    setDigitalTwin(updatedTwin);

    if (activeScenario) {
      applyScenarioSimulation(activeScenario, updatedHoldings);
    } else {
      const newAgents = runAllAgents(updatedTwin, null);
      const newFusion = fuseAgentDecisions(newAgents, updatedTwin, null, agentWeights);
      const newHedging = runHedgingSimulation(updatedTwin.portfolio, null);
      setAgents(newAgents);
      setDecisionFusion(newFusion);
      setHedgingSimulation(newHedging);
    }
  };

  const handleUpdateWeights = (newWeights: Record<string, number>) => {
    setAgentWeights(newWeights);
    const newFusion = fuseAgentDecisions(agents, digitalTwin, activeScenario, newWeights);
    setDecisionFusion(newFusion);
  };

  const handleSaveCustomScenario = (newScenario: Scenario) => {
    setPredefinedScenarios([newScenario, ...predefinedScenarios]);
  };

  // Live Gemini Deliberation
  const handleRunDeliberation = async () => {
    setIsDeliberating(true);
    try {
      const payload = {
        scenario: activeScenario,
        portfolio: {
          totalValue: digitalTwin.isSimulated ? digitalTwin.portfolio.simulatedTotalValue : digitalTwin.portfolio.totalValue,
          holdings: digitalTwin.portfolio.holdings,
          riskMetrics: digitalTwin.isSimulated ? digitalTwin.portfolio.simulatedRiskMetrics : digitalTwin.portfolio.riskMetrics,
          simulatedReturn: digitalTwin.portfolio.simulatedReturn,
        },
        agentSummaries: agents.map(a => ({
          name: a.name,
          view: a.view,
          directionalScore: a.directionalScore,
          confidence: a.confidence,
          recommendation: a.recommendation,
          keyEvidence: a.keyEvidence,
        })),
        fusionResult: decisionFusion,
      };

      const res = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.deliberation && data.deliberation.executiveSummary) {
          setDecisionFusion(prev => ({
            ...prev,
            executiveMemorandum: {
              ...prev.executiveMemorandum,
              summary: data.deliberation.executiveSummary,
              keyDrivers: data.deliberation.keyDrivers || prev.executiveMemorandum?.keyDrivers || [],
              conflictAnalysis: data.deliberation.conflictAnalysis || prev.executiveMemorandum?.conflictAnalysis || '',
              hedgingDirectives: data.deliberation.hedgingDirectives || prev.executiveMemorandum?.hedgingDirectives || [],
              rebalancingJustification: data.deliberation.rebalancingJustification || prev.executiveMemorandum?.rebalancingJustification || '',
              macroRiskWarning: data.deliberation.macroRiskWarning || prev.executiveMemorandum?.macroRiskWarning || '',
              academicCitationNote: data.deliberation.academicCitationNote || prev.executiveMemorandum?.academicCitationNote || '',
            },
          }));
        }
      }
    } catch (err) {
      console.error('Deliberation error:', err);
    } finally {
      setIsDeliberating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        digitalTwin={digitalTwin}
        activeScenario={activeScenario}
        onResetScenario={handleResetScenario}
        userRole={userRole}
        setUserRole={setUserRole}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 pb-16">
        {activeTab === 'dashboard' && (
          <ExecutiveDashboard
            digitalTwin={digitalTwin}
            decisionFusion={decisionFusion}
            agents={agents}
            onSelectScenario={handleSelectScenario}
            predefinedScenarios={predefinedScenarios}
            onNavigateToTab={setActiveTab}
          />
        )}

        {activeTab === 'portfolio' && (
          <PortfolioView
            portfolio={digitalTwin.portfolio}
            isSimulated={digitalTwin.isSimulated}
            onUpdateHoldings={handleUpdateHoldings}
            decisionFusion={decisionFusion}
          />
        )}

        {activeTab === 'twin' && (
          <DigitalTwinView
            digitalTwin={digitalTwin}
            onSelectScenario={handleSelectScenario}
            predefinedScenarios={predefinedScenarios}
          />
        )}

        {activeTab === 'scenarios' && (
          <ScenarioBuilderView
            activeScenario={activeScenario}
            predefinedScenarios={predefinedScenarios}
            onRunScenario={handleSelectScenario}
            onResetScenario={handleResetScenario}
            onSaveCustomScenario={handleSaveCustomScenario}
          />
        )}

        {activeTab === 'committee' && (
          <AICommitteeView
            agents={agents}
            decisionFusion={decisionFusion}
            digitalTwin={digitalTwin}
            onRunDeliberation={handleRunDeliberation}
            isDeliberating={isDeliberating}
            onNavigateToTab={setActiveTab}
          />
        )}

        {activeTab === 'decision' && (
          <DecisionReportView
            decisionFusion={decisionFusion}
            agents={agents}
            digitalTwin={digitalTwin}
            activeScenario={activeScenario}
            onUpdateWeights={handleUpdateWeights}
          />
        )}

        {activeTab === 'hedging' && (
          <SimulationResultsView
            digitalTwin={digitalTwin}
            activeScenario={activeScenario}
            hedgingSimulation={hedgingSimulation}
            benchmarkData={benchmarkData}
          />
        )}
      </main>

      {/* Institutional Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 px-6 py-4 text-xs font-mono text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          <span>INSTITUTIONAL PORTFOLIO DIGITAL TWIN // DECISION INTELLIGENCE PROTOTYPE</span>
        </div>
        <div className="flex items-center gap-4 text-slate-600">
          <span>Multi-Agent Bayesian Fusion</span>
          <span>·</span>
          <span>Deterministic Risk Engine</span>
          <span>·</span>
          <span>Black-Scholes & CAPM Compliant</span>
        </div>
      </footer>
    </div>
  );
}
