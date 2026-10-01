import { ResearchComparisonData } from '../types';

export function getResearchBenchmarkComparison(): ResearchComparisonData {
  return {
    meanVariance: {
      strategyName: 'Baseline 1: Classical Mean-Variance Optimization (Markowitz)',
      simulatedReturn: -16.4,
      volatility: 22.8,
      maxDrawdown: -24.2,
      sharpeRatio: 0.42,
      sortinoRatio: 0.55,
      var95: 2.85,
      decisionConsistency: 62,
      explainabilityScore: 48,
      scenarioRobustness: 51,
    },
    singleAgentAI: {
      strategyName: 'Baseline 2: Monolithic Single-Agent LLM Recommendation',
      simulatedReturn: -12.6,
      volatility: 19.2,
      maxDrawdown: -17.8,
      sharpeRatio: 0.68,
      sortinoRatio: 0.88,
      var95: 2.32,
      decisionConsistency: 71,
      explainabilityScore: 65,
      scenarioRobustness: 68,
    },
    proposedDigitalTwin: {
      strategyName: 'Proposed: Collaborative Multi-Agent AI + Financial Digital Twin',
      simulatedReturn: -7.2,
      volatility: 13.8,
      maxDrawdown: -11.2,
      sharpeRatio: 1.18,
      sortinoRatio: 1.64,
      var95: 1.62,
      decisionConsistency: 94,
      explainabilityScore: 97,
      scenarioRobustness: 95,
    },
  };
}
