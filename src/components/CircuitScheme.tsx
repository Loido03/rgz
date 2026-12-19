import React from 'react';

interface CircuitSchemeProps {
  width?: number;
  height?: number;
  variantParams?: Record<string, any>;
  circuitType?: 'ac_parallel' | 'three_phase' | 'transient_rc' | 'dc_bridge';
}

export const CircuitScheme: React.FC<CircuitSchemeProps> = ({
  width = 540,
  height = 240,
  variantParams = {},
  circuitType = 'ac_parallel',
}) => {
  return (
    <div className="flex flex-col items-center bg-white rounded-lg border border-slate-200 shadow-xs p-3 my-2 text-slate-800">
      <div className="w-full flex justify-between items-center text-xs text-slate-500 pb-1 mb-1 border-b border-slate-100">
        <span className="font-semibold text-slate-700">Электрическая схема замещения (ГОСТ 2.721 / 2.728)</span>
        <span>Формат чертежа: ЕСКД / СТО</span>
      </div>

      <div className="w-full overflow-x-auto flex justify-center bg-slate-50/50 rounded py-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-[540px] h-auto select-none font-serif"
          style={{ maxHeight: height }}
        >
          <defs>
            <marker
              id="circuit-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#2563eb" />
            </marker>
            <marker
              id="voltage-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 2 L 8 5 L 0 8 z" fill="#dc2626" />
            </marker>
          </defs>

          {circuitType === 'ac_parallel' && (
            <g stroke="#1e293b" strokeWidth="1.75" fill="none">
              {/* Node 'a' at (140, 60) and Node 'b' at (400, 60) */}
              {/* Bottom return wire from (400, 190) to (40, 190) */}
              
              {/* Left Branch 1: EMF source E and series RL branch */}
              {/* EMF Source E1 */}
              <circle cx="50" cy="125" r="22" stroke="#1e293b" strokeWidth="1.75" fill="#ffffff" />
              <line x1="50" y1="103" x2="50" y2="60" />
              <line x1="50" y1="147" x2="50" y2="190" />
              {/* Sine wave inside circle */}
              <path
                d="M 40 125 Q 45 116, 50 125 T 60 125"
                stroke="#dc2626"
                strokeWidth="1.75"
                fill="none"
              />
              <text x="18" y="129" fill="#dc2626" fontSize="13" fontWeight="bold" stroke="none">
                Ė
              </text>

              {/* Wire from E to R1 */}
              <line x1="50" y1="60" x2="100" y2="60" />

              {/* Resistor R1 (rectangular box 40x16) */}
              <rect x="100" y="52" width="45" height="16" fill="#ffffff" stroke="#1e293b" strokeWidth="1.5" />
              <text x="122" y="44" fill="#1e293b" fontSize="11" textAnchor="middle" stroke="none">
                R₁
              </text>

              {/* Wire R1 to L1 */}
              <line x1="145" y1="60" x2="170" y2="60" />

              {/* Inductor L1 (3 coils) */}
              <path
                d="M 170 60 C 172 48, 180 48, 182 60 C 184 48, 192 48, 194 60 C 196 48, 204 48, 206 60"
                stroke="#1e293b"
                strokeWidth="1.75"
                fill="none"
              />
              <text x="188" y="44" fill="#1e293b" fontSize="11" textAnchor="middle" stroke="none">
                L₁
              </text>

              {/* Wire to Node 1 (point a) */}
              <line x1="206" y1="60" x2="260" y2="60" />

              {/* Node 'a' */}
              <circle cx="260" cy="60" r="3.5" fill="#0f172a" />
              <text x="260" y="48" fill="#0f172a" fontSize="12" fontWeight="bold" textAnchor="middle" stroke="none">
                a
              </text>

              {/* Branch Current I1 arrow */}
              <line
                x1="215"
                y1="75"
                x2="245"
                y2="75"
                stroke="#2563eb"
                strokeWidth="1.5"
                markerEnd="url(#circuit-arrow)"
              />
              <text x="230" y="90" fill="#2563eb" fontSize="11" fontWeight="bold" textAnchor="middle" stroke="none">
                İ₁
              </text>

              {/* Split to Branch 2 (Middle) and Branch 3 (Right) */}
              {/* Branch 2: to (330, 60) down to (330, 190) */}
              <line x1="260" y1="60" x2="340" y2="60" />
              <line x1="340" y1="60" x2="340" y2="85" />

              {/* Resistor R2 in branch 2 */}
              <rect x="332" y="85" width="16" height="35" fill="#ffffff" stroke="#1e293b" strokeWidth="1.5" />
              <text x="358" y="106" fill="#1e293b" fontSize="11" stroke="none">
                R₂
              </text>

              <line x1="340" y1="120" x2="340" y2="135" />

              {/* Capacitor C1 in branch 2 (parallel plates) */}
              <line x1="328" y1="135" x2="352" y2="135" strokeWidth="2" />
              <line x1="328" y1="142" x2="352" y2="142" strokeWidth="2" />
              <text x="358" y="142" fill="#1e293b" fontSize="11" stroke="none">
                C₁
              </text>

              <line x1="340" y1="142" x2="340" y2="190" />

              {/* Branch 2 current I2 arrow */}
              <line
                x1="322"
                y1="100"
                x2="322"
                y2="130"
                stroke="#0891b2"
                strokeWidth="1.5"
                markerEnd="url(#circuit-arrow)"
              />
              <text x="312" y="118" fill="#0891b2" fontSize="11" fontWeight="bold" stroke="none">
                İ₂
              </text>

              {/* Branch 3: to (440, 60) down to (440, 190) */}
              <line x1="340" y1="60" x2="440" y2="60" />
              <line x1="440" y1="60" x2="440" y2="85" />

              {/* Resistor R3 in branch 3 */}
              <rect x="432" y="85" width="16" height="35" fill="#ffffff" stroke="#1e293b" strokeWidth="1.5" />
              <text x="458" y="106" fill="#1e293b" fontSize="11" stroke="none">
                R₃
              </text>

              <line x1="440" y1="120" x2="440" y2="135" />

              {/* Inductor L2 in branch 3 */}
              <path
                d="M 440 135 C 450 137, 450 144, 440 146 C 450 148, 450 155, 440 157 C 450 159, 450 166, 440 168"
                stroke="#1e293b"
                strokeWidth="1.75"
                fill="none"
              />
              <text x="458" y="155" fill="#1e293b" fontSize="11" stroke="none">
                L₂
              </text>

              <line x1="440" y1="168" x2="440" y2="190" />

              {/* Branch 3 current I3 arrow */}
              <line
                x1="422"
                y1="100"
                x2="422"
                y2="130"
                stroke="#7c3aed"
                strokeWidth="1.5"
                markerEnd="url(#circuit-arrow)"
              />
              <text x="412" y="118" fill="#7c3aed" fontSize="11" fontWeight="bold" stroke="none">
                İ₃
              </text>

              {/* Node 'b' at bottom (260, 190) */}
              <line x1="50" y1="190" x2="440" y2="190" />
              <circle cx="260" cy="190" r="3.5" fill="#0f172a" />
              <circle cx="340" cy="190" r="3" fill="#0f172a" />
              <circle cx="440" cy="190" r="3" fill="#0f172a" />
              <text x="260" y="208" fill="#0f172a" fontSize="12" fontWeight="bold" textAnchor="middle" stroke="none">
                b
              </text>

              {/* Voltage arrow between node a and node b */}
              <path
                d="M 280 80 L 280 170"
                stroke="#ea580c"
                strokeWidth="1.25"
                strokeDasharray="4 2"
                markerEnd="url(#voltage-arrow)"
              />
              <text x="290" y="130" fill="#ea580c" fontSize="11" fontWeight="bold" stroke="none">
                U̇₂₃ (U̇_ab)
              </text>
            </g>
          )}

          {circuitType !== 'ac_parallel' && (
            <g stroke="#1e293b" strokeWidth="1.75" fill="none">
              {/* General 3-branch circuit schematic */}
              <circle cx="60" cy="120" r="20" stroke="#1e293b" fill="#fff" />
              <path d="M 52 120 Q 56 113, 60 120 T 68 120" stroke="#dc2626" strokeWidth="1.75" />
              <line x1="60" y1="100" x2="60" y2="50" />
              <line x1="60" y1="140" x2="60" y2="190" />
              <line x1="60" y1="50" x2="200" y2="50" />
              <rect x="200" y="42" width="45" height="16" fill="#fff" stroke="#1e293b" />
              <text x="222" y="34" fill="#1e293b" fontSize="11" textAnchor="middle" stroke="none">Z₁</text>
              <line x1="245" y1="50" x2="320" y2="50" />
              <circle cx="320" cy="50" r="3.5" fill="#0f172a" />
              <line x1="320" y1="50" x2="380" y2="50" />
              <line x1="380" y1="50" x2="380" y2="90" />
              <rect x="372" y="90" width="16" height="40" fill="#fff" stroke="#1e293b" />
              <text x="398" y="112" fill="#1e293b" fontSize="11" stroke="none">Z₂</text>
              <line x1="380" y1="130" x2="380" y2="190" />
              <line x1="380" y1="50" x2="470" y2="50" />
              <line x1="470" y1="50" x2="470" y2="90" />
              <rect x="462" y="90" width="16" height="40" fill="#fff" stroke="#1e293b" />
              <text x="488" y="112" fill="#1e293b" fontSize="11" stroke="none">Z₃</text>
              <line x1="470" y1="130" x2="470" y2="190" />
              <line x1="60" y1="190" x2="470" y2="190" />
              <circle cx="320" cy="190" r="3.5" fill="#0f172a" />
            </g>
          )}
        </svg>
      </div>

      <div className="w-full flex justify-between items-center text-xs text-slate-500 pt-1 border-t border-slate-100">
        <span>Узлы схемы: a, b</span>
        <span>Количество ветвей: m = 3; независимых контуров: n = 2</span>
      </div>
    </div>
  );
};
