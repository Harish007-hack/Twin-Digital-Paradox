# API Documentation: Institutional Decision Intelligence

## 1. Endpoints Overview

The backend exposes RESTful endpoints supporting health checking, scenario evaluation, and LLM-assisted committee deliberation.

### `GET /api/health`
Returns the operational health and version status of the digital twin service.

#### Response:
```json
{
  "status": "online",
  "timestamp": "2026-09-29T16:30:00.000Z",
  "service": "Institutional Portfolio Decision Intelligence Digital Twin API",
  "version": "1.0.0"
}
```

---

### `POST /api/gemini/analyze`
Generates an institutional investment committee deliberation memorandum using Google Gemini (`gemini-2.5-flash`), synthesizing the digital twin state, scenario shocks, and deterministic agent votes.

#### Request Body:
```json
{
  "scenario": {
    "name": "Inflationary Monetary Tightening",
    "description": "...",
    "parameters": {
      "inflationChange": 4.0,
      "rateChange": 1.5,
      "gdpChange": -1.0,
      "oilPriceChange": 20.0,
      "marketShock": -12.0,
      "volatilityChange": 14.0
    }
  },
  "portfolio": {
    "totalValue": 10000000,
    "holdings": [...],
    "riskMetrics": {
      "var95": 0.021,
      "volatility": 0.165
    },
    "simulatedReturn": -0.0955
  },
  "agentSummaries": [...],
  "fusionResult": {
    "consensus": "Defensive Reallocation",
    "confidenceScore": 0.82,
    "riskLevel": "High",
    "conflicts": [...]
  }
}
```

#### Response:
```json
{
  "success": true,
  "deliberation": {
    "executiveSummary": "...",
    "keyDrivers": ["...", "..."],
    "conflictAnalysis": "...",
    "hedgingDirectives": ["..."],
    "rebalancingJustification": "...",
    "macroRiskWarning": "...",
    "academicCitationNote": "..."
  }
}
```
If `GEMINI_API_KEY` is not present, the endpoint gracefully responds with `fallback: true`, allowing the platform's deterministic rules engine to maintain complete functionality.
