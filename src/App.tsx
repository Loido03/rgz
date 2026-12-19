import React, { useMemo, useRef, useState } from 'react';
import { DEFAULT_TITLE_META, TitlePageMeta, VariantRecord } from './types/rgz';
import { VARIANTS_DATA, getVariantByNumber } from './data/variantsData';
import { fmtNum, solveRGZ1 } from './utils/dcSolver';
import { DCCircuitDiagram } from './components/DCCircuitDiagram';
import { InteractiveDiagramsView } from './components/InteractiveDiagramsView';
import { StepByStepView } from './components/StepByStepView';
import { STODocumentReport } from './components/STODocumentReport';
import { generateRgrPdf } from './utils/pdfGenerator';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Printer,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

type ActiveTab = 'variant' | 'diagrams' | 'steps' | 'pdf';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('variant');
  const [selectedVariantNum, setSelectedVariantNum] = useState<number>(1);
  const [customOverrides, setCustomOverrides] = useState<Partial<VariantRecord> | null>(null);
  const [titleMeta, setTitleMeta] = useState<TitlePageMeta>(DEFAULT_TITLE_META);

  // PDF Export state
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportMessage, setExportMessage] = useState('');
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportDone, setExportDone] = useState(false);

  const reportContainerRef = useRef<HTMLDivElement>(null);

  const baseVariant = useMemo(() => getVariantByNumber(selectedVariantNum), [selectedVariantNum]);

  const effectiveVariant: VariantRecord = useMemo(
    () => (customOverrides ? { ...baseVariant, ...customOverrides } : baseVariant),
    [baseVariant, customOverrides]
  );

  const solution = useMemo(() => solveRGZ1(effectiveVariant), [effectiveVariant]);
  const isModified = customOverrides !== null;

  const handleSelectVariant = (num: number) => {
    const clamped = Math.max(1, Math.min(100, Math.round(num || 1)));
    setSelectedVariantNum(clamped);
    setCustomOverrides(null);
    setExportDone(false);
    setExportError(null);
  };

  const handleParamChange = (key: keyof VariantRecord, value: number) => {
    setCustomOverrides((prev) => ({ ...(prev || {}), [key]: value }));
  };

  const handleResetParams = () => {
    setCustomOverrides(null);
  };

  const handleExportPdf = async () => {
    setExportError(null);
    setExportDone(false);

    // Ensure report DOM is mounted on PDF tab before capturing
    if (activeTab !== 'pdf') {
      setActiveTab('pdf');
      await new Promise((resolve) => setTimeout(resolve, 260));
    }

    if (!reportContainerRef.current) {
      setExportError('Не удалось подготовить контейнер отчета. Перейдите на вкладку «Отчет PDF по СТО» и повторите попытку.');
      return;
    }

    setExportingPdf(true);
    setExportProgress(5);
    setExportMessage('Подготовка страниц отчета...');

    try {
      await generateRgrPdf(reportContainerRef.current, {
        filename: `РГЗ1_Вариант_${effectiveVariant.variant}_Схема_${effectiveVariant.figure}_СТО.pdf`,
        onProgress: (p, msg) => {
          setExportProgress(p);
          setExportMessage(msg);
        },
      });
      setExportDone(true);
    } catch (err: any) {
      setExportError(err?.message || 'Ошибка при формировании PDF-файла.');
    } finally {
      setExportingPdf(false);
    }
  };

  const navTabs: { id: ActiveTab; label: string }[] = [
    { id: 'variant', label: 'Выбор варианта' },
    { id: 'diagrams', label: 'Схемы и графики' },
    { id: 'steps', label: 'Пошаговый расчет' },
    { id: 'pdf', label: 'Отчет PDF по СТО' },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('variant')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ЭлектроРасчет РГЗ
          </button>

          {/* Zone 2: 4 clean single-line nav links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Разделы приложения">
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'text-blue-700 border-blue-700'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={exportingPdf}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {exportingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>{exportingPdf ? 'Сборка PDF...' : 'Скачать PDF'}</span>
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav className="md:hidden border-t border-slate-100 px-3 py-2 flex items-center gap-1 overflow-x-auto" aria-label="Мобильная навигация">
          {navTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* ============================================================
            TAB 1 — MAIN PAGE: ВЫБОР ВАРИАНТА
           ============================================================ */}
        {activeTab === 'variant' && (
          <div className="space-y-6">
            {/* Compact Header & Loaded Documents Info (Zero-Pill Metadata) */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                  Расчетно-графическое задание № 1
                </h1>
                <p className="text-sm text-slate-600 mt-1.5">
                  Линейные цепи постоянного тока · Оформление строго по СТО 7.5.04–2019 (СибГУ им. М.Ф. Решетнева)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 whitespace-nowrap">
                <span>РГЗ№1.pdf (20 схем)</span>
                <span aria-hidden="true">·</span>
                <span>СТО 7.5.04–2019</span>
                <span aria-hidden="true">·</span>
                <span>ТАБЛ1 (100 вариантов)</span>
              </div>
            </div>

            {/* Primary 2-Column Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 7 Cols: Variant Picker + Schematic Preview + Parameter Table */}
              <div className="lg:col-span-7 space-y-6">
                {/* Variant Selector Control Panel */}
                <section className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex-1 min-w-[220px]">
                      <label htmlFor="variant-select" className="block text-xs font-semibold text-slate-500 mb-1.5">
                        Выберите номер варианта (1–100)
                      </label>
                      <select
                        id="variant-select"
                        value={selectedVariantNum}
                        onChange={(e) => handleSelectVariant(Number(e.target.value))}
                        className="w-full h-11 px-3.5 text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 cursor-pointer"
                      >
                        {VARIANTS_DATA.map((v) => (
                          <option key={v.variant} value={v.variant}>
                            Вариант № {v.variant} — Схема рис. {v.figure}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-end gap-2">
                      <div>
                        <label htmlFor="variant-number-input" className="block text-xs font-semibold text-slate-500 mb-1.5">
                          Быстрый ввод
                        </label>
                        <div className="flex items-center">
                          <button
                            type="button"
                            aria-label="Предыдущий вариант"
                            onClick={() => handleSelectVariant(selectedVariantNum - 1)}
                            disabled={selectedVariantNum <= 1}
                            className="h-11 w-10 flex items-center justify-center border border-slate-300 rounded-l-lg text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <input
                            id="variant-number-input"
                            type="number"
                            min={1}
                            max={100}
                            value={selectedVariantNum}
                            onChange={(e) => {
                              const n = parseInt(e.target.value, 10);
                              if (!isNaN(n) && n >= 1 && n <= 100) handleSelectVariant(n);
                            }}
                            className="h-11 w-16 text-center font-mono tabular-nums text-sm font-semibold border-y border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                          <button
                            type="button"
                            aria-label="Следующий вариант"
                            onClick={() => handleSelectVariant(selectedVariantNum + 1)}
                            disabled={selectedVariantNum >= 100}
                            className="h-11 w-10 flex items-center justify-center border border-slate-300 rounded-r-lg text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Variant Parameters Table */}
                  <div className="mt-5 pt-5 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-semibold text-slate-500">
                        Исходные данные из ТАБЛ1 для варианта № {effectiveVariant.variant}
                      </span>
                      <span className="text-xs font-medium text-blue-700">
                        Схема рис. {effectiveVariant.figure}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                      {(['R1', 'R2', 'R3', 'R4', 'R5', 'R6'] as const).map((k, idx) => (
                        <div key={k} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] font-serif italic text-slate-500">
                            R<sub>{idx + 1}</sub>, Ом
                          </div>
                          <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 mt-0.5">
                            {fmtNum(effectiveVariant[k], 2)}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center mt-2">
                      {(['E1', 'E2', 'E3'] as const).map((k, idx) => (
                        <div key={k} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] font-serif italic text-slate-500">
                            E<sub>{idx + 1}</sub>, В
                          </div>
                          <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 mt-0.5">
                            {effectiveVariant[k] !== null ? fmtNum(effectiveVariant[k]!, 2) : '—'}
                          </div>
                        </div>
                      ))}
                      {(['J1', 'J2', 'J3'] as const).map((k, idx) => (
                        <div key={k} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] font-serif italic text-slate-500">
                            I<sub>и{idx + 1}</sub>, А
                          </div>
                          <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 mt-0.5">
                            {effectiveVariant[k] !== null ? fmtNum(effectiveVariant[k]!, 3) : '—'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Live Schematic Preview */}
                <section className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Исходная электрическая схема — Рисунок {effectiveVariant.figure}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('diagrams')}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 cursor-pointer"
                    >
                      <span>Открыть интерактивные схемы и графики</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="border border-slate-100 rounded-lg p-2 bg-white">
                    <DCCircuitDiagram solution={solution} mode="original" />
                  </div>
                  {solution.topology.note && (
                    <p className="mt-2.5 text-xs text-slate-500 leading-relaxed">
                      Примечание: {solution.topology.note}
                    </p>
                  )}
                </section>
              </div>

              {/* Right 5 Cols: Computed Results Summary + Title Page Details */}
              <div className="lg:col-span-5 space-y-6">
                {/* Summary of Computed Currents & Verification */}
                <section className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Результаты расчета (вариант № {effectiveVariant.variant})
                    </h2>
                    <span className="text-xs font-medium text-emerald-700">
                      Баланс δ = {fmtNum(solution.powerBalance.originalErrorPercent, 4)} %
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 font-mono tabular-nums text-sm">
                    {([1, 2, 3, 4, 5, 6] as const).map((id) => (
                      <div key={id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/70">
                        <span className="font-serif italic text-slate-600">
                          I<sub>{id}</sub> ({solution.branches[id].from}→{solution.branches[id].to})
                        </span>
                        <span className="font-semibold text-slate-900">
                          {fmtNum(solution.mkt.branchCurrents[id], 3)} А
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-slate-500">Метод экв. генератора</div>
                      <div className="font-mono tabular-nums text-slate-900 font-semibold mt-0.5">
                        U<sub>хх</sub> = {fmtNum(solution.meg.uXx, 2)} В · R<sub>вх</sub> = {fmtNum(solution.meg.rIn, 2)} Ом
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Мощность цепи</div>
                      <div className="font-mono tabular-nums text-slate-900 font-semibold mt-0.5">
                        P = {fmtNum(solution.powerBalance.originalConsumed, 2)} Вт
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('steps')}
                      className="flex-1 px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Пошаговые формулы (7 задач)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('pdf')}
                      className="flex-1 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Открыть отчет PDF по СТО
                    </button>
                  </div>
                </section>

                {/* Title Page Fields (defaults from ТИТУЛЬНЫЙ.png) */}
                <section className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="mb-3">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Данные титульного листа
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      По умолчанию заполнено по образцу ТИТУЛЬНЫЙ.png · Вариант и номер схемы подставляются автоматически
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label htmlFor="meta-student" className="block text-xs font-medium text-slate-600 mb-1">
                        Обучающийся (инициалы, фамилия)
                      </label>
                      <input
                        id="meta-student"
                        type="text"
                        value={titleMeta.studentName}
                        onChange={(e) => setTitleMeta((m) => ({ ...m, studentName: e.target.value }))}
                        className="w-full h-9 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="meta-group" className="block text-xs font-medium text-slate-600 mb-1">
                          Номер группы
                        </label>
                        <input
                          id="meta-group"
                          type="text"
                          value={titleMeta.studentGroup}
                          onChange={(e) => setTitleMeta((m) => ({ ...m, studentGroup: e.target.value }))}
                          className="w-full h-9 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                      <div>
                        <label htmlFor="meta-year" className="block text-xs font-medium text-slate-600 mb-1">
                          Год
                        </label>
                        <input
                          id="meta-year"
                          type="text"
                          value={titleMeta.year}
                          onChange={(e) => setTitleMeta((m) => ({ ...m, year: e.target.value }))}
                          className="w-full h-9 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="meta-teacher" className="block text-xs font-medium text-slate-600 mb-1">
                        Преподаватель (инициалы, фамилия)
                      </label>
                      <input
                        id="meta-teacher"
                        type="text"
                        value={titleMeta.teacher}
                        onChange={(e) => setTitleMeta((m) => ({ ...m, teacher: e.target.value }))}
                        className="w-full h-9 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div className="pt-2 border-t border-slate-100 text-xs text-slate-500">
                      Строка темы на титульном листе:{' '}
                      <span className="font-serif text-slate-800">
                        Линейные цепи постоянного тока. Вариант {effectiveVariant.variant} (Схема рис. {effectiveVariant.figure})
                      </span>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 2 — ИНТЕРАКТИВНЫЕ СХЕМЫ И ГРАФИКИ
           ============================================================ */}
        {activeTab === 'diagrams' && (
          <InteractiveDiagramsView
            solution={solution}
            baseVariant={baseVariant}
            customParams={effectiveVariant}
            isModified={isModified}
            onChangeParam={handleParamChange}
            onResetParams={handleResetParams}
          />
        )}

        {/* ============================================================
            TAB 3 — ПОШАГОВЫЕ ФОРМУЛЫ И РАСЧЕТЫ
           ============================================================ */}
        {activeTab === 'steps' && <StepByStepView solution={solution} />}

        {/* ============================================================
            TAB 4 — ГОТОВЫЙ PDF-ОТЧЕТ СТРОГО ПО СТО 7.5.04–2019
           ============================================================ */}
        {activeTab === 'pdf' && (
          <div className="space-y-5">
            {/* Document Action Toolbar */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 no-print">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Готовый отчет РГЗ № 1 — Вариант № {effectiveVariant.variant} (Схема рис. {effectiveVariant.figure})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  11 страниц формата А4 · СТО 7.5.04–2019 (поля 25/15/20/20 мм, PT Serif 14 пт, абзацный отступ 1,25 см, без рамки)
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Печать</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  disabled={exportingPdf}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {exportingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  <span>{exportingPdf ? `Сборка PDF (${exportProgress}%)...` : 'Скачать PDF (А4)'}</span>
                </button>
              </div>
            </div>

            {/* Export Progress / Status Banner */}
            {exportingPdf && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 no-print">
                <div className="flex items-center justify-between text-xs text-blue-900 mb-1.5">
                  <span>{exportMessage}</span>
                  <span className="font-mono tabular-nums font-semibold">{exportProgress}%</span>
                </div>
                <div className="w-full h-1.5 bg-blue-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-700 transition-all duration-200"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
              </div>
            )}

            {exportDone && !exportingPdf && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-xs text-emerald-900 flex items-center gap-2 no-print">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  PDF-файл «РГЗ1_Вариант_{effectiveVariant.variant}_Схема_{effectiveVariant.figure}_СТО.pdf» успешно сформирован и загружен.
                </span>
              </div>
            )}

            {exportError && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-900 flex items-center gap-2 no-print">
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
                <span>{exportError}</span>
              </div>
            )}

            {/* Multi-Page A4 Preview Container */}
            <div className="overflow-x-auto pb-8">
              <div ref={reportContainerRef} className="inline-block min-w-full">
                <STODocumentReport solution={solution} meta={titleMeta} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
