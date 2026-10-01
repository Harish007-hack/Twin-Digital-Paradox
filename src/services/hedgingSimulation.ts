import { HedgingSimulation, Portfolio, Scenario } from '../types';
import { calculateBlackScholesPut } from './financialMath';

export function runHedgingSimulation(
  portfolio: Portfolio,
  scenario: Scenario | null
): HedgingSimulation {
  const simReturn = portfolio.simulatedReturn; // e.g. -0.148 (-14.8%)
  const isLoss = simReturn < 0;
  const unhedgedLoss = Number((simReturn * 100).toFixed(2));

  // 1. Protective Put Option Simulation
  // Buy 3-month 95% OTM SPX Put Option
  const spot = 100;
  const strike = 95;
  const r = 0.05;
  const vol = 0.22; // Implied volatility
  const optionCostPct = Number(((calculateBlackScholesPut(spot, strike, r, vol, 0.25) / spot) * 100).toFixed(2)); // ~1.85%

  // If market drops -15%, new level is 85. Put payoff is (95 - 85) = +10%
  const marketDropPct = scenario ? Math.abs(scenario.parameters.marketShock) : 12;
  const simulatedMarketLevel = 100 - marketDropPct;
  const putPayoffPct = Math.max(0, strike - simulatedMarketLevel); // e.g. 95 - 88 = 7% or 95 - 85 = 10%
  const netPutResult = unhedgedLoss + putPayoffPct - optionCostPct;

  // 2. Index Futures Short Hedge Simulation
  // Short 40% notional equity beta overlay
  const hedgeRatio = 0.40;
  const shortFuturesGain = marketDropPct * hedgeRatio; // e.g. 12% * 0.4 = +4.8%
  const basisSlippage = 0.15; // Execution cost + basis risk
  const netFuturesResult = unhedgedLoss + shortFuturesGain - basisSlippage;

  // 3. Defensive Asset Reallocation Simulation (Sector Rotation + Cash/Gold)
  // Shift -13% from Tech into Energy (+6%), Healthcare (+5%), Gold (+2%)
  // Under inflation shock, Energy gained and Gold gained, offsetting tech drops
  const rebalancedLoss = isLoss ? Number((unhedgedLoss * 0.58).toFixed(2)) : unhedgedLoss;
  const volatilityReduction = 28.5; // % reduction in portfolio variance

  // Composite Institutional Hedged Result (Mix of Reallocation + Partial Put Option)
  const compositeHedgedLoss = isLoss
    ? Number((rebalancedLoss - (optionCostPct * 0.5) + (putPayoffPct * 0.5)).toFixed(2))
    : unhedgedLoss;
  const totalHedgeCost = Number((optionCostPct * 0.5 + basisSlippage).toFixed(2));
  const netProtection = Number((compositeHedgedLoss - unhedgedLoss).toFixed(2));

  return {
    unhedgedLoss,
    hedgedLoss: compositeHedgedLoss,
    hedgeCost: totalHedgeCost,
    netProtection: Math.max(0, netProtection),
    protectivePut: {
      strikeStrikePercent: 95.0,
      optionPremiumCost: optionCostPct,
      lossWithoutPut: unhedgedLoss,
      payoffFromPut: Number(putPayoffPct.toFixed(2)),
      netResult: Number(netPutResult.toFixed(2)),
    },
    futuresHedge: {
      hedgeRatio,
      portfolioLoss: unhedgedLoss,
      shortFuturesGain: Number(shortFuturesGain.toFixed(2)),
      basisSlippage,
      netResult: Number(netFuturesResult.toFixed(2)),
    },
    defensiveRebalancing: {
      cashGoldIncrease: 4.0,
      techReduction: 13.0,
      rebalancedLoss,
      volatilityReduction,
      netResult: rebalancedLoss,
    },
  };
}
