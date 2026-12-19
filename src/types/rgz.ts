export type NodeId = 'a' | 'b' | 'c' | 'd';

export interface VariantRecord {
  variant: number; // 1..100
  figure: number;  // 1..20 (номер рисунка схемы)
  R1: number;
  R2: number;
  R3: number;
  R4: number;
  R5: number;
  R6: number;
  E1: number | null;
  E2: number | null;
  E3: number | null;
  J1: number | null; // Iи1
  J2: number | null; // Iи2
  J3: number | null; // Iи3
}

export interface TitlePageMeta {
  ministry: string;
  institutionTypeLine1: string;
  institutionTypeLine2: string;
  universityLine1: string;
  universityLine2: string;
  institute: string;
  department: string;
  workType: string;
  discipline: string;
  topicPrefix: string;
  teacher: string;
  studentGroup: string;
  studentName: string;
  city: string;
  year: string;
}

export const DEFAULT_TITLE_META: TitlePageMeta = {
  ministry: 'МИНИСТЕРСТВО НАУКИ И ВЫСШЕГО ОБРАЗОВАНИЯ РОССИЙСКОЙ ФЕДЕРАЦИИ',
  institutionTypeLine1: 'Федеральное государственное бюджетное образовательное учреждение',
  institutionTypeLine2: 'высшего образования',
  universityLine1: '«Сибирский государственный университет науки и технологий',
  universityLine2: 'имени академика М.Ф. Решетнева»',
  institute: 'Институт информатики и телекоммуникаций',
  department: 'Кафедра электронной техники',
  workType: 'РАСЧЕТНО-ГРАФИЧЕСКОЕ ЗАДАНИЕ (РАБОТА)',
  discipline: 'по дисциплине «Электротехника»',
  topicPrefix: 'Линейные цепи постоянного тока.',
  teacher: 'Сидоров В.Г.',
  studentGroup: 'БИА25-02',
  studentName: 'Снегирев Л.В.',
  city: 'Красноярск',
  year: '2026',
};

export interface Point2D {
  x: number;
  y: number;
}

export interface BranchSpec {
  id: 1 | 2 | 3 | 4 | 5 | 6;
  from: NodeId;
  to: NodeId;
  /** Optional index of EMF (1, 2, or 3) present in this branch */
  eIdx?: 1 | 2 | 3;
  /** +1 if EMF arrow points from -> to, -1 if to -> from */
  eDir?: 1 | -1;
  /** Optional index of Current Source (1, 2, or 3) in parallel with R_id */
  jIdx?: 1 | 2 | 3;
  /** +1 if Iи arrow points from -> to, -1 if to -> from */
  jDir?: 1 | -1;
  /** Internal node name between (R||Iи) and E, e.g., 'm' or 'n' */
  midNode?: string;
  /** Which side of midNode has (R || Iи): 'from' means from--(R||J)--mid--(E)--to; 'to' means from--(E)--mid--(R||J)--to */
  resistorSide?: 'from' | 'to';
  /** Waypoints for drawing the branch cleanly in SVG (intermediate elbows between from and to) */
  waypoints?: Point2D[];
  /** Side offset for parallel current source loop (+1 or -1 perpendicular to branch) */
  jLoopSide?: 1 | -1;
  /** Label offset override for clean non-overlapping SVG typography */
  labelSide?: 1 | -1;
}

export interface CircuitTopology {
  figure: number;
  /** Base geometry type for schematic description */
  layoutType: 'rect_bridge' | 'diamond_outer' | 'triangle_star';
  /** Coordinates of the 4 principal nodes in 500x340 SVG viewBox */
  nodes: Record<NodeId, Point2D>;
  /** Label offset directions for nodes */
  nodeLabelOffset: Record<NodeId, Point2D>;
  /** All 6 branches (id 1..6 corresponding to R1..R6) */
  branches: [BranchSpec, BranchSpec, BranchSpec, BranchSpec, BranchSpec, BranchSpec];
  /** Optional note if source booklet had a known misprint (e.g., Fig 7) */
  note?: string;
}

export interface BranchValues {
  id: 1 | 2 | 3 | 4 | 5 | 6;
  from: NodeId;
  to: NodeId;
  R: number;
  G: number; // 1/R
  E: number; // signed in direction from->to (0 if none)
  Eabs: number;
  eDir: 1 | -1;
  eIdx?: 1 | 2 | 3;
  J: number; // signed in direction from->to (0 if none)
  Jabs: number;
  jDir: 1 | -1;
  jIdx?: 1 | 2 | 3;
  /** Equivalent EMF E'_k = R_k * Iи_k (signed in direction from->to) */
  Eprime: number;
  EprimeAbs: number;
  /** Total equivalent EMF in transformed circuit: E_eq = E + E' (signed from->to) */
  Etotal: number;
  /** Equivalent current source for MUP: I_sigma = J + E / R (signed from->to) */
  Isigma: number;
  midNode?: string;
  resistorSide?: 'from' | 'to';
}

export interface FundamentalLoop {
  index: 1 | 2 | 3;
  roman: 'I' | 'II' | 'III';
  chordBranchId: 1 | 2 | 3 | 4 | 5 | 6;
  /** Ordered sequence of directed branches forming this loop */
  steps: { branchId: 1 | 2 | 3 | 4 | 5 | 6; sign: 1 | -1 }[];
  /** Ordered cycle of nodes for visualization */
  nodes: NodeId[];
}

export interface MKTSolution {
  loops: [FundamentalLoop, FundamentalLoop, FundamentalLoop];
  /** 3x3 resistance matrix R_ij */
  Rmatrix: [[number, number, number], [number, number, number], [number, number, number]];
  /** RHS contour EMFs [E_11, E_22, E_33] */
  Evector: [number, number, number];
  /** Symbolic equations for Task 2 */
  symbolicEquations: string[];
  /** Numeric equations for Task 2 */
  numericEquations: string[];
  detMain: number;
  det1: number;
  det2: number;
  det3: number;
  meshCurrents: [number, number, number]; // I_11, I_22, I_33
  /** Branch currents I_1..I_6 (external/transformed circuit currents) */
  branchCurrents: Record<1 | 2 | 3 | 4 | 5 | 6, number>;
  /** Symbolic expressions for I_k in terms of I_11, I_22, I_33 */
  branchExpressions: Record<1 | 2 | 3 | 4 | 5 | 6, string>;
}

export interface MUPSolution {
  refNode: NodeId;
  activeNodes: [NodeId, NodeId, NodeId];
  /** 3x3 conductance matrix G_ij */
  Gmatrix: [[number, number, number], [number, number, number], [number, number, number]];
  /** RHS nodal currents [I_n1, I_n2, I_n3] */
  Ivector: [number, number, number];
  symbolicEquations: string[];
  numericEquations: string[];
  detMain: number;
  detNodes: [number, number, number];
  /** Node potentials phi_a, phi_b, phi_c, phi_d (refNode = 0) */
  potentials: Record<NodeId, number>;
  /** Branch currents I_1..I_6 computed via Ohm's law from potentials */
  branchCurrents: Record<1 | 2 | 3 | 4 | 5 | 6, number>;
  /** Symbolic expressions for I_k via potentials */
  branchExpressions: Record<1 | 2 | 3 | 4 | 5 | 6, { formula: string; subst: string }>;
}

export interface ComparisonRow {
  branchId: 1 | 2 | 3 | 4 | 5 | 6;
  iMkt: number;
  iMup: number;
  iResistorOriginal: number;
  absDiff: number;
  relDiffPercent: number;
}

export interface PowerBalanceSolution {
  /** Transformed circuit (following РГЗ№1.pdf p. 13) */
  transformedConsumed: number;
  transformedGenerated: number;
  transformedErrorPercent: number;
  transformedConsumedLatex: string;
  transformedGeneratedLatex: string;
  /** Exact original circuit balance (R_k * I_Rk^2 vs sum E_k*I_k + sum U_Jk*J_k) */
  originalConsumed: number;
  originalGenerated: number;
  originalGeneratedE: number;
  originalGeneratedJ: number;
  originalErrorPercent: number;
  originalConsumedLatex: string;
  originalGeneratedLatex: string;
  resistorCurrents: Record<1 | 2 | 3 | 4 | 5 | 6, number>;
  currentSourceVoltages: { branchId: number; jIdx: number; jVal: number; uJ: number; pJ: number }[];
}

export interface DeltaYStep {
  triangleNodes: [NodeId, NodeId, NodeId];
  deltaBranchIds: [number, number, number];
  deltaR: [number, number, number];
  deltaSum: number;
  starNames: [string, string, string];
  starValues: [number, number, number];
  /** Remaining 2 branches connected to the other terminal */
  otherTerminal: NodeId;
  otherPairBranches: [
    { starName: string; starVal: number; branchId: number; branchR: number },
    { starName: string; starVal: number; branchId: number; branchR: number }
  ];
  seriesStarName: string;
  seriesStarVal: number;
  parallelVal: number;
  rIn: number;
}

export interface MEGSolution {
  /** Nodes of branch 1: from -> to */
  fromNode: NodeId;
  toNode: NodeId;
  /** Open-circuit node potentials when branch 1 is disconnected (R1 removed) */
  openCircuitPotentials: Record<NodeId, number>;
  /** Open-circuit voltage U_xx = phi_from_oc - phi_to_oc + E1_total (signed in direction of I1) */
  uXx: number;
  /** Path used to compute U_xx */
  uXxPathLatex: string;
  uXxSubstLatex: string;
  /** Input resistance R_вх via Delta-Y transformation */
  deltaY: DeltaYStep;
  rIn: number;
  r1: number;
  /** Computed current I1 = U_xx / (R_вх + R1) */
  i1Meg: number;
  i1Mkt: number;
  relDiffPercent: number;
}

export interface PotentialDiagramPoint {
  id: string;
  label: string;
  rCumulative: number;
  phi: number;
  stepType: 'start' | 'resistor' | 'emf' | 'emf_prime';
  elementLabel?: string;
  deltaPhi: number;
  deltaR: number;
  formulaLatex: string;
  substLatex: string;
}

export interface PotentialDiagramSolution {
  /** Nodes along the closed loop containing both EMFs */
  loopNodes: NodeId[];
  loopBranchIds: (1 | 2 | 3 | 4 | 5 | 6)[];
  startNode: NodeId;
  points: PotentialDiagramPoint[];
  totalResistance: number;
  minPhi: number;
  maxPhi: number;
  closureError: number;
}

export interface KirchhoffSolution {
  nodesCount: number;    // q = 4
  branchesCount: number; // p = 6
  kclCount: number;      // q - 1 = 3
  kvlCount: number;      // p - q + 1 = 3
  treeBranchIds: [number, number, number];
  chordBranchIds: [number, number, number];
  kclNodes: [NodeId, NodeId, NodeId];
  kclEquationsLatex: string[];
  kvlEquationsLatex: string[];
}

export interface RGZSolution {
  variant: VariantRecord;
  topology: CircuitTopology;
  branches: Record<1 | 2 | 3 | 4 | 5 | 6, BranchValues>;
  kirchhoff: KirchhoffSolution;
  mkt: MKTSolution;
  mup: MUPSolution;
  comparison: ComparisonRow[];
  powerBalance: PowerBalanceSolution;
  meg: MEGSolution;
  potentialDiagram: PotentialDiagramSolution;
}
