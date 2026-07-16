import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';

export interface DepletionPoint {
  time: number; // minutes
  level: number; // battery %
}

export interface DiagnosticCase {
  id: string;
  name: string;
  device: string;
  issue: string;
  color: string;
  points: DepletionPoint[];
}

export const DIAGNOSTIC_CASES: DiagnosticCase[] = [
  {
    id: 'case-1',
    name: 'REP-409 (iPhone 13)',
    device: 'iPhone 13 Pro',
    issue: 'Swell & Rapid Drain',
    color: '#EF4444', // Red
    points: [
      { time: 0, level: 100 },
      { time: 5, level: 82 },
      { time: 10, level: 61 },
      { time: 15, level: 39 },
      { time: 20, level: 18 },
      { time: 25, level: 4 },
      { time: 30, level: 0 }
    ]
  },
  {
    id: 'case-2',
    name: 'REP-512 (Galaxy S22)',
    device: 'Galaxy S22',
    issue: 'Board Short-Circuit',
    color: '#F59E0B', // Amber
    points: [
      { time: 0, level: 100 },
      { time: 10, level: 85 },
      { time: 20, level: 68 },
      { time: 30, level: 45 },
      { time: 40, level: 24 },
      { time: 50, level: 11 },
      { time: 60, level: 2 }
    ]
  },
  {
    id: 'case-3',
    name: 'REP-601 (Omen 15)',
    device: 'Omen Laptop 15',
    issue: 'High CPU Load Runaway',
    color: '#3B82F6', // Blue
    points: [
      { time: 0, level: 100 },
      { time: 10, level: 93 },
      { time: 20, level: 84 },
      { time: 30, level: 75 },
      { time: 40, level: 64 },
      { time: 50, level: 55 },
      { time: 60, level: 44 }
    ]
  }
];

function calculateTrendLine(points: DepletionPoint[]): DepletionPoint[] {
  const n = points.length;
  if (n < 2) return points;

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  for (let i = 0; i < n; i++) {
    const x = points[i].time;
    const y = points[i].level;
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumXX += x * x;
  }

  const denominator = n * sumXX - sumX * sumX;
  if (denominator === 0) return points;

  const slope = (n * sumXY - sumX * sumY) / denominator;
  const intercept = (sumY - slope * sumX) / n;

  const minX = Math.min(...points.map(p => p.time));
  const maxX = Math.max(...points.map(p => p.time));

  // Limit regression line within 0 to 100% bounds
  const yAtMin = Math.max(0, Math.min(100, slope * minX + intercept));
  const yAtMax = Math.max(0, Math.min(100, slope * maxX + intercept));

  return [
    { time: minX, level: yAtMin },
    { time: maxX, level: yAtMax }
  ];
}

interface BatteryD3ChartProps {
  selectedCase: DiagnosticCase;
  isDarkMode: boolean;
  activePointIndex: number;
  showTrendLine: boolean;
}

export const BatteryD3Chart: React.FC<BatteryD3ChartProps> = ({ selectedCase, isDarkMode, activePointIndex, showTrendLine }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    // Clear previous elements
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Chart dimensions
    const width = 230;
    const height = 115;
    const margin = { top: 12, right: 8, bottom: 18, left: 24 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    svg
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`);

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const data = selectedCase.points;

    // Scales
    const maxTimeValue = Math.max(...data.map(d => d.time)) || 60;
    const xScale = d3.scaleLinear()
      .domain([0, maxTimeValue])
      .range([0, innerWidth]);

    const yScale = d3.scaleLinear()
      .domain([0, 100])
      .range([innerHeight, 0]);

    // Gridlines (Y-axis)
    const yGrid = d3.axisLeft(yScale)
      .tickSize(-innerWidth)
      .ticks(4)
      .tickFormat(() => '');

    g.append('g')
      .attr('class', 'grid')
      .call(yGrid)
      .selectAll('.tick line')
      .attr('stroke', isDarkMode ? '#1e293b' : '#e2e8f0')
      .attr('stroke-dasharray', '2,2');

    g.select('.grid .domain').remove();

    // Axes
    const xAxis = d3.axisBottom(xScale)
      .ticks(4)
      .tickFormat(d => `${d}m`);

    const yAxis = d3.axisLeft(yScale)
      .ticks(4)
      .tickFormat(d => `${d}%`);

    const xAxisGroup = g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis);

    xAxisGroup.selectAll('text')
      .attr('fill', isDarkMode ? '#94a3b8' : '#64748b')
      .attr('font-size', '7px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'monospace');

    xAxisGroup.select('.domain')
      .attr('stroke', isDarkMode ? '#334155' : '#cbd5e1');
    xAxisGroup.selectAll('line').remove();

    const yAxisGroup = g.append('g')
      .call(yAxis);

    yAxisGroup.selectAll('text')
      .attr('fill', isDarkMode ? '#94a3b8' : '#64748b')
      .attr('font-size', '7px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'monospace');

    yAxisGroup.select('.domain').remove();
    yAxisGroup.selectAll('line').remove();

    // Area path
    const areaGenerator = d3.area<DepletionPoint>()
      .x(d => xScale(d.time))
      .y0(innerHeight)
      .y1(d => yScale(d.level))
      .curve(d3.curveMonotoneX);

    // Line path
    const lineGenerator = d3.line<DepletionPoint>()
      .x(d => xScale(d.time))
      .y(d => yScale(d.level))
      .curve(d3.curveMonotoneX);

    // Add visual gradient
    const gradientId = `battery-gradient-${selectedCase.id}`;
    const defs = svg.append('defs');
    const linearGradient = defs.append('linearGradient')
      .attr('id', gradientId)
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    linearGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', selectedCase.color)
      .attr('stop-opacity', 0.4);

    linearGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', selectedCase.color)
      .attr('stop-opacity', 0.0);

    // Append Area path
    g.append('path')
      .datum(data)
      .attr('fill', `url(#${gradientId})`)
      .attr('d', areaGenerator);

    // Append Line path
    const linePath = g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', selectedCase.color)
      .attr('stroke-width', 2)
      .attr('d', lineGenerator);

    // Smooth entry transition of the line drawing path
    const totalLength = linePath.node()?.getTotalLength() || 0;
    linePath
      .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
      .attr('stroke-dashoffset', totalLength)
      .transition()
      .duration(700)
      .ease(d3.easeCubicOut)
      .attr('stroke-dashoffset', 0);

    // Append Trend Line overlay if enabled
    if (showTrendLine) {
      const trendPoints = calculateTrendLine(data);
      const trendLineGenerator = d3.line<DepletionPoint>()
        .x(d => xScale(d.time))
        .y(d => yScale(d.level));

      const trendPath = g.append('path')
        .datum(trendPoints)
        .attr('fill', 'none')
        .attr('stroke', isDarkMode ? '#a855f7' : '#7c3aed') // Purple trend line to contrast with red/amber/blue curves
        .attr('stroke-width', 1.2)
        .attr('stroke-dasharray', '3,2')
        .attr('d', trendLineGenerator);

      // Animate the trend line drawing
      const trendLength = trendPath.node()?.getTotalLength() || 0;
      trendPath
        .attr('stroke-dasharray', `${trendLength} ${trendLength}`)
        .attr('stroke-dashoffset', trendLength)
        .transition()
        .duration(600)
        .ease(d3.easeCubicOut)
        .attr('stroke-dashoffset', 0);

      // Label indicator for failure prediction
      g.append('text')
        .attr('x', xScale(trendPoints[1].time) - 4)
        .attr('y', yScale(trendPoints[1].level) - 5)
        .attr('text-anchor', 'end')
        .attr('fill', isDarkMode ? '#c084fc' : '#6d28d9')
        .attr('font-size', '5px')
        .attr('font-weight', 'black')
        .attr('font-family', 'monospace')
        .text('PREDICTIVE TREND');
    }

    // Interaction point indicators
    g.selectAll('.dot')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('cx', (d: any) => xScale(d.time))
      .attr('cy', (d: any) => yScale(d.level))
      .attr('r', 0)
      .attr('fill', (d: any, i: number) => i === activePointIndex ? '#ffffff' : selectedCase.color)
      .attr('stroke', (d: any, i: number) => i === activePointIndex ? selectedCase.color : (isDarkMode ? '#030712' : '#ffffff'))
      .attr('stroke-width', (d: any, i: number) => i === activePointIndex ? 2 : 1)
      .transition()
      .delay((d: any, i: number) => i * 80)
      .duration(300)
      .attr('r', (d: any, i: number) => i === activePointIndex ? 4 : 2);

    // Pulse glow ring on the currently active point
    if (activePointIndex >= 0 && activePointIndex < data.length) {
      const activePoint = data[activePointIndex];
      g.append('circle')
        .attr('cx', xScale(activePoint.time))
        .attr('cy', yScale(activePoint.level))
        .attr('r', 5)
        .attr('fill', 'none')
        .attr('stroke', selectedCase.color)
        .attr('stroke-width', 1.5)
        .attr('opacity', 0.95)
        .transition()
        .duration(1200)
        .ease(d3.easeQuadOut)
        .attr('r', 16)
        .attr('opacity', 0)
        .remove();
    }

  }, [selectedCase, isDarkMode, activePointIndex, showTrendLine]);

  return <svg ref={svgRef} className="mx-auto block" id={`d3-battery-svg-${selectedCase.id}`} />;
};

interface BatteryDiagnosticsD3Props {
  isDarkMode: boolean;
  onBatteryLevelChange?: (level: number, caseName: string) => void;
  onReset?: () => void;
}

export default function BatteryDiagnosticsD3({ isDarkMode, onBatteryLevelChange, onReset }: BatteryDiagnosticsD3Props) {
  const [selectedCaseId, setSelectedCaseId] = useState<string>('case-1');
  const selectedCase = DIAGNOSTIC_CASES.find(c => c.id === selectedCaseId) || DIAGNOSTIC_CASES[0];
  const [activePointIndex, setActivePointIndex] = useState<number>(0);
  const [showTrendLine, setShowTrendLine] = useState<boolean>(true);
  const [resetKey, setResetKey] = useState<number>(0);

  // Reset progress when selecting a different case
  useEffect(() => {
    setActivePointIndex(0);
  }, [selectedCaseId]);

  // Run depletion timeline progress simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setActivePointIndex(prev => (prev + 1) % selectedCase.points.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [selectedCase.points.length, resetKey]);

  const activePoint = selectedCase.points[activePointIndex] || selectedCase.points[0];

  // Emit current simulated level up to the parent component
  useEffect(() => {
    if (onBatteryLevelChange) {
      onBatteryLevelChange(activePoint.level, selectedCase.name);
    }
  }, [activePoint.level, selectedCase.name, onBatteryLevelChange]);

  const handleReset = () => {
    setActivePointIndex(0);
    setResetKey(prev => prev + 1);
    if (onBatteryLevelChange) {
      onBatteryLevelChange(100, selectedCase.name);
    }
    if (onReset) {
      onReset();
    }
  };

  return (
    <div className={`p-2.5 rounded-xl border space-y-2 transition-colors duration-200 ${
      isDarkMode 
        ? 'bg-gray-900 border-gray-800' 
        : 'bg-gray-100 border-gray-200'
    }`} id="d3-diagnostics-card">
      <div className="flex items-center justify-between">
        <span className="text-[7px] font-bold font-mono text-gray-500 uppercase tracking-widest">Battery Depletion Monitor</span>
        
        {/* Simple inline case toggle buttons */}
        <div className="flex space-x-1">
          {DIAGNOSTIC_CASES.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedCaseId(c.id)}
              className={`px-1.5 py-0.5 rounded text-[5px] font-mono font-bold transition-all ${
                selectedCaseId === c.id
                  ? isDarkMode ? 'bg-white text-gray-900' : 'bg-gray-900 text-white'
                  : isDarkMode ? 'bg-gray-800 text-gray-400 hover:bg-gray-700' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
            >
              {c.id === 'case-1' ? 'iP13' : c.id === 'case-2' ? 'S22' : 'OMN'}
            </button>
          ))}
        </div>
      </div>

      {/* Case Details */}
      <div className="text-[6px] leading-tight space-y-1">
        <div className="flex justify-between">
          <span className="text-gray-500 font-medium">Device:</span>
          <span className={`font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-800'}`}>{selectedCase.device}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500 font-medium">Symptom:</span>
          <span className="font-bold text-[#FF6B00]">{selectedCase.issue}</span>
        </div>
        
        {/* Live Simulator readout panel */}
        <div className={`flex justify-between items-center px-1.5 py-1 rounded mt-1 border transition-colors duration-200 ${
          isDarkMode ? 'bg-black/35 border-gray-800' : 'bg-gray-200/50 border-gray-300/40'
        }`}>
          <span className="text-gray-400 font-mono text-[5.5px]">Simulated: {activePoint.time} min</span>
          <span className={`font-mono font-bold px-1 py-0.5 rounded text-[5.5px] ${
            activePoint.level < 20 
              ? 'bg-red-500/20 text-red-500 animate-pulse' 
              : activePoint.level < 50 
                ? 'bg-amber-500/20 text-amber-500' 
                : 'bg-emerald-500/20 text-emerald-500'
          }`}>
            Charge: {activePoint.level}%
          </span>
        </div>

        {/* Reset Diagnostic Button */}
        <button
          onClick={handleReset}
          className={`w-full py-1 rounded text-[5.5px] font-mono font-black uppercase tracking-wider transition-all duration-150 flex items-center justify-center space-x-1 border active:scale-[0.98] cursor-pointer ${
            isDarkMode
              ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20 hover:border-red-500/30'
              : 'bg-red-50 hover:bg-red-100/80 text-red-600 border-red-200 hover:border-red-300'
          }`}
          id="btn-reset-diagnostic"
        >
          <span>🔄 Reset Diagnostic</span>
        </button>
      </div>

      {/* D3 Render Wrapper */}
      <div className="relative pt-1 overflow-hidden">
        <BatteryD3Chart selectedCase={selectedCase} isDarkMode={isDarkMode} activePointIndex={activePointIndex} showTrendLine={showTrendLine} />
      </div>

      {/* Mini Legend & Trend Toggle info */}
      <div className={`flex items-center justify-between text-[5px] font-bold font-mono text-gray-500 border-t pt-1.5 mt-0.5 ${
        isDarkMode ? 'border-gray-800/40' : 'border-gray-300/40'
      }`}>
        <button
          onClick={() => setShowTrendLine(!showTrendLine)}
          className={`px-1 py-0.5 rounded text-[5px] font-mono font-bold transition-all flex items-center space-x-1 ${
            showTrendLine
              ? isDarkMode ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-purple-100 text-purple-700 border border-purple-300'
              : isDarkMode ? 'bg-gray-800 text-gray-400 border border-transparent' : 'bg-gray-200 text-gray-600 border border-transparent'
          }`}
        >
          <span>📈 Trend Line: {showTrendLine ? 'ON' : 'OFF'}</span>
        </button>

        <div className="flex items-center space-x-1.5">
          <span className="flex items-center space-x-0.5">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: selectedCase.color }}></span>
            <span>Real</span>
          </span>
          {showTrendLine && (
            <span className="flex items-center space-x-0.5 text-purple-400">
              <span className="w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
              <span>Predictive</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
