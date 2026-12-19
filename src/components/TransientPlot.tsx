import React from 'react';

interface TransientPlotProps {
  xLabel?: string;
  yLabel?: string;
  tau?: number;
  points?: [number, number][];
  width?: number;
  height?: number;
}

export const TransientPlot: React.FC<TransientPlotProps> = ({
  xLabel = 'Время t, мс',
  yLabel = 'u_C(t), В',
  tau = 10,
  points = [
    [0, 0],
    [2, 18.1],
    [5, 39.3],
    [10, 63.2],
    [15, 77.7],
    [20, 86.5],
    [30, 95.0],
    [40, 98.2],
    [50, 99.3],
  ],
  width = 540,
  height = 260,
}) => {
  const padLeft = 55;
  const padRight = 35;
  const padTop = 30;
  const padBottom = 40;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxX = Math.max(...points.map((p) => p[0]), tau * 5);
  const maxY = Math.max(...points.map((p) => p[1]), 100);

  const getX = (t: number) => padLeft + (t / maxX) * plotW;
  const getY = (v: number) => padTop + plotH - (v / maxY) * plotH;

  const pathD = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(p[0])} ${getY(p[1])}`)
    .join(' ');

  const tauX = getX(tau);
  const tauY = getY(maxY * 0.632); // 63.2% of steady state

  return (
    <div className="flex flex-col items-center bg-white rounded-lg border border-slate-200 shadow-xs p-3 my-2 text-slate-800">
      <div className="w-full flex justify-between items-center text-xs text-slate-500 pb-1 mb-1 border-b border-slate-100">
        <span className="font-semibold text-slate-700">Временная характеристика переходного процесса</span>
        <span>τ = {tau} мс (t_пп ≈ 3...5τ)</span>
      </div>

      <div className="w-full overflow-x-auto flex justify-center bg-slate-50/50 rounded py-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-[540px] h-auto select-none font-serif"
          style={{ maxHeight: height }}
        >
          <defs>
            <marker
              id="plot-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#475569" />
            </marker>
          </defs>

          {/* Grid lines */}
          <g stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3">
            {[0.2, 0.4, 0.6, 0.8, 1.0].map((frac) => (
              <line
                key={`grid-y-${frac}`}
                x1={padLeft}
                y1={padTop + plotH * (1 - frac)}
                x2={padLeft + plotW}
                y2={padTop + plotH * (1 - frac)}
              />
            ))}
            {[0.2, 0.4, 0.6, 0.8, 1.0].map((frac) => (
              <line
                key={`grid-x-${frac}`}
                x1={padLeft + plotW * frac}
                y1={padTop}
                x2={padLeft + plotW * frac}
                y2={padTop + plotH}
              />
            ))}
          </g>

          {/* Asymptote E = 100% */}
          <line
            x1={padLeft}
            y1={padTop}
            x2={padLeft + plotW}
            y2={padTop}
            stroke="#94a3b8"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text
            x={padLeft + plotW - 5}
            y={padTop - 8}
            fill="#64748b"
            fontSize="11"
            fontStyle="italic"
            textAnchor="end"
          >
            Установившееся значение U_уст = {maxY} В
          </text>

          {/* Tau Marker Lines */}
          <line
            x1={tauX}
            y1={padTop + plotH}
            x2={tauX}
            y2={tauY}
            stroke="#ef4444"
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
          <line
            x1={padLeft}
            y1={tauY}
            x2={tauX}
            y2={tauY}
            stroke="#ef4444"
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
          <circle cx={tauX} cy={tauY} r="4" fill="#ef4444" />
          <text x={tauX + 6} y={tauY - 6} fill="#ef4444" fontSize="10" fontWeight="bold">
            (τ, 0.632 U_уст)
          </text>

          {/* 3*Tau Marker */}
          <line
            x1={getX(tau * 3)}
            y1={padTop + plotH}
            x2={getX(tau * 3)}
            y2={getY(maxY * 0.95)}
            stroke="#0284c7"
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
          <circle cx={getX(tau * 3)} cy={getY(maxY * 0.95)} r="3" fill="#0284c7" />
          <text x={getX(tau * 3) + 4} y={getY(maxY * 0.95) - 6} fill="#0284c7" fontSize="10">
            3τ (95%)
          </text>

          {/* Transient Curve */}
          <path
            d={pathD}
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Points */}
          {points.map((p, i) => (
            <circle
              key={i}
              cx={getX(p[0])}
              cy={getY(p[1])}
              r="2.5"
              fill="#2563eb"
            />
          ))}

          {/* Coordinate Axes */}
          {/* X axis */}
          <line
            x1={padLeft}
            y1={padTop + plotH}
            x2={padLeft + plotW + 25}
            y2={padTop + plotH}
            stroke="#334155"
            strokeWidth="1.5"
            markerEnd="url(#plot-arrow)"
          />
          {/* Y axis */}
          <line
            x1={padLeft}
            y1={padTop + plotH}
            x2={padLeft}
            y2={padTop - 15}
            stroke="#334155"
            strokeWidth="1.5"
            markerEnd="url(#plot-arrow)"
          />

          {/* Axis Labels */}
          <text
            x={padLeft + plotW + 25}
            y={padTop + plotH + 16}
            fill="#334155"
            fontSize="12"
            fontWeight="bold"
            textAnchor="end"
          >
            {xLabel}
          </text>
          <text
            x={padLeft - 10}
            y={padTop - 15}
            fill="#334155"
            fontSize="12"
            fontWeight="bold"
            textAnchor="end"
          >
            {yLabel}
          </text>

          {/* Tick values on X axis */}
          {[0, tau, tau * 2, tau * 3, tau * 4, tau * 5].map((t) => (
            <text
              key={`tick-x-${t}`}
              x={getX(t)}
              y={padTop + plotH + 15}
              fill="#64748b"
              fontSize="10"
              textAnchor="middle"
            >
              {t}
            </text>
          ))}

          {/* Tick values on Y axis */}
          {[0, 25, 50, 75, 100].map((v) => (
            <text
              key={`tick-y-${v}`}
              x={padLeft - 8}
              y={getY(v) + 4}
              fill="#64748b"
              fontSize="10"
              textAnchor="end"
            >
              {v}
            </text>
          ))}
        </svg>
      </div>

      <div className="w-full flex justify-between items-center text-xs text-slate-500 pt-1 border-t border-slate-100">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span>
          Заряд емкости u_C(t) = E·(1 - e^{`{-t/τ}`})
        </span>
        <span className="text-red-600 font-medium">Красная метка: τ = {tau} мс (63.2% заряда)</span>
      </div>
    </div>
  );
};
