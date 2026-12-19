import React, { useState } from 'react';
import { RGZSolution, VariantRecord } from '../types/rgz';
import { fmtNum } from '../utils/dcSolver';
import { CircuitViewMode, DCCircuitDiagram } from './DCCircuitDiagram';
import { PotentialDiagram } from './PotentialDiagram';
import { RotateCcw } from 'lucide-react';

interface InteractiveDiagramsViewProps {
  solution: RGZSolution;
  baseVariant: VariantRecord;
  customParams: VariantRecord;
  isModified: boolean;
  onChangeParam: (key: keyof VariantRecord, value: number) => void;
  onResetParams: () => void;
}

const VIEW_MODES: { id: CircuitViewMode; label: string; desc: string }[] = [
  { id: 'original', label: 'Исходная схема', desc: 'Схема цепи с источниками ЭДС, источниками тока и резисторами R1–R6' },
  { id: 'graph', label: 'Граф цепи', desc: 'Дерево графа (сплошные линии) и главные ветви-хорды (пунктир) для законов Кирхгофа' },
  { id: 'mkt', label: 'Схема МКТ', desc: 'Источники тока заменены на эквивалентные ЭДС E′ = R·Iи, показаны контуры I₁₁, I₂₂, I₃₃' },
  { id: 'mup', label: 'Схема МУП', desc: 'Источники ЭДС заменены на IΣ, узел d заземлен (φd = 0 В), показаны потенциалы узлов' },
  { id: 'meg', label: 'Схема МЭГ', desc: 'Режим холостого хода (разрыв ветви R1) и схема замещения эквивалентным генератором' },
];

export const InteractiveDiagramsView: React.FC<InteractiveDiagramsViewProps> = ({
  solution,
  baseVariant,
  customParams,
  isModified,
  onChangeParam,
  onResetParams,
}) => {
  const [viewMode, setViewMode] = useState<CircuitViewMode>('original');
  const [showCurrents, setShowCurrents] = useState<boolean>(true);
  const [highlightedBranch, setHighlightedBranch] = useState<number | null>(null);

  const activeModeMeta = VIEW_MODES.find((m) => m.id === viewMode) || VIEW_MODES[0];
  const { branches, mkt, powerBalance, potentialDiagram } = solution;

  const sliderKeys: { key: keyof VariantRecord; label: string; unit: string; min: number; max: number; step: number }[] = [
    { key: 'R1', label: 'R₁', unit: 'Ом', min: 1, max: Math.max(100, Math.ceil(baseVariant.R1 * 2.5)), step: 0.5 },
    { key: 'R2', label: 'R₂', unit: 'Ом', min: 1, max: Math.max(100, Math.ceil(baseVariant.R2 * 2.5)), step: 0.5 },
    { key: 'R3', label: 'R₃', unit: 'Ом', min: 1, max: Math.max(100, Math.ceil(baseVariant.R3 * 2.5)), step: 0.5 },
    { key: 'R4', label: 'R₄', unit: 'Ом', min: 1, max: Math.max(100, Math.ceil(baseVariant.R4 * 2.5)), step: 0.5 },
    { key: 'R5', label: 'R₅', unit: 'Ом', min: 1, max: Math.max(100, Math.ceil(baseVariant.R5 * 2.5)), step: 0.5 },
    { key: 'R6', label: 'R₆', unit: 'Ом', min: 1, max: Math.max(100, Math.ceil(baseVariant.R6 * 2.5)), step: 0.5 },
  ];

  const sourceSliders: { key: keyof VariantRecord; label: string; unit: string; min: number; max: number; step: number }[] = [];
  if (baseVariant.E1 !== null) sourceSliders.push({ key: 'E1', label: 'E₁', unit: 'В', min: 0, max: Math.max(100, Math.ceil(baseVariant.E1 * 2.5)), step: 0.5 });
  if (baseVariant.E2 !== null) sourceSliders.push({ key: 'E2', label: 'E₂', unit: 'В', min: 0, max: Math.max(100, Math.ceil(baseVariant.E2 * 2.5)), step: 0.5 });
  if (baseVariant.E3 !== null) sourceSliders.push({ key: 'E3', label: 'E₃', unit: 'В', min: 0, max: Math.max(100, Math.ceil(baseVariant.E3 * 2.5)), step: 0.5 });
  if (baseVariant.J1 !== null) sourceSliders.push({ key: 'J1', label: 'Iи₁', unit: 'А', min: 0, max: Math.max(5, Number((baseVariant.J1 * 3 + 1).toFixed(1))), step: 0.05 });
  if (baseVariant.J2 !== null) sourceSliders.push({ key: 'J2', label: 'Iи₂', unit: 'А', min: 0, max: Math.max(5, Number((baseVariant.J2 * 3 + 1).toFixed(1))), step: 0.05 });
  if (baseVariant.J3 !== null) sourceSliders.push({ key: 'J3', label: 'Iи₃', unit: 'А', min: 0, max: Math.max(5, Number((baseVariant.J3 * 3 + 1).toFixed(1))), step: 0.05 });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left/Main Stage (8 cols): Interactive Circuit + Potential Diagram */}
      <div className="lg:col-span-8 space-y-6">
        {/* Circuit Schematic Card */}
        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Электрическая схема (рис. {baseVariant.figure})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{activeModeMeta.desc}</p>
            </div>
            {viewMode === 'original' && (
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showCurrents}
                  onChange={(e) => setShowCurrents(e.target.checked)}
                  className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <span>Показать токи на схеме</span>
              </label>
            )}
          </div>

          {/* Mode Selector Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg mb-4" role="tablist" aria-label="Режим отображения схемы">
            {VIEW_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={viewMode === m.id}
                onClick={() => setViewMode(m.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === m.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Main SVG Canvas */}
          <div className="border border-slate-100 rounded-lg p-3 bg-white">
            <DCCircuitDiagram
              solution={solution}
              mode={viewMode}
              showCurrentValues={showCurrents && viewMode === 'original'}
              highlightedBranch={highlightedBranch}
              onSelectBranch={setHighlightedBranch}
            />
          </div>

          {/* Interactive Branch Hover Strip */}
          <div className="mt-3 grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs">
            {([1, 2, 3, 4, 5, 6] as const).map((id) => {
              const isActive = highlightedBranch === id;
              return (
                <button
                  key={id}
                  type="button"
                  onMouseEnter={() => setHighlightedBranch(id)}
                  onMouseLeave={() => setHighlightedBranch(null)}
                  onClick={() => setHighlightedBranch(isActive ? null : id)}
                  className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'border-blue-600 bg-blue-50/70 text-blue-950'
                      : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="font-serif italic text-[11px] text-slate-500">
                    I<sub>{id}</sub> ({branches[id].from}→{branches[id].to})
                  </div>
                  <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                    {fmtNum(mkt.branchCurrents[id], 3)} А
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Potential Diagram Card */}
        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Потенциальная диаграмма φ(R)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Замкнутый контур {potentialDiagram.loopNodes.join(' → ')} с обеими ЭДС · Невязка замыкания: {fmtNum(potentialDiagram.closureError, 4)} В
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-600">
              ΣR = {fmtNum(potentialDiagram.totalResistance, 2)} Ом
            </div>
          </div>

          <PotentialDiagram diagram={potentialDiagram} />
        </section>
      </div>

      {/* Right Control Deck (4 cols): Live Sliders & Balance Monitor */}
      <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Интерактивные параметры
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isModified ? 'Изменены вручную для анализа' : `Исходные значения варианта № ${baseVariant.variant}`}
            </p>
          </div>
          {isModified && (
            <button
              type="button"
              onClick={onResetParams}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Сбросить</span>
            </button>
          )}
        </div>

        {/* Active Sources Sliders */}
        <div className="space-y-3">
          <div className="text-xs font-semibold text-slate-500">Источники ЭДС и тока</div>
          {sourceSliders.map((s) => {
            const val = Number(customParams[s.key] ?? 0);
            return (
              <div key={s.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={`slider-${s.key}`} className="font-medium text-slate-700">
                    {s.label}
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {fmtNum(val, 2)} {s.unit}
                  </span>
                </div>
                <input
                  id={`slider-${s.key}`}
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={val}
                  onChange={(e) => onChangeParam(s.key, Number(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
              </div>
            );
          })}
        </div>

        {/* Resistor Sliders */}
        <div className="space-y-3 pt-3 border-t border-slate-200">
          <div className="text-xs font-semibold text-slate-500">Сопротивления ветвей</div>
          {sliderKeys.map((s) => {
            const val = Number(customParams[s.key] ?? 1);
            return (
              <div key={s.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={`slider-${s.key}`} className="font-medium text-slate-700">
                    {s.label}
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {fmtNum(val, 2)} {s.unit}
                  </span>
                </div>
                <input
                  id={`slider-${s.key}`}
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={val}
                  onChange={(e) => onChangeParam(s.key, Number(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
              </div>
            );
          })}
        </div>

        {/* Live Power Balance Summary */}
        <div className="pt-3 border-t border-slate-200 text-xs space-y-1.5">
          <div className="font-semibold text-slate-700">Контроль баланса мощностей</div>
          <div className="flex justify-between font-mono tabular-nums">
            <span className="text-slate-500">P<sub>потр</sub> (исх.)</span>
            <span className="font-semibold text-slate-900">{fmtNum(powerBalance.originalConsumed, 2)} Вт</span>
          </div>
          <div className="flex justify-between font-mono tabular-nums">
            <span className="text-slate-500">P<sub>ист</sub> (исх.)</span>
            <span className="font-semibold text-slate-900">{fmtNum(powerBalance.originalGenerated, 2)} Вт</span>
          </div>
          <div className="flex justify-between font-mono tabular-nums text-emerald-700">
            <span>Погрешность δ</span>
            <span className="font-semibold">{fmtNum(powerBalance.originalErrorPercent, 4)} %</span>
          </div>
        </div>
      </aside>
    </div>
  );
};
