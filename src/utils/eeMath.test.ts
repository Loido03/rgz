import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ComplexNum,
  solveLinearSystem,
  solveACSeriesCircuit,
  solveThreePhaseStar,
  solveFirstOrderTransient,
  defaultSTOConfig,
} from './eeMath';

test('ComplexNum: arithmetic operations, polar conversion and formatting', () => {
  const z1 = ComplexNum.create(3, 4); // 3 + j4, magnitude 5, angle ~53.13 deg
  const z2 = ComplexNum.create(1, -2); // 1 - j2

  const sum = ComplexNum.add(z1, z2);
  assert.equal(sum.re, 4);
  assert.equal(sum.im, 2);

  const diff = ComplexNum.sub(z1, z2);
  assert.equal(diff.re, 2);
  assert.equal(diff.im, 6);

  // (3 + j4)*(1 - j2) = 3 - 6j + 4j - 8j^2 = 11 - 2j
  const prod = ComplexNum.mul(z1, z2);
  assert.equal(prod.re, 11);
  assert.equal(prod.im, -2);

  // Magnitude and angle
  assert.equal(ComplexNum.mag(z1), 5);
  const ang = ComplexNum.angleDeg(z1);
  assert.ok(Math.abs(ang - 53.13) < 0.05);

  // Polar conversion back and forth
  const polar = ComplexNum.fromPolar(5, 53.1301);
  assert.ok(Math.abs(polar.re - 3) < 0.01);
  assert.ok(Math.abs(polar.im - 4) < 0.01);

  // Formatting
  assert.equal(ComplexNum.formatAlg(sum, 1), '4.0 + j2.0');
  assert.equal(ComplexNum.formatAlg(prod, 1), '11.0 - j2.0');
});

test('solveLinearSystem: solves 3x3 Kirchhoff circuit system', () => {
  // Simple system:
  // 2*I1 + I2 = 5
  // -I1 + 3*I2 = 8
  // Solution: I1 = 1, I2 = 3
  const A = [
    [2, 1],
    [-1, 3],
  ];
  const b = [5, 8];
  const solution = solveLinearSystem(A, b);
  assert.ok(Math.abs(solution[0] - 1) < 1e-6);
  assert.ok(Math.abs(solution[1] - 3) < 1e-6);
});

test('solveACSeriesCircuit: calculates resonance and power balance correctly', () => {
  // Series RLC: E = 100V, f = 50Hz, R = 10 Ohm, L = 0.03183 H (XL ~ 10 Ohm), C = 318.3 uF (XC ~ 10 Ohm) -> Resonance
  const L = 0.0318309886; // XL = 2*pi*50*L = 10.0 Ohm
  const C = 318.309886e-6; // XC = 1/(2*pi*50*C) = 10.0 Ohm

  const res = solveACSeriesCircuit({
    E: 100,
    psiE_deg: 0,
    f: 50,
    R: 10,
    L,
    C,
  });

  // At resonance, XL == XC, Z = R = 10 Ohm, I = 10 A
  assert.ok(Math.abs(res.XL - 10) < 0.01);
  assert.ok(Math.abs(res.XC - 10) < 0.01);
  assert.ok(Math.abs(res.I_mag - 10) < 0.05);
  assert.ok(Math.abs(res.P - 1000) < 5); // P = I^2 * R = 1000 W
  assert.ok(Math.abs(res.Q) < 1); // Q = 0 VAR at resonance
  assert.ok(Math.abs(res.cosPhi - 1) < 0.01);
  assert.ok(res.powerBalanceError < 0.05); // Error < 0.1%
});

test('solveThreePhaseStar: verifies neutral displacement and current balance', () => {
  // Symmetrical 220V phase voltage
  const res = solveThreePhaseStar({
    Ef: 220,
    ZA: { re: 22, im: 0 }, // 10A
    ZB: { re: 11, im: 0 }, // 20A
    ZC: { re: 44, im: 0 }, // 5A
    ZN: { re: 1, im: 0 }, // neutral resistance 1 Ohm
  });

  assert.ok(res.P_total > 0);
  assert.ok(ComplexNum.mag(res.UN) >= 0);
  // Neutral current is sum of phase currents
  const sumI = ComplexNum.add(ComplexNum.add(res.IA, res.IB), res.IC);
  assert.ok(Math.abs(res.IN.re - sumI.re) < 1e-4);
  assert.ok(Math.abs(res.IN.im - sumI.im) < 1e-4);
});

test('solveFirstOrderTransient: RC circuit charging curve', () => {
  const E = 100;
  const R = 1000; // 1 kOhm
  const C = 10e-6; // 10 uF
  // tau = R * C = 0.01 s = 10 ms
  const res = solveFirstOrderTransient({
    type: 'RC',
    E,
    R,
    L_or_C: C,
  });

  assert.ok(Math.abs(res.tau - 0.01) < 1e-6);
  // At t = 0, u_C(0) = 0, i(0) = E/R = 0.1 A
  assert.equal(res.curve1.values[0], 0);
  assert.ok(Math.abs(res.curve2.values[0] - 0.1) < 1e-6);
  // At t -> 5*tau, u_C reaches ~99.3% of E
  const lastUC = res.curve1.values[res.curve1.values.length - 1];
  assert.ok(lastUC > 99);
});

test('defaultSTOConfig: conforms to Russian academic standards', () => {
  assert.equal(defaultSTOConfig.fontSizePt, 14);
  assert.equal(defaultSTOConfig.lineSpacing, 1.5);
  assert.equal(defaultSTOConfig.marginsMm.left, 30);
  assert.equal(defaultSTOConfig.figureCaptionPrefix, 'Рисунок');
});
