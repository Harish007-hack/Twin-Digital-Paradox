import { Holding, PortfolioRiskMetrics, ScenarioParameters } from '../types';

// Normal cumulative distribution approximation (Abramowitz and Stegun)
export function normalCDF(x: number): number {
  const b1 = 0.319381530;
  const b2 = -0.356563782;
  const b3 = 1.781477937;
  const b4 = -1.821255978;
  const b5 = 1.330274429;
  const p = 0.2316419;
  const c = 0.39894228;

  if (x >= 0) {
    const t = 1.0 / (1.0 + p * x);
    return 1.0 - c * Math.exp(-x * x / 2.0) * t *
      (t * (t * (t * (t * b5 + b4) + b3) + b2) + b1);
  } else {
    const t = 1.0 / (1.0 - p * x);
    return c * Math.exp(-x * x / 2.0) * t *
      (t * (t * (t * (t * b5 + b4) + b3) + b2) + b1);
  }
}

// Calculate Black-Scholes Put Option Premium (for 3-month protection, 95% strike OTM or 100% ATM)
export function calculateBlackScholesPut(
  spotPrice: number,
  strikePrice: number,
  riskFreeRate: number, // e.g. 0.05
  volatility: number, // annualized e.g. 0.20
  timeToMaturityYears: number = 0.25 // 3 months
): number {
  if (volatility <= 0 || timeToMaturityYears <= 0) return 0;
  const d1 = (Math.log(spotPrice / strikePrice) + (riskFreeRate + 0.5 * Math.pow(volatility, 2)) * timeToMaturityYears) / (volatility * Math.sqrt(timeToMaturityYears));
  const d2 = d1 - volatility * Math.sqrt(timeToMaturityYears);

  const putPrice = strikePrice * Math.exp(-riskFreeRate * timeToMaturityYears) * normalCDF(-d2) - spotPrice * normalCDF(-d1);
  return Math.max(0, putPrice);
}

// Calculate portfolio metrics deterministically
export function calculatePortfolioRiskMetrics(
  holdings: Holding[],
  totalPortfolioValue: number,
  riskFreeRateAnnual: number = 0.045
): PortfolioRiskMetrics {
  if (holdings.length === 0 || totalPortfolioValue <= 0) {
    return {
      volatility: 0.15,
      maxDrawdown: -0.12,
      var95: 0.021,
      var99: 0.032,
      cvar95: 0.028,
      sharpeRatio: 1.1,
      sortinoRatio: 1.4,
      portfolioBeta: 1.0,
      concentrationHHI: 2000,
      riskScore: 50,
    };
  }

  // 1. Calculate Portfolio Beta and HHI
  let weightedBeta = 0;
  let sumSquaredWeights = 0;
  let weightedAnnualVolatility = 0;

  holdings.forEach(h => {
    const weight = h.allocationPct / 100;
    weightedBeta += weight * h.beta;
    sumSquaredWeights += Math.pow(h.allocationPct, 2); // 0-10000

    // Approximate individual asset volatility based on asset class & beta
    let assetVol = 0.16;
    if (h.assetClass === 'Equities - Technology') assetVol = 0.24 * (h.beta / 1.15);
    else if (h.assetClass === 'Equities - Financials') assetVol = 0.20 * (h.beta / 1.05);
    else if (h.assetClass === 'Equities - Healthcare') assetVol = 0.15;
    else if (h.assetClass === 'Equities - Energy') assetVol = 0.26;
    else if (h.assetClass === 'Commodities - Gold') assetVol = 0.14;
    else if (h.assetClass === 'Fixed Income - Treasuries') assetVol = 0.09;
    else if (h.assetClass === 'Cash & Equivalents') assetVol = 0.01;
    else assetVol = 0.17 * h.beta;

    weightedAnnualVolatility += weight * assetVol;
  });

  // Diversification benefit factor (correlation < 1.0 across asset classes)
  const diversificationMultiplier = 0.82;
  const portfolioVolatility = Math.max(0.04, weightedAnnualVolatility * diversificationMultiplier);

  // Daily volatility = Annual Vol / sqrt(252)
  const dailyVolatility = portfolioVolatility / Math.sqrt(252);

  // Parametric Value at Risk (1-day, 95% = 1.645 std dev, 99% = 2.326 std dev)
  const var95 = 1.645 * dailyVolatility;
  const var99 = 2.326 * dailyVolatility;

  // Conditional VaR (Expected Shortfall at 95% = approx 2.063 * daily Vol)
  const cvar95 = 2.063 * dailyVolatility;

  // Max Drawdown approximation based on volatility and beta
  const maxDrawdown = -(portfolioVolatility * 1.35 + (weightedBeta > 1 ? (weightedBeta - 1) * 0.08 : 0));

  // Expected return (CAPM: Rf + Beta * ERP, with ERP approx 5.5%)
  const erp = 0.055;
  const expectedReturn = riskFreeRateAnnual + weightedBeta * erp;

  // Sharpe Ratio
  const sharpeRatio = portfolioVolatility > 0 ? (expectedReturn - riskFreeRateAnnual) / portfolioVolatility : 0;

  // Sortino Ratio (Downside deviation roughly 0.70 of total volatility)
  const downsideDev = portfolioVolatility * 0.70;
  const sortinoRatio = downsideDev > 0 ? (expectedReturn - riskFreeRateAnnual) / downsideDev : 0;

  // Composite Risk Score (1-100)
  // Higher volatility, higher VaR, higher beta, and higher concentration increase the risk score
  const volRisk = Math.min(40, (portfolioVolatility / 0.35) * 40);
  const betaRisk = Math.min(25, (Math.max(0, weightedBeta - 0.5) / 1.2) * 25);
  const concRisk = Math.min(20, (sumSquaredWeights / 4000) * 20);
  const varRisk = Math.min(15, (var95 / 0.035) * 15);
  const riskScore = Math.min(100, Math.max(10, Math.round(volRisk + betaRisk + concRisk + varRisk)));

  return {
    volatility: Number(portfolioVolatility.toFixed(4)),
    maxDrawdown: Number(maxDrawdown.toFixed(4)),
    var95: Number(var95.toFixed(4)),
    var99: Number(var99.toFixed(4)),
    cvar95: Number(cvar95.toFixed(4)),
    sharpeRatio: Number(sharpeRatio.toFixed(2)),
    sortinoRatio: Number(sortinoRatio.toFixed(2)),
    portfolioBeta: Number(weightedBeta.toFixed(2)),
    concentrationHHI: Math.round(sumSquaredWeights),
    riskScore,
  };
}

// Deterministic propagation of a Macro Scenario through Portfolio Holdings
export function simulatePortfolioShock(
  holdings: Holding[],
  params: ScenarioParameters,
  currentRiskFreeRate: number = 0.05
): {
  simulatedHoldings: Holding[];
  portfolioSimulatedReturn: number;
  simulatedTotalValue: number;
  simulatedMetrics: PortfolioRiskMetrics;
} {
  const {
    inflationChange, // e.g. +4%
    rateChange, // e.g. +1.5%
    gdpChange, // e.g. -1.0%
    oilPriceChange, // e.g. +20%
    marketShock, // e.g. -15%
    volatilityChange, // e.g. +12 points on VIX
  } = params;

  let totalSimulatedValue = 0;
  let baselineTotalValue = 0;

  const simulatedHoldings = holdings.map(h => {
    baselineTotalValue += h.currentPrice * h.quantity;

    // 1. Rate sensitivity: -rateSensitivity * (rateChange / 100)
    // Duration impact for bonds: -duration * (rateChange / 100)
    let rateImpact = -(h.rateSensitivity * (rateChange / 100));
    if (h.duration && h.duration > 0) {
      rateImpact = -(h.duration * (rateChange / 100));
    }

    // 2. Inflation impact: inflationSensitivity * (inflationChange / 100)
    const inflationImpact = h.inflationSensitivity * (inflationChange / 100);

    // 3. Equity market shock: beta * (marketShock / 100)
    let equityImpact = 0;
    if (h.assetClass !== 'Cash & Equivalents' && h.assetClass !== 'Fixed Income - Treasuries') {
      equityImpact = h.beta * (marketShock / 100);
    }

    // 4. GDP growth impact (cyclical vs defensive)
    let gdpImpact = 0;
    if (h.assetClass === 'Equities - Technology' || h.assetClass === 'Equities - Financials') {
      gdpImpact = 1.3 * (gdpChange / 100);
    } else if (h.assetClass === 'Equities - Healthcare') {
      gdpImpact = 0.25 * (gdpChange / 100); // highly defensive
    } else if (h.assetClass === 'Equities - Energy') {
      gdpImpact = 0.8 * (gdpChange / 100);
    }

    // 5. Commodity / Oil shock
    let oilImpact = 0;
    if (h.assetClass === 'Equities - Energy') {
      oilImpact = 0.65 * (oilPriceChange / 100);
    } else if (h.assetClass === 'Commodities - Gold') {
      // Gold tends to gain when inflation spikes and geopolitics heat up
      oilImpact = 0.35 * (oilPriceChange / 100) + 0.40 * (inflationChange / 100);
    } else if (h.assetClass === 'Equities - Technology') {
      // High oil acts like a consumption tax and margin squeeze
      oilImpact = -0.10 * (oilPriceChange / 100);
    }

    // Cash has zero nominal loss, but real loss equals -inflationChange
    let totalReturnPct = rateImpact + inflationImpact + equityImpact + gdpImpact + oilImpact;
    if (h.assetClass === 'Cash & Equivalents') {
      totalReturnPct = 0; // nominal cash is unchanged
    }

    // Bound realistic catastrophic or windfall return limits
    totalReturnPct = Math.max(-0.65, Math.min(0.80, totalReturnPct));

    const simulatedPrice = Math.max(0.01, h.currentPrice * (1 + totalReturnPct));
    const simulatedHoldingValue = simulatedPrice * h.quantity;
    totalSimulatedValue += simulatedHoldingValue;

    return {
      ...h,
      simulatedPrice: Number(simulatedPrice.toFixed(2)),
      simulatedReturn: Number(totalReturnPct.toFixed(4)),
    };
  });

  // Recompute allocation percentages after shock
  const updatedHoldings = simulatedHoldings.map(h => {
    const val = h.simulatedPrice * h.quantity;
    return {
      ...h,
      allocationPct: totalSimulatedValue > 0 ? Number(((val / totalSimulatedValue) * 100).toFixed(2)) : 0,
    };
  });

  const portfolioSimulatedReturn = baselineTotalValue > 0
    ? (totalSimulatedValue - baselineTotalValue) / baselineTotalValue
    : 0;

  // New simulated risk metrics considering volatility shock & higher rate regime
  const newRf = currentRiskFreeRate + (rateChange / 100);
  const baseMetrics = calculatePortfolioRiskMetrics(updatedHoldings, totalSimulatedValue, newRf);

  // Increase volatility and VaR according to the volatility shift (e.g. VIX jump)
  const volMultiplier = 1 + (volatilityChange / 30);
  const simulatedVolatility = Number((baseMetrics.volatility * volMultiplier).toFixed(4));
  const simulatedDailyVol = simulatedVolatility / Math.sqrt(252);
  const simulatedVar95 = Number((1.645 * simulatedDailyVol).toFixed(4));
  const simulatedVar99 = Number((2.326 * simulatedDailyVol).toFixed(4));
  const simulatedCVar95 = Number((2.063 * simulatedDailyVol).toFixed(4));
  const simulatedMaxDrawdown = Number((Math.min(baseMetrics.maxDrawdown * volMultiplier, portfolioSimulatedReturn * 1.2)).toFixed(4));
  const simulatedRiskScore = Math.min(100, Math.round(baseMetrics.riskScore * Math.min(1.6, volMultiplier)));

  return {
    simulatedHoldings: updatedHoldings,
    portfolioSimulatedReturn: Number(portfolioSimulatedReturn.toFixed(4)),
    simulatedTotalValue: Number(totalSimulatedValue.toFixed(2)),
    simulatedMetrics: {
      ...baseMetrics,
      volatility: simulatedVolatility,
      maxDrawdown: simulatedMaxDrawdown,
      var95: simulatedVar95,
      var99: simulatedVar99,
      cvar95: simulatedCVar95,
      riskScore: simulatedRiskScore,
      sharpeRatio: Number(((portfolioSimulatedReturn - newRf) / simulatedVolatility).toFixed(2)),
    },
  };
}
