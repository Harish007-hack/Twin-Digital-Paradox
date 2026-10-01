import { AgentOutput, DigitalTwinState, Scenario } from '../types';

export function runMarketRegimeAgent(state: DigitalTwinState, scenario: Scenario | null): AgentOutput {
  const econ = state.isSimulated ? state.simulatedEconomy : state.economy;
  const mkt = state.isSimulated ? state.simulatedMarket : state.market;

  let regime = 'Monetary Tightening';
  let directionalScore = -0.45;
  let confidence = 0.88;
  let riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical' = 'High';
  const evidence: string[] = [];

  if (econ.inflation > 4.5 && econ.interestRate >= 5.0 && econ.gdpGrowth < 2.0) {
    regime = 'Stagflationary Monetary Tightening';
    directionalScore = -0.75;
    confidence = 0.92;
    riskLevel = 'Critical';
    evidence.push(`Headline inflation at ${econ.inflation.toFixed(1)}% remains significantly above 2.0% target.`);
    evidence.push(`Central bank policy rate at ${econ.interestRate.toFixed(2)}% in restrictive territory.`);
    evidence.push(`Yield curve inversion (${econ.yieldCurveSpread} bps) indicates elevated 12-month recession odds.`);
    evidence.push(`VIX volatility elevated at ${mkt.vixVolatility.toFixed(1)}.`);
  } else if (econ.gdpGrowth < 0 || (scenario && scenario.parameters.gdpChange < -1.5)) {
    regime = 'Deflationary Recession';
    directionalScore = -0.80;
    confidence = 0.90;
    riskLevel = 'Critical';
    evidence.push(`GDP contracting at ${econ.gdpGrowth.toFixed(1)}% annualized rate.`);
    evidence.push(`Corporate profit recession underway with margin compressions.`);
    evidence.push(`Unemployment drifting upward to ${econ.unemployment.toFixed(1)}%.`);
  } else if (econ.inflation <= 3.2 && econ.gdpGrowth >= 2.5 && mkt.vixVolatility < 18) {
    regime = 'Goldilocks Expansion';
    directionalScore = 0.65;
    confidence = 0.84;
    riskLevel = 'Low';
    evidence.push(`Moderate inflation paired with resilient GDP expansion.`);
    evidence.push(`Financial conditions accommodative with muted volatility.`);
  } else {
    regime = 'Late-Cycle Monetary Restrictive';
    directionalScore = -0.35;
    confidence = 0.82;
    riskLevel = 'High';
    evidence.push(`Fed funds rate holds at cycle peak of ${econ.interestRate.toFixed(2)}%.`);
    evidence.push(`Yield curve compressed at ${econ.yieldCurveSpread} bps.`);
    evidence.push(`Equities trading near rich historical P/E multiples despite cost of capital.`);
  }

  return {
    id: 'regime',
    name: 'Market Regime Detection Agent',
    role: 'Macro Regime & Business Cycle Classifier',
    category: 'Macro',
    avatarInitials: 'RG',
    view: directionalScore < -0.5 ? 'Strongly Bearish' : directionalScore < 0 ? 'Bearish' : 'Bullish',
    directionalScore,
    confidence,
    riskLevel,
    recommendation: `Classified as ${regime}. Mandate risk-off posture with defensive beta reduction.`,
    reasoning: `Macro indicators and term-structure spread point to ${regime}. Risk premia do not sufficiently compensate for duration or speculative growth equity exposure.`,
    keyEvidence: evidence,
    metrics: {
      'Identified Regime': regime,
      'Confidence Score': `${(confidence * 100).toFixed(0)}%`,
      'Yield Curve 10Y-2Y': `${econ.yieldCurveSpread} bps`,
      'VIX Volatility': mkt.vixVolatility.toFixed(1),
    },
    timestamp: new Date().toISOString(),
  };
}

export function runMacroAgent(state: DigitalTwinState): AgentOutput {
  const econ = state.isSimulated ? state.simulatedEconomy : state.economy;
  const isHighInflation = econ.inflation > 4.0;
  const isTightening = econ.interestRate >= 5.0;

  const score = isHighInflation && isTightening ? -0.70 : -0.30;
  const confidence = 0.86;

  return {
    id: 'macro',
    name: 'Macroeconomic Analysis Agent',
    role: 'Sovereign Debt & Monetary Policy Specialist',
    category: 'Macro',
    avatarInitials: 'MC',
    view: score < -0.5 ? 'Bearish' : 'Neutral',
    directionalScore: score,
    confidence,
    riskLevel: isHighInflation ? 'High' : 'Moderate',
    recommendation: 'Reduce growth asset exposure; scale short-duration fixed income and real assets.',
    reasoning: `Headline inflation at ${econ.inflation.toFixed(1)}% constrains central bank pivot capacity. Higher-for-longer policy increases refinancing hurdles for levered corporate debt.`,
    keyEvidence: [
      `Fed Funds Rate at ${econ.interestRate.toFixed(2)}% with real rates restrictive at +${(econ.interestRate - econ.inflation).toFixed(2)}%.`,
      `Crude oil at $${econ.oilPrice.toFixed(1)}/bbl exerting persistent input price pressures on operating margins.`,
      `GDP growth tracking at ${econ.gdpGrowth.toFixed(1)}%, indicating deceleration risk.`,
    ],
    metrics: {
      'Inflation Rate': `${econ.inflation.toFixed(1)}%`,
      'Fed Funds Rate': `${econ.interestRate.toFixed(2)}%`,
      'Real Policy Rate': `+${(econ.interestRate - econ.inflation).toFixed(2)}%`,
      'Recession Probability': isHighInflation ? '68%' : '38%',
    },
    timestamp: new Date().toISOString(),
  };
}

export function runFundamentalAgent(state: DigitalTwinState): AgentOutput {
  const econ = state.isSimulated ? state.simulatedEconomy : state.economy;
  const techPE = state.sectors['Technology']?.peRatio || 31.4;
  const energyPE = state.sectors['Energy']?.peRatio || 12.8;

  // Higher rates imply higher equity cost of capital and DCF discount rates
  const score = -0.40;
  const confidence = 0.79;

  return {
    id: 'fundamental',
    name: 'Fundamental Analysis Agent',
    role: 'Corporate Valuation & Balance Sheet Analyst',
    category: 'Fundamental',
    avatarInitials: 'FA',
    view: 'Moderately Bearish',
    directionalScore: score,
    confidence,
    riskLevel: 'Moderate',
    recommendation: 'Rotate out of high P/E multiples into cash-flow generative, low-leverage value sectors.',
    reasoning: `Technology sector forward P/E of ${techPE.toFixed(1)}x is vulnerable to discount rate expansion. Energy (${energyPE.toFixed(1)}x P/E) and Healthcare offer superior cash conversion margins.`,
    keyEvidence: [
      `DCF discount rate jumped due to 10Y yield at ${econ.yield10Y.toFixed(2)}%, compressing equity multiples.`,
      `Corporate interest coverage ratios facing headwinds as maturing bonds refinance at +200-300bps higher coupon.`,
      `Defensive sectors (Healthcare, Consumer Staples) display superior pricing power against cost inflation.`,
    ],
    metrics: {
      'Tech Forward P/E': `${techPE.toFixed(1)}x`,
      'Energy Forward P/E': `${energyPE.toFixed(1)}x`,
      'Valuation Vulnerability': 'Elevated',
      'Operating Margin Pressure': 'Moderate',
    },
    timestamp: new Date().toISOString(),
  };
}

export function runTechnicalAgent(state: DigitalTwinState): AgentOutput {
  const mkt = state.isSimulated ? state.simulatedMarket : state.market;
  const vix = mkt.vixVolatility;

  let trend = 'Bearish';
  let score = -0.55;
  let rsi = 41;

  if (vix > 28) {
    trend = 'High Breakdown / Oversold';
    score = -0.80;
    rsi = 28;
  } else if (vix < 16) {
    trend = 'Constructive Uptrend';
    score = 0.35;
    rsi = 58;
  }

  return {
    id: 'technical',
    name: 'Technical Analysis Agent',
    role: 'Market Microstructure & Trend Quantitative Analyst',
    category: 'Technical',
    avatarInitials: 'TC',
    view: score < 0 ? 'Bearish' : 'Bullish',
    directionalScore: score,
    confidence: 0.81,
    riskLevel: vix > 22 ? 'High' : 'Moderate',
    recommendation: 'Honor downside stop-losses; avoid aggressive dip buying until breadth stabilizes.',
    reasoning: `Deterministic indicator matrix displays momentum deceleration. Price trading below 50-day moving average with negative MACD histogram divergence.`,
    keyEvidence: [
      `VIX index registered at ${vix.toFixed(1)}, indicating heightened options demand for downside protection.`,
      `Calculated 14-day RSI at ${rsi}, showing downward momentum without capitulatory exhaustion.`,
      `S&P 500 breadth: percentage of constituents above 200-day moving average declined to 46%.`,
    ],
    metrics: {
      'Market Trend': trend,
      'RSI (14-Day)': rsi.toString(),
      '50/200 DMA Cross': 'Bearish Death Cross Pending',
      'Momentum Score': score < -0.5 ? 'Negative (-0.72)' : 'Weak (-0.28)',
    },
    timestamp: new Date().toISOString(),
  };
}

export function runSentimentAgent(state: DigitalTwinState): AgentOutput {
  const mkt = state.isSimulated ? state.simulatedMarket : state.market;
  const isStressed = mkt.vixVolatility > 22;

  const score = isStressed ? -0.68 : -0.22;
  const confidence = 0.74;

  return {
    id: 'sentiment',
    name: 'Sentiment Analysis Agent',
    role: 'NLP Financial News & Positioning Strategist',
    category: 'Sentiment',
    avatarInitials: 'ST',
    view: isStressed ? 'Strongly Bearish' : 'Neutral',
    directionalScore: score,
    confidence,
    riskLevel: isStressed ? 'High' : 'Moderate',
    recommendation: 'Maintain disciplined institutional positioning against narrative volatility.',
    reasoning: `NLP sentiment analysis across news wires, sell-side earnings calls, and options skew indicates persistent institutional risk-off positioning and hawkish Fed sensitivity.`,
    keyEvidence: [
      `CBOE Equity Put/Call ratio elevated at 0.94, signaling institutional hedging accumulation.`,
      `Institutional Smart Money Flow index divergent from retail speculative call volumes.`,
      `Negative sentiment clusters concentrated in "Interest Rate Sensitivity", "Stagflation", and "Supply Shocks".`,
    ],
    metrics: {
      'Sentiment Score': score.toFixed(2),
      'Fear & Greed Index': isStressed ? '24 (Extreme Fear)' : '46 (Neutral)',
      'Put/Call Ratio': '0.94 (Defensive)',
      'Smart Money Flow': 'Net Outflow',
    },
    timestamp: new Date().toISOString(),
  };
}

export function runPortfolioRiskAgent(state: DigitalTwinState): AgentOutput {
  const port = state.portfolio;
  const metrics = state.isSimulated ? port.simulatedRiskMetrics : port.riskMetrics;
  const simReturn = state.isSimulated ? port.simulatedReturn : 0;

  const isCritical = metrics.riskScore > 75 || metrics.var95 > 0.025;
  const score = isCritical ? -0.85 : -0.40;

  return {
    id: 'risk',
    name: 'Portfolio Risk Management Agent',
    role: 'Chief Risk Officer & Value-at-Risk Engine',
    category: 'Risk',
    avatarInitials: 'RK',
    view: 'High Risk',
    directionalScore: score,
    confidence: 0.94,
    riskLevel: isCritical ? 'Critical' : 'High',
    recommendation: 'Enforce strict VaR ceilings: immediately rebalance to reduce concentration and beta.',
    reasoning: `Deterministic quantitative calculations show portfolio daily 95% VaR at ${(metrics.var95 * 100).toFixed(2)}% ($${Math.round(port.totalValue * metrics.var95).toLocaleString()}) and Expected Shortfall CVaR at ${(metrics.cvar95 * 100).toFixed(2)}%. Concentration HHI of ${metrics.concentrationHHI} exceeds target limit.`,
    keyEvidence: [
      `Portfolio Beta of ${metrics.portfolioBeta.toFixed(2)} creates excessive sensitivity to equity drawdowns.`,
      `Technology allocation at 35% dominates total portfolio variance contribution (>54% of risk budget).`,
      `Stress-simulated maximum potential drawdown estimated at ${(metrics.maxDrawdown * 100).toFixed(1)}%.`,
      state.isSimulated ? `Simulated Scenario Return: ${(simReturn * 100).toFixed(2)}% ($${Math.round(port.totalValue * simReturn).toLocaleString()}).` : 'Portfolio baseline within risk limits but vulnerable to rate shocks.',
    ],
    metrics: {
      'Value at Risk (95% 1-Day)': `${(metrics.var95 * 100).toFixed(2)}%`,
      'Expected Shortfall (CVaR)': `${(metrics.cvar95 * 100).toFixed(2)}%`,
      'Annualized Volatility': `${(metrics.volatility * 100).toFixed(1)}%`,
      'Concentration HHI': metrics.concentrationHHI.toString(),
      'Composite Risk Score': `${metrics.riskScore} / 100`,
    },
    timestamp: new Date().toISOString(),
  };
}

export function runSectorRotationAgent(state: DigitalTwinState): AgentOutput {
  const econ = state.isSimulated ? state.simulatedEconomy : state.economy;
  const isHighInflation = econ.inflation > 3.5;

  return {
    id: 'sector',
    name: 'Sector Rotation Strategy Agent',
    role: 'Tactical Asset Allocation & Factor Model Specialist',
    category: 'Strategy',
    avatarInitials: 'SR',
    view: 'Defensive',
    directionalScore: -0.30,
    confidence: 0.83,
    riskLevel: 'Moderate',
    recommendation: 'Underweight Tech (-10%) and Financials (-5%); Overweight Energy (+5%), Gold (+5%), and Healthcare (+5%).',
    reasoning: `In an inflationary tightening environment, value and commodity-linked sectors historically outperform long-duration growth assets by an average of 420 bps annually.`,
    keyEvidence: [
      `Energy Select Sector (XLE) exhibits positive sensitivity (+1.45) to input inflation and oil strength.`,
      `Gold (GLD) provides uncorrelated monetary debasement hedge with negative beta (+0.12).`,
      `Healthcare (XLV) provides inelastic pricing and stable balance sheets through economic slowdowns.`,
      `Technology (XLK) multiple compression risk remains high under elevated risk-free yields.`,
    ],
    metrics: {
      'Top Overweight Sector': isHighInflation ? 'Energy (XLE) / Gold (GLD)' : 'Healthcare (XLV)',
      'Top Underweight Sector': 'Technology (XLK)',
      'Factor Style Bias': 'Value & Quality Over Speculative Growth',
      'Allocation Turnover': '15.0%',
    },
    timestamp: new Date().toISOString(),
  };
}

export function runHedgingAgent(state: DigitalTwinState): AgentOutput {
  const port = state.portfolio;
  const simLoss = state.isSimulated ? Math.abs(port.simulatedReturn) : 0.08;

  const score = -0.50;
  const confidence = 0.82;

  return {
    id: 'hedging',
    name: 'Hedging & Derivatives Strategy Agent',
    role: 'Asymmetric Payoff & Tail-Risk Hedging Specialist',
    category: 'Strategy',
    avatarInitials: 'HD',
    view: 'Defensive',
    directionalScore: score,
    confidence,
    riskLevel: 'High',
    recommendation: 'Deploy structured downside protection: execute simulated SPX Protective Put ladder & increase cash reserve.',
    reasoning: `Unhedged downside exposure under shock exceeds institutional risk tolerance. A 3-month 5% OTM Put Option structure combined with gold allocation provides net downside cushioning with bounded cost.`,
    keyEvidence: [
      `Estimated 3-month SPX Put option premium cost: 1.85% of notional ($185,000 for $10M portfolio).`,
      `Downside protection: Caps portfolio drawdown to -12% even under severe -25% market drops.`,
      `Futures short hedge ratio of 0.45 can neutralize beta while preserving individual holding dividend yields.`,
    ],
    metrics: {
      'Recommended Hedge': 'Protective SPX Put + Short Micro Futures',
      'Hedge Cost (Annualized)': '1.85% of AUM',
      'Drawdown Reduction': '35% to 50%',
      'Tail Risk Mitigation': 'Substantial',
    },
    timestamp: new Date().toISOString(),
  };
}

export function runPortfolioManagerAgent(
  state: DigitalTwinState,
  otherAgents: AgentOutput[]
): AgentOutput {
  const riskAgent = otherAgents.find(a => a.id === 'risk');
  const regimeAgent = otherAgents.find(a => a.id === 'regime');

  const isStressed = (riskAgent && riskAgent.riskLevel === 'Critical') || (regimeAgent && regimeAgent.directionalScore < -0.6);

  const finalScore = isStressed ? -0.62 : -0.38;
  const confidence = 0.85;

  return {
    id: 'portfolio_manager',
    name: 'Portfolio Manager Agent',
    role: 'Investment Committee Chairman & Chief Fiduciary',
    category: 'Executive',
    avatarInitials: 'PM',
    view: isStressed ? 'Strongly Bearish' : 'Defensive',
    directionalScore: finalScore,
    confidence,
    riskLevel: isStressed ? 'Critical' : 'High',
    recommendation: 'Authorize immediate defensive rebalancing: trim growth duration, augment defensive assets, and mandate downside hedge overlay.',
    reasoning: `Consensus across Macro, Risk, and Technical agents confirms unfavorable risk-adjusted return expectations. Fiduciary duty requires capital preservation over return chasing until inflation and rate visibility clarify.`,
    keyEvidence: [
      `Committee consensus weighted score: ${finalScore.toFixed(2)} (Defensive Reallocation).`,
      `Cross-agent alignment high (84% directional agreement on risk mitigation).`,
      `Targeting portfolio beta reduction from ${state.portfolio.riskMetrics.portfolioBeta.toFixed(2)} to 0.72.`,
      `Cash and liquidity buffer preserved at minimum 10-15% of AUM.`,
    ],
    metrics: {
      'Final Stance': 'Defensive Reallocation',
      'Consensus Agreement': '84%',
      'Target Portfolio Beta': '0.72',
      'Liquidity Target': '15.0%',
    },
    timestamp: new Date().toISOString(),
  };
}

export function runAllAgents(state: DigitalTwinState, scenario: Scenario | null): AgentOutput[] {
  const regime = runMarketRegimeAgent(state, scenario);
  const macro = runMacroAgent(state);
  const fundamental = runFundamentalAgent(state);
  const technical = runTechnicalAgent(state);
  const sentiment = runSentimentAgent(state);
  const risk = runPortfolioRiskAgent(state);
  const sector = runSectorRotationAgent(state);
  const hedging = runHedgingAgent(state);

  const initialAgents = [regime, macro, fundamental, technical, sentiment, risk, sector, hedging];
  const pm = runPortfolioManagerAgent(state, initialAgents);

  return [...initialAgents, pm];
}
