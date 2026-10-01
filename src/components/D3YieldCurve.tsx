import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle2, 
  Sliders, 
  RotateCcw, 
  Info,
  Maximize2
} from 'lucide-react';
import { YieldCurvePoint, YieldCurveMetrics, computeYieldCurve } from '../services/yieldCurveService';
import { Scenario } from '../types';

interface D3YieldCurveProps {
  activeScenario: Scenario | null;
  isSimulated: boolean;
}

export const D3YieldCurve: React.FC<D3YieldCurveProps> = ({
  activeScenario,
  isSimulated,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [hoveredPoint, setHoveredPoint] = useState<YieldCurvePoint | null>(null);
  const [showBaseline, setShowBaseline] = useState(true);
  const [showAreaFill, setShowAreaFill] = useState(true);
  const [selectedTenor, setSelectedTenor] = useState<string | null>(null);
  const [customShiftMode, setCustomShiftMode] = useState<string | null>(null);

  const [containerWidth, setContainerWidth] = useState(700);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(entry.contentRect.width);
        }
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Compute curve points and metrics
  const { points, metrics } = React.useMemo(() => {
    return computeYieldCurve(activeScenario ? activeScenario.parameters : null, isSimulated);
  }, [activeScenario, isSimulated]);

  // Active point for detail card
  const activeDetailPoint = hoveredPoint || (selectedTenor ? points.find(p => p.tenor === selectedTenor) : points.find(p => p.tenor === '10Y')) || points[8];

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerWidth || 700;
    const height = 300;
    const margin = { top: 25, right: 35, bottom: 40, left: 55 };

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('width', '100%').attr('height', height);

    // X Scale: Point scale across tenors
    const tenors = points.map(d => d.tenor);
    const xScale = d3.scalePoint<string>()
      .domain(tenors)
      .range([margin.left, width - margin.right])
      .padding(0.4);

    // Y Scale: Range across all yields
    const allYields = [
      ...points.map(d => d.baselineYield),
      ...points.map(d => d.simulatedYield)
    ];
    const minY = Math.floor(Math.min(...allYields) - 0.5);
    const maxY = Math.ceil(Math.max(...allYields) + 0.6);

    const yScale = d3.scaleLinear()
      .domain([Math.max(0, minY), maxY])
      .range([height - margin.bottom, margin.top]);

    // Gridlines
    const yGrid = d3.axisLeft(yScale)
      .ticks(5)
      .tickSize(-(width - margin.left - margin.right))
      .tickFormat(() => '');

    svg.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(${margin.left}, 0)`)
      .call(yGrid)
      .selectAll('line')
      .attr('stroke', '#1e293b')
      .attr('stroke-dasharray', '3,3');

    svg.select('.grid .domain').remove();

    // Line and Area Generators
    const baselineLineGenerator = d3.line<YieldCurvePoint>()
      .x(d => xScale(d.tenor)!)
      .y(d => yScale(d.baselineYield))
      .curve(d3.curveMonotoneX);

    const simulatedLineGenerator = d3.line<YieldCurvePoint>()
      .x(d => xScale(d.tenor)!)
      .y(d => yScale(d.simulatedYield))
      .curve(d3.curveMonotoneX);

    const areaGenerator = d3.area<YieldCurvePoint>()
      .x(d => xScale(d.tenor)!)
      .y0(d => yScale(d.baselineYield))
      .y1(d => yScale(d.simulatedYield))
      .curve(d3.curveMonotoneX);

    // Defs for gradients
    const defs = svg.append('defs');

    // Upward shift gradient (rose/amber)
    const shiftGradient = defs.append('linearGradient')
      .attr('id', 'curve-shift-gradient')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '0%').attr('y2', '100%');

    if (metrics.averageYieldDeltaBps >= 0) {
      shiftGradient.append('stop').attr('offset', '0%').attr('stop-color', '#F43F5E').attr('stop-opacity', 0.28);
      shiftGradient.append('stop').attr('offset', '100%').attr('stop-color', '#F43F5E').attr('stop-opacity', 0.04);
    } else {
      shiftGradient.append('stop').attr('offset', '0%').attr('stop-color', '#10B981').attr('stop-opacity', 0.28);
      shiftGradient.append('stop').attr('offset', '100%').attr('stop-color', '#10B981').attr('stop-opacity', 0.04);
    }

    // Draw Shift Area if enabled and simulated
    if (showAreaFill && isSimulated) {
      svg.append('path')
        .datum(points)
        .attr('fill', 'url(#curve-shift-gradient)')
        .attr('d', areaGenerator);
    }

    // Draw Baseline Curve
    if (showBaseline) {
      svg.append('path')
        .datum(points)
        .attr('fill', 'none')
        .attr('stroke', '#64748B')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', isSimulated ? '4,4' : 'none')
        .attr('d', baselineLineGenerator);

      // Baseline dots
      svg.selectAll('.baseline-dot')
        .data(points)
        .enter()
        .append('circle')
        .attr('class', 'baseline-dot')
        .attr('cx', d => xScale(d.tenor)!)
        .attr('cy', d => yScale(d.baselineYield))
        .attr('r', 3)
        .attr('fill', '#475569');
    }

    // Draw Simulated Curve
    if (isSimulated) {
      const simPath = svg.append('path')
        .datum(points)
        .attr('fill', 'none')
        .attr('stroke', metrics.averageYieldDeltaBps >= 0 ? '#38BDF8' : '#34D399')
        .attr('stroke-width', 2.5)
        .attr('d', simulatedLineGenerator);

      // Animation on path
      const pathLength = simPath.node()?.getTotalLength() || 1000;
      simPath
        .attr('stroke-dasharray', `${pathLength} ${pathLength}`)
        .attr('stroke-dashoffset', pathLength)
        .transition()
        .duration(800)
        .ease(d3.easeCubicOut)
        .attr('stroke-dashoffset', 0);

      // Simulated dots
      svg.selectAll('.sim-dot')
        .data(points)
        .enter()
        .append('circle')
        .attr('class', 'sim-dot')
        .attr('cx', d => xScale(d.tenor)!)
        .attr('cy', d => yScale(d.simulatedYield))
        .attr('r', d => (selectedTenor === d.tenor ? 6 : 4))
        .attr('fill', metrics.averageYieldDeltaBps >= 0 ? '#0284C7' : '#059669')
        .attr('stroke', '#FFFFFF')
        .attr('stroke-width', 1.5)
        .attr('cursor', 'pointer');
    }

    // X Axis
    const xAxis = d3.axisBottom(xScale);
    svg.append('g')
      .attr('transform', `translate(0, ${height - margin.bottom})`)
      .call(xAxis)
      .call(g => g.select('.domain').attr('stroke', '#334155'))
      .call(g => g.selectAll('.tick line').attr('stroke', '#334155'))
      .call(g => g.selectAll('.tick text')
        .attr('fill', '#94A3B8')
        .attr('font-size', '11px')
        .attr('font-family', 'JetBrains Mono, monospace')
        .attr('font-weight', d => (d === '2Y' || d === '10Y' ? 'bold' : 'normal'))
        .attr('fill', d => (d === '2Y' || d === '10Y' ? '#38BDF8' : '#94A3B8'))
      );

    // Y Axis
    const yAxis = d3.axisLeft(yScale).ticks(5).tickFormat(d => `${d}%`);
    svg.append('g')
      .attr('transform', `translate(${margin.left}, 0)`)
      .call(yAxis)
      .call(g => g.select('.domain').attr('stroke', '#334155'))
      .call(g => g.selectAll('.tick line').attr('stroke', '#334155'))
      .call(g => g.selectAll('.tick text')
        .attr('fill', '#94A3B8')
        .attr('font-size', '11px')
        .attr('font-family', 'JetBrains Mono, monospace')
      );

    // Vertical Crosshair
    const crosshair = svg.append('line')
      .attr('stroke', '#38BDF8')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '2,2')
      .attr('y1', margin.top)
      .attr('y2', height - margin.bottom)
      .style('opacity', 0);

    // Highlight Circle
    const focusDot = svg.append('circle')
      .attr('r', 6)
      .attr('fill', '#38BDF8')
      .attr('stroke', '#FFFFFF')
      .attr('stroke-width', 2)
      .style('opacity', 0);

    // Overlay Rect for Mouse Events
    svg.append('rect')
      .attr('width', width - margin.left - margin.right)
      .attr('height', height - margin.top - margin.bottom)
      .attr('transform', `translate(${margin.left}, ${margin.top})`)
      .attr('fill', 'transparent')
      .attr('cursor', 'crosshair')
      .on('mousemove', (event) => {
        const [mx] = d3.pointer(event);
        const actualX = mx + margin.left;

        // Find nearest point
        let closest = points[0];
        let minDist = Infinity;
        points.forEach(p => {
          const px = xScale(p.tenor)!;
          const dist = Math.abs(px - actualX);
          if (dist < minDist) {
            minDist = dist;
            closest = p;
          }
        });

        const cx = xScale(closest.tenor)!;
        const cy = yScale(isSimulated ? closest.simulatedYield : closest.baselineYield);

        crosshair.attr('x1', cx).attr('x2', cx).style('opacity', 0.8);
        focusDot.attr('cx', cx).attr('cy', cy).style('opacity', 1);

        setHoveredPoint(closest);
      })
      .on('mouseleave', () => {
        crosshair.style('opacity', 0);
        focusDot.style('opacity', 0);
        setHoveredPoint(null);
      })
      .on('click', () => {
        if (hoveredPoint) {
          setSelectedTenor(hoveredPoint.tenor);
        }
      });

  }, [points, isSimulated, showBaseline, showAreaFill, selectedTenor, metrics, containerWidth]);

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-400 font-semibold uppercase tracking-wider">D3 TERM STRUCTURE ENGINE</span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">US Treasury Sovereign Yield Curve</span>
          </div>
          <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-400" />
            <span>Yield Curve Shift & Inversion Dynamics</span>
          </h3>
        </div>

        {/* Spread Badges */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {/* 10Y-2Y Spread */}
          <div className={`px-2.5 py-1 rounded border flex items-center gap-1.5 ${
            metrics.isInverted10Y2Y
              ? 'bg-amber-950/60 border-amber-800 text-amber-300'
              : 'bg-emerald-950/60 border-emerald-800 text-emerald-300'
          }`}>
            <span className="text-slate-400 text-[10px]">10Y-2Y:</span>
            <strong>{metrics.spread10Y2Y > 0 ? `+${metrics.spread10Y2Y}` : metrics.spread10Y2Y} bps</strong>
            {metrics.isInverted10Y2Y && (
              <span className="text-[10px] bg-rose-500/20 text-rose-300 px-1 rounded uppercase font-bold">
                Inverted
              </span>
            )}
          </div>

          {/* 10Y-3M Spread */}
          <div className={`px-2.5 py-1 rounded border flex items-center gap-1.5 ${
            metrics.isInverted10Y3M
              ? 'bg-rose-950/40 border-rose-800/70 text-rose-300'
              : 'bg-slate-950 border-slate-800 text-slate-300'
          }`}>
            <span className="text-slate-400 text-[10px]">10Y-3M:</span>
            <strong>{metrics.spread10Y3M > 0 ? `+${metrics.spread10Y3M}` : metrics.spread10Y3M} bps</strong>
          </div>

          {/* Curve Shift Type Tag */}
          <div className="px-2.5 py-1 rounded bg-blue-950/50 border border-blue-800/80 text-blue-300">
            <span className="text-[10px] text-blue-400 mr-1">Regime:</span>
            <strong>{metrics.curveRegime}</strong>
          </div>
        </div>
      </div>

      {/* Interactive Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showBaseline}
              onChange={(e) => setShowBaseline(e.target.checked)}
              className="accent-blue-500 rounded cursor-pointer"
            />
            <span>Show Baseline Curve</span>
          </label>

          {isSimulated && (
            <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showAreaFill}
                onChange={(e) => setShowAreaFill(e.target.checked)}
                className="accent-blue-500 rounded cursor-pointer"
              />
              <span>Highlight Shift Area</span>
            </label>
          )}
        </div>

        <div className="flex items-center gap-3 text-slate-400 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-slate-400 border-dashed border-t border-slate-400"></span>
            <span>Baseline (Current)</span>
          </div>
          {isSimulated && (
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-sky-400"></span>
              <span className="text-sky-300">Simulated ({activeScenario?.name || 'Active Shock'})</span>
            </div>
          )}
        </div>
      </div>

      {/* SVG Canvas Container */}
      <div ref={containerRef} className="w-full relative">
        <svg ref={svgRef} className="overflow-visible select-none" />
      </div>

      {/* Tenor Inspector Ribbon (Selected or Hovered Maturity) */}
      <div className="p-3.5 bg-slate-950/90 border border-slate-800 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-blue-500/10 border border-blue-500/30 flex items-center justify-center font-bold text-blue-400 text-sm">
            {activeDetailPoint.tenor}
          </div>
          <div>
            <div className="font-semibold text-slate-200">
              US Treasury {activeDetailPoint.tenor} Benchmark Sovereign Note
            </div>
            <div className="text-[11px] text-slate-500">
              Maturity: {activeDetailPoint.tenorYears} Years · Sovereign Risk-Free Benchmark
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <div className="text-slate-500 text-[10px]">Baseline Yield</div>
            <div className="font-bold text-slate-200 text-sm">{activeDetailPoint.baselineYield.toFixed(3)}%</div>
          </div>

          <div>
            <div className="text-slate-500 text-[10px]">Simulated Yield</div>
            <div className={`font-bold text-sm ${isSimulated ? (activeDetailPoint.deltaBps >= 0 ? 'text-sky-400' : 'text-emerald-400') : 'text-slate-400'}`}>
              {activeDetailPoint.simulatedYield.toFixed(3)}%
            </div>
          </div>

          <div>
            <div className="text-slate-500 text-[10px]">Net Tenor Delta</div>
            <div className={`font-bold text-sm ${activeDetailPoint.deltaBps > 0 ? 'text-rose-400' : activeDetailPoint.deltaBps < 0 ? 'text-emerald-400' : 'text-slate-400'}`}>
              {activeDetailPoint.deltaBps > 0 ? `+${activeDetailPoint.deltaBps}` : activeDetailPoint.deltaBps} bps
            </div>
          </div>

          <div>
            <div className="text-slate-500 text-[10px]">Discount Factor / DV01</div>
            <div className="font-bold text-slate-300 text-sm">
              {activeDetailPoint.discountFactor} <span className="text-[10px] text-slate-500">(${activeDetailPoint.dv01}/bp)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
