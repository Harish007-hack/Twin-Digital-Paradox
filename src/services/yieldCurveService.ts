import { ScenarioParameters } from '../types';

export interface YieldCurvePoint {
  tenor: string;
  tenorYears: number;
  baselineYield: number; // % e.g. 4.62
  simulatedYield: number; // % e.g. 6.12
  deltaBps: number; // e.g. +150 bps
  discountFactor: number; // e.g. 0.954
  dv01: number; // Dollar Value of a Basis Point per $1M notional
}

export interface YieldCurveMetrics {
  spread10Y2Y: number; // in bps
  spread10Y3M: number; // in bps
  spread30Y5Y: number; // in bps
  isInverted10Y2Y: boolean;
  isInverted10Y3M: boolean;
  curveRegime: 'Bear Flattener' | 'Bear Steepener' | 'Bull Steepener' | 'Bull Flattener' | 'Normal / Parallel Shift';
  averageYieldDeltaBps: number;
}

export const BASELINE_TENORS = [
  { tenor: '1M', tenorYears: 0.083, baselineYield: 5.35 },
  { tenor: '3M', tenorYears: 0.25, baselineYield: 5.38 },
  { tenor: '6M', tenorYears: 0.50, baselineYield: 5.15 },
  { tenor: '1Y', tenorYears: 1.0, baselineYield: 4.88 },
  { tenor: '2Y', tenorYears: 2.0, baselineYield: 4.62 },
  { tenor: '3Y', tenorYears: 3.0, baselineYield: 4.45 },
  { tenor: '5Y', tenorYears: 5.0, baselineYield: 4.28 },
  { tenor: '7Y', tenorYears: 7.0, baselineYield: 4.32 },
  { tenor: '10Y', tenorYears: 10.0, baselineYield: 4.38 },
  { tenor: '20Y', tenorYears: 20.0, baselineYield: 4.65 },
  { tenor: '30Y', tenorYears: 30.0, baselineYield: 4.58 },
];

export function computeYieldCurve(
  params: ScenarioParameters | null,
  isSimulated: boolean
): {
  points: YieldCurvePoint[];
  metrics: YieldCurveMetrics;
} {
  const rateDelta = isSimulated && params ? params.rateChange : 0;
  const inflationDelta = isSimulated && params ? params.inflationChange : 0;
  const gdpDelta = isSimulated && params ? params.gdpChange : 0;

  let totalBpsDelta = 0;

  const points: YieldCurvePoint[] = BASELINE_TENORS.map((t) => {
    let delta = 0;

    if (isSimulated) {
      if (t.tenorYears <= 1.0) {
        // Short end follows policy rate shifts closely
        delta = rateDelta * 1.02;
      } else if (t.tenorYears <= 5.0) {
        // Intermediate tenors reflect policy rate + intermediate inflation expectations
        delta = rateDelta * 0.88 + inflationDelta * 0.22;
      } else if (t.tenorYears <= 10.0) {
        // Benchmark 10Y reflects growth outlook + term premium + long inflation
        delta = rateDelta * 0.68 + inflationDelta * 0.40 + gdpDelta * 0.18;
      } else {
        // Long end 20Y-30Y reflects long-term inflation & sovereign debt supply
        delta = rateDelta * 0.55 + inflationDelta * 0.48 + gdpDelta * 0.12;
      }
    }

    const simulatedYield = Number(Math.max(0.1, t.baselineYield + delta).toFixed(3));
    const deltaBps = Math.round((simulatedYield - t.baselineYield) * 100);
    totalBpsDelta += deltaBps;

    // Continuous compounding discount factor DF = e^(-y * t)
    const discountFactor = Number(Math.exp(-(simulatedYield / 100) * t.tenorYears).toFixed(4));

    // DV01 per $1,000,000 notional: DV01 ~= modified_duration * 1,000,000 * 0.0001
    // Modified duration ~= tenorYears / (1 + y/2)
    const modDur = t.tenorYears / (1 + (simulatedYield / 100) / 2);
    const dv01 = Math.round(modDur * 100); // in dollars per bp

    return {
      tenor: t.tenor,
      tenorYears: t.tenorYears,
      baselineYield: t.baselineYield,
      simulatedYield,
      deltaBps,
      discountFactor,
      dv01,
    };
  });

  const p3M = points.find((p) => p.tenor === '3M')!;
  const p2Y = points.find((p) => p.tenor === '2Y')!;
  const p5Y = points.find((p) => p.tenor === '5Y')!;
  const p10Y = points.find((p) => p.tenor === '10Y')!;
  const p30Y = points.find((p) => p.tenor === '30Y')!;

  const spread10Y2Y = Math.round((p10Y.simulatedYield - p2Y.simulatedYield) * 100);
  const spread10Y3M = Math.round((p10Y.simulatedYield - p3M.simulatedYield) * 100);
  const spread30Y5Y = Math.round((p30Y.simulatedYield - p5Y.simulatedYield) * 100);

  const isInverted10Y2Y = spread10Y2Y < 0;
  const isInverted10Y3M = spread10Y3M < 0;

  // Determine curve shift regime
  const shortEndDelta = p2Y.deltaBps;
  const longEndDelta = p10Y.deltaBps;

  let curveRegime: YieldCurveMetrics['curveRegime'] = 'Normal / Parallel Shift';

  if (shortEndDelta > 0 && longEndDelta > 0) {
    if (shortEndDelta > longEndDelta + 15) {
      curveRegime = 'Bear Flattener';
    } else if (longEndDelta > shortEndDelta + 15) {
      curveRegime = 'Bear Steepener';
    } else {
      curveRegime = 'Normal / Parallel Shift';
    }
  } else if (shortEndDelta < 0 && longEndDelta < 0) {
    if (Math.abs(shortEndDelta) > Math.abs(longEndDelta) + 15) {
      curveRegime = 'Bull Steepener';
    } else if (Math.abs(longEndDelta) > Math.abs(shortEndDelta) + 15) {
      curveRegime = 'Bull Flattener';
    } else {
      curveRegime = 'Normal / Parallel Shift';
    }
  }

  return {
    points,
    metrics: {
      spread10Y2Y,
      spread10Y3M,
      spread30Y5Y,
      isInverted10Y2Y,
      isInverted10Y3M,
      curveRegime,
      averageYieldDeltaBps: Math.round(totalBpsDelta / points.length),
    },
  };
}
