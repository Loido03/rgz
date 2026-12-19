import React, { useState } from 'react';
import { PotentialDiagramSolution } from '../types/rgz';
import { fmtNum } from '../utils/dcSolver';

interface PotentialDiagramProps {
  diagram: PotentialDiagramSolution;
  printMode?: boolean;
}

/**
 * Потенциальная диаграмма φ(R) по образцу Рис. 29 из РГЗ № 1 (стр. 16).
 */
export const PotentialDiagram: React.FC<PotentialDiagramProps> = ({
  diagram,
  printMode = false,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const width = 640;
  const height = 360;
  const padLeft = 64;
  const padRight = 56;
  const padTop = 50;
  const padBottom = 50;
  const plotW = width - padLeft - padRight; // 520 units = exact 130.0 mm (13.0 cm) at 160x90mm print size
  const plotH = height - padTop - padBottom; // 260 units = exact 65.0 mm (6.5 cm) at 160x90mm print size

  const rMax = Math.max(diagram.totalResistance, 1);
  const rawMin = Math.min(diagram.minPhi, 0);
  const rawMax = Math.max(diagram.maxPhi, 0);
  const span = Math.max(rawMax - rawMin, 1);
  const yMin = rawMin - span * 0.14;
  const yMax = rawMax + span * 0.14;

  const toX = (r: number) => padLeft + (r / rMax) * plotW;
  const toY = (phi: number) => padTop + ((yMax - phi) / (yMax - yMin)) * plotH;

  const yZero = toY(0);

  // Build nice Y grid ticks (5–6 ticks)
  const roughStep = (yMax - yMin) / 5;
  const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const norm = roughStep / mag;
  const step = (norm <= 1.5 ? 1 : norm <= 3 ? 2 : norm <= 7 ? 5 : 10) * mag;
  const yTicks: number[] = [];
  const startTick = Math.ceil(yMin / step) * step;
  for (let v = startTick; v <= yMax + 1e-9; v += step) {
    yTicks.push(Number(v.toFixed(6)));
  }

  // Distinct R ticks along X axis
  const rTicks: number[] = [];
  diagram.points.forEach((p) => {
    if (!rTicks.some((t) => Math.abs(t - p.rCumulative) < 1e-6)) {
      rTicks.push(p.rCumulative);
    }
  });

  const polylinePoints = diagram.points
    .map((p) => `${toX(p.rCumulative).toFixed(1)},${toY(p.phi).toFixed(1)}`)
    .join(' ');

  const ink = printMode ? '#000000' : '#0f172a';
  const curveColor = printMode ? '#000000' : '#1d4ed8';
  const emfColor = printMode ? '#000000' : '#b91c1c';
  const gridColor = printMode ? '#d4d4d4' : '#e2e8f0';
  const muted = printMode ? '#444444' : '#64748b';
  const fontFamily = printMode ? "'PT Serif', 'Times New Roman', serif" : "'PT Serif', Georgia, serif";

  // Extract resistor intervals for top brackets (matching Рис. 29)
  const resistorIntervals: { x1: number; x2: number; label: string }[] = [];
  for (let i = 1; i < diagram.points.length; i++) {
    const prev = diagram.points[i - 1];
    const curr = diagram.points[i];
    if (curr.stepType === 'resistor' && curr.deltaR > 0) {
      resistorIntervals.push({
        x1: toX(prev.rCumulative),
        x2: toX(curr.rCumulative),
        label: curr.elementLabel || '',
      });
    }
  }

  const hoveredPoint = diagram.points.find((p) => p.id === hoveredId) || null;

  const scaleRPerCm = rMax / 13.0;
  const scalePhiPerCm = (yMax - yMin) / 6.5;

  return (
    <div className="w-full flex flex-col items-center">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={printMode ? 'block select-none' : 'w-full h-auto max-h-[360px] select-none'}
        style={printMode ? { width: '160mm', height: '90mm' } : undefined}
        role="img"
        aria-label="Потенциальная диаграмма замкнутого контура"
      >
        <rect x="0" y="0" width={width} height={height} fill="#ffffff" />

        {/* Subtle horizontal grid */}
        {yTicks.map((v) => {
          const y = toY(v);
          return (
            <g key={v}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={Math.abs(v) < 1e-6 ? ink : gridColor}
                strokeWidth={Math.abs(v) < 1e-6 ? 1.4 : 0.8}
                strokeDasharray={Math.abs(v) < 1e-6 ? undefined : '3 3'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontFamily={fontFamily}
                fontSize={10.5}
                fill={ink}
              >
                {fmtNum(v, 1)}
              </text>
            </g>
          );
        })}

        {/* Vertical dashed guide lines at resistor boundaries */}
        {rTicks.map((r) => {
          const x = toX(r);
          return (
            <g key={r}>
              {r > 0 && (
                <line
                  x1={x}
                  y1={padTop}
                  x2={x}
                  y2={height - padBottom}
                  stroke={gridColor}
                  strokeWidth={0.9}
                  strokeDasharray="4 3"
                />
              )}
              <line x1={x} y1={yZero - 3} x2={x} y2={yZero + 3} stroke={ink} strokeWidth={1.2} />
            </g>
          );
        })}

        {/* Top resistor span brackets (R_k) */}
        {resistorIntervals.map((iv, idx) => {
          const midX = (iv.x1 + iv.x2) / 2;
          const yBracket = padTop - 12;
          const base = iv.label.split('_')[0];
          const sub = iv.label.split('_')[1] || '';
          return (
            <g key={idx}>
              <path
                d={`M ${iv.x1 + 2},${yBracket + 4} L ${iv.x1 + 6},${yBracket} L ${iv.x2 - 6},${yBracket} L ${iv.x2 - 2},${yBracket + 4}`}
                fill="none"
                stroke={muted}
                strokeWidth={1}
              />
              <text
                x={midX}
                y={yBracket - 5}
                textAnchor="middle"
                fontFamily={fontFamily}
                fontSize={11.5}
                fill={ink}
              >
                <tspan fontStyle="italic">{base}</tspan>
                <tspan fontSize={8.5} dy={2}>{sub}</tspan>
              </text>
            </g>
          );
        })}

        {/* Y axis (φ, В) */}
        <line x1={padLeft} y1={height - padBottom + 6} x2={padLeft} y2={padTop - 24} stroke={ink} strokeWidth={1.5} />
        <polyline
          points={`${padLeft - 4},${padTop - 16} ${padLeft},${padTop - 25} ${padLeft + 4},${padTop - 16}`}
          fill="none"
          stroke={ink}
          strokeWidth={1.4}
        />
        <text x={padLeft - 10} y={padTop - 18} textAnchor="end" fontFamily={fontFamily} fontSize={12.5} fill={ink}>
          <tspan fontStyle="italic">φ</tspan>, В
        </text>

        {/* X axis (R, Ом) at y = 0 */}
        <line x1={padLeft} y1={yZero} x2={width - padRight + 16} y2={yZero} stroke={ink} strokeWidth={1.5} />
        <polyline
          points={`${width - padRight + 8},${yZero - 4} ${width - padRight + 17},${yZero} ${width - padRight + 8},${yZero + 4}`}
          fill="none"
          stroke={ink}
          strokeWidth={1.4}
        />
        <text x={width - padRight + 22} y={yZero + 4} fontFamily={fontFamily} fontSize={12.5} fill={ink}>
          <tspan fontStyle="italic">R</tspan>, Ом
        </text>

        {/* Main Potential Profile */}
        <polyline
          points={polylinePoints}
          fill="none"
          stroke={curveColor}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />

        {/* X-axis resistor tick labels rendered above curve with opaque white halo */}
        {(() => {
          let lastLabeledX = -999;
          return rTicks.map((r, idx) => {
            const x = toX(r);
            const isLast = idx === rTicks.length - 1;
            const canShowLabel = r > 0 && (x - lastLabeledX >= 28 || isLast);
            if (!canShowLabel) return null;
            lastLabeledX = x;
            return (
              <text
                key={`rlbl-${r}`}
                x={x}
                y={yZero > height - padBottom - 20 ? yZero - 8 : yZero + 15}
                textAnchor="middle"
                fontFamily={fontFamily}
                fontSize={10}
                fill={muted}
                stroke="#ffffff"
                strokeWidth={4.5}
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {fmtNum(r, 1)}
              </text>
            );
          });
        })()}

        {/* Highlight vertical EMF jumps */}
        {diagram.points.map((pt, idx) => {
          if (idx === 0) return null;
          const prev = diagram.points[idx - 1];
          if (pt.stepType === 'emf' || pt.stepType === 'emf_prime') {
            const x = toX(pt.rCumulative);
            const y1 = toY(prev.phi);
            const y2 = toY(pt.phi);
            const yMid = (y1 + y2) / 2;
            const raw = pt.elementLabel || '';
            const [base, sub] = raw.split('_');
            const isAtRightEdge = x > width - padRight - 15;
            return (
              <g key={`jump-${pt.id}`}>
                <line x1={x} y1={y1} x2={x} y2={y2} stroke={emfColor} strokeWidth={2.4} />
                {Math.abs(y2 - y1) > 10 && (
                  <text
                    x={isAtRightEdge ? x + 8 : x + 8}
                    y={yMid + 4}
                    textAnchor="start"
                    fontFamily={fontFamily}
                    fontSize={11}
                    fontWeight={600}
                    fill={emfColor}
                    stroke="#ffffff"
                    strokeWidth={3}
                    paintOrder="stroke"
                  >
                    <tspan fontStyle="italic">{base}</tspan>
                    <tspan fontSize={8} dy={2}>{sub}</tspan>
                  </text>
                )}
              </g>
            );
          }
          return null;
        })}

        {/* Points & labels */}
        {diagram.points.map((pt, idx) => {
          const x = toX(pt.rCumulative);
          const y = toY(pt.phi);
          const isHovered = hoveredId === pt.id;
          // Smart vertical offset to avoid overlapping adjacent labels at same X
          const prev = idx > 0 ? diagram.points[idx - 1] : null;
          const sameXAsPrev = prev && Math.abs(prev.rCumulative - pt.rCumulative) < 1e-6;
          const dy = sameXAsPrev
            ? pt.phi > (prev?.phi ?? 0) ? -10 : 15
            : pt.phi >= 0 ? -10 : 15;
          const dx = idx === 0 ? -11 : idx === diagram.points.length - 1 ? 10 : -9;

          return (
            <g
              key={pt.id}
              className={!printMode ? 'cursor-pointer' : undefined}
              onMouseEnter={() => !printMode && setHoveredId(pt.id)}
              onMouseLeave={() => !printMode && setHoveredId(null)}
            >
              <circle
                cx={x}
                cy={y}
                r={isHovered ? 5.5 : 3.5}
                fill={pt.stepType === 'emf' || pt.stepType === 'emf_prime' ? emfColor : curveColor}
                stroke="#ffffff"
                strokeWidth={1.2}
              />
              <text
                x={x + dx}
                y={y + dy}
                textAnchor="middle"
                fontFamily={fontFamily}
                fontSize={12.5}
                fontStyle="italic"
                fontWeight={700}
                fill={ink}
              >
                {pt.label}
              </text>
            </g>
          );
        })}
        {/* Exact physical print scale legend (Р 50-70-88 / ЕСКД) */}
        {printMode && (
          <text
            x={width / 2}
            y={height - 10}
            textAnchor="middle"
            fontFamily={fontFamily}
            fontSize={10.5}
            fill={ink}
          >
            Масштаб: <tspan fontStyle="italic">m</tspan>
            <tspan fontSize={8} dy={2}>R</tspan>
            <tspan dy={-2}> = {fmtNum(scaleRPerCm, 2)} Ом/см; </tspan>
            <tspan fontStyle="italic">m</tspan>
            <tspan fontSize={8} dy={2}>φ</tspan>
            <tspan dy={-2}> = {fmtNum(scalePhiPerCm, 2)} В/см (область графика 130 × 65 мм)</tspan>
          </text>
        )}
      </svg>

      {/* Interactive hover readout (hidden in printMode) */}
      {!printMode && (
        <div className="mt-2 min-h-[28px] px-3 py-1.5 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center justify-between gap-4">
          {hoveredPoint ? (
            <>
              <span>
                Точка <strong className="font-serif italic text-slate-900">{hoveredPoint.label}</strong>
                {' · '}
                Накопленное сопротивление: <strong className="font-mono tabular-nums">{fmtNum(hoveredPoint.rCumulative, 2)} Ом</strong>
              </span>
              <span className="font-mono tabular-nums font-semibold text-blue-700">
                φ({hoveredPoint.label}) = {fmtNum(hoveredPoint.phi, 2)} В
              </span>
            </>
          ) : (
            <span className="text-slate-500">
              Контур обхода: <strong className="font-serif italic text-slate-700">{diagram.loopNodes.join(' → ')}</strong>
              {' · '}Наведите на точку графика для просмотра точного потенциала.
            </span>
          )}
        </div>
      )}
    </div>
  );
};
