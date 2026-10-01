# Institutional Portfolio Decision Intelligence Digital Twin

An advanced financial research and institutional decision-support platform combining **Financial Digital Twin Technology**, **Multi-Agent Artificial Intelligence**, **Deterministic Financial Simulation**, **Stress Scenario Analysis**, **Quantitative Risk Management**, and **Explainable AI Decision Fusion**.

---

## 1. System Overview

Traditional portfolio optimization relies on backward-looking historical covariance matrices (e.g. Markowitz Mean-Variance) or black-box predictions that struggle to anticipate non-linear structural regime shifts. 

The **Institutional Portfolio Decision Intelligence Digital Twin** introduces a virtual financial environment that synchronizes macroeconomic fundamentals, asset pricing, sector earnings sensitivities, and institutional portfolio states into a centralized state model. When macroeconomic or geopolitical shocks occur (such as an Inflation Shock or Recession), the Digital Twin calculates deterministic asset re-pricings, and **9 specialized AI agents** collaborate as an institutional investment committee to formulate risk-mitigation, rebalancing, and hedging strategies.

---

## 2. Core Components

1. **Centralized Financial Digital Twin State Model**:
   - **Economic Environment**: CPI Inflation, Fed Funds Policy Rate, 10Y & 2Y Treasury Yields, Yield Curve Spread, Annual GDP Growth, Unemployment Rate, WTI Crude Oil, US Dollar Index (DXY).
   - **Financial Market Environment**: S&P 500, Nasdaq Composite, VIX Volatility Index, Trend State, Market Liquidity Index.
   - **Company & Sector Environment**: Technology (XLK), Financials (XLF), Healthcare (XLV), Energy (XLE), Gold (GLD) with Forward P/E multiples, Betas, Rate Sensitivities, and Inflation Sensitivities.
   - **Institutional Portfolio State**: Multi-asset holdings, AUM ($10,000,000 baseline), cash reserves, risk budgets.
   - **Event Engine**: Propagation of shocks across state layers.

2. **9 Specialized AI Agents**:
   - **Market Regime Detection Agent**: Classifies current cycle (e.g., Stagflationary Monetary Tightening, Deflationary Recession, Goldilocks Expansion).
   - **Macroeconomic Analysis Agent**: Evaluates real policy rates, sovereign debt sustainability, and yield curve inversion.
   - **Fundamental Analysis Agent**: Assesses equity DCF discount rates, multiple compression, and sector margins.
   - **Technical Analysis Agent**: Deterministic indicator calculations (50/200 DMA, 14-day RSI, MACD, Bollinger Bands, momentum).
   - **Sentiment Analysis Agent**: NLP-based financial sentiment, CBOE Put/Call ratio, and Smart Money Flow.
   - **Portfolio Risk Management Agent**: Enforces Value-at-Risk (95% & 99%), Expected Shortfall (CVaR), Beta, and Concentration (HHI).
   - **Sector Rotation Agent**: Recommends sector overweight/underweight tilts based on business cycle dynamics.
   - **Hedging & Derivatives Agent**: Models SPX Protective Put option ladders, short index futures beta overlays, and physical gold allocations.
   - **Portfolio Manager Agent**: Acts as Investment Committee Chairman, synthesizing findings, resolving agent disagreements, and authorizing execution.

3. **Structured Decision Fusion Engine**:
   - Configurable Bayesian weighting across agents.
   - Automated conflict detection between opposing analytical signals (e.g., Fundamental valuation vs Technical momentum).
   - Explainability audit logging each agent's contribution to the final consensus score.
   - Rebalancing schedule with current vs target weightings and investment rationales.

4. **Deterministic Scenario Simulation Engine**:
   - Five predefined institutional stress scenarios:
     1. *Inflationary Monetary Tightening* (Inflation +4%, Fed Funds +1.5%, Oil +20%, GDP -1%)
     2. *Severe Global Recession & Earnings Contraction* (GDP -2.5%, Unemployment +2.8%, Equities -22%)
     3. *Hawkish Interest Rate Surge* (Rates +2.25%, Equities -15%, VIX +11)
     4. *Geopolitical Supply Shock & Oil Crisis* (Oil +40%, Inflation +3.2%, GDP -1.4%)
     5. *Systemic Liquidity Freeze & Flash Crash* (Equities -26%, Volatility +28 pts)
   - Custom scenario builder with parametric sliders.

5. **Hedging & Derivatives Studio**:
   - Simulated Protective Put Options (Black-Scholes pricing model).
   - Simulated E-mini S&P Short Futures beta hedging.
   - Net Downside Protection calculations: *Unhedged Loss vs Hedged Loss vs Hedge Cost vs Net Protection*.

6. **Academic Research Benchmark (IEEE Publication Framework)**:
   - Empirical comparative framework comparing:
     - **Baseline 1**: Classical Markowitz Mean-Variance Optimization
     - **Baseline 2**: Monolithic Single-Agent LLM Prompting
     - **Proposed**: Collaborative Multi-Agent AI + Financial Digital Twin
   - Evaluated across Simulated Return, Volatility, Max Drawdown, Sharpe Ratio, Sortino Ratio, VaR, Decision Consistency, and Explainability Score.

---

## 3. Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Recharts, Lucide Icons.
- **Backend / API**: Node.js / Express server, Google GenAI SDK (`@google/genai`) for optional live Gemini committee deliberation (`gemini-2.5-flash`), deterministic fallback engines.
- **Financial Math**: Black-Scholes put pricing, CAPM beta modeling, Gaussian/Cornish-Fisher Value-at-Risk, Expected Shortfall, Herfindahl-Hirschman concentration indexing.

---

## 4. Local Quickstart

### Development Mode
```bash
npm install
npm run dev
```
The server will start at `http://localhost:3000`.

### Production Build
```bash
npm run build
npm start
```

### Docker Deployment
```bash
docker-compose up --build
```

---

## 5. Ethical & Regulatory Disclaimer

This software is an experimental financial decision-support and academic research prototype. It does not provide guaranteed investment advice or execute live market transactions. All portfolio simulations are synthetic.
