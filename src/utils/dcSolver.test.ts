import test from 'node:test';
import assert from 'node:assert/strict';
import { VARIANTS_DATA } from '../data/variantsData';
import { CIRCUIT_TOPOLOGIES } from '../data/circuitTopologies';
import { solveRGZ1 } from './dcSolver';

test('All 100 variants from ТАБЛ1 are loaded with valid figures 1..20', () => {
  assert.equal(VARIANTS_DATA.length, 100);
  for (let i = 0; i < 100; i++) {
    const v = VARIANTS_DATA[i];
    assert.equal(v.variant, i + 1);
    assert.ok(v.figure >= 1 && v.figure <= 20, `Invalid figure ${v.figure} for variant ${v.variant}`);
    assert.ok(CIRCUIT_TOPOLOGIES[v.figure], `Missing topology for figure ${v.figure}`);
  }
});

test('All 20 circuit topologies are valid K4 graphs on nodes {a, b, c, d}', () => {
  const expectedPairs = ['a-b', 'a-c', 'a-d', 'b-c', 'b-d', 'c-d'];
  for (let fig = 1; fig <= 20; fig++) {
    const topo = CIRCUIT_TOPOLOGIES[fig];
    assert.ok(topo, `Missing topology for Fig ${fig}`);
    assert.equal(topo.branches.length, 6);
    const pairs = topo.branches
      .map((b) => [b.from, b.to].sort().join('-'))
      .sort();
    assert.deepEqual(pairs, expectedPairs, `Figure ${fig} is not a complete K4 graph`);
  }
});

test('Exact mathematical verification across ALL 100 variants (МКТ == МУП == МЭГ, Power Balance, Potential Closure)', () => {
  for (const variant of VARIANTS_DATA) {
    const sol = solveRGZ1(variant);

    // 1. MKT vs MUP exact agreement for all 6 branches
    for (const row of sol.comparison) {
      assert.ok(Number.isFinite(row.iMkt), `Variant ${variant.variant} branch ${row.branchId} MKT NaN`);
      assert.ok(Number.isFinite(row.iMup), `Variant ${variant.variant} branch ${row.branchId} MUP NaN`);
      assert.ok(
        row.absDiff < 1e-8,
        `Variant ${variant.variant} (Fig ${variant.figure}) branch ${row.branchId}: MKT (${row.iMkt}) != MUP (${row.iMup})`
      );
    }

    // 2. KCL verified at all 4 nodes a, b, c, d for external currents I_1..I_6
    for (const node of ['a', 'b', 'c', 'd'] as const) {
      let sum = 0;
      for (const id of [1, 2, 3, 4, 5, 6] as const) {
        const b = sol.branches[id];
        const I = sol.mkt.branchCurrents[id];
        if (b.to === node) sum += I;
        if (b.from === node) sum -= I;
      }
      assert.ok(
        Math.abs(sum) < 1e-8,
        `Variant ${variant.variant} KCL failed at node ${node}: sum = ${sum}`
      );
    }

    // 3. Power balance verified in BOTH original and transformed circuits
    assert.ok(
      sol.powerBalance.originalErrorPercent < 1e-6,
      `Variant ${variant.variant} original power balance error: ${sol.powerBalance.originalErrorPercent}%`
    );
    assert.ok(
      sol.powerBalance.transformedErrorPercent < 1e-6,
      `Variant ${variant.variant} transformed power balance error: ${sol.powerBalance.transformedErrorPercent}%`
    );

    // 4. MEG (Thevenin) I1 matches MKT I1
    assert.ok(
      Math.abs(sol.meg.i1Meg - sol.meg.i1Mkt) < 1e-8,
      `Variant ${variant.variant} (Fig ${variant.figure}) MEG I1 (${sol.meg.i1Meg}) != MKT I1 (${sol.meg.i1Mkt})`
    );
    assert.ok(sol.meg.rIn > 0, `Variant ${variant.variant} invalid R_in = ${sol.meg.rIn}`);

    // 5. Potential diagram loop includes both EMFs and closes to 0 V
    const activeCount = sol.potentialDiagram.points.filter((p) => p.stepType === 'emf').length;
    assert.equal(
      activeCount,
      2,
      `Variant ${variant.variant} (Fig ${variant.figure}) potential diagram must include both EMFs, found ${activeCount}`
    );
    assert.ok(
      sol.potentialDiagram.closureError < 1e-8,
      `Variant ${variant.variant} potential diagram failed to close: ${sol.potentialDiagram.closureError} V`
    );
  }
});
