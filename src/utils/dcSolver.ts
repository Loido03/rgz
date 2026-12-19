import {
  BranchSpec,
  BranchValues,
  ComparisonRow,
  DeltaYStep,
  FundamentalLoop,
  KirchhoffSolution,
  MEGSolution,
  MKTSolution,
  MUPSolution,
  NodeId,
  PotentialDiagramPoint,
  PotentialDiagramSolution,
  PowerBalanceSolution,
  RGZSolution,
  VariantRecord,
} from '../types/rgz';
import { getCircuitTopology } from '../data/circuitTopologies';

const ALL_NODES: NodeId[] = ['a', 'b', 'c', 'd'];

export function fmtNum(val: number, decimals = 3): string {
  if (Math.abs(val) < 1e-10) return '0';
  const fixed = Number(val.toFixed(decimals));
  return fixed.toString().replace('.', ',');
}

export function fmtSigned(val: number, decimals = 3, isFirst = false): string {
  const absStr = fmtNum(Math.abs(val), decimals);
  if (val < -1e-10) return isFirst ? `-${absStr}` : `- ${absStr}`;
  return isFirst ? absStr : `+ ${absStr}`;
}

export function det3(m: [[number, number, number], [number, number, number], [number, number, number]]): number {
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  );
}

export function solveCramer3(
  A: [[number, number, number], [number, number, number], [number, number, number]],
  b: [number, number, number]
): { x: [number, number, number]; det: number; dets: [number, number, number] } {
  const d = det3(A);
  const replaceCol = (col: number): [[number, number, number], [number, number, number], [number, number, number]] => [
    [col === 0 ? b[0] : A[0][0], col === 1 ? b[0] : A[0][1], col === 2 ? b[0] : A[0][2]],
    [col === 0 ? b[1] : A[1][0], col === 1 ? b[1] : A[1][1], col === 2 ? b[1] : A[1][2]],
    [col === 0 ? b[2] : A[2][0], col === 1 ? b[2] : A[2][1], col === 2 ? b[2] : A[2][2]],
  ];
  const d0 = det3(replaceCol(0));
  const d1 = det3(replaceCol(1));
  const d2 = det3(replaceCol(2));
  return {
    x: [d0 / d, d1 / d, d2 / d],
    det: d,
    dets: [d0, d1, d2],
  };
}

function getBranchBetween(
  branches: Record<1 | 2 | 3 | 4 | 5 | 6, BranchValues>,
  u: NodeId,
  v: NodeId
): { branch: BranchValues; sign: 1 | -1 } {
  for (let id = 1 as 1 | 2 | 3 | 4 | 5 | 6; id <= 6; id = (id + 1) as 1 | 2 | 3 | 4 | 5 | 6) {
    const b = branches[id];
    if (b.from === u && b.to === v) return { branch: b, sign: 1 };
    if (b.from === v && b.to === u) return { branch: b, sign: -1 };
  }
  throw new Error(`No branch found between nodes ${u} and ${v}`);
}

function buildBranchValues(variant: VariantRecord, specs: BranchSpec[]): Record<1 | 2 | 3 | 4 | 5 | 6, BranchValues> {
  const Rmap: Record<number, number> = {
    1: variant.R1,
    2: variant.R2,
    3: variant.R3,
    4: variant.R4,
    5: variant.R5,
    6: variant.R6,
  };
  const Emap: Record<number, number | null> = {
    1: variant.E1,
    2: variant.E2,
    3: variant.E3,
  };
  const Jmap: Record<number, number | null> = {
    1: variant.J1,
    2: variant.J2,
    3: variant.J3,
  };

  const result = {} as Record<1 | 2 | 3 | 4 | 5 | 6, BranchValues>;

  for (const spec of specs) {
    const R = Rmap[spec.id];
    const G = 1 / R;
    const Eabs = spec.eIdx ? (Emap[spec.eIdx] ?? 0) : 0;
    const eDir = spec.eDir ?? 1;
    const E = eDir * Eabs;

    const Jabs = spec.jIdx ? (Jmap[spec.jIdx] ?? 0) : 0;
    const jDir = spec.jDir ?? 1;
    const J = jDir * Jabs;

    const EprimeAbs = R * Jabs;
    const Eprime = jDir * EprimeAbs;
    const Etotal = E + Eprime;
    const Isigma = J + E / R;

    result[spec.id] = {
      id: spec.id,
      from: spec.from,
      to: spec.to,
      R,
      G,
      E,
      Eabs,
      eDir,
      eIdx: spec.eIdx,
      J,
      Jabs,
      jDir,
      jIdx: spec.jIdx,
      Eprime,
      EprimeAbs,
      Etotal,
      Isigma,
      midNode: spec.midNode,
      resistorSide: spec.resistorSide,
    };
  }

  return result;
}

function buildSymbolicLinearTerms(terms: { sign: 1 | -1; label: string }[]): string {
  if (terms.length === 0) return '0';
  return terms
    .map((t, idx) => {
      if (idx === 0) return t.sign === -1 ? `-${t.label}` : t.label;
      return t.sign === -1 ? `- ${t.label}` : `+ ${t.label}`;
    })
    .join(' ');
}

function solveKirchhoffAndLoops(
  branches: Record<1 | 2 | 3 | 4 | 5 | 6, BranchValues>
): { kirchhoff: KirchhoffSolution; loops: [FundamentalLoop, FundamentalLoop, FundamentalLoop] } {
  // Spanning tree = star centered at node 'd': branches (a,d), (b,d), (c,d)
  const bAD = getBranchBetween(branches, 'a', 'd');
  const bBD = getBranchBetween(branches, 'b', 'd');
  const bCD = getBranchBetween(branches, 'c', 'd');

  // Chords = triangle (a,b), (b,c), (c,a)
  const bAB = getBranchBetween(branches, 'a', 'b');
  const bBC = getBranchBetween(branches, 'b', 'c');
  const bCA = getBranchBetween(branches, 'c', 'a');

  // Three oriented triangular fundamental loops around d:
  // Loop I:   a -> b -> d -> a
  // Loop II:  b -> c -> d -> b
  // Loop III: c -> a -> d -> c
  const loop1: FundamentalLoop = {
    index: 1,
    roman: 'I',
    chordBranchId: bAB.branch.id,
    nodes: ['a', 'b', 'd'],
    steps: [
      { branchId: bAB.branch.id, sign: bAB.sign },
      { branchId: bBD.branch.id, sign: bBD.sign },
      { branchId: bAD.branch.id, sign: (bAD.sign * -1) as 1 | -1 },
    ],
  };

  const loop2: FundamentalLoop = {
    index: 2,
    roman: 'II',
    chordBranchId: bBC.branch.id,
    nodes: ['b', 'c', 'd'],
    steps: [
      { branchId: bBC.branch.id, sign: bBC.sign },
      { branchId: bCD.branch.id, sign: bCD.sign },
      { branchId: bBD.branch.id, sign: (bBD.sign * -1) as 1 | -1 },
    ],
  };

  const loop3: FundamentalLoop = {
    index: 3,
    roman: 'III',
    chordBranchId: bCA.branch.id,
    nodes: ['c', 'a', 'd'],
    steps: [
      { branchId: bCA.branch.id, sign: bCA.sign },
      { branchId: bAD.branch.id, sign: bAD.sign },
      { branchId: bCD.branch.id, sign: (bCD.sign * -1) as 1 | -1 },
    ],
  };

  const loops: [FundamentalLoop, FundamentalLoop, FundamentalLoop] = [loop1, loop2, loop3];
  const kclNodes: [NodeId, NodeId, NodeId] = ['a', 'b', 'c'];

  // Task 1 KCL equations (for original circuit: entering = +, leaving = -)
  // Following РГЗ№1.pdf p.8: I_k is current through R_k, plus Iи_k if present and nonzero
  const kclEquationsLatex = kclNodes.map((node) => {
    const terms: { sign: 1 | -1; label: string }[] = [];
    for (let id = 1 as 1 | 2 | 3 | 4 | 5 | 6; id <= 6; id = (id + 1) as 1 | 2 | 3 | 4 | 5 | 6) {
      const b = branches[id];
      if (b.to === node) {
        terms.push({ sign: 1, label: `I_{R${id}}` });
        if (b.jIdx && b.Jabs > 0) {
          terms.push({ sign: b.jDir, label: `I_{\\text{и}${b.jIdx}}` });
        }
      } else if (b.from === node) {
        terms.push({ sign: -1, label: `I_{R${id}}` });
        if (b.jIdx && b.Jabs > 0) {
          terms.push({ sign: (b.jDir * -1) as 1 | -1, label: `I_{\\text{и}${b.jIdx}}` });
        }
      }
    }
    return `\\text{Узел } ${node}: \\quad ${buildSymbolicLinearTerms(terms)} = 0`;
  });

  // Task 1 KVL equations for the 3 fundamental loops (sum of R_k * I_{Rk} = sum of E_k)
  const kvlEquationsLatex = loops.map((loop) => {
    const lhsTerms: { sign: 1 | -1; label: string }[] = [];
    const rhsTerms: { sign: 1 | -1; label: string }[] = [];
    for (const step of loop.steps) {
      const b = branches[step.branchId];
      lhsTerms.push({ sign: step.sign, label: `R_${b.id} I_{R${b.id}}` });
      if (b.eIdx && b.Eabs > 0) {
        rhsTerms.push({ sign: (step.sign * b.eDir) as 1 | -1, label: `E_${b.eIdx}` });
      }
    }
    return `\\text{Контур } ${loop.roman}: \\quad ${buildSymbolicLinearTerms(lhsTerms)} = ${buildSymbolicLinearTerms(rhsTerms)}`;
  });

  return {
    kirchhoff: {
      nodesCount: 4,
      branchesCount: 6,
      kclCount: 3,
      kvlCount: 3,
      treeBranchIds: [bAD.branch.id, bBD.branch.id, bCD.branch.id],
      chordBranchIds: [bAB.branch.id, bBC.branch.id, bCA.branch.id],
      kclNodes,
      kclEquationsLatex,
      kvlEquationsLatex,
    },
    loops,
  };
}

function solveMKT(
  branches: Record<1 | 2 | 3 | 4 | 5 | 6, BranchValues>,
  loops: [FundamentalLoop, FundamentalLoop, FundamentalLoop]
): MKTSolution {
  // Build 3x3 resistance matrix R_ij and contour EMF vector E_ii
  const Rmatrix: [[number, number, number], [number, number, number], [number, number, number]] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const Evector: [number, number, number] = [0, 0, 0];

  for (let i = 0; i < 3; i++) {
    for (const s of loops[i].steps) {
      const b = branches[s.branchId];
      Rmatrix[i][i] += b.R;
      Evector[i] += s.sign * b.Etotal;
    }
    for (let j = i + 1; j < 3; j++) {
      let shared = 0;
      for (const si of loops[i].steps) {
        const match = loops[j].steps.find((sj) => sj.branchId === si.branchId);
        if (match) {
          shared += si.sign * match.sign * branches[si.branchId].R;
        }
      }
      Rmatrix[i][j] = shared;
      Rmatrix[j][i] = shared;
    }
  }

  const { x: meshCurrents, det: detMain, dets } = solveCramer3(Rmatrix, Evector);

  // Build symbolic & numeric equations
  const symbolicEquations: string[] = [];
  const numericEquations: string[] = [];

  for (let i = 0; i < 3; i++) {
    const loop = loops[i];
    const selfR = loop.steps.map((s) => `R_${s.branchId}`).join(' + ');
    const terms: string[] = [];
    for (let j = 0; j < 3; j++) {
      const meshLabel = `I_{${j + 1}${j + 1}}`;
      if (i === j) {
        terms.push(`${j > 0 ? '+ ' : ''}(${selfR}) ${meshLabel}`);
      } else {
        const sharedStep = loop.steps.find((si) => loops[j].steps.some((sj) => sj.branchId === si.branchId));
        if (sharedStep) {
          const otherStep = loops[j].steps.find((sj) => sj.branchId === sharedStep.branchId)!;
          const sign = sharedStep.sign * otherStep.sign;
          terms.push(`${sign < 0 ? '-' : '+'} R_${sharedStep.branchId} ${meshLabel}`);
        }
      }
    }

    const rhsTerms: { sign: 1 | -1; label: string }[] = [];
    for (const s of loop.steps) {
      const b = branches[s.branchId];
      if (b.eIdx && b.Eabs > 0) {
        rhsTerms.push({ sign: (s.sign * b.eDir) as 1 | -1, label: `E_${b.eIdx}` });
      }
      if (b.jIdx && b.Jabs > 0) {
        rhsTerms.push({ sign: (s.sign * b.jDir) as 1 | -1, label: `E'_${b.jIdx}` });
      }
    }

    symbolicEquations.push(
      `\\text{${loop.roman}:} \\quad ${terms.join(' ')} = ${buildSymbolicLinearTerms(rhsTerms)}`
    );

    const numLhs = [0, 1, 2]
      .map((j) => `${fmtSigned(Rmatrix[i][j], 2, j === 0)} I_{${j + 1}${j + 1}}`)
      .join(' ');
    numericEquations.push(`${numLhs} = ${fmtNum(Evector[i], 2)}`);
  }

  // Recover external branch currents I_1..I_6 from mesh currents
  const branchCurrents = {} as Record<1 | 2 | 3 | 4 | 5 | 6, number>;
  const branchExpressions = {} as Record<1 | 2 | 3 | 4 | 5 | 6, string>;

  for (let id = 1 as 1 | 2 | 3 | 4 | 5 | 6; id <= 6; id = (id + 1) as 1 | 2 | 3 | 4 | 5 | 6) {
    let val = 0;
    const exprTerms: { sign: 1 | -1; label: string }[] = [];
    for (let i = 0; i < 3; i++) {
      const st = loops[i].steps.find((s) => s.branchId === id);
      if (st) {
        val += st.sign * meshCurrents[i];
        exprTerms.push({ sign: st.sign, label: `I_{${i + 1}${i + 1}}` });
      }
    }
    branchCurrents[id] = val;
    branchExpressions[id] = buildSymbolicLinearTerms(exprTerms);
  }

  return {
    loops,
    Rmatrix,
    Evector,
    symbolicEquations,
    numericEquations,
    detMain,
    det1: dets[0],
    det2: dets[1],
    det3: dets[2],
    meshCurrents,
    branchCurrents,
    branchExpressions,
  };
}

function solveMUP(branches: Record<1 | 2 | 3 | 4 | 5 | 6, BranchValues>): MUPSolution {
  const refNode: NodeId = 'd';
  const activeNodes: [NodeId, NodeId, NodeId] = ['a', 'b', 'c'];

  const Gmatrix: [[number, number, number], [number, number, number], [number, number, number]] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const Ivector: [number, number, number] = [0, 0, 0];

  const symbolicEquations: string[] = [];
  const numericEquations: string[] = [];

  for (let i = 0; i < 3; i++) {
    const ni = activeNodes[i];
    const selfGIds: number[] = [];
    const rhsTerms: { sign: 1 | -1; label: string }[] = [];

    for (let id = 1 as 1 | 2 | 3 | 4 | 5 | 6; id <= 6; id = (id + 1) as 1 | 2 | 3 | 4 | 5 | 6) {
      const b = branches[id];
      if (b.from === ni || b.to === ni) {
        Gmatrix[i][i] += b.G;
        selfGIds.push(id);
        // Entering ni: if b.to === ni then +Isigma; if b.from === ni then -Isigma
        const enterSign: 1 | -1 = b.to === ni ? 1 : -1;
        Ivector[i] += enterSign * b.Isigma;
        if (b.eIdx && b.Eabs > 0) {
          rhsTerms.push({ sign: (enterSign * b.eDir) as 1 | -1, label: `g_${id} E_${b.eIdx}` });
        }
        if (b.jIdx && b.Jabs > 0) {
          rhsTerms.push({ sign: (enterSign * b.jDir) as 1 | -1, label: `I_{\\text{и}${b.jIdx}}` });
        }
      }
    }

    const lhsParts: string[] = [];
    for (let j = 0; j < 3; j++) {
      const nj = activeNodes[j];
      if (i === j) {
        lhsParts.push(`${j > 0 ? '+ ' : ''}(${selfGIds.map((id) => `g_${id}`).join(' + ')}) \\varphi_${ni}`);
      } else {
        const edge = getBranchBetween(branches, ni, nj);
        Gmatrix[i][j] = -edge.branch.G;
        lhsParts.push(`- g_${edge.branch.id} \\varphi_${nj}`);
      }
    }

    symbolicEquations.push(
      `\\text{Узел } ${ni}: \\quad ${lhsParts.join(' ')} = ${buildSymbolicLinearTerms(rhsTerms)}`
    );

    const numLhs = [0, 1, 2]
      .map((j) => `${fmtSigned(Gmatrix[i][j], 4, j === 0)} \\varphi_${activeNodes[j]}`)
      .join(' ');
    numericEquations.push(`${numLhs} = ${fmtNum(Ivector[i], 4)}`);
  }

  const { x: phiActive, det: detMain, dets } = solveCramer3(Gmatrix, Ivector);
  const potentials: Record<NodeId, number> = {
    a: phiActive[0],
    b: phiActive[1],
    c: phiActive[2],
    d: 0,
  };

  const branchCurrents = {} as Record<1 | 2 | 3 | 4 | 5 | 6, number>;
  const branchExpressions = {} as Record<1 | 2 | 3 | 4 | 5 | 6, { formula: string; subst: string }>;

  for (let id = 1 as 1 | 2 | 3 | 4 | 5 | 6; id <= 6; id = (id + 1) as 1 | 2 | 3 | 4 | 5 | 6) {
    const b = branches[id];
    const pFrom = potentials[b.from];
    const pTo = potentials[b.to];
    const current = (pFrom - pTo + b.Etotal) / b.R;
    branchCurrents[id] = current;

    const numParts: string[] = [];
    const substParts: string[] = [];

    if (b.from !== refNode) {
      numParts.push(`\\varphi_${b.from}`);
      substParts.push(fmtNum(pFrom, 3));
    }
    if (b.to !== refNode) {
      numParts.push(numParts.length > 0 ? `- \\varphi_${b.to}` : `-\\varphi_${b.to}`);
      substParts.push(fmtSigned(-pTo, 3, substParts.length === 0));
    }
    if (b.eIdx && b.Eabs > 0) {
      numParts.push(`${b.eDir > 0 ? '+' : '-'} E_${b.eIdx}`);
      substParts.push(fmtSigned(b.E, 2, substParts.length === 0));
    }
    if (b.jIdx && b.Jabs > 0) {
      numParts.push(`${b.jDir > 0 ? '+' : '-'} E'_${b.jIdx}`);
      substParts.push(fmtSigned(b.Eprime, 2, substParts.length === 0));
    }

    branchExpressions[id] = {
      formula: `I_${id} = \\frac{${numParts.join(' ')}}{R_${id}}`,
      subst: `I_${id} = \\frac{${substParts.join(' ')}}{${fmtNum(b.R, 2)}} = ${fmtNum(current, 3)} \\text{ А}`,
    };
  }

  return {
    refNode,
    activeNodes,
    Gmatrix,
    Ivector,
    symbolicEquations,
    numericEquations,
    detMain,
    detNodes: dets,
    potentials,
    branchCurrents,
    branchExpressions,
  };
}

function solvePowerBalance(
  branches: Record<1 | 2 | 3 | 4 | 5 | 6, BranchValues>,
  branchCurrents: Record<1 | 2 | 3 | 4 | 5 | 6, number>
): PowerBalanceSolution {
  // 1. Transformed circuit balance (РГЗ№1.pdf p. 13): sum R_k * I_k^2 = sum I_k * (E_k + E'_k)
  let transformedConsumed = 0;
  let transformedGenerated = 0;
  const tConsParts: string[] = [];
  const tGenParts: string[] = [];

  // 2. Original circuit balance:
  // In branch k with R_k || J_k in series with E_k:
  // Current through resistor R_k (from -> to): I_Rk = I_k - J_k (where J_k is signed from -> to)
  // Voltage rise across J_k in direction of J_k: U_Jk = -jDir * R_k * I_Rk
  // Power delivered by J_k: P_Jk = Jabs * U_Jk = -J_k * R_k * I_Rk
  // Power delivered by E_k: P_Ek = E_k * I_k
  let originalConsumed = 0;
  let originalGeneratedE = 0;
  let originalGeneratedJ = 0;
  const oConsParts: string[] = [];
  const oGenParts: string[] = [];
  const resistorCurrents = {} as Record<1 | 2 | 3 | 4 | 5 | 6, number>;
  const currentSourceVoltages: { branchId: number; jIdx: number; jVal: number; uJ: number; pJ: number }[] = [];

  for (let id = 1 as 1 | 2 | 3 | 4 | 5 | 6; id <= 6; id = (id + 1) as 1 | 2 | 3 | 4 | 5 | 6) {
    const b = branches[id];
    const Ik = branchCurrents[id];
    const IRk = Ik - b.J;
    resistorCurrents[id] = IRk;

    transformedConsumed += b.R * Ik * Ik;
    tConsParts.push(`${fmtNum(b.R, 2)} \\cdot (${fmtNum(Ik, 3)})^2`);

    if (Math.abs(b.Etotal) > 1e-10) {
      transformedGenerated += Ik * b.Etotal;
      tGenParts.push(`(${fmtNum(Ik, 3)}) \\cdot (${fmtNum(b.Etotal, 2)})`);
    }

    originalConsumed += b.R * IRk * IRk;
    oConsParts.push(`${fmtNum(b.R, 2)} \\cdot (${fmtNum(IRk, 3)})^2`);

    if (b.eIdx && b.Eabs > 0) {
      const pE = b.E * Ik;
      originalGeneratedE += pE;
      oGenParts.push(`(${fmtNum(b.E, 2)}) \\cdot (${fmtNum(Ik, 3)})`);
    }

    if (b.jIdx && b.Jabs > 0) {
      // Voltage across current source in its arrow direction
      const uJ = -b.jDir * b.R * IRk;
      const pJ = b.Jabs * uJ;
      originalGeneratedJ += pJ;
      currentSourceVoltages.push({
        branchId: id,
        jIdx: b.jIdx,
        jVal: b.Jabs,
        uJ,
        pJ,
      });
      oGenParts.push(`(${fmtNum(uJ, 3)}) \\cdot ${fmtNum(b.Jabs, 3)}`);
    }
  }

  const originalGenerated = originalGeneratedE + originalGeneratedJ;
  const tDenom = Math.max(Math.abs(transformedConsumed), Math.abs(transformedGenerated), 1e-9);
  const transformedErrorPercent = (Math.abs(transformedConsumed - transformedGenerated) / tDenom) * 100;

  const oDenom = Math.max(Math.abs(originalConsumed), Math.abs(originalGenerated), 1e-9);
  const originalErrorPercent = (Math.abs(originalConsumed - originalGenerated) / oDenom) * 100;

  return {
    transformedConsumed,
    transformedGenerated,
    transformedErrorPercent,
    transformedConsumedLatex: `${tConsParts.join(' + ')} = ${fmtNum(transformedConsumed, 2)} \\text{ Вт}`,
    transformedGeneratedLatex: `${tGenParts.join(' + ')} = ${fmtNum(transformedGenerated, 2)} \\text{ Вт}`,
    originalConsumed,
    originalGenerated,
    originalGeneratedE,
    originalGeneratedJ,
    originalErrorPercent,
    originalConsumedLatex: `${oConsParts.join(' + ')} = ${fmtNum(originalConsumed, 2)} \\text{ Вт}`,
    originalGeneratedLatex: `${oGenParts.join(' + ')} = ${fmtNum(originalGenerated, 2)} \\text{ Вт}`,
    resistorCurrents,
    currentSourceVoltages,
  };
}

function solveMEG(
  branches: Record<1 | 2 | 3 | 4 | 5 | 6, BranchValues>,
  i1Mkt: number
): MEGSolution {
  const b1 = branches[1];
  const u = b1.from;
  const v = b1.to;
  const others = ALL_NODES.filter((n) => n !== u && n !== v) as [NodeId, NodeId];
  const [w1, w2] = others;

  // 1. Open-circuit state (branch 1 broken): solve nodal equations for activeNodes = [u, w1, w2] with phi_v = 0
  const activeOC: [NodeId, NodeId, NodeId] = [u, w1, w2];
  const Goc: [[number, number, number], [number, number, number], [number, number, number]] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const Ioc: [number, number, number] = [0, 0, 0];

  for (let id = 2 as 2 | 3 | 4 | 5 | 6; id <= 6; id = (id + 1) as 2 | 3 | 4 | 5 | 6) {
    const b = branches[id];
    const iFrom = activeOC.indexOf(b.from);
    const iTo = activeOC.indexOf(b.to);
    if (iFrom !== -1) {
      Goc[iFrom][iFrom] += b.G;
      Ioc[iFrom] -= b.Isigma;
    }
    if (iTo !== -1) {
      Goc[iTo][iTo] += b.G;
      Ioc[iTo] += b.Isigma;
    }
    if (iFrom !== -1 && iTo !== -1) {
      Goc[iFrom][iTo] -= b.G;
      Goc[iTo][iFrom] -= b.G;
    }
  }

  const { x: phiOCArr } = solveCramer3(Goc, Ioc);
  const openCircuitPotentials: Record<NodeId, number> = {
    a: 0,
    b: 0,
    c: 0,
    d: 0,
  };
  openCircuitPotentials[u] = phiOCArr[0];
  openCircuitPotentials[w1] = phiOCArr[1];
  openCircuitPotentials[w2] = phiOCArr[2];
  openCircuitPotentials[v] = 0;

  // U_xx (signed in direction of I1: u -> v) = (phi_u_oc - phi_v_oc) + E1_total
  const uXx = openCircuitPotentials[u] - openCircuitPotentials[v] + b1.Etotal;

  // Express U_xx along path u -> w1 -> v
  const edgeUW1 = getBranchBetween(branches, u, w1);
  const edgeW1V = getBranchBetween(branches, w1, v);
  const iUW1_oc = (openCircuitPotentials[edgeUW1.branch.from] - openCircuitPotentials[edgeUW1.branch.to] + edgeUW1.branch.Etotal) / edgeUW1.branch.R;
  const iW1V_oc = (openCircuitPotentials[edgeW1V.branch.from] - openCircuitPotentials[edgeW1V.branch.to] + edgeW1V.branch.Etotal) / edgeW1V.branch.R;

  // Check: phi_u - phi_w1 = edgeUW1.sign * (R * i - Etotal)
  const uPathParts: string[] = [];
  const uSubstParts: string[] = [];

  const addEdgeDrop = (edge: { branch: BranchValues; sign: 1 | -1 }, iOC: number) => {
    const br = edge.branch;
    const isFirst = uPathParts.length === 0;
    uPathParts.push(`${edge.sign > 0 ? (isFirst ? '' : '+ ') : (isFirst ? '-' : '- ')}R_${br.id} I_{${br.id}\\text{хх}}`);
    uSubstParts.push(fmtSigned(edge.sign * br.R * iOC, 3, isFirst));
    if (br.eIdx && br.Eabs > 0) {
      const sgn = (-edge.sign * br.eDir) as 1 | -1;
      uPathParts.push(`${sgn > 0 ? '+ ' : '- '}E_${br.eIdx}`);
      uSubstParts.push(fmtSigned(sgn * br.Eabs, 2, false));
    }
    if (br.jIdx && br.Jabs > 0) {
      const sgn = (-edge.sign * br.jDir) as 1 | -1;
      uPathParts.push(`${sgn > 0 ? '+ ' : '- '}E'_${br.jIdx}`);
      uSubstParts.push(fmtSigned(sgn * br.EprimeAbs, 2, false));
    }
  };

  addEdgeDrop(edgeUW1, iUW1_oc);
  addEdgeDrop(edgeW1V, iW1V_oc);
  if (b1.eIdx && b1.Eabs > 0) {
    uPathParts.push(`${b1.eDir > 0 ? '+ ' : '- '}E_${b1.eIdx}`);
    uSubstParts.push(fmtSigned(b1.E, 2, false));
  }
  if (b1.jIdx && b1.Jabs > 0) {
    uPathParts.push(`${b1.jDir > 0 ? '+ ' : '- '}E'_${b1.jIdx}`);
    uSubstParts.push(fmtSigned(b1.Eprime, 2, false));
  }

  const uXxPathLatex = `U_{\\text{хх}} = ${uPathParts.join(' ')}`;
  const uXxSubstLatex = `U_{\\text{хх}} = ${uSubstParts.join(' ')} = ${fmtNum(uXx, 3)} \\text{ В}`;

  // 2. Input resistance R_вх via Delta-Y on triangle (u, w1, w2)
  const bUW1 = getBranchBetween(branches, u, w1).branch;
  const bUW2 = getBranchBetween(branches, u, w2).branch;
  const bW1W2 = getBranchBetween(branches, w1, w2).branch;
  const bW1V = getBranchBetween(branches, w1, v).branch;
  const bW2V = getBranchBetween(branches, w2, v).branch;

  const deltaSum = bUW1.R + bUW2.R + bW1W2.R;
  const rStarU = (bUW1.R * bUW2.R) / deltaSum;
  const rStarW1 = (bUW1.R * bW1W2.R) / deltaSum;
  const rStarW2 = (bUW2.R * bW1W2.R) / deltaSum;

  const arm1 = rStarW1 + bW1V.R;
  const arm2 = rStarW2 + bW2V.R;
  const parallelVal = (arm1 * arm2) / (arm1 + arm2);
  const rIn = rStarU + parallelVal;

  const deltaY: DeltaYStep = {
    triangleNodes: [u, w1, w2],
    deltaBranchIds: [bUW1.id, bUW2.id, bW1W2.id],
    deltaR: [bUW1.R, bUW2.R, bW1W2.R],
    deltaSum,
    starNames: [`R_${u}`, `R_${w1}`, `R_${w2}`],
    starValues: [rStarU, rStarW1, rStarW2],
    otherTerminal: v,
    otherPairBranches: [
      { starName: `R_${w1}`, starVal: rStarW1, branchId: bW1V.id, branchR: bW1V.R },
      { starName: `R_${w2}`, starVal: rStarW2, branchId: bW2V.id, branchR: bW2V.R },
    ],
    seriesStarName: `R_${u}`,
    seriesStarVal: rStarU,
    parallelVal,
    rIn,
  };

  const i1Meg = uXx / (rIn + b1.R);
  const denom = Math.max(Math.abs(i1Mkt), 1e-6);
  const relDiffPercent = (Math.abs(i1Meg - i1Mkt) / denom) * 100;

  return {
    fromNode: u,
    toNode: v,
    openCircuitPotentials,
    uXx,
    uXxPathLatex,
    uXxSubstLatex,
    deltaY,
    rIn,
    r1: b1.R,
    i1Meg,
    i1Mkt,
    relDiffPercent,
  };
}

function solvePotentialDiagram(
  branches: Record<1 | 2 | 3 | 4 | 5 | 6, BranchValues>,
  branchCurrents: Record<1 | 2 | 3 | 4 | 5 | 6, number>
): PotentialDiagramSolution {
  // Find the two active EMF branches
  const activeBranches = (Object.values(branches) as BranchValues[]).filter((b) => b.eIdx && b.Eabs > 0);
  const startNode: NodeId = 'd';

  // Find a 4-node Hamiltonian cycle starting and ending at 'd' that contains both active EMF branches
  const perms: [NodeId, NodeId, NodeId][] = [
    ['a', 'b', 'c'],
    ['a', 'c', 'b'],
    ['b', 'a', 'c'],
    ['b', 'c', 'a'],
    ['c', 'a', 'b'],
    ['c', 'b', 'a'],
  ];

  let chosenCycle: NodeId[] = ['d', 'a', 'b', 'c', 'd'];
  let chosenBranchIds: (1 | 2 | 3 | 4 | 5 | 6)[] = [];

  for (const p of perms) {
    const cyc: NodeId[] = ['d', p[0], p[1], p[2], 'd'];
    const ids: (1 | 2 | 3 | 4 | 5 | 6)[] = [];
    for (let i = 0; i < 4; i++) {
      ids.push(getBranchBetween(branches, cyc[i], cyc[i + 1]).branch.id);
    }
    const includesAllActive = activeBranches.every((ab) => ids.includes(ab.id));
    if (includesAllActive) {
      chosenCycle = cyc;
      chosenBranchIds = ids;
      break;
    }
  }

  // Walk along chosenCycle starting at d (phi = 0, r = 0)
  const points: PotentialDiagramPoint[] = [
    {
      id: 'pt-0',
      label: startNode,
      rCumulative: 0,
      phi: 0,
      stepType: 'start',
      deltaPhi: 0,
      deltaR: 0,
      formulaLatex: `\\varphi_${startNode} = 0`,
      substLatex: `\\varphi_${startNode} = 0 \\text{ В}`,
    },
  ];

  let curR = 0;
  let curPhi = 0;
  let prevLabel: string = startNode;
  let ptCounter = 1;
  const subPointPool = ['k', 'h', 'p', 'q'];
  let subPoolIdx = 0;

  for (let i = 0; i < 4; i++) {
    const u = chosenCycle[i];
    const v = chosenCycle[i + 1];
    const { branch: b, sign } = getBranchBetween(branches, u, v);
    const Ik = branchCurrents[b.id];
    // Current flowing in walk direction u -> v is: I_walk = sign * Ik
    // Potential change across resistor R in walk direction: deltaPhi_R = -R * I_walk = -sign * R * Ik
    // Potential change across E in walk direction: deltaPhi_E = sign * E
    // Potential change across E' in walk direction: deltaPhi_E' = sign * E'

    const hasE = Boolean(b.eIdx && b.Eabs > 0);
    const hasEprime = Boolean(b.jIdx && b.Jabs > 0);

    type SubElem =
      | { kind: 'resistor' }
      | { kind: 'emf' }
      | { kind: 'emf_prime' };

    const elems: SubElem[] = [];
    // Order along u -> v matching schematic layout:
    // If traversing from -> to (sign === 1):
    //   resistorSide === 'from' => [R, E', E]
    //   resistorSide === 'to'   => [E, E', R]
    // If traversing to -> from (sign === -1): reverse!
    const resistorFirst = (b.resistorSide ?? 'from') === 'from';
    const walkResFirst = sign === 1 ? resistorFirst : !resistorFirst;

    if (walkResFirst) {
      elems.push({ kind: 'resistor' });
      if (hasEprime) elems.push({ kind: 'emf_prime' });
      if (hasE) elems.push({ kind: 'emf' });
    } else {
      if (hasE) elems.push({ kind: 'emf' });
      if (hasEprime) elems.push({ kind: 'emf_prime' });
      elems.push({ kind: 'resistor' });
    }

    elems.forEach((el, idx) => {
      const isLast = idx === elems.length - 1;
      let nextLabel: string;
      if (isLast) {
        nextLabel = v;
      } else if (elems.length === 2) {
        nextLabel = b.midNode || subPointPool[subPoolIdx++];
      } else {
        // 3 elements: 2 intermediate points
        if (idx === 0) {
          nextLabel = walkResFirst ? subPointPool[subPoolIdx++] : (b.midNode || subPointPool[subPoolIdx++]);
        } else {
          nextLabel = walkResFirst ? (b.midNode || subPointPool[subPoolIdx++]) : subPointPool[subPoolIdx++];
        }
      }

      if (el.kind === 'resistor') {
        const dPhi = -sign * b.R * Ik;
        const nextPhi = curPhi + dPhi;
        curR += b.R;
        const opSign = sign === 1 ? '-' : '+';
        points.push({
          id: `pt-${ptCounter++}`,
          label: nextLabel,
          rCumulative: curR,
          phi: nextPhi,
          stepType: 'resistor',
          elementLabel: `R_${b.id}`,
          deltaPhi: dPhi,
          deltaR: b.R,
          formulaLatex: `\\varphi_${nextLabel} = \\varphi_${prevLabel} ${opSign} R_${b.id} I_${b.id}`,
          substLatex: `\\varphi_${nextLabel} = ${fmtNum(curPhi, 2)} ${opSign} ${fmtNum(b.R, 2)} \\cdot (${fmtNum(Ik, 3)}) = ${fmtNum(nextPhi, 2)} \\text{ В}`,
        });
        curPhi = nextPhi;
      } else if (el.kind === 'emf') {
        const dPhi = sign * b.E;
        const nextPhi = curPhi + dPhi;
        const opSign = sign * b.eDir > 0 ? '+' : '-';
        points.push({
          id: `pt-${ptCounter++}`,
          label: nextLabel,
          rCumulative: curR,
          phi: nextPhi,
          stepType: 'emf',
          elementLabel: `E_${b.eIdx}`,
          deltaPhi: dPhi,
          deltaR: 0,
          formulaLatex: `\\varphi_${nextLabel} = \\varphi_${prevLabel} ${opSign} E_${b.eIdx}`,
          substLatex: `\\varphi_${nextLabel} = ${fmtNum(curPhi, 2)} ${opSign} ${fmtNum(b.Eabs, 2)} = ${fmtNum(nextPhi, 2)} \\text{ В}`,
        });
        curPhi = nextPhi;
      } else {
        const dPhi = sign * b.Eprime;
        const nextPhi = curPhi + dPhi;
        const opSign = sign * b.jDir > 0 ? '+' : '-';
        points.push({
          id: `pt-${ptCounter++}`,
          label: nextLabel,
          rCumulative: curR,
          phi: nextPhi,
          stepType: 'emf_prime',
          elementLabel: `E'_${b.jIdx}`,
          deltaPhi: dPhi,
          deltaR: 0,
          formulaLatex: `\\varphi_${nextLabel} = \\varphi_${prevLabel} ${opSign} E'_${b.jIdx}`,
          substLatex: `\\varphi_${nextLabel} = ${fmtNum(curPhi, 2)} ${opSign} ${fmtNum(b.EprimeAbs, 2)} = ${fmtNum(nextPhi, 2)} \\text{ В}`,
        });
        curPhi = nextPhi;
      }

      prevLabel = nextLabel;
    });
  }

  const phis = points.map((p) => p.phi);
  return {
    loopNodes: chosenCycle,
    loopBranchIds: chosenBranchIds,
    startNode,
    points,
    totalResistance: curR,
    minPhi: Math.min(...phis),
    maxPhi: Math.max(...phis),
    closureError: Math.abs(points[points.length - 1].phi),
  };
}

/**
 * Полный детерминированный расчет РГЗ № 1 (все 7 заданий)
 * для любого варианта (1–100) или пользовательских значений параметров.
 */
export function solveRGZ1(variant: VariantRecord): RGZSolution {
  const topology = getCircuitTopology(variant.figure);
  const branches = buildBranchValues(variant, topology.branches);

  const { kirchhoff, loops } = solveKirchhoffAndLoops(branches);
  const mkt = solveMKT(branches, loops);
  const mup = solveMUP(branches);

  const comparison: ComparisonRow[] = ([1, 2, 3, 4, 5, 6] as const).map((id) => {
    const iMkt = mkt.branchCurrents[id];
    const iMup = mup.branchCurrents[id];
    const iResistorOriginal = iMkt - branches[id].J;
    const absDiff = Math.abs(iMkt - iMup);
    const denom = Math.max(Math.abs(iMkt), Math.abs(iMup), 1e-6);
    const relDiffPercent = (absDiff / denom) * 100;
    return {
      branchId: id,
      iMkt,
      iMup,
      iResistorOriginal,
      absDiff,
      relDiffPercent,
    };
  });

  const powerBalance = solvePowerBalance(branches, mkt.branchCurrents);
  const meg = solveMEG(branches, mkt.branchCurrents[1]);
  const potentialDiagram = solvePotentialDiagram(branches, mkt.branchCurrents);

  return {
    variant,
    topology,
    branches,
    kirchhoff,
    mkt,
    mup,
    comparison,
    powerBalance,
    meg,
    potentialDiagram,
  };
}
