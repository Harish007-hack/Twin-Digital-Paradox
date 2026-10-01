import express, { type Request, type Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'Institutional Portfolio Decision Intelligence Digital Twin API',
    version: '1.0.0'
  });
});

// Gemini AI Committee Deliberation Endpoint
app.post('/api/gemini/analyze', async (req: Request, res: Response) => {
  try {
    const { scenario, portfolio, agentSummaries, fusionResult } = req.body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(200).json({
        success: false,
        fallback: true,
        message: 'No GEMINI_API_KEY set. Using deterministic committee reasoning engine.',
        deliberation: null
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `You are the Committee Chairman of an Institutional Investment Committee operating within a Financial Market Digital Twin.
Analyze the following market scenario, portfolio posture, and multi-agent committee findings:

SCENARIO APPLIED:
Name: ${scenario?.name || 'Custom Macro Shock'}
Description: ${scenario?.description || 'N/A'}
Parameters:
- Inflation Shock: +${scenario?.parameters?.inflationChange || 0}%
- Interest Rate Shock: +${scenario?.parameters?.rateChange || 0}%
- GDP Growth Change: ${scenario?.parameters?.gdpChange || 0}%
- Oil Price Shock: ${scenario?.parameters?.oilPriceChange || 0}%
- Market Equity Shock: ${scenario?.parameters?.marketShock || 0}%
- Volatility Shift: +${scenario?.parameters?.volatilityChange || 0}%

PORTFOLIO STATE:
- Total AUM: $${portfolio?.totalValue?.toLocaleString() || '10,000,000'}
- Number of Holdings: ${portfolio?.holdings?.length || 0}
- Current Value at Risk (VaR 95%): ${(portfolio?.riskMetrics?.var95 * 100)?.toFixed(2)}%
- Simulated Return Under Shock: ${(portfolio?.simulatedReturn * 100)?.toFixed(2)}%

MULTI-AGENT COMMITTEE VOTES & FINDINGS:
${JSON.stringify(agentSummaries, null, 2)}

DECISION FUSION RESULT:
- Committee Consensus: ${fusionResult?.consensus || 'Defensive Reallocation'}
- Consensus Confidence: ${(fusionResult?.confidenceScore * 100)?.toFixed(1)}%
- Risk Priority Level: ${fusionResult?.riskLevel || 'High'}
- Primary Conflicts Detected: ${fusionResult?.conflicts?.join('; ') || 'None'}

Please provide a formal, highly articulate Institutional Investment Committee Memorandum formatted in JSON with the following schema:
{
  "executiveSummary": "1-2 concise executive paragraphs explaining the committee stance",
  "keyDrivers": ["Bullet 1", "Bullet 2", "Bullet 3", "Bullet 4"],
  "conflictAnalysis": "Detailed paragraph explaining the tension between conflicting agents (e.g. Fundamental valuation vs Macro tightening vs Technical momentum) and how the committee resolved it",
  "hedgingDirectives": ["Specific hedge implementation directive 1", "Directive 2"],
  "rebalancingJustification": "Clear justification of sector rebalancing actions",
  "macroRiskWarning": "Crucial risk monitoring triggers for the next 30-90 days",
  "academicCitationNote": "Short academic footnote explaining the methodology (Multi-Agent Decision Fusion vs Mean-Variance Benchmark)"
}

Ensure strictly valid JSON output without markdown code fences or backticks.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const text = response.text || '';
    let parsed = null;
    try {
      parsed = JSON.parse(text.replace(/```json/g, '').replace(/```/g, '').trim());
    } catch {
      parsed = { executiveSummary: text };
    }

    return res.json({
      success: true,
      deliberation: parsed
    });
  } catch (err: any) {
    console.error('Error invoking Gemini:', err);
    return res.status(200).json({
      success: false,
      fallback: true,
      error: err.message || 'Gemini invocation failed',
      deliberation: null
    });
  }
});

// Setup Vite middleware in dev or static files in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
