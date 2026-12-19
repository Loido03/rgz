import React, { useState, useMemo } from 'react';
import { PhasorVector } from '../types';
import { ZoomIn, ZoomOut, RotateCcw, Eye, Layers, Compass } from 'lucide-react';

interface VectorDiagramProps {
  vectors: PhasorVector[];
  scaleText?: string;
  width?: number;
  height?: number;
  readOnly?: boolean;
}

export const VectorDiagram: React.FC<VectorDiagramProps> = ({
  vectors = [],
  scaleText,
  width = 540,
  height = 420,
  readOnly = false,
}) => {
  const [zoom, setZoom] = useState(1);
  const [filterType, setFilterType] = useState<'all' | 'current' | 'voltage'>('all');
  const [showAngles, setShowAngles] = useState(true);
  const [showCoordinates, setShowCoordinates] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  const filteredVectors = useMemo(() => {
    if (filterType === 'all') return vectors;
    if (filterType === 'current') return vectors.filter((v) => v.type === 'current');
    return vectors.filter((v) => v.type === 'voltage' || v.type === 'emf');
  }, [vectors, filterType]);

  // Determine maximum vector magnitude for auto-scaling
  const maxMag = useMemo(() => {
    if (filteredVectors.length === 0) return 100;
    return Math.max(...filteredVectors.map((v) => v.magnitude), 1);
  }, [filteredVectors]);

  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(centerX, centerY) - 40;
  const pixelsPerUnit = (radius / (maxMag * 1.15)) * zoom;

  return (
    <div className="flex flex-col items-center bg-white rounded-lg border border-slate-200 shadow-xs p-3 my-2 text-slate-800">
      {!readOnly && (
        <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-100 text-xs">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-slate-600 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-blue-600" />
              Комплексная плоскость:
            </span>
            <button
              onClick={() => setFilterType('all')}
              className={`px-2 py-0.5 rounded cursor-pointer transition ${
                filterType === 'all'
                  ? 'bg-blue-600 text-white font-medium'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Все
            </button>
            <button
              onClick={() => setFilterType('current')}
              className={`px-2 py-0.5 rounded cursor-pointer transition ${
                filterType === 'current'
                  ? 'bg-blue-600 text-white font-medium'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Токи (İ)
            </button>
            <button
              onClick={() => setFilterType('voltage')}
              className={`px-2 py-0.5 rounded cursor-pointer transition ${
                filterType === 'voltage'
                  ? 'bg-blue-600 text-white font-medium'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Напряжения (U̇)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAngles(!showAngles)}
              title="Показать углы фаз"
              className={`p-1 rounded cursor-pointer border ${
                showAngles ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setShowCoordinates(!showCoordinates)}
              title="Показать координаты"
              className={`p-1 rounded cursor-pointer border ${
                showCoordinates ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.min(2.5, z * 1.2))}
              title="Увеличить"
              className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(0.5, z / 1.2))}
              title="Уменьшить"
              className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(1)}
              title="Сбросить масштаб"
              className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* SVG Canvas for Vector Diagram */}
      <div className="w-full overflow-x-auto flex justify-center bg-slate-50/50 rounded p-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-[540px] h-auto select-none font-serif"
          style={{ maxHeight: height }}
        >
          <defs>
            {/* Dynamic arrow markers for each vector */}
            {filteredVectors.map((v) => (
              <marker
                key={`arrow-${v.id}`}
                id={`arrow-${v.id}`}
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={v.color || '#2563eb'} />
              </marker>
            ))}

            {/* Standard coordinate axis arrow markers */}
            <marker
              id="axis-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#475569" />
            </marker>
          </defs>

          {/* Coordinate grid */}
          {showGrid && (
            <g stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3">
              {/* Concentric circles */}
              <circle cx={centerX} cy={centerY} r={radius * 0.25 * zoom} fill="none" />
              <circle cx={centerX} cy={centerY} r={radius * 0.5 * zoom} fill="none" />
              <circle cx={centerX} cy={centerY} r={radius * 0.75 * zoom} fill="none" />
              <circle cx={centerX} cy={centerY} r={radius * 1.0 * zoom} fill="none" />

              {/* Diagonal lines for 30, 45, 60, 120, 150 deg */}
              {[30, 45, 60, 120, 135, 150].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const cos = Math.cos(rad);
                const sin = Math.sin(rad);
                return (
                  <line
                    key={`diag-${deg}`}
                    x1={centerX - radius * cos * zoom}
                    y1={centerY - radius * sin * zoom}
                    x2={centerX + radius * cos * zoom}
                    y2={centerY + radius * sin * zoom}
                    stroke="#f1f5f9"
                  />
                );
              })}
            </g>
          )}

          {/* Coordinate axes according to GOST (Re: +1, Im: +j) */}
          {/* Horizontal Real axis */}
          <line
            x1="20"
            y1={centerY}
            x2={width - 20}
            y2={centerY}
            stroke="#475569"
            strokeWidth="1.5"
            markerEnd="url(#axis-arrow)"
          />
          {/* Vertical Imaginary axis */}
          <line
            x1={centerX}
            y1={height - 20}
            x2={centerX}
            y2="20"
            stroke="#475569"
            strokeWidth="1.5"
            markerEnd="url(#axis-arrow)"
          />

          {/* Axis Labels in GOST style: +1 and +j */}
          <text
            x={width - 15}
            y={centerY - 10}
            fill="#334155"
            fontSize="14"
            fontWeight="bold"
            textAnchor="end"
          >
            +1 (Re)
          </text>
          <text
            x={centerX + 12}
            y="25"
            fill="#334155"
            fontSize="14"
            fontWeight="bold"
          >
            +j (Im)
          </text>
          <text
            x={centerX - 10}
            y={centerY + 16}
            fill="#64748b"
            fontSize="12"
            textAnchor="end"
          >
            0
          </text>

          {/* Phasor Vectors */}
          {filteredVectors.map((v) => {
            const rad = (v.angleDeg * Math.PI) / 180;
            const lenPx = v.magnitude * pixelsPerUnit;
            const endX = centerX + lenPx * Math.cos(rad);
            const endY = centerY - lenPx * Math.sin(rad); // SVG y is downwards

            // Angle arc
            const arcRadius = 28 + (v.type === 'current' ? 12 : 0);
            const arcEndX = centerX + arcRadius * Math.cos(rad);
            const arcEndY = centerY - arcRadius * Math.sin(rad);
            const largeArc = Math.abs(v.angleDeg) > 180 ? 1 : 0;
            const sweep = v.angleDeg >= 0 ? 0 : 1;

            return (
              <g key={v.id} className="transition-all duration-200">
                {/* Angle arc indicator */}
                {showAngles && Math.abs(v.angleDeg) > 2 && (
                  <path
                    d={`M ${centerX + arcRadius} ${centerY} A ${arcRadius} ${arcRadius} 0 ${largeArc} ${sweep} ${arcEndX} ${arcEndY}`}
                    fill="none"
                    stroke={v.color}
                    strokeWidth="1"
                    strokeDasharray="2 2"
                    opacity="0.75"
                  />
                )}

                {/* Main Vector Arrow */}
                <line
                  x1={centerX}
                  y1={centerY}
                  x2={endX}
                  y2={endY}
                  stroke={v.color || '#2563eb'}
                  strokeWidth="2.5"
                  markerEnd={`url(#arrow-${v.id})`}
                />

                {/* Vector Tip Circle */}
                <circle cx={endX} cy={endY} r="3" fill={v.color} />

                {/* Vector Label */}
                <text
                  x={endX + (Math.cos(rad) >= 0 ? 10 : -10)}
                  y={endY - (Math.sin(rad) >= 0 ? 8 : -14)}
                  fill={v.color}
                  fontSize="13"
                  fontWeight="bold"
                  textAnchor={Math.cos(rad) >= 0 ? 'start' : 'end'}
                >
                  {v.name}
                </text>

                {/* Coordinates & magnitude label */}
                {showCoordinates && (
                  <text
                    x={endX + (Math.cos(rad) >= 0 ? 10 : -10)}
                    y={endY + (Math.sin(rad) >= 0 ? 8 : 22)}
                    fill="#475569"
                    fontSize="10"
                    fontFamily="monospace"
                    textAnchor={Math.cos(rad) >= 0 ? 'start' : 'end'}
                  >
                    {`${v.magnitude.toFixed(1)} ${v.unit} ∠${v.angleDeg.toFixed(1)}°`}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Vector legend and scale notes */}
      <div className="w-full flex flex-wrap items-center justify-between text-xs text-slate-500 pt-2 px-1 border-t border-slate-100">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span>
            Токи (İ, А)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block"></span>
            ЭДС и напряжения (Ė, U̇, В)
          </span>
        </div>
        {scaleText && <div className="italic text-slate-600">{scaleText}</div>}
      </div>
    </div>
  );
};
