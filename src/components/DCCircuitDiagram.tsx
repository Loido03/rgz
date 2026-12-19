import React from 'react';
import { BranchSpec, NodeId, Point2D, RGZSolution } from '../types/rgz';
import { fmtNum } from '../utils/dcSolver';

export type CircuitViewMode = 'original' | 'graph' | 'mkt' | 'mup' | 'meg';

interface DCCircuitDiagramProps {
  solution: RGZSolution;
  mode?: CircuitViewMode;
  printMode?: boolean;
  showCurrentValues?: boolean;
  highlightedBranch?: number | null;
  onSelectBranch?: (branchId: number | null) => void;
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function lerp(a: Point2D, b: Point2D, t: number): Point2D {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function angleDeg(a: Point2D, b: Point2D): number {
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
}

/** Unit perpendicular vector rotated 90 deg clockwise in SVG coords */
function perpUnit(a: Point2D, b: Point2D): Point2D {
  const len = dist(a, b) || 1;
  return { x: -(b.y - a.y) / len, y: (b.x - a.x) / len };
}

/** Keep text upright regardless of segment angle */
function uprightOffset(a: Point2D, b: Point2D, side: number, distance: number): Point2D {
  const p = perpUnit(a, b);
  return { x: p.x * side * distance, y: p.y * side * distance };
}

export const DCCircuitDiagram: React.FC<DCCircuitDiagramProps> = ({
  solution,
  mode = 'original',
  printMode = false,
  showCurrentValues = false,
  highlightedBranch = null,
  onSelectBranch,
}) => {
  const { topology, branches, kirchhoff, mkt, mup, meg } = solution;
  const strokeMain = printMode ? '#000000' : '#0f172a';
  const strokeAccent = printMode ? '#000000' : '#1d4ed8';
  const strokeEmf = printMode ? '#000000' : '#b91c1c';
  const strokeCurrent = printMode ? '#000000' : '#047857';
  const strokeMuted = printMode ? '#444444' : '#64748b';
  const fontFamily = printMode ? "'PT Serif', 'Times New Roman', serif" : "'PT Serif', Georgia, serif";

  const renderResistor = (
    center: Point2D,
    deg: number,
    label: string,
    sub: string,
    labelOffsetVec: Point2D,
    color: string
  ) => (
    <g>
      <g transform={`translate(${center.x}, ${center.y}) rotate(${deg})`}>
        <rect
          x={-16}
          y={-6.4}
          width={32}
          height={12.8}
          fill="#ffffff"
          stroke={color}
          strokeWidth={1.6}
        />
      </g>
      <text
        x={center.x + labelOffsetVec.x}
        y={center.y + labelOffsetVec.y + 4}
        textAnchor="middle"
        fontFamily={fontFamily}
        fontSize={12.5}
        fill={color}
      >
        <tspan fontStyle="italic">{label}</tspan>
        <tspan fontSize={9} dy={3} fontStyle="normal">{sub}</tspan>
      </text>
    </g>
  );

  const renderEmfCircle = (
    center: Point2D,
    deg: number,
    dirSign: 1 | -1,
    label: string,
    sub: string,
    labelOffsetVec: Point2D,
    color: string
  ) => {
    const arrowRot = dirSign === 1 ? deg : deg + 180;
    return (
      <g>
        <g transform={`translate(${center.x}, ${center.y})`}>
          <circle cx={0} cy={0} r={11.5} fill="#ffffff" stroke={color} strokeWidth={1.6} />
          <g transform={`rotate(${arrowRot})`}>
            <line x1={-7} y1={0} x2={6} y2={0} stroke={color} strokeWidth={1.4} />
            <polyline points="2,-3.5 7,0 2,3.5" fill="none" stroke={color} strokeWidth={1.4} />
          </g>
        </g>
        <text
          x={center.x + labelOffsetVec.x}
          y={center.y + labelOffsetVec.y + 4}
          textAnchor="middle"
          fontFamily={fontFamily}
          fontSize={12.5}
          fill={color}
        >
          <tspan fontStyle="italic">{label}</tspan>
          <tspan fontSize={9} dy={3} fontStyle="normal">{sub}</tspan>
        </text>
      </g>
    );
  };

  const renderCurrentSourceLoop = (
    center: Point2D,
    pStart: Point2D,
    pEnd: Point2D,
    deg: number,
    dirSign: 1 | -1,
    side: 1 | -1,
    label: string,
    sub: string,
    color: string
  ) => {
    const p = perpUnit(pStart, pEnd);
    const loopDist = 25 * side;
    const halfSpan = 22;
    const ux = (pEnd.x - pStart.x) / (dist(pStart, pEnd) || 1);
    const uy = (pEnd.y - pStart.y) / (dist(pStart, pEnd) || 1);

    const a1 = { x: center.x - ux * halfSpan, y: center.y - uy * halfSpan };
    const a2 = { x: center.x + ux * halfSpan, y: center.y + uy * halfSpan };
    const b1 = { x: a1.x + p.x * loopDist, y: a1.y + p.y * loopDist };
    const b2 = { x: a2.x + p.x * loopDist, y: a2.y + p.y * loopDist };
    const cLoop = { x: center.x + p.x * loopDist, y: center.y + p.y * loopDist };
    const lblPos = { x: cLoop.x + p.x * (18 * side), y: cLoop.y + p.y * (18 * side) };
    const arrowRot = dirSign === 1 ? deg : deg + 180;

    return (
      <g>
        <polyline
          points={`${a1.x},${a1.y} ${b1.x},${b1.y} ${b2.x},${b2.y} ${a2.x},${a2.y}`}
          fill="none"
          stroke={color}
          strokeWidth={1.3}
        />
        <circle cx={a1.x} cy={a1.y} r={2} fill={color} />
        <circle cx={a2.x} cy={a2.y} r={2} fill={color} />
        <g transform={`translate(${cLoop.x}, ${cLoop.y})`}>
          <circle cx={0} cy={0} r={10.5} fill="#ffffff" stroke={color} strokeWidth={1.5} />
          <g transform={`rotate(${arrowRot})`}>
            <polyline points="-4,-4 1,0 -4,4" fill="none" stroke={color} strokeWidth={1.35} />
            <polyline points="0.5,-4 5.5,0 0.5,4" fill="none" stroke={color} strokeWidth={1.35} />
          </g>
        </g>
        <text
          x={lblPos.x}
          y={lblPos.y + 4}
          textAnchor="middle"
          fontFamily={fontFamily}
          fontSize={12}
          fill={color}
        >
          <tspan fontStyle="italic">{label}</tspan>
          <tspan fontSize={8.5} dy={3} fontStyle="normal">{sub}</tspan>
        </text>
      </g>
    );
  };

  const renderCurrentArrow = (
    pos: Point2D,
    deg: number,
    label: string,
    sub: string,
    labelOffsetVec: Point2D,
    color: string,
    valueText?: string
  ) => (
    <g>
      <g transform={`translate(${pos.x}, ${pos.y}) rotate(${deg})`}>
        <line x1={-10} y1={0} x2={9} y2={0} stroke={color} strokeWidth={1.5} />
        <polyline points="4,-3.5 10,0 4,3.5" fill="none" stroke={color} strokeWidth={1.5} />
      </g>
      <text
        x={pos.x + labelOffsetVec.x}
        y={pos.y + labelOffsetVec.y + 4}
        textAnchor="middle"
        fontFamily={fontFamily}
        fontSize={11.5}
        fontWeight={600}
        fill={color}
        stroke="#ffffff"
        strokeWidth={3}
        paintOrder="stroke"
      >
        <tspan fontStyle="italic">{label}</tspan>
        <tspan fontSize={8.5} dy={2.5} fontStyle="normal">{sub}</tspan>
        {valueText ? <tspan fontSize={9.5} dy={-2.5} fontStyle="normal" fontWeight={400}> = {valueText}</tspan> : null}
      </text>
    </g>
  );

  // Graph mode (Task 1: Рис. 22 style — tree solid, chords dashed, loop labels I, II, III)
  if (mode === 'graph') {
    const treeSet = new Set(kirchhoff.treeBranchIds);
    return (
      <svg
        viewBox="0 0 520 340"
        className={printMode ? 'block select-none' : 'w-full h-auto max-h-[340px] select-none'}
        style={printMode ? { width: '130mm', height: '85mm' } : undefined}
        role="img"
        aria-label={`Граф электрической цепи схемы рис. ${topology.figure}`}
      >
        <rect x="0" y="0" width="520" height="340" fill="#ffffff" />
        {topology.branches.map((spec) => {
          const pts = [topology.nodes[spec.from], ...(spec.waypoints || []), topology.nodes[spec.to]];
          const polyStr = pts.map((p) => `${p.x},${p.y}`).join(' ');
          const isTree = treeSet.has(spec.id);
          // Find longest segment midpoint for arrow & branch number
          let bestIdx = 0;
          let bestLen = -1;
          for (let i = 0; i < pts.length - 1; i++) {
            const d = dist(pts[i], pts[i + 1]);
            if (d > bestLen) {
              bestLen = d;
              bestIdx = i;
            }
          }
          const segA = pts[bestIdx];
          const segB = pts[bestIdx + 1];
          const mid = lerp(segA, segB, 0.5);
          const deg = angleDeg(segA, segB);
          const side = spec.labelSide ?? -1;
          const off = uprightOffset(segA, segB, side, 16);

          return (
            <g key={spec.id}>
              <polyline
                points={polyStr}
                fill="none"
                stroke={isTree ? strokeMain : strokeAccent}
                strokeWidth={isTree ? 2.4 : 1.7}
                strokeDasharray={isTree ? undefined : '7 4'}
              />
              <g transform={`translate(${mid.x}, ${mid.y}) rotate(${deg})`}>
                <polygon
                  points="-5,-4 6,0 -5,4"
                  fill={isTree ? strokeMain : strokeAccent}
                />
              </g>
              <text
                x={mid.x + off.x}
                y={mid.y + off.y + 4}
                textAnchor="middle"
                fontFamily={fontFamily}
                fontSize={12}
                fontWeight={isTree ? 700 : 600}
                fill={isTree ? strokeMain : strokeAccent}
              >
                <tspan fontStyle="italic">I</tspan>
                <tspan fontSize={8.5} dy={2.5}>{spec.id}</tspan>
              </text>
            </g>
          );
        })}

        {/* Nodes */}
        {(['a', 'b', 'c', 'd'] as NodeId[]).map((nid) => {
          const p = topology.nodes[nid];
          const lo = topology.nodeLabelOffset[nid];
          return (
            <g key={nid}>
              <circle cx={p.x} cy={p.y} r={4.5} fill={strokeMain} />
              <text
                x={p.x + lo.x}
                y={p.y + lo.y}
                textAnchor="middle"
                fontFamily={fontFamily}
                fontSize={14}
                fontStyle="italic"
                fontWeight={700}
                fill={strokeMain}
              >
                {nid}
              </text>
            </g>
          );
        })}

        {/* Legend at bottom */}
        <g transform="translate(20, 322)">
          <line x1={0} y1={0} x2={26} y2={0} stroke={strokeMain} strokeWidth={2.4} />
          <text x={32} y={4} fontFamily={fontFamily} fontSize={11} fill={strokeMain}>
            Ветви дерева ({kirchhoff.treeBranchIds.map((id) => `R${id}`).join(', ')})
          </text>
          <line x1={235} y1={0} x2={261} y2={0} stroke={strokeAccent} strokeWidth={1.7} strokeDasharray="6 3" />
          <text x={268} y={4} fontFamily={fontFamily} fontSize={11} fill={strokeAccent}>
            Хорды / главные ветви ({kirchhoff.chordBranchIds.map((id) => `R${id}`).join(', ')})
          </text>
        </g>
      </svg>
    );
  }

  // Standard schematic rendering for original, mkt, mup, and meg modes
  const renderBranch = (spec: BranchSpec) => {
    const bv = branches[spec.id];
    const pts = [topology.nodes[spec.from], ...(spec.waypoints || []), topology.nodes[spec.to]];
    const isHighlighted = highlightedBranch === spec.id;
    const isOpenInMeg = mode === 'meg' && spec.id === 1;
    const lineColor = isHighlighted ? '#2563eb' : strokeMain;

    // Identify segments
    const segments: { a: Point2D; b: Point2D; len: number }[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      segments.push({ a: pts[i], b: pts[i + 1], len: dist(pts[i], pts[i + 1]) });
    }
    let longestIdx = 0;
    segments.forEach((s, i) => {
      if (s.len > segments[longestIdx].len) longestIdx = i;
    });

    const hasE = Boolean(spec.eIdx && bv.Eabs > 0);
    const hasJ = Boolean(spec.jIdx && bv.Jabs > 0);
    const isActiveOriginal = Boolean(spec.eIdx || spec.jIdx);

    // Check if L-shaped branch with 2 balanced long segments suitable for splitting elements
    const useLShapeSplit =
      isActiveOriginal &&
      mode === 'original' &&
      segments.length === 2 &&
      segments[0].len >= 95 &&
      segments[1].len >= 95 &&
      Math.min(segments[0].len, segments[1].len) / Math.max(segments[0].len, segments[1].len) >= 0.52;

    const polyStr = pts.map((p) => `${p.x},${p.y}`).join(' ');
    const side = spec.labelSide ?? -1;
    const jSide = spec.jLoopSide ?? -1;

    // In MEG mode, break branch 1 with hollow terminals a'-b' and U_xx arrow
    if (isOpenInMeg) {
      const seg = segments[longestIdx];
      const p1 = lerp(seg.a, seg.b, 0.34);
      const p2 = lerp(seg.a, seg.b, 0.66);
      const mid = lerp(seg.a, seg.b, 0.5);
      const deg = angleDeg(seg.a, seg.b);
      const off = uprightOffset(seg.a, seg.b, -side, 18);

      // Draw wire pieces excluding the open gap [p1..p2]
      const beforePts = [...pts.slice(0, longestIdx + 1), p1].map((p) => `${p.x},${p.y}`).join(' ');
      const afterPts = [p2, ...pts.slice(longestIdx + 1)].map((p) => `${p.x},${p.y}`).join(' ');

      return (
        <g key={spec.id}>
          <polyline points={beforePts} fill="none" stroke={strokeEmf} strokeWidth={1.6} />
          <polyline points={afterPts} fill="none" stroke={strokeEmf} strokeWidth={1.6} />
          <circle cx={p1.x} cy={p1.y} r={3.5} fill="#ffffff" stroke={strokeEmf} strokeWidth={1.8} />
          <circle cx={p2.x} cy={p2.y} r={3.5} fill="#ffffff" stroke={strokeEmf} strokeWidth={1.8} />
          <g transform={`translate(${mid.x}, ${mid.y}) rotate(${deg})`}>
            <line x1={-12} y1={0} x2={10} y2={0} stroke={strokeEmf} strokeWidth={1.4} strokeDasharray="3 2" />
            <polyline points="5,-3.5 11,0 5,3.5" fill="none" stroke={strokeEmf} strokeWidth={1.4} />
          </g>
          <text
            x={mid.x + off.x}
            y={mid.y + off.y + 4}
            textAnchor="middle"
            fontFamily={fontFamily}
            fontSize={12}
            fontWeight={700}
            fill={strokeEmf}
          >
            <tspan fontStyle="italic">U</tspan>
            <tspan fontSize={8.5} dy={2.5}>хх</tspan>
          </text>
        </g>
      );
    }

    const seg = segments[longestIdx];
    const deg = angleDeg(seg.a, seg.b);

    return (
      <g
        key={spec.id}
        className={onSelectBranch ? 'cursor-pointer' : undefined}
        onMouseEnter={() => onSelectBranch?.(spec.id)}
        onMouseLeave={() => onSelectBranch?.(null)}
      >
        {/* Base wire */}
        <polyline
          points={polyStr}
          fill="none"
          stroke={lineColor}
          strokeWidth={isHighlighted ? 2.4 : 1.5}
        />

        {/* Passive branch (just R_k) */}
        {!isActiveOriginal && (() => {
          const rPos = lerp(seg.a, seg.b, 0.5);
          const off = uprightOffset(seg.a, seg.b, side, 16);
          const arrowPos = lerp(seg.a, seg.b, 0.22);
          const arrowOff = uprightOffset(seg.a, seg.b, -side, showCurrentValues ? 23 : 15);
          return (
            <>
              {renderResistor(rPos, deg, 'R', String(spec.id), off, lineColor)}
              {(spec.id === 1 || showCurrentValues || mode === 'mkt' || mode === 'mup') &&
                renderCurrentArrow(
                  arrowPos,
                  deg,
                  'I',
                  String(spec.id),
                  arrowOff,
                  spec.id === 1 ? strokeAccent : strokeCurrent,
                  showCurrentValues ? `${fmtNum(mkt.branchCurrents[spec.id], 2)} А` : undefined
                )}
            </>
          );
        })()}

        {/* Active branch — Original Mode */}
        {isActiveOriginal && mode === 'original' && (() => {
          const resFirst = (spec.resistorSide ?? 'from') === 'from';
          if (useLShapeSplit) {
            const s1 = segments[0];
            const s2 = segments[1];
            const rSeg = resFirst ? s1 : s2;
            const eSeg = resFirst ? s2 : s1;
            const rPos = lerp(rSeg.a, rSeg.b, 0.5);
            const ePos = lerp(eSeg.a, eSeg.b, 0.5);
            const rDeg = angleDeg(rSeg.a, rSeg.b);
            const eDeg = angleDeg(eSeg.a, eSeg.b);
            const corner = pts[1];
            const rLblOff = uprightOffset(rSeg.a, rSeg.b, -jSide, 16);
            const eLblOff = uprightOffset(eSeg.a, eSeg.b, -jSide, 19);

            return (
              <>
                {renderResistor(rPos, rDeg, 'R', String(spec.id), rLblOff, lineColor)}
                {spec.jIdx &&
                  renderCurrentSourceLoop(
                    rPos,
                    rSeg.a,
                    rSeg.b,
                    rDeg,
                    spec.jDir ?? 1,
                    jSide,
                    'I',
                    `и${spec.jIdx}`,
                    hasJ ? strokeCurrent : strokeMuted
                  )}
                {spec.eIdx &&
                  renderEmfCircle(
                    ePos,
                    eDeg,
                    spec.eDir ?? 1,
                    'E',
                    String(spec.eIdx),
                    eLblOff,
                    strokeEmf
                  )}
                {spec.midNode && (
                  <>
                    <circle cx={corner.x} cy={corner.y} r={2.8} fill={strokeMain} />
                    <text
                      x={corner.x + 11}
                      y={corner.y - 8}
                      fontFamily={fontFamily}
                      fontSize={12}
                      fontStyle="italic"
                      fill={strokeMain}
                    >
                      {spec.midNode}
                    </text>
                  </>
                )}
                {(spec.id === 1 || showCurrentValues) &&
                  renderCurrentArrow(
                    lerp(rSeg.a, rSeg.b, 0.2),
                    rDeg,
                    'I',
                    String(spec.id),
                    uprightOffset(rSeg.a, rSeg.b, -jSide, 14),
                    spec.id === 1 ? strokeAccent : strokeCurrent,
                    showCurrentValues ? `${fmtNum(mkt.branchCurrents[spec.id], 2)} А` : undefined
                  )}
              </>
            );
          }

          // Single main segment active branch
          const tR = resFirst ? 0.3 : 0.72;
          const tE = resFirst ? 0.74 : 0.28;
          const tMid = 0.53;
          const rPos = lerp(seg.a, seg.b, tR);
          const ePos = lerp(seg.a, seg.b, tE);
          const mPos = lerp(seg.a, seg.b, tMid);
          const rLblOff = uprightOffset(seg.a, seg.b, -jSide, 16);
          const eLblOff = uprightOffset(seg.a, seg.b, -jSide, 19);
          const mOff = uprightOffset(seg.a, seg.b, -jSide, 13);

          return (
            <>
              {renderResistor(rPos, deg, 'R', String(spec.id), rLblOff, lineColor)}
              {spec.jIdx &&
                renderCurrentSourceLoop(
                  rPos,
                  seg.a,
                  seg.b,
                  deg,
                  spec.jDir ?? 1,
                  jSide,
                  'I',
                  `и${spec.jIdx}`,
                  hasJ ? strokeCurrent : strokeMuted
                )}
              {spec.eIdx &&
                renderEmfCircle(ePos, deg, spec.eDir ?? 1, 'E', String(spec.eIdx), eLblOff, strokeEmf)}
              {spec.midNode && (
                <>
                  <circle cx={mPos.x} cy={mPos.y} r={2.8} fill={strokeMain} />
                  <text
                    x={mPos.x + mOff.x}
                    y={mPos.y + mOff.y + 3}
                    textAnchor="middle"
                    fontFamily={fontFamily}
                    fontSize={12}
                    fontStyle="italic"
                    fill={strokeMain}
                  >
                    {spec.midNode}
                  </text>
                </>
              )}
              {(spec.id === 1 || showCurrentValues) &&
                renderCurrentArrow(
                  lerp(seg.a, seg.b, resFirst ? 0.12 : 0.88),
                  deg,
                  'I',
                  String(spec.id),
                  uprightOffset(seg.a, seg.b, -jSide, 15),
                  spec.id === 1 ? strokeAccent : strokeCurrent,
                  showCurrentValues ? `${fmtNum(mkt.branchCurrents[spec.id], 2)} А` : undefined
                )}
            </>
          );
        })()}

        {/* Active branch — MKT or MEG Mode (E'k in series with Rk and Ek) */}
        {isActiveOriginal && (mode === 'mkt' || mode === 'meg') && (() => {
          const rPos = lerp(seg.a, seg.b, hasJ ? 0.25 : 0.32);
          const epPos = lerp(seg.a, seg.b, 0.54);
          const ePos = lerp(seg.a, seg.b, hasJ ? 0.8 : 0.72);
          const lblOff = uprightOffset(seg.a, seg.b, -jSide, 17);
          const eLblOff = uprightOffset(seg.a, seg.b, jSide, 20);
          return (
            <>
              {renderResistor(rPos, deg, 'R', String(spec.id), lblOff, lineColor)}
              {hasJ && spec.jIdx &&
                renderEmfCircle(epPos, deg, spec.jDir ?? 1, "E'", String(spec.jIdx), eLblOff, strokeAccent)}
              {hasE && spec.eIdx &&
                renderEmfCircle(ePos, deg, spec.eDir ?? 1, 'E', String(spec.eIdx), eLblOff, strokeEmf)}
            </>
          );
        })()}

        {/* Active branch — MUP Mode (I_sigma parallel to R_k) */}
        {isActiveOriginal && mode === 'mup' && (() => {
          const rPos = lerp(seg.a, seg.b, 0.5);
          const rLblOff = uprightOffset(seg.a, seg.b, -jSide, 16);
          const isigDir: 1 | -1 = bv.Isigma >= 0 ? 1 : -1;
          return (
            <>
              {renderResistor(rPos, deg, 'R', String(spec.id), rLblOff, lineColor)}
              {Math.abs(bv.Isigma) > 1e-9 &&
                renderCurrentSourceLoop(
                  rPos,
                  seg.a,
                  seg.b,
                  deg,
                  isigDir,
                  jSide,
                  'I',
                  `Σ${spec.id}`,
                  strokeAccent
                )}
            </>
          );
        })()}
      </g>
    );
  };

  // Compute loop centroid markers for MKT mode
  const renderMeshLoopMarkers = () => {
    if (mode !== 'mkt') return null;
    return mkt.loops.map((loop) => {
      const pts = loop.nodes.map((n) => topology.nodes[n]);
      const cx = (pts[0].x + pts[1].x + pts[2].x) / 3;
      const cy = (pts[0].y + pts[1].y + pts[2].y) / 3;
      return (
        <g key={loop.index} transform={`translate(${cx}, ${cy})`}>
          <path
            d="M -11,-5 A 12,12 0 1,1 5,11"
            fill="none"
            stroke={strokeAccent}
            strokeWidth={1.3}
            strokeDasharray="3 2"
          />
          <polyline points="2,8 7,11.5 3,14" fill="none" stroke={strokeAccent} strokeWidth={1.3} />
          <text
            x={0}
            y={4}
            textAnchor="middle"
            fontFamily={fontFamily}
            fontSize={10.5}
            fontWeight={700}
            fill={strokeAccent}
          >
            <tspan fontStyle="italic">I</tspan>
            <tspan fontSize={8} dy={2.5}>{loop.index}{loop.index}</tspan>
          </text>
        </g>
      );
    });
  };

  // Reference ground symbol on node 'd' for MUP mode
  const renderMupGround = () => {
    if (mode !== 'mup') return null;
    const p = topology.nodes[mup.refNode];
    return (
      <g transform={`translate(${p.x}, ${p.y})`}>
        <line x1={0} y1={0} x2={0} y2={16} stroke={strokeMain} strokeWidth={1.6} />
        <line x1={-10} y1={16} x2={10} y2={16} stroke={strokeMain} strokeWidth={1.8} />
        <line x1={-6} y1={20} x2={6} y2={20} stroke={strokeMain} strokeWidth={1.4} />
        <line x1={-2.5} y1={24} x2={2.5} y2={24} stroke={strokeMain} strokeWidth={1.2} />
      </g>
    );
  };

  return (
    <div
      className={
        mode === 'meg'
          ? printMode
            ? 'flex items-center justify-between gap-[4mm] w-full'
            : 'grid grid-cols-1 md:grid-cols-12 gap-3 items-center'
          : 'w-full flex justify-center'
      }
    >
      <div className={mode === 'meg' ? (printMode ? 'shrink-0' : 'md:col-span-8') : 'flex justify-center w-full'}>
        <svg
          viewBox="0 0 520 340"
          className={printMode ? 'block select-none' : 'w-full h-auto max-h-[340px] select-none'}
          style={
            printMode
              ? mode === 'meg'
                ? { width: '110mm', height: '71.92mm' }
                : { width: '130mm', height: '85mm' }
              : undefined
          }
          role="img"
          aria-label={`Электрическая схема рис. ${topology.figure} (${mode})`}
        >
          <rect x="0" y="0" width="520" height="340" fill="#ffffff" />

          {topology.branches.map(renderBranch)}
          {renderMeshLoopMarkers()}
          {renderMupGround()}

          {/* Principal Nodes a, b, c, d */}
          {(['a', 'b', 'c', 'd'] as NodeId[]).map((nid) => {
            const p = topology.nodes[nid];
            const lo = topology.nodeLabelOffset[nid];
            const isRef = nid === mup.refNode;
            const phiX = isRef
              ? p.x + lo.x + 12
              : lo.x < -8
              ? p.x + lo.x - 10
              : lo.x > 8
              ? p.x + lo.x + 10
              : p.x + lo.x;
            const phiY = isRef
              ? p.y + lo.y + 15
              : lo.y < -6
              ? p.y + lo.y - 13
              : p.y + lo.y + 14;
            const phiAnchor: 'start' | 'middle' | 'end' = isRef
              ? 'start'
              : lo.x < -8
              ? 'end'
              : lo.x > 8
              ? 'start'
              : 'middle';
            return (
              <g key={nid}>
                <circle cx={p.x} cy={p.y} r={4} fill={strokeMain} />
                <text
                  x={p.x + lo.x}
                  y={p.y + lo.y}
                  textAnchor="middle"
                  fontFamily={fontFamily}
                  fontSize={14}
                  fontStyle="italic"
                  fontWeight={700}
                  fill={strokeMain}
                  stroke="#ffffff"
                  strokeWidth={3}
                  paintOrder="stroke"
                >
                  {nid}
                </text>
                {mode === 'mup' && (
                  <text
                    x={phiX}
                    y={phiY}
                    textAnchor={phiAnchor}
                    fontFamily={fontFamily}
                    fontSize={9.5}
                    fill={strokeAccent}
                    stroke="#ffffff"
                    strokeWidth={3.5}
                    paintOrder="stroke"
                  >
                    φ={fmtNum(mup.potentials[nid], 1)} В
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Side Equivalent Generator (Thevenin) box in MEG mode (matching РГЗ№1.pdf p. 14) */}
      {mode === 'meg' && (
        <div className={printMode ? 'shrink-0' : 'md:col-span-4'}>
          <svg
            viewBox="0 0 230 220"
            className={printMode ? 'block select-none' : 'w-full h-auto max-h-[210px] select-none'}
            style={printMode ? { width: '54mm', height: '51.65mm' } : undefined}
            role="img"
            aria-label="Схема эквивалентного генератора для определения тока I1"
          >
            <rect x="0" y="0" width="230" height="220" fill="#ffffff" />
            {/* Loop rectangle */}
            <rect x="42" y="42" width="140" height="118" fill="none" stroke={strokeMain} strokeWidth={1.6} />

            {/* Left side: Equivalent EMF E_э = U_xx */}
            <circle cx={42} cy={101} r={14} fill="#ffffff" stroke={strokeEmf} strokeWidth={1.6} />
            <line x1={42} y1={110} x2={42} y2={93} stroke={strokeEmf} strokeWidth={1.5} />
            <polyline points="38,97 42,91 46,97" fill="none" stroke={strokeEmf} strokeWidth={1.5} />
            <text x={20} y={97} textAnchor="end" fontFamily={fontFamily} fontSize={12} fill={strokeEmf}>
              <tspan fontStyle="italic">E</tspan><tspan fontSize={8.5} dy={2}>э</tspan>
            </text>
            <text x={42} y={180} textAnchor="middle" fontFamily={fontFamily} fontSize={11} fill={strokeEmf}>
              Uхх = {fmtNum(meg.uXx, 2)} В
            </text>

            {/* Top side: R_вх */}
            <rect x={92} y={35} width={40} height={14} fill="#ffffff" stroke={strokeMain} strokeWidth={1.6} />
            <text x={112} y={26} textAnchor="middle" fontFamily={fontFamily} fontSize={12} fill={strokeMain}>
              <tspan fontStyle="italic">R</tspan><tspan fontSize={8.5} dy={2}>вх</tspan>
              <tspan dy={-2} fontSize={10.5}> = {fmtNum(meg.rIn, 2)} Ом</tspan>
            </text>

            {/* Right side: Load R_1 */}
            <rect x={175} y={81} width={14} height={40} fill="#ffffff" stroke={strokeAccent} strokeWidth={1.6} />
            <text x={197} y={105} textAnchor="start" fontFamily={fontFamily} fontSize={12} fill={strokeAccent}>
              <tspan fontStyle="italic">R</tspan><tspan fontSize={8.5} dy={2}>1</tspan>
            </text>

            {/* Terminals */}
            <circle cx={155} cy={42} r={3.2} fill="#ffffff" stroke={strokeMain} strokeWidth={1.6} />
            <circle cx={155} cy={160} r={3.2} fill="#ffffff" stroke={strokeMain} strokeWidth={1.6} />

            {/* Current arrow I_1 */}
            <line x1={164} y1={65} x2={164} y2={84} stroke={strokeAccent} strokeWidth={1.6} />
            <polyline points="160,79 164,85 168,79" fill="none" stroke={strokeAccent} strokeWidth={1.6} />
            <text x={156} y={76} textAnchor="end" fontFamily={fontFamily} fontSize={12} fontWeight={700} fill={strokeAccent}>
              <tspan fontStyle="italic">I</tspan><tspan fontSize={8.5} dy={2}>1</tspan>
            </text>

            <text x={115} y={204} textAnchor="middle" fontFamily={fontFamily} fontSize={12} fontWeight={700} fill={strokeMain}>
              I₁ = {fmtNum(meg.i1Meg, 3)} А
            </text>
          </svg>
        </div>
      )}
    </div>
  );
};
