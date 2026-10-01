# Architecture Documentation: Financial Digital Twin & Multi-Agent Committee

## 1. Architectural Concept

The **Institutional Portfolio Decision Intelligence Digital Twin** is architected around a state-space model that decouples exogenous financial drivers (macro policy, commodities, sentiment) from endogenous portfolio responses (asset re-pricing, risk budgeting, derivative hedging).

```
                      [ USER STRESS SCENARIO ]
                                 │
                                 ▼
                     [ FINANCIAL DIGITAL TWIN ]
                                 │
         ┌───────────────────────┼───────────────────────┐
         ▼                       ▼                       ▼
  [ 1. Economy ]           [ 2. Market ]          [ 3. Sectors ]
  · Inflation              · S&P 500 / VIX        · XLK (Tech)
  · Interest Rates         · Liquidity            · XLF (Financials)
  · GDP Growth             · Trend Direction      · XLE (Energy)
  · Yield Curve Spread                            · GLD (Gold)
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                                 ▼
                   [ 4. PORTFOLIO STATE & HHI ]
                   · Holdings & Allocations
                   · VaR (95%) & CVaR (95%)
                   · Simulated Returns
                                 │
                                 ▼
            ┌─────────────────────────────────────────┐
            │       PARALLEL MULTI-AGENT LAYER        │
            │  · Market Regime Agent   · Macro Agent   │
            │  · Fundamental Agent     · Tech Agent    │
            │  · Sentiment Agent       · Risk Agent    │
            │  · Sector Rotation Agent · Hedging Agent │
            └─────────────────────────────────────────┘
                                 │
                                 ▼
                   [ DECISION FUSION ENGINE ]
                   · Bayesian Weighted Scores
                   · Conflict Detection Matrix
                   · Explainability Attribution
                                 │
                                 ▼
                  [ PORTFOLIO MANAGER AGENT ]
                   · Investment Memorandum
                   · Tactical Reallocation
                   · Protective Put / Futures
```

## 2. Deterministic Shock Transmission

To prevent LLM hallucination in quantitative financial calculations, all numerical shocks are deterministic:

$$\Delta P_i = -(\text{Duration}_i \times \Delta r) - (\beta_{rate, i} \times \Delta r) + (\beta_{inf, i} \times \Delta \pi) + (\beta_{equity, i} \times \Delta \text{Mkt}) + (\beta_{oil, i} \times \Delta \text{Oil})$$

Where:
- $\Delta r$ is the policy interest rate shift (bps).
- $\Delta \pi$ is the consumer price inflation shock (%).
- $\Delta \text{Oil}$ is the crude oil price shock (%).
- $\Delta \text{Mkt}$ is the broad market equity drawdown (%).

## 3. Decision Fusion Formulation

The committee consensus score $S_{consensus} \in [-1.0, +1.0]$ is computed as:

$$S_{consensus} = \frac{\sum_{j=1}^{M} w_j \cdot c_j \cdot s_j}{\sum_{j=1}^{M} w_j \cdot c_j}$$

Where:
- $w_j$ is the calibrated priority weight for agent $j$.
- $c_j \in [0, 1]$ is the empirical confidence score of agent $j$.
- $s_j \in [-1, +1]$ is the directional stance of agent $j$ (-1.0 = Strongest Risk-Off / Bearish, +1.0 = Strongest Risk-On / Bullish).
