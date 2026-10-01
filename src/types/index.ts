export type AssetClass =
  | 'Equities - Large Cap'
  | 'Equities - Technology'
  | 'Equities - Financials'
  | 'Equities - Healthcare'
  | 'Equities - Energy'
  | 'Fixed Income - Treasuries'
  | 'Commodities - Gold'
  | 'Cash & Equivalents';

export interface Holding {
  id: string;
  symbol: string;
  name: string;
  assetClass: AssetClass;
  quantity: number;
  avgPrice: number;
  currentPrice: number;
  simulatedPrice: number;
  allocationPct: number;
  targetAllocationPct: number;
  beta: number;
  duration?: number; // For bonds
  rateSensitivity: number; // Sensitivity to +100bps interest rate
  inflationSensitivity: number; // Sensitivity to +100bps inflation
  unrealizedPnL: number;
  simulatedReturn: number;
}

export interface PortfolioRiskMetrics {
  volatility: number;
  maxDrawdown: number;
  var95: number; // 95% 1-day Value at Risk
  var99: number; // 99% 1-day Value at Risk
  cvar95: number; // Expected Shortfall (CVaR)
  sharpeRatio: number;
  sortinoRatio: number;
  portfolioBeta: number;
  concentrationHHI: number; // Herfindahl-Hirschman Index (0-10000)
  riskScore: number; // 1-100
}

export interface Portfolio {
  id: string;
  name: string;
  baseCurrency: string;
  initialCapital: number;
  totalValue: number;
  simulatedTotalValue: number;
  cashBalance: number;
  holdings: Holding[];
  riskMetrics: PortfolioRiskMetrics;
  simulatedRiskMetrics: PortfolioRiskMetrics;
  simulatedReturn: number;
  updatedAt: string;
}

export interface EconomicIndicators {
  inflation: number; // % e.g. 3.2%
  interestRate: number; // Fed Funds Rate % e.g. 5.25%
  yield10Y: number; // 10-Year Treasury Yield %
  yield2Y: number; // 2-Year Treasury Yield %
  yieldCurveSpread: number; // 10Y - 2Y in bps
  gdpGrowth: number; // Annualized GDP growth %
  unemployment: number; // Unemployment rate %
  oilPrice: number; // WTI Crude USD/bbl
  usdIndex: number; // DXY Index
}

export interface MarketConditions {
  sp500Level: number;
  nasdaqLevel: number;
  vixVolatility: number;
  marketTrend: 'Bullish' | 'Bearish' | 'Sideways';
  trendStrength: number; // 0-100
  liquidityIndex: number; // 0-100
  marketReturnYTD: number;
}

export interface SectorData {
  symbol: string;
  name: string;
  performance1M: number;
  performanceYTD: number;
  peRatio: number;
  beta: number;
  rateSensitivity: number;
  inflationSensitivity: number;
  outlook: 'Bullish' | 'Neutral' | 'Bearish';
}

export interface DigitalTwinState {
  timestamp: string;
  economy: EconomicIndicators;
  simulatedEconomy: EconomicIndicators;
  market: MarketConditions;
  simulatedMarket: MarketConditions;
  sectors: Record<string, SectorData>;
  portfolio: Portfolio;
  activeScenario: Scenario | null;
  isSimulated: boolean;
}

export interface ScenarioParameters {
  inflationChange: number; // Delta % e.g. +4.0
  rateChange: number; // Delta % e.g. +1.5
  gdpChange: number; // Delta % e.g. -1.0
  unemploymentChange: number; // Delta % e.g. +1.2
  oilPriceChange: number; // Delta % e.g. +20.0
  marketShock: number; // Delta % e.g. -15.0
  volatilityChange: number; // Delta points on VIX e.g. +12.0
  correlationShift: number; // Delta correlation jump e.g. +0.25
}

export interface Scenario {
  id: string;
  name: string;
  category: 'Macro' | 'Monetary' | 'Geopolitical' | 'Systemic Crisis' | 'Custom';
  description: string;
  parameters: ScenarioParameters;
  isPredefined: boolean;
  expectedRegime: string;
  historicalPrecedent?: string;
}

export type AgentId =
  | 'regime'
  | 'macro'
  | 'fundamental'
  | 'technical'
  | 'sentiment'
  | 'risk'
  | 'sector'
  | 'hedging'
  | 'portfolio_manager';

export interface AgentOutput {
  id: AgentId;
  name: string;
  role: string;
  category: 'Macro' | 'Fundamental' | 'Technical' | 'Sentiment' | 'Risk' | 'Strategy' | 'Executive';
  avatarInitials: string;
  view: 'Strongly Bullish' | 'Bullish' | 'Moderately Bullish' | 'Neutral' | 'Moderately Bearish' | 'Bearish' | 'Strongly Bearish' | 'High Risk' | 'Defensive';
  directionalScore: number; // -1.0 (ultra bearish) to +1.0 (ultra bullish)
  confidence: number; // 0.0 to 1.0
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  recommendation: string;
  reasoning: string;
  keyEvidence: string[];
  metrics: Record<string, string | number>;
  timestamp: string;
}

export interface DecisionFusionResult {
  decisionScore: number; // -1.0 to +1.0
  consensus: 'Aggressive Growth' | 'Moderate Bullish' | 'Neutral Hold' | 'Moderately Defensive' | 'Defensive Reallocation' | 'Capital Preservation';
  confidenceScore: number;
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  portfolioAction: string;
  explanation: string;
  conflicts: string[];
  consensusAlignment: number; // 0 to 100% agreement
  agentWeights: Record<string, number>;
  contributions: Array<{
    agentId: AgentId;
    agentName: string;
    weight: number;
    score: number;
    weightedContribution: number;
    confidence: number;
    view: string;
  }>;
  recommendedAllocation: Array<{
    symbol: string;
    name: string;
    currentWeight: number;
    recommendedWeight: number;
    deltaWeight: number;
    rationale: string;
  }>;
  hedgingDirectives: Array<{
    instrument: string;
    mechanism: string;
    coveragePct: number;
    costPct: number;
    downsideProtectionPct: number;
    status: 'Recommended' | 'Mandatory' | 'Optional';
  }>;
  executiveMemorandum?: {
    summary: string;
    keyDrivers: string[];
    conflictAnalysis: string;
    hedgingDirectives: string[];
    rebalancingJustification: string;
    macroRiskWarning: string;
    academicCitationNote: string;
  };
}

export interface HedgingSimulation {
  unhedgedLoss: number;
  hedgedLoss: number;
  hedgeCost: number;
  netProtection: number;
  protectivePut: {
    strikeStrikePercent: number;
    optionPremiumCost: number;
    lossWithoutPut: number;
    payoffFromPut: number;
    netResult: number;
  };
  futuresHedge: {
    hedgeRatio: number;
    portfolioLoss: number;
    shortFuturesGain: number;
    basisSlippage: number;
    netResult: number;
  };
  defensiveRebalancing: {
    cashGoldIncrease: number;
    techReduction: number;
    rebalancedLoss: number;
    volatilityReduction: number;
    netResult: number;
  };
}

export interface BenchmarkMetrics {
  strategyName: string;
  simulatedReturn: number;
  volatility: number;
  maxDrawdown: number;
  sharpeRatio: number;
  sortinoRatio: number;
  var95: number;
  decisionConsistency: number; // 0-100%
  explainabilityScore: number; // 0-100%
  scenarioRobustness: number; // 0-100%
}

export interface ResearchComparisonData {
  meanVariance: BenchmarkMetrics;
  singleAgentAI: BenchmarkMetrics;
  proposedDigitalTwin: BenchmarkMetrics;
}
