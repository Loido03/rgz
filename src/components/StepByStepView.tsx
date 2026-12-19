import React, { useState } from 'react';
import { RGZSolution } from '../types/rgz';
import { fmtNum } from '../utils/dcSolver';
import { MathTex } from './MathTex';
import { ChevronDown, ChevronUp, Loader2, HelpCircle } from 'lucide-react';

interface StepByStepViewProps {
  solution: RGZSolution;
}

function matrixToLatex(m: number[][], decimals = 2): string {
  const rows = m.map((r) => r.map((v) => fmtNum(v, decimals)).join(' & '));
  return `\\begin{vmatrix} ${rows.join(' \\\\ ')} \\end{vmatrix}`;
}

function replaceCol(m: number[][], col: number, vec: number[]): number[][] {
  return m.map((row, r) => row.map((v, c) => (c === col ? vec[r] : v)));
}

export const StepByStepView: React.FC<StepByStepViewProps> = ({ solution }) => {
  const { variant, branches, kirchhoff, mkt, mup, comparison, powerBalance, meg, potentialDiagram } = solution;

  const [aiExplanations, setAiExplanations] = useState<Record<string, string>>({});
  const [openExplain, setOpenExplain] = useState<Record<string, boolean>>({});
  const [loadingExplain, setLoadingExplain] = useState<Record<string, boolean>>({});

  const handleToggleExplain = async (key: string, formulaLatex: string, context: string, fallback: string) => {
    if (openExplain[key]) {
      setOpenExplain((prev) => ({ ...prev, [key]: false }));
      return;
    }
    setOpenExplain((prev) => ({ ...prev, [key]: true }));
    if (aiExplanations[key]) return;

    setLoadingExplain((prev) => ({ ...prev, [key]: true }));
    try {
      const res = await fetch('/api/explain-formula', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formulaLatex, context }),
      });
      const data = await res.json();
      setAiExplanations((prev) => ({ ...prev, [key]: data.explanation || fallback }));
    } catch {
      setAiExplanations((prev) => ({ ...prev, [key]: fallback }));
    } finally {
      setLoadingExplain((prev) => ({ ...prev, [key]: false }));
    }
  };

  const renderExplainBox = (key: string, formulaLatex: string, context: string, fallback: string) => (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => handleToggleExplain(key, formulaLatex, context, fallback)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-900 cursor-pointer transition-colors"
      >
        <HelpCircle className="w-3.5 h-3.5" />
        <span>Методическое пояснение</span>
        {openExplain[key] ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>
      {openExplain[key] && (
        <div className="mt-2 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed">
          {loadingExplain[key] ? (
            <div className="flex items-center gap-2 text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-blue-700" />
              <span>Подготовка пояснения...</span>
            </div>
          ) : (
            <div className="whitespace-pre-line">{aiExplanations[key] || fallback}</div>
          )}
        </div>
      )}
    </div>
  );

  const activeBranches = ([1, 2, 3, 4, 5, 6] as const).filter(
    (id) => branches[id].eIdx || branches[id].jIdx
  );

  const mktMainDetLatex = matrixToLatex(mkt.Rmatrix, 2);
  const mupMainDetLatex = matrixToLatex(mup.Gmatrix, 4);

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Пошаговое решение РГЗ № 1 — Вариант № {variant.variant}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Схема рис. {variant.figure} · Все 7 обязательных пунктов задания с промежуточными определителями и проверкой баланса
          </p>
        </div>
      </div>

      {/* TASK 1: Kirchhoff */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-2">
          1. Система уравнений по законам Кирхгофа
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed mb-4">
          Цепь содержит <strong className="text-slate-900 font-mono">q = {kirchhoff.nodesCount}</strong> узла (<em>a, b, c, d</em>) и{' '}
          <strong className="text-slate-900 font-mono">p = {kirchhoff.branchesCount}</strong> ветвей.
          По первому закону Кирхгофа составляется <strong className="text-slate-900 font-mono">q − 1 = {kirchhoff.kclCount}</strong> независимых уравнения (опорный узел — <em>d</em>).
          По второму закону Кирхгофа составляется <strong className="text-slate-900 font-mono">p − q + 1 = {kirchhoff.kvlCount}</strong> уравнения для независимых контуров (ветви дерева:{' '}
          {kirchhoff.treeBranchIds.map((id) => `R${id}`).join(', ')}; хорды: {kirchhoff.chordBranchIds.map((id) => `R${id}`).join(', ')}).
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80">
            <div className="text-xs font-semibold text-slate-500 mb-2.5">Первый закон Кирхгофа (для узлов a, b, c)</div>
            <div className="space-y-2 overflow-x-auto">
              {kirchhoff.kclEquationsLatex.map((eq, i) => (
                <div key={i} className="text-sm text-slate-900">
                  <MathTex latex={eq} />
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80">
            <div className="text-xs font-semibold text-slate-500 mb-2.5">Второй закон Кирхгофа (независимые контуры I, II, III)</div>
            <div className="space-y-2 overflow-x-auto">
              {kirchhoff.kvlEquationsLatex.map((eq, i) => (
                <div key={i} className="text-sm text-slate-900">
                  <MathTex latex={eq} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {renderExplainBox(
          'task1',
          kirchhoff.kclEquationsLatex.join('; '),
          'Законы Кирхгофа для 4-узловой цепи с 6 ветвями',
          'Первый закон Кирхгофа выражает закон сохранения заряда: алгебраическая сумма токов, сходящихся в каждом узле, равна нулю. Второй закон Кирхгофа выражает закон сохранения энергии: алгебраическая сумма падений напряжений на сопротивлениях замкнутого контура равна алгебраической сумме ЭДС в этом контуре.'
        )}
      </section>

      {/* TASK 2: MKT */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-2">
          2. Расчет токов в ветвях методом контурных токов (МКТ)
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed mb-4">
          Заменяем параллельные источники тока эквивалентными источниками ЭДС{' '}
          <MathTex latex="E'_k = R_k \cdot I_{\text{и}k}" /> и записываем систему из трех уравнений для контурных токов{' '}
          <MathTex latex="I_{11}, I_{22}, I_{33}" />.
        </p>

        {/* Source transformations */}
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 mb-4">
          <div className="text-xs font-semibold text-slate-500 mb-2">Преобразование источников тока в эквивалентные ЭДС</div>
          <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
            {activeBranches.map((id) => {
              const b = branches[id];
              if (!b.jIdx) return null;
              return (
                <MathTex
                  key={id}
                  latex={`E'_{${b.jIdx}} = R_${id} \\cdot I_{\\text{и}${b.jIdx}} = ${fmtNum(b.R, 2)} \\cdot ${fmtNum(b.Jabs, 3)} = ${fmtNum(b.EprimeAbs, 2)} \\text{ В}`}
                />
              );
            })}
          </div>
        </div>

        {/* Symbolic and Numeric MKT System */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 overflow-x-auto">
            <div className="text-xs font-semibold text-slate-500 mb-2">Система уравнений в общем виде</div>
            <div className="space-y-2 text-sm">
              {mkt.symbolicEquations.map((eq, i) => (
                <div key={i}><MathTex latex={eq} /></div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 overflow-x-auto">
            <div className="text-xs font-semibold text-slate-500 mb-2">После подстановки числовых значений</div>
            <div className="space-y-2 text-sm">
              {mkt.numericEquations.map((eq, i) => (
                <div key={i}><MathTex latex={eq} /></div>
              ))}
            </div>
          </div>
        </div>

        {/* Cramer's Determinants */}
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 mb-4 space-y-3 overflow-x-auto">
          <div className="text-xs font-semibold text-slate-500">Решение системы методом определителей (правило Крамера)</div>
          <div className="text-sm">
            <MathTex latex={`\\Delta = ${mktMainDetLatex} = ${fmtNum(mkt.detMain, 2)}`} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            {[0, 1, 2].map((idx) => {
              const detVal = idx === 0 ? mkt.det1 : idx === 1 ? mkt.det2 : mkt.det3;
              const detMat = matrixToLatex(replaceCol(mkt.Rmatrix, idx, mkt.Evector), 2);
              return (
                <div key={idx} className="p-3 bg-white rounded-lg border border-slate-200 text-xs overflow-x-auto">
                  <MathTex
                    latex={`I_{${idx + 1}${idx + 1}} = \\frac{\\Delta_${idx + 1}}{\\Delta} = \\frac{${detMat}}{${fmtNum(mkt.detMain, 2)}} = \\frac{${fmtNum(detVal, 2)}}{${fmtNum(mkt.detMain, 2)}} = ${fmtNum(mkt.meshCurrents[idx], 3)} \\text{ А}`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Recovered branch currents */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {([1, 2, 3, 4, 5, 6] as const).map((id) => (
            <div key={id} className="p-3 rounded-lg bg-white border border-slate-200 flex items-center justify-between text-sm">
              <MathTex latex={`I_${id} = ${mkt.branchExpressions[id]}`} />
              <span className="font-mono tabular-nums font-semibold text-blue-700">
                {fmtNum(mkt.branchCurrents[id], 3)} А
              </span>
            </div>
          ))}
        </div>

        {renderExplainBox(
          'task2',
          mkt.symbolicEquations.join('; '),
          'Метод контурных токов и определители Крамера',
          'При согласованном обходе контуров собственные сопротивления контуров на главной диагонали матрицы положительны, а общие сопротивления смежных ветвей входят со знаком минус. Токи в ветвях находятся как алгебраическая сумма проходящих через ветвь контурных токов.'
        )}
      </section>

      {/* TASK 3: MUP */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-2">
          3. Расчет токов в ветвях методом узловых потенциалов (МУП)
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed mb-4">
          Принимаем потенциал опорного узла <MathTex latex={`\\varphi_${mup.refNode} = 0 \\text{ В}`} />.
          Вычисляем проводимости ветвей <MathTex latex="g_k = 1 / R_k" /> и эквивалентные узловые токи{' '}
          <MathTex latex="I_{\Sigma k} = I_{\text{и}k} + E_k / R_k" />.
        </p>

        {/* Conductances */}
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 mb-4">
          <div className="text-xs font-semibold text-slate-500 mb-2">Проводимости ветвей (См)</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
            {([1, 2, 3, 4, 5, 6] as const).map((id) => (
              <div key={id} className="p-2 bg-white rounded border border-slate-200 font-mono tabular-nums text-slate-800">
                g<sub>{id}</sub> = {fmtNum(branches[id].G, 4)}
              </div>
            ))}
          </div>
        </div>

        {/* Symbolic & Numeric MUP System */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 overflow-x-auto">
            <div className="text-xs font-semibold text-slate-500 mb-2">Уравнения узловых потенциалов</div>
            <div className="space-y-2 text-sm">
              {mup.symbolicEquations.map((eq, i) => (
                <div key={i}><MathTex latex={eq} /></div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 overflow-x-auto">
            <div className="text-xs font-semibold text-slate-500 mb-2">Числовая система уравнений</div>
            <div className="space-y-2 text-sm">
              {mup.numericEquations.map((eq, i) => (
                <div key={i}><MathTex latex={eq} /></div>
              ))}
            </div>
          </div>
        </div>

        {/* Determinants & Potentials */}
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 mb-4 space-y-3 overflow-x-auto">
          <div className="text-xs font-semibold text-slate-500">Узловые потенциалы (правило Крамера)</div>
          <div className="text-sm">
            <MathTex latex={`\\Delta_g = ${mupMainDetLatex} = ${fmtNum(mup.detMain, 6)}`} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {(['a', 'b', 'c', 'd'] as const).map((nid, idx) => (
              <div key={nid} className="p-3 bg-white rounded-lg border border-slate-200 flex items-center justify-between text-sm">
                <MathTex latex={`\\varphi_${nid}`} />
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {nid === 'd' ? '0 В (опорн.)' : `${fmtNum(mup.potentials[nid], 3)} В`}
                </span>
                {idx < 3 && <span className="sr-only">{mup.detNodes[idx]}</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Ohm's law for branches */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {([1, 2, 3, 4, 5, 6] as const).map((id) => (
            <div key={id} className="p-3 rounded-lg bg-white border border-slate-200 text-xs overflow-x-auto">
              <MathTex latex={`${mup.branchExpressions[id].formula} = ${mup.branchExpressions[id].subst.replace(`I_${id} = `, '')}`} />
            </div>
          ))}
        </div>
      </section>

      {/* TASK 4: Comparison Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-3">
          4. Сравнительная таблица токов (МКТ и МУП)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-300 text-left text-xs text-slate-600 bg-slate-50">
                <th className="py-2.5 px-3 font-semibold">Ветвь</th>
                <th className="py-2.5 px-3 font-semibold">Узлы (напр.)</th>
                <th className="py-2.5 px-3 font-semibold text-right">I (МКТ), А</th>
                <th className="py-2.5 px-3 font-semibold text-right">I (МУП), А</th>
                <th className="py-2.5 px-3 font-semibold text-right">Ток в R<sub>k</sub> (исх.), А</th>
                <th className="py-2.5 px-3 font-semibold text-right">Расхождение, %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
              {comparison.map((row) => {
                const b = branches[row.branchId];
                return (
                  <tr key={row.branchId} className="hover:bg-slate-50/70">
                    <td className="py-2 px-3 font-serif font-semibold text-slate-900">
                      Ветвь {row.branchId} (<i>R</i><sub>{row.branchId}</sub> = {fmtNum(b.R, 2)} Ом)
                    </td>
                    <td className="py-2 px-3 font-serif italic text-slate-600">
                      {b.from} → {b.to}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-900">{fmtNum(row.iMkt, 3)}</td>
                    <td className="py-2 px-3 text-right text-slate-900">{fmtNum(row.iMup, 3)}</td>
                    <td className="py-2 px-3 text-right text-slate-700">{fmtNum(row.iResistorOriginal, 3)}</td>
                    <td className="py-2 px-3 text-right text-emerald-700 font-semibold">
                      {fmtNum(row.relDiffPercent, 4)} %
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* TASK 5: Power Balance */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-2">
          5. Баланс мощностей в исходной схеме
        </h3>
        <p className="text-sm text-slate-600 mb-4 leading-relaxed">
          Проверяем равенство суммарной мощности, генерируемой источниками ЭДС и источниками тока, и суммарной мощности, рассеиваемой на резисторах исходной цепи (а также контрольную проверку в преобразованной схеме с эквивалентными ЭДС).
        </p>

        <div className="space-y-3">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 overflow-x-auto space-y-2 text-sm">
            <div className="text-xs font-semibold text-slate-500">Исходная схема (с учетом токов в резисторах I<sub>Rk</sub> и напряжения на источнике тока)</div>
            <div>
              <MathTex latex={`P_{\\text{потр}} = \\sum_{k=1}^{6} R_k I_{Rk}^2 = ${powerBalance.originalConsumedLatex}`} />
            </div>
            {powerBalance.currentSourceVoltages.map((cs) => (
              <div key={cs.branchId} className="text-xs text-slate-700">
                <MathTex
                  latex={`U_{I_{\\text{и}${cs.jIdx}}} = ${fmtNum(cs.uJ, 3)} \\text{ В}, \\quad P_{I_{\\text{и}${cs.jIdx}}} = U_{I_{\\text{и}${cs.jIdx}}} \\cdot I_{\\text{и}${cs.jIdx}} = ${fmtNum(cs.pJ, 2)} \\text{ Вт}`}
                />
              </div>
            ))}
            <div>
              <MathTex latex={`P_{\\text{ист}} = \\sum E_k I_k + \\sum U_{I_{\\text{и}k}} I_{\\text{и}k} = ${powerBalance.originalGeneratedLatex}`} />
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 overflow-x-auto space-y-2 text-sm">
            <div className="text-xs font-semibold text-slate-500">Контроль по преобразованной схеме (методика РГЗ № 1, стр. 13)</div>
            <div>
              <MathTex latex={`P'_{\\text{потр}} = \\sum_{k=1}^{6} R_k I_k^2 = ${powerBalance.transformedConsumedLatex}`} />
            </div>
            <div>
              <MathTex latex={`P'_{\\text{ист}} = \\sum I_k (E_k + E'_k) = ${powerBalance.transformedGeneratedLatex}`} />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
            <span>Баланс мощностей выполнен точно:</span>
            <span className="font-mono tabular-nums font-semibold">
              P<sub>потр</sub> = {fmtNum(powerBalance.originalConsumed, 2)} Вт · P<sub>ист</sub> = {fmtNum(powerBalance.originalGenerated, 2)} Вт · δ = {fmtNum(powerBalance.originalErrorPercent, 4)} %
            </span>
          </div>
        </div>
      </section>

      {/* TASK 6: MEG */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-2">
          6. Определение тока I<sub>1</sub> методом эквивалентного генератора (МЭГ)
        </h3>
        <p className="text-sm text-slate-600 mb-4 leading-relaxed">
          Размыкаем первую ветвь между узлами <em>{meg.fromNode}</em> и <em>{meg.toNode}</em>, определяем напряжение холостого хода{' '}
          <MathTex latex="U_{\text{хх}}" /> и входное сопротивление пассивного двухполюсника <MathTex latex="R_{\text{вх}}" /> путем преобразования треугольника сопротивлений (узлы <em>{meg.deltaY.triangleNodes.join(', ')}</em>) в эквивалентную звезду.
        </p>

        <div className="space-y-3 overflow-x-auto text-sm">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="text-xs font-semibold text-slate-500">1) Напряжение холостого хода</div>
            <div><MathTex latex={meg.uXxPathLatex} /></div>
            <div><MathTex latex={meg.uXxSubstLatex} /></div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="text-xs font-semibold text-slate-500">2) Входное сопротивление R<sub>вх</sub> (преобразование Δ → Y)</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <MathTex
                latex={`${meg.deltaY.starNames[0]} = \\frac{R_${meg.deltaY.deltaBranchIds[0]} \\cdot R_${meg.deltaY.deltaBranchIds[1]}}{R_${meg.deltaY.deltaBranchIds[0]} + R_${meg.deltaY.deltaBranchIds[1]} + R_${meg.deltaY.deltaBranchIds[2]}} = ${fmtNum(meg.deltaY.starValues[0], 3)} \\text{ Ом}`}
              />
              <MathTex
                latex={`${meg.deltaY.starNames[1]} = \\frac{R_${meg.deltaY.deltaBranchIds[0]} \\cdot R_${meg.deltaY.deltaBranchIds[2]}}{${fmtNum(meg.deltaY.deltaSum, 2)}} = ${fmtNum(meg.deltaY.starValues[1], 3)} \\text{ Ом}`}
              />
              <MathTex
                latex={`${meg.deltaY.starNames[2]} = \\frac{R_${meg.deltaY.deltaBranchIds[1]} \\cdot R_${meg.deltaY.deltaBranchIds[2]}}{${fmtNum(meg.deltaY.deltaSum, 2)}} = ${fmtNum(meg.deltaY.starValues[2], 3)} \\text{ Ом}`}
              />
            </div>
            <div className="pt-1">
              <MathTex
                latex={`R_{\\text{вх}} = ${meg.deltaY.seriesStarName} + \\frac{(${meg.deltaY.otherPairBranches[0].starName} + R_${meg.deltaY.otherPairBranches[0].branchId})(${meg.deltaY.otherPairBranches[1].starName} + R_${meg.deltaY.otherPairBranches[1].branchId})}{${meg.deltaY.otherPairBranches[0].starName} + R_${meg.deltaY.otherPairBranches[0].branchId} + ${meg.deltaY.otherPairBranches[1].starName} + R_${meg.deltaY.otherPairBranches[1].branchId}} = ${fmtNum(meg.rIn, 3)} \\text{ Ом}`}
              />
            </div>
          </div>

          <div className="p-4 rounded-lg bg-blue-50/70 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
            <MathTex
              latex={`I_1 = \\frac{U_{\\text{хх}}}{R_{\\text{вх}} + R_1} = \\frac{${fmtNum(meg.uXx, 3)}}{${fmtNum(meg.rIn, 3)} + ${fmtNum(meg.r1, 2)}} = ${fmtNum(meg.i1Meg, 3)} \\text{ А}`}
            />
            <span className="text-xs font-medium text-blue-900 font-mono tabular-nums">
              Совпадение с МКТ: {fmtNum(meg.i1Mkt, 3)} А (δ = {fmtNum(meg.relDiffPercent, 4)} %)
            </span>
          </div>
        </div>
      </section>

      {/* TASK 7: Potential Diagram Calculations */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-2">
          7. Расчет потенциалов точек для потенциальной диаграммы
        </h3>
        <p className="text-sm text-slate-600 mb-4">
          Замкнутый контур обхода, включающий обе ЭДС: <strong className="font-serif italic text-slate-900">{potentialDiagram.loopNodes.join(' → ')}</strong>{' '}
          (ветви {potentialDiagram.loopBranchIds.map((id) => `R${id}`).join(', ')}).
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm">
          {potentialDiagram.points.map((pt, i) => (
            <div key={pt.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 overflow-x-auto flex items-center justify-between gap-2">
              <MathTex latex={i === 0 ? pt.substLatex : `${pt.formulaLatex} = ${pt.substLatex.replace(`\\varphi_${pt.label} = `, '')}`} />
              <span className="text-xs text-slate-500 font-mono tabular-nums shrink-0">
                ΣR = {fmtNum(pt.rCumulative, 1)} Ом
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
