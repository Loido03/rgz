/**
 * Electrical Engineering Math & Circuit Analysis Engine (ТОЭ)
 * Supports complex number arithmetic, phasor diagrams, power balance,
 * DC/AC/3-phase analysis, transients, and STO formatting helpers.
 */

export interface Complex {
  re: number;
  im: number;
}

export class ComplexNum {
  static create(re: number, im: number): Complex {
    return { re, im };
  }

  static fromPolar(magnitude: number, angleDeg: number): Complex {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      re: magnitude * Math.cos(rad),
      im: magnitude * Math.sin(rad),
    };
  }

  static add(a: Complex, b: Complex): Complex {
    return { re: a.re + b.re, im: a.im + b.im };
  }

  static sub(a: Complex, b: Complex): Complex {
    return { re: a.re - b.re, im: a.im - b.im };
  }

  static mul(a: Complex, b: Complex): Complex {
    return {
      re: a.re * b.re - a.im * b.im,
      im: a.re * b.im + a.im * b.re,
    };
  }

  static div(a: Complex, b: Complex): Complex {
    const denom = b.re * b.re + b.im * b.im;
    if (denom === 0) throw new Error('Division by zero in complex arithmetic');
    return {
      re: (a.re * b.re + a.im * b.im) / denom,
      im: (a.im * b.re - a.re * b.im) / denom,
    };
  }

  static conj(a: Complex): Complex {
    return { re: a.re, im: -a.im };
  }

  static mag(a: Complex): number {
    return Math.hypot(a.re, a.im);
  }

  static angleDeg(a: Complex): number {
    return (Math.atan2(a.im, a.re) * 180) / Math.PI;
  }

  static formatAlg(a: Complex, precision: number = 2): string {
    const reStr = a.re.toFixed(precision);
    const absIm = Math.abs(a.im).toFixed(precision);
    if (Math.abs(a.im) < 1e-6) return `${reStr}`;
    if (Math.abs(a.re) < 1e-6) {
      return a.im < 0 ? `-j${absIm}` : `j${absIm}`;
    }
    return a.im < 0 ? `${reStr} - j${absIm}` : `${reStr} + j${absIm}`;
  }

  static formatExp(a: Complex, precision: number = 2): string {
    const mag = ComplexNum.mag(a).toFixed(precision);
    const ang = ComplexNum.angleDeg(a).toFixed(1);
    return `${mag} \\cdot e^{j${ang}^\\circ}`;
  }
}

/**
 * Solve a linear system of real equations Ax = b using Gaussian elimination
 */
export function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const matrix: number[][] = A.map((row, i) => [...row, b[i]]);

  for (let i = 0; i < n; i++) {
    // Find pivot
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(matrix[k][i]) > Math.abs(matrix[maxRow][i])) {
        maxRow = k;
      }
    }
    const temp = matrix[i];
    matrix[i] = matrix[maxRow];
    matrix[maxRow] = temp;

    if (Math.abs(matrix[i][i]) < 1e-12) {
      throw new Error('Singular matrix in circuit equation solver');
    }

    for (let k = i + 1; k < n; k++) {
      const factor = matrix[k][i] / matrix[i][i];
      for (let j = i; j <= n; j++) {
        matrix[k][j] -= factor * matrix[i][j];
      }
    }
  }

  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = matrix[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= matrix[i][j] * x[j];
    }
    x[i] = sum / matrix[i][i];
  }

  return x;
}

/**
 * Single-Phase AC RLC Parallel/Series Circuit Analysis
 */
export interface ACSeriesCircuitParams {
  E: number; // EMF amplitude or RMS, V
  psiE_deg: number; // Initial EMF phase, deg
  f: number; // Frequency, Hz
  R: number; // Resistance, Ohm
  L: number; // Inductance, H
  C: number; // Capacitance, F
}

export interface ACSeriesCircuitResult {
  omega: number;
  XL: number;
  XC: number;
  Z: Complex;
  Z_mag: number;
  phi_deg: number;
  I: Complex;
  I_mag: number;
  I_angle: number;
  UR: Complex;
  UL: Complex;
  UC: Complex;
  P: number; // Active power, W
  Q: number; // Reactive power, VAR
  S: number; // Apparent power, VA
  cosPhi: number;
  f0: number; // Resonance frequency, Hz
  powerBalanceError: number; // %
}

export function solveACSeriesCircuit(params: ACSeriesCircuitParams): ACSeriesCircuitResult {
  const { E, psiE_deg, f, R, L, C } = params;
  const omega = 2 * Math.PI * f;
  const XL = omega * L;
  const XC = 1 / (omega * C);
  const X = XL - XC;

  const Z: Complex = { re: R, im: X };
  const Z_mag = ComplexNum.mag(Z);
  const phi_deg = ComplexNum.angleDeg(Z);

  const E_complex = ComplexNum.fromPolar(E, psiE_deg);
  const I = ComplexNum.div(E_complex, Z);
  const I_mag = ComplexNum.mag(I);
  const I_angle = ComplexNum.angleDeg(I);

  // Component voltages
  const ZR: Complex = { re: R, im: 0 };
  const ZL: Complex = { re: 0, im: XL };
  const ZC: Complex = { re: 0, im: -XC };

  const UR = ComplexNum.mul(I, ZR);
  const UL = ComplexNum.mul(I, ZL);
  const UC = ComplexNum.mul(I, ZC);

  // Powers
  const P = I_mag * I_mag * R;
  const Q = I_mag * I_mag * X;
  const S = E * I_mag;
  const cosPhi = Math.cos((phi_deg * Math.PI) / 180);

  // Resonance
  const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));

  // Complex power generated vs consumed
  const S_gen = ComplexNum.mul(E_complex, ComplexNum.conj(I));
  const diff = Math.abs(S_gen.re - P) + Math.abs(S_gen.im - Q);
  const powerBalanceError = (diff / Math.max(1e-6, S)) * 100;

  return {
    omega,
    XL,
    XC,
    Z,
    Z_mag,
    phi_deg,
    I,
    I_mag,
    I_angle,
    UR,
    UL,
    UC,
    P,
    Q,
    S,
    cosPhi,
    f0,
    powerBalanceError,
  };
}

/**
 * Three-phase star circuit with asymmetrical load and neutral wire
 */
export interface ThreePhaseStarParams {
  Ef: number; // Phase EMF (RMS), V
  ZA: Complex; // Impedance phase A, Ohm
  ZB: Complex; // Impedance phase B, Ohm
  ZC: Complex; // Impedance phase C, Ohm
  ZN?: Complex; // Neutral wire impedance, Ohm (default negligible)
}

export interface ThreePhaseStarResult {
  EA: Complex;
  EB: Complex;
  EC: Complex;
  UN: Complex;
  UA: Complex;
  UB: Complex;
  UC: Complex;
  IA: Complex;
  IB: Complex;
  IC: Complex;
  IN: Complex;
  P_total: number;
  Q_total: number;
  S_total: number;
}

export function solveThreePhaseStar(params: ThreePhaseStarParams): ThreePhaseStarResult {
  const { Ef, ZA, ZB, ZC, ZN = { re: 0.1, im: 0 } } = params;

  // Symmetrical EMF source system
  const EA = ComplexNum.fromPolar(Ef, 0);
  const EB = ComplexNum.fromPolar(Ef, -120);
  const EC = ComplexNum.fromPolar(Ef, 120);

  const YA = ComplexNum.div({ re: 1, im: 0 }, ZA);
  const YB = ComplexNum.div({ re: 1, im: 0 }, ZB);
  const YC = ComplexNum.div({ re: 1, im: 0 }, ZC);
  const YN = ComplexNum.div({ re: 1, im: 0 }, ZN);

  // Neutral displacement voltage: U_N = (EA*YA + EB*YB + EC*YC) / (YA + YB + YC + YN)
  const numA = ComplexNum.mul(EA, YA);
  const numB = ComplexNum.mul(EB, YB);
  const numC = ComplexNum.mul(EC, YC);
  const numerator = ComplexNum.add(ComplexNum.add(numA, numB), numC);

  const denominator = ComplexNum.add(
    ComplexNum.add(YA, YB),
    ComplexNum.add(YC, YN)
  );

  const UN = ComplexNum.div(numerator, denominator);

  // Phase voltages on load
  const UA = ComplexNum.sub(EA, UN);
  const UB = ComplexNum.sub(EB, UN);
  const UC = ComplexNum.sub(EC, UN);

  // Phase currents
  const IA = ComplexNum.mul(UA, YA);
  const IB = ComplexNum.mul(UB, YB);
  const IC = ComplexNum.mul(UC, YC);
  const IN = ComplexNum.add(ComplexNum.add(IA, IB), IC);

  // Powers
  const SA = ComplexNum.mul(UA, ComplexNum.conj(IA));
  const SB = ComplexNum.mul(UB, ComplexNum.conj(IB));
  const SC = ComplexNum.mul(UC, ComplexNum.conj(IC));

  const P_total = SA.re + SB.re + SC.re;
  const Q_total = SA.im + SB.im + SC.im;
  const S_total = Math.hypot(P_total, Q_total);

  return {
    EA,
    EB,
    EC,
    UN,
    UA,
    UB,
    UC,
    IA,
    IB,
    IC,
    IN,
    P_total,
    Q_total,
    S_total,
  };
}

/**
 * First-Order Circuit Transient Calculation (e.g. DC step charging RC / RL)
 */
export interface TransientParams {
  type: 'RC' | 'RL';
  E: number; // Source voltage, V
  R: number; // Ohm
  L_or_C: number; // H or F
  tMaxMultiplier?: number; // up to 5*tau
  pointsCount?: number;
}

export interface TransientResult {
  tau: number; // Time constant, seconds
  tMax: number;
  timePoints: number[];
  curve1: { label: string; values: number[]; unit: string }; // e.g. uC(t) or iL(t)
  curve2: { label: string; values: number[]; unit: string }; // e.g. i(t) or uL(t)
}

export function solveFirstOrderTransient(params: TransientParams): TransientResult {
  const { type, E, R, L_or_C, tMaxMultiplier = 5, pointsCount = 50 } = params;
  const tau = type === 'RC' ? R * L_or_C : L_or_C / R;
  const tMax = tau * tMaxMultiplier;

  const timePoints: number[] = [];
  const c1Values: number[] = [];
  const c2Values: number[] = [];

  for (let i = 0; i <= pointsCount; i++) {
    const t = (i / pointsCount) * tMax;
    timePoints.push(t);

    if (type === 'RC') {
      // Charging capacitor: uC(t) = E * (1 - exp(-t/tau)), i(t) = (E/R) * exp(-t/tau)
      const uC = E * (1 - Math.exp(-t / tau));
      const iC = (E / R) * Math.exp(-t / tau);
      c1Values.push(uC);
      c2Values.push(iC);
    } else {
      // Connecting inductor: iL(t) = (E/R) * (1 - exp(-t/tau)), uL(t) = E * exp(-t/tau)
      const iL = (E / R) * (1 - Math.exp(-t / tau));
      const uL = E * Math.exp(-t / tau);
      c1Values.push(iL);
      c2Values.push(uL);
    }
  }

  return {
    tau,
    tMax,
    timePoints,
    curve1: {
      label: type === 'RC' ? 'u_C(t)' : 'i_L(t)',
      values: c1Values,
      unit: type === 'RC' ? 'В' : 'А',
    },
    curve2: {
      label: type === 'RC' ? 'i(t)' : 'u_L(t)',
      values: c2Values,
      unit: type === 'RC' ? 'А' : 'В',
    },
  };
}

/**
 * Standard STO Configuration Defaults according to GOST 7.32 / 2.105
 */
export interface STOConfig {
  university: string;
  department: string;
  discipline: string;
  documentType: string; // "РАСЧЕТНО-ГРАФИЧЕСКОЕ ЗАДАНИЕ"
  marginsMm: {
    left: number; // 30 or 20
    right: number; // 10 or 15
    top: number; // 20
    bottom: number; // 20
  };
  fontFamily: string; // 'Times New Roman' | 'PT Serif'
  fontSizePt: number; // 14
  lineSpacing: number; // 1.5
  paragraphIndentCm: number; // 1.25
  figureCaptionPrefix: string; // "Рисунок"
  tableCaptionPrefix: string; // "Таблица"
  showGostStamp: boolean; // ЕСКД рамка со штампом
  studentName: string;
  studentGroup: string;
  teacherName: string;
  city: string;
  year: number;
}

export const defaultSTOConfig: STOConfig = {
  university: 'МИНИСТЕРСТВО НАУКИ И ВЫСШЕГО ОБРАЗОВАНИЯ РФ',
  department: 'Кафедра теоретических основ электротехники',
  discipline: 'Теоретические основы электротехники',
  documentType: 'РАСЧЕТНО-ГРАФИЧЕСКОЕ ЗАДАНИЕ',
  marginsMm: {
    left: 30,
    right: 10,
    top: 20,
    bottom: 20,
  },
  fontFamily: 'PT Serif',
  fontSizePt: 14,
  lineSpacing: 1.5,
  paragraphIndentCm: 1.25,
  figureCaptionPrefix: 'Рисунок',
  tableCaptionPrefix: 'Таблица',
  showGostStamp: false,
  studentName: 'Иванов И.И.',
  studentGroup: 'ЭТ-21',
  teacherName: 'Петров П.П., доцент',
  city: 'Москва',
  year: new Date().getFullYear(),
};
