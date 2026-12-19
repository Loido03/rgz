import React, { useRef, useState } from 'react';
import { TaskSolution, STOSettings } from '../types';
import { VectorDiagram } from './VectorDiagram';
import { CircuitScheme } from './CircuitScheme';
import { TransientPlot } from './TransientPlot';
import { FormulaBlock } from './FormulaBlock';
import { generateRgrPdf } from '../utils/pdfGenerator';
import {
  Download,
  Printer,
  Sliders,
  ZoomIn,
  ZoomOut,
  FileCheck,
  Loader2,
  ChevronRight,
} from 'lucide-react';

interface DocumentViewerProps {
  solution: TaskSolution;
  sto: STOSettings;
  onOpenStoEditor: () => void;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  solution,
  sto,
  onOpenStoEditor,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [generatingPdf, setGeneratingPdf] = useState<boolean>(false);
  const [progressMsg, setProgressMsg] = useState<string>('');

  const handleExportPdf = async () => {
    if (!containerRef.current) return;
    setGeneratingPdf(true);
    try {
      await generateRgrPdf(containerRef.current, {
        filename: `РГЗ_ТОЭ_Вариант_${solution.variant}.pdf`,
        onProgress: (_percent, msg) => setProgressMsg(msg),
      });
    } catch (err: any) {
      alert(`Ошибка при экспорте PDF: ${err?.message || err}`);
    } finally {
      setGeneratingPdf(false);
      setProgressMsg('');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Convert mm margins to inline style padding
  const pagePaddingStyle = {
    paddingLeft: `${sto.marginsMm.left}mm`,
    paddingRight: `${sto.marginsMm.right}mm`,
    paddingTop: `${sto.marginsMm.top}mm`,
    paddingBottom: `${sto.marginsMm.bottom}mm`,
    fontFamily: sto.fontFamily === 'PT Serif' ? "'PT Serif', Georgia, serif" : sto.fontFamily,
    fontSize: `${sto.fontSizePt}pt`,
    lineHeight: sto.lineSpacing,
  };

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-slate-100/80 pb-16">
      {/* Top Floating Control Bar */}
      <div className="sticky top-2 z-30 w-full max-w-4xl px-4 py-2.5 my-2 rounded-xl bg-white/95 backdrop-blur-md shadow-md border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm">
            <FileCheck className="w-4 h-4 text-emerald-600" />
            <span>Готовое РГЗ (Вариант {solution.variant})</span>
          </div>
          <span className="hidden sm:inline-block text-slate-400">|</span>
          <span className="hidden sm:inline-block text-slate-500">
            Формат СТО: {sto.marginsMm.left}-{sto.marginsMm.right}-{sto.marginsMm.top}-{sto.marginsMm.bottom} мм • {sto.fontSizePt} пт
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Zoom controls */}
          <div className="hidden md:flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
            <button
              onClick={() => setZoomLevel((z) => Math.max(60, z - 10))}
              title="Уменьшить масштаб просмотра"
              className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 text-[11px] font-mono text-slate-700">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(150, z + 10))}
              title="Увеличить масштаб просмотра"
              className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={onOpenStoEditor}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition cursor-pointer shadow-2xs"
          >
            <Sliders className="w-3.5 h-3.5 text-blue-600" />
            <span>Настройки СТО</span>
          </button>

          <button
            onClick={handlePrint}
            title="Печать документа через браузер"
            className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition cursor-pointer shadow-2xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Печать</span>
          </button>

          <button
            onClick={handleExportPdf}
            disabled={generatingPdf}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold transition cursor-pointer shadow-xs disabled:opacity-50"
          >
            {generatingPdf ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Экспорт...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Скачать PDF по СТО</span>
              </>
            )}
          </button>
        </div>
      </div>

      {generatingPdf && (
        <div className="w-full max-w-4xl px-4 py-2 mb-2 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800 flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            <span>{progressMsg || 'Генерация страниц документа...'}</span>
          </div>
          <span className="text-[11px] text-blue-600">Сохраняются чертежи и формулы</span>
        </div>
      )}

      {/* Document A4 Page Container */}
      <div
        ref={containerRef}
        className="flex flex-col items-center gap-6 my-4 transition-transform origin-top"
        style={{
          transform: `scale(${zoomLevel / 100})`,
        }}
      >
        {/* ================= PAGE 1: ТИТУЛЬНЫЙ ЛИСТ ================= */}
        <div
          data-pdf-page="true"
          className="w-[210mm] min-h-[297mm] h-[297mm] bg-white shadow-xl relative box-border flex flex-col justify-between text-slate-900 border border-slate-200 print:shadow-none print:border-none print:m-0"
          style={pagePaddingStyle}
        >
          {/* Top Header */}
          <div className="text-center space-y-1">
            <div className="text-xs uppercase tracking-wider font-semibold">
              {sto.university}
            </div>
            <div className="text-xs italic text-slate-700">
              {sto.department}
            </div>
            <div className="w-24 h-0.5 bg-slate-300 mx-auto mt-2"></div>
          </div>

          {/* Center Title Block */}
          <div className="text-center my-auto py-8 space-y-4">
            <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold">
              Дисциплина: «{sto.discipline}»
            </div>
            <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-wide leading-snug">
              {sto.documentType}
            </h1>
            <div className="text-sm font-semibold max-w-lg mx-auto text-slate-800 leading-relaxed">
              Тема: «{solution.title}»
            </div>
            <div className="inline-block px-4 py-1.5 rounded-full bg-slate-100 border border-slate-300 text-sm font-bold text-blue-800 mt-2">
              Вариант № {solution.variant}
            </div>
          </div>

          {/* Signatures & Execution block (right-aligned per GOST) */}
          <div className="flex justify-end pr-8 pb-12">
            <div className="w-64 space-y-2 text-xs">
              <div className="flex justify-between border-b border-slate-200 pb-1">
                <span className="text-slate-500">Выполнил:</span>
                <span className="font-semibold text-right">студент гр. {sto.studentGroup}</span>
              </div>
              <div className="text-right font-medium">{sto.studentName}</div>
              <div className="flex justify-between border-b border-slate-200 pb-1 pt-2">
                <span className="text-slate-500">Проверил:</span>
                <span className="font-semibold text-right">{sto.teacherName}</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 pt-1">
                <span>Оценка: _________</span>
                <span>Подпись: _________</span>
              </div>
            </div>
          </div>

          {/* Bottom City & Year */}
          <div className="text-center text-xs text-slate-700 pt-4 border-t border-slate-100">
            {sto.city} — {sto.year} г.
          </div>
        </div>

        {/* ================= PAGE 2: ЗАДАНИЕ И ИСХОДНЫЕ ДАННЫЕ ================= */}
        <div
          data-pdf-page="true"
          className="w-[210mm] min-h-[297mm] bg-white shadow-xl relative box-border flex flex-col justify-between text-slate-900 border border-slate-200 print:shadow-none print:border-none print:m-0"
          style={pagePaddingStyle}
        >
          <div>
            {/* Page header per GOST (page number top or bottom) */}
            <div className="flex justify-end text-xs text-slate-400 mb-4 select-none">
              <span>Стр. 2</span>
            </div>

            <h2 className="text-base font-bold uppercase text-center mb-4 tracking-wide">
              1. Постановка задачи и исходные данные
            </h2>

            <p className="text-justify text-xs leading-relaxed mb-4 text-slate-800 indent-[1.25cm]">
              {solution.introduction}
            </p>

            <h3 className="text-xs font-bold text-slate-800 mb-2 uppercase">
              Исходные данные к расчету (Вариант {solution.variant}):
            </h3>

            {/* Parameters Table per STO */}
            <div className="my-3">
              <div className="text-xs font-semibold text-slate-800 mb-1">
                {sto.tableCaptionPrefix} 1 – Числовые значения параметров цепи по варианту {solution.variant}
              </div>
              <table className="w-full text-xs border-collapse border border-slate-400 text-slate-900">
                <thead>
                  <tr className="bg-slate-100 text-center font-bold">
                    <th className="border border-slate-400 px-2 py-1.5">Обозначение</th>
                    <th className="border border-slate-400 px-2 py-1.5">Наименование параметра</th>
                    <th className="border border-slate-400 px-2 py-1.5">Значение</th>
                    <th className="border border-slate-400 px-2 py-1.5">Единица измерения</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(solution.parameters).map(([key, val], idx) => {
                    const strVal = String(val);
                    return (
                      <tr key={key} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                        <td className="border border-slate-400 px-2 py-1 text-center font-serif font-bold text-blue-800">
                          {key}
                        </td>
                        <td className="border border-slate-400 px-2 py-1">
                          {key.startsWith('E')
                            ? 'Действующее значение ЭДС'
                            : key.startsWith('psi')
                            ? 'Начальная фаза ЭДС'
                            : key.startsWith('R')
                            ? 'Активное сопротивление'
                            : key.startsWith('L')
                            ? 'Индуктивность катушки'
                            : key.startsWith('C')
                            ? 'Емкость конденсатора'
                            : key.startsWith('f')
                            ? 'Частота питающей сети'
                            : 'Параметр цепи'}
                        </td>
                        <td className="border border-slate-400 px-2 py-1 text-center font-semibold">
                          {strVal}
                        </td>
                        <td className="border border-slate-400 px-2 py-1 text-center text-slate-600">
                          {key.startsWith('E')
                            ? 'В'
                            : key.startsWith('psi')
                            ? 'град'
                            : key.startsWith('R')
                            ? 'Ом'
                            : key.startsWith('L')
                            ? 'мГн'
                            : key.startsWith('C')
                            ? 'мкФ'
                            : key.startsWith('f')
                            ? 'Гц'
                            : '–'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Circuit Scheme representation on Page 2 */}
            <div className="my-4 text-center">
              <CircuitScheme
                variantParams={solution.parameters}
                circuitType={
                  solution.title.toLowerCase().includes('трехфазн')
                    ? 'three_phase'
                    : solution.title.toLowerCase().includes('переходн')
                    ? 'transient_rc'
                    : 'ac_parallel'
                }
              />
              <div className="text-xs font-semibold text-slate-800 mt-1 italic">
                {sto.figureCaptionPrefix} 1 – Расчетная электрическая схема цепи
              </div>
            </div>
          </div>

          {sto.showGostStamp && (
            <div className="w-full border-2 border-slate-800 p-2 text-[10px] mt-4 flex justify-between">
              <div>Изм. | Лист | № докум. | Подп. | Дата</div>
              <div className="font-bold">РГЗ.ТОЭ.{solution.variant}.000 ПЗ</div>
              <div>Лист 2</div>
            </div>
          )}
        </div>

        {/* ================= PAGE 3+: РАСЧЕТНАЯ ЧАСТЬ И ГРАФИКИ ================= */}
        {solution.sections.map((section, sIdx) => (
          <div
            key={section.sectionNumber}
            data-pdf-page="true"
            className="w-[210mm] min-h-[297mm] bg-white shadow-xl relative box-border flex flex-col justify-between text-slate-900 border border-slate-200 print:shadow-none print:border-none print:m-0"
            style={pagePaddingStyle}
          >
            <div>
              <div className="flex justify-end text-xs text-slate-400 mb-3 select-none">
                <span>Стр. {3 + sIdx}</span>
              </div>

              <h2 className="text-sm font-bold uppercase text-slate-900 mb-3 pb-1 border-b border-slate-300">
                2.{section.sectionNumber}. {section.title}
              </h2>

              {section.theory && (
                <p className="text-justify text-xs leading-relaxed mb-3 text-slate-700 indent-[1.25cm]">
                  {section.theory}
                </p>
              )}

              {/* Steps with KaTeX formulas and intermediate substitutions */}
              <div className="space-y-1">
                {section.steps.map((step) => (
                  <FormulaBlock
                    key={step.stepNumber}
                    step={step}
                    formulaNumberFormat={`(${step.stepNumber})`}
                  />
                ))}
              </div>

              {/* Tables if any in this section */}
              {section.tables &&
                section.tables.map((tbl, tIdx) => (
                  <div key={tIdx} className="my-3">
                    <div className="text-xs font-semibold text-slate-800 mb-1">
                      {tbl.caption}
                    </div>
                    <table className="w-full text-xs border-collapse border border-slate-400 text-slate-900">
                      <thead>
                        <tr className="bg-slate-100 text-center font-bold">
                          {tbl.headers.map((h, hIdx) => (
                            <th key={hIdx} className="border border-slate-400 px-2 py-1">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tbl.rows.map((row, rIdx) => (
                          <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="border border-slate-400 px-2 py-1 text-center font-serif">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}

              {/* Figures (Vector Diagrams, Schematics, Transient Plots) */}
              {section.figures &&
                section.figures.map((fig) => (
                  <div key={fig.figureNumber} className="my-3 text-center">
                    {fig.type === 'vector_diagram' && (
                      <VectorDiagram
                        vectors={fig.diagramData.vectors || []}
                        scaleText={fig.diagramData.scale}
                        readOnly={true}
                      />
                    )}
                    {fig.type === 'circuit_scheme' && (
                      <CircuitScheme variantParams={solution.parameters} />
                    )}
                    {fig.type === 'time_plot' && (
                      <TransientPlot
                        xLabel={fig.diagramData.timePlot?.xLabel}
                        yLabel={fig.diagramData.timePlot?.yLabel}
                        tau={fig.diagramData.timePlot?.tau}
                        points={fig.diagramData.timePlot?.points}
                      />
                    )}
                    <div className="text-xs font-semibold text-slate-800 mt-1 italic">
                      {fig.caption}
                    </div>
                  </div>
                ))}
            </div>

            {sto.showGostStamp && (
              <div className="w-full border-2 border-slate-800 p-2 text-[10px] mt-4 flex justify-between">
                <div>Изм. | Лист | № докум. | Подп. | Дата</div>
                <div className="font-bold">РГЗ.ТОЭ.{solution.variant}.000 ПЗ</div>
                <div>Лист {3 + sIdx}</div>
              </div>
            )}
          </div>
        ))}

        {/* ================= FINAL PAGE: БАЛАНС МОЩНОСТЕЙ, ЗАКЛЮЧЕНИЕ, ЛИТЕРАТУРА ================= */}
        <div
          data-pdf-page="true"
          className="w-[210mm] min-h-[297mm] bg-white shadow-xl relative box-border flex flex-col justify-between text-slate-900 border border-slate-200 print:shadow-none print:border-none print:m-0"
          style={pagePaddingStyle}
        >
          <div>
            <div className="flex justify-end text-xs text-slate-400 mb-3 select-none">
              <span>Стр. {3 + solution.sections.length}</span>
            </div>

            {/* Power Balance Section */}
            {solution.powerBalance && (
              <div className="mb-4">
                <h2 className="text-sm font-bold uppercase text-slate-900 mb-2 pb-1 border-b border-slate-300">
                  3. Баланс активных и реактивных мощностей
                </h2>
                <p className="text-justify text-xs leading-relaxed mb-2 text-slate-700 indent-[1.25cm]">
                  {solution.powerBalance.conclusion}
                </p>

                <div className="my-2">
                  <div className="text-xs font-semibold text-slate-800 mb-1">
                    {sto.tableCaptionPrefix} 3 – Сводный баланс мощностей и погрешность сходимости
                  </div>
                  <table className="w-full text-xs border-collapse border border-slate-400 text-slate-900">
                    <thead>
                      <tr className="bg-slate-100 text-center font-bold">
                        <th className="border border-slate-400 px-2 py-1">Мощность</th>
                        <th className="border border-slate-400 px-2 py-1">Генерируемая источниками</th>
                        <th className="border border-slate-400 px-2 py-1">Потребляемая нагрузкой</th>
                        <th className="border border-slate-400 px-2 py-1">Погрешность δ, %</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-slate-400 px-2 py-1 font-semibold">Активная P, Вт</td>
                        <td className="border border-slate-400 px-2 py-1 text-center font-serif">
                          {solution.powerBalance.generatedActive.toFixed(1)}
                        </td>
                        <td className="border border-slate-400 px-2 py-1 text-center font-serif">
                          {solution.powerBalance.consumedActive.toFixed(1)}
                        </td>
                        <td className="border border-slate-400 px-2 py-1 text-center font-serif text-emerald-700 font-bold">
                          {solution.powerBalance.errorPercent.toFixed(2)}%
                        </td>
                      </tr>
                      <tr className="bg-slate-50">
                        <td className="border border-slate-400 px-2 py-1 font-semibold">Реактивная Q, вар</td>
                        <td className="border border-slate-400 px-2 py-1 text-center font-serif">
                          {solution.powerBalance.generatedReactive.toFixed(1)}
                        </td>
                        <td className="border border-slate-400 px-2 py-1 text-center font-serif">
                          {solution.powerBalance.consumedReactive.toFixed(1)}
                        </td>
                        <td className="border border-slate-400 px-2 py-1 text-center font-serif text-emerald-700 font-bold">
                          {solution.powerBalance.errorPercent.toFixed(2)}%
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Conclusion */}
            <div className="mb-4">
              <h2 className="text-sm font-bold uppercase text-slate-900 mb-2 pb-1 border-b border-slate-300">
                Заключение
              </h2>
              <p className="text-justify text-xs leading-relaxed text-slate-800 indent-[1.25cm]">
                {solution.conclusion}
              </p>
            </div>

            {/* References per GOST 7.1 */}
            <div>
              <h2 className="text-sm font-bold uppercase text-slate-900 mb-2 pb-1 border-b border-slate-300">
                Список использованных источников
              </h2>
              <ol className="list-none space-y-1 text-xs text-slate-700">
                {solution.references.map((ref, idx) => (
                  <li key={idx} className="leading-snug">
                    {ref}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {sto.showGostStamp && (
            <div className="w-full border-2 border-slate-800 p-2 text-[10px] mt-4 flex justify-between">
              <div>Изм. | Лист | № докум. | Подп. | Дата</div>
              <div className="font-bold">РГЗ.ТОЭ.{solution.variant}.000 ПЗ</div>
              <div>Лист {3 + solution.sections.length}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
