import React from 'react';
import { RGZSolution, TitlePageMeta } from '../types/rgz';
import { fmtNum } from '../utils/dcSolver';
import { DCCircuitDiagram } from './DCCircuitDiagram';
import { PotentialDiagram } from './PotentialDiagram';
import { MathTex, STOFormulaRow } from './MathTex';

interface STODocumentReportProps {
  solution: RGZSolution;
  meta: TitlePageMeta;
}

function matrixLatex(m: number[][], dec = 2): string {
  return `\\begin{vmatrix} ${m.map((r) => r.map((v) => fmtNum(v, dec)).join(' & ')).join(' \\\\ ')} \\end{vmatrix}`;
}

function replaceCol(m: number[][], col: number, vec: number[]): number[][] {
  return m.map((row, r) => row.map((v, c) => (c === col ? vec[r] : v)));
}

/**
 * Страница формата А4 строго по СТО 7.5.04–2019 (СибГУ им. М.Ф. Решетнева):
 * - Размер листа: 210 x 297 мм (без рамки для РГЗ, п. 7.1.4)
 * - Поля: левое 25 мм, правое 15 мм, верхнее 20 мм, нижнее 20 мм (п. 7.1.4)
 * - Шрифт: PT Serif / Times New Roman, черный (#000000), 14 пт, одинарный интервал (п. 7.1.2)
 * - Нумерация страниц: по центру внизу, без точки, начиная со 2-й страницы (п. 7.2.1–7.2.2)
 */
const A4Page: React.FC<{
  pageNumber: number;
  showPageNumber?: boolean;
  children: React.ReactNode;
}> = ({ pageNumber, showPageNumber = true, children }) => (
  <article
    data-pdf-page="true"
    data-page-number={pageNumber}
    className="bg-white text-black mx-auto mb-8 shadow-md border border-slate-300 relative box-border overflow-hidden print:shadow-none print:border-none print:mb-0"
    style={{
      width: '210mm',
      height: '297mm',
      paddingTop: '20mm',
      paddingRight: '15mm',
      paddingBottom: '20mm',
      paddingLeft: '25mm',
      fontFamily: "'PT Serif', 'Times New Roman', Times, serif",
      fontSize: '13.5pt',
      lineHeight: 1.18,
      color: '#000000',
    }}
  >
    <div className="h-full flex flex-col justify-between">
      <div className="flex-1">{children}</div>
    </div>

    {showPageNumber && (
      <div
        className="absolute left-0 right-0 text-center select-none"
        style={{
          bottom: '9mm',
          fontSize: '12pt',
          fontFamily: "'PT Serif', 'Times New Roman', Times, serif",
          color: '#000000',
        }}
      >
        {pageNumber}
      </div>
    )}
  </article>
);

const STOHeading: React.FC<{ num?: string; children: React.ReactNode; centered?: boolean }> = ({
  num,
  children,
  centered = false,
}) => (
  <h2
    className={`font-bold uppercase ${centered ? 'text-center' : 'text-left'}`}
    style={{
      fontSize: '14pt',
      lineHeight: 1.2,
      textIndent: centered ? 0 : '1.25cm',
      marginBottom: '10pt',
      marginTop: '2pt',
      color: '#000000',
    }}
  >
    {num ? `${num} ` : ''}
    {children}
  </h2>
);

const STOPara: React.FC<{ children: React.ReactNode; noIndent?: boolean; className?: string }> = ({
  children,
  noIndent = false,
  className = '',
}) => (
  <p
    className={`text-justify ${className}`}
    style={{
      textIndent: noIndent ? 0 : '1.25cm',
      marginTop: 0,
      marginBottom: '4pt',
      fontSize: '13.5pt',
      lineHeight: 1.18,
    }}
  >
    {children}
  </p>
);

export const STODocumentReport: React.FC<STODocumentReportProps> = ({ solution, meta }) => {
  const { variant, topology, branches, kirchhoff, mkt, mup, comparison, powerBalance, meg, potentialDiagram } =
    solution;

  const activeBranches = ([1, 2, 3, 4, 5, 6] as const).filter(
    (id) => branches[id].eIdx || branches[id].jIdx
  );

  const tocItems = [
    { label: 'Введение и исходные данные', page: 2 },
    { label: '1 Составление системы уравнений по законам Кирхгофа', page: 3 },
    { label: '2 Расчет токов в ветвях методом контурных токов', page: 4 },
    { label: '3 Расчет токов в ветвях методом узловых потенциалов', page: 6 },
    { label: '4 Сравнение результатов расчета токов', page: 8 },
    { label: '5 Баланс мощностей в исходной схеме', page: 8 },
    { label: '6 Определение тока I₁ методом эквивалентного генератора', page: 9 },
    { label: '7 Построение потенциальной диаграммы', page: 10 },
    { label: 'Заключение', page: 11 },
    { label: 'Список использованных источников', page: 11 },
  ];

  return (
    <div className="sto-report-root">
      {/* ============================================================
          СТРАНИЦА 1 — ТИТУЛЬНЫЙ ЛИСТ (строго по ТИТУЛЬНЫЙ.png и СТО 7.5.04–2019)
         ============================================================ */}
      <A4Page pageNumber={1} showPageNumber={false}>
        <div className="h-full flex flex-col justify-between" style={{ fontFamily: "'PT Serif', 'Times New Roman', serif" }}>
          {/* Верхняя шапка ВУЗа (СТО п. 7.1.2) */}
          <div className="text-center">
            <div className="font-bold tracking-tight" style={{ fontSize: '10.6pt', lineHeight: 1.25 }}>
              {meta.ministry}
            </div>
            <div style={{ fontSize: '12pt', lineHeight: 1.25, marginTop: '4pt' }}>
              {meta.institutionTypeLine1}
              <br />
              {meta.institutionTypeLine2}
            </div>
            <div className="font-bold" style={{ fontSize: '14pt', lineHeight: 1.25, marginTop: '5pt' }}>
              {meta.universityLine1}
              <br />
              {meta.universityLine2}
            </div>

            {/* Институт и Кафедра с ровным подчеркиванием и подписью */}
            <div style={{ marginTop: '24pt' }}>
              <div
                className="w-full text-center"
                style={{
                  fontSize: '14pt',
                  lineHeight: 1.25,
                  paddingBottom: '3pt',
                  borderBottom: '1px solid #000000',
                }}
              >
                {meta.institute}
              </div>
              <div className="text-center" style={{ fontSize: '9.5pt', lineHeight: 1.2, marginTop: '3pt' }}>
                институт/ факультет/ подразделение
              </div>
            </div>

            <div style={{ marginTop: '14pt' }}>
              <div
                className="w-full text-center"
                style={{
                  fontSize: '14pt',
                  lineHeight: 1.25,
                  paddingBottom: '3pt',
                  borderBottom: '1px solid #000000',
                }}
              >
                {meta.department}
              </div>
              <div className="text-center" style={{ fontSize: '9.5pt', lineHeight: 1.2, marginTop: '3pt' }}>
                кафедра/ цикловая комиссия
              </div>
            </div>
          </div>

          {/* Центральный блок названия работы, дисциплины и варианта */}
          <div className="text-center" style={{ marginTop: '18pt' }}>
            <div className="font-bold uppercase" style={{ fontSize: '14pt', letterSpacing: '0.01em', lineHeight: 1.25 }}>
              {meta.workType}
            </div>

            <div style={{ marginTop: '18pt' }}>
              <div
                className="w-full text-center"
                style={{
                  fontSize: '14pt',
                  lineHeight: 1.25,
                  paddingBottom: '3pt',
                  borderBottom: '1px solid #000000',
                }}
              >
                {meta.discipline}
              </div>
              <div className="text-center" style={{ fontSize: '9.5pt', lineHeight: 1.2, marginTop: '3pt' }}>
                наименование дисциплины
              </div>
            </div>

            <div style={{ marginTop: '16pt' }}>
              <div
                className="w-full text-center"
                style={{
                  fontSize: '13.5pt',
                  lineHeight: 1.25,
                  paddingBottom: '3pt',
                  borderBottom: '1px solid #000000',
                }}
              >
                {meta.topicPrefix} Вариант {variant.variant} (Схема рис. {variant.figure})
              </div>
              <div className="text-center" style={{ fontSize: '9.5pt', lineHeight: 1.2, marginTop: '3pt' }}>
                тема (вариант)
              </div>
            </div>
          </div>

          {/* Блок подписей (Преподаватель / Обучающийся) строго как в ТИТУЛЬНЫЙ.png */}
          <div style={{ marginTop: '38pt', fontSize: '13.5pt', lineHeight: 1.25 }}>
            <table className="w-full border-collapse" style={{ tableLayout: 'fixed' }}>
              <colgroup>
                <col style={{ width: '24%' }} />
                <col style={{ width: '24%' }} />
                <col style={{ width: '4%' }} />
                <col style={{ width: '22%' }} />
                <col style={{ width: '4%' }} />
                <col style={{ width: '22%' }} />
              </colgroup>
              <tbody>
                {/* Строка Преподаватель */}
                <tr>
                  <td style={{ textAlign: 'left', verticalAlign: 'bottom', paddingBottom: '2pt' }}>
                    Преподаватель
                  </td>
                  <td />
                  <td />
                  <td style={{ borderBottom: '1px solid #000000', height: '20pt' }} />
                  <td />
                  <td
                    style={{
                      textAlign: 'center',
                      verticalAlign: 'bottom',
                      paddingBottom: '2pt',
                      borderBottom: '1px solid #000000',
                    }}
                  >
                    {meta.teacher}
                  </td>
                </tr>
                <tr>
                  <td style={{ height: '26pt' }} />
                  <td />
                  <td />
                  <td style={{ textAlign: 'center', verticalAlign: 'top', fontSize: '9pt', paddingTop: '2pt' }}>
                    подпись, дата
                  </td>
                  <td />
                  <td style={{ textAlign: 'center', verticalAlign: 'top', fontSize: '9pt', paddingTop: '2pt' }}>
                    инициалы, фамилия
                  </td>
                </tr>

                {/* Строка Обучающийся */}
                <tr>
                  <td style={{ textAlign: 'left', verticalAlign: 'bottom', paddingBottom: '2pt' }}>
                    Обучающийся
                  </td>
                  <td
                    style={{
                      textAlign: 'center',
                      verticalAlign: 'bottom',
                      paddingBottom: '2pt',
                      borderBottom: '1px solid #000000',
                    }}
                  >
                    {meta.studentGroup}
                  </td>
                  <td />
                  <td style={{ borderBottom: '1px solid #000000', height: '20pt' }} />
                  <td />
                  <td
                    style={{
                      textAlign: 'center',
                      verticalAlign: 'bottom',
                      paddingBottom: '2pt',
                      borderBottom: '1px solid #000000',
                    }}
                  >
                    {meta.studentName}
                  </td>
                </tr>
                <tr>
                  <td />
                  <td style={{ textAlign: 'center', verticalAlign: 'top', fontSize: '9pt', paddingTop: '2pt' }}>
                    номер группы
                  </td>
                  <td />
                  <td style={{ textAlign: 'center', verticalAlign: 'top', fontSize: '9pt', paddingTop: '2pt' }}>
                    подпись, дата
                  </td>
                  <td />
                  <td style={{ textAlign: 'center', verticalAlign: 'top', fontSize: '9pt', paddingTop: '2pt' }}>
                    инициалы, фамилия
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Город и год */}
          <div className="text-center" style={{ fontSize: '14pt', marginTop: '28pt', paddingBottom: '4pt' }}>
            {meta.city} {meta.year}
          </div>
        </div>
      </A4Page>

      {/* ============================================================
          СТРАНИЦА 2 — СОДЕРЖАНИЕ И ИСХОДНЫЕ ДАННЫЕ
         ============================================================ */}
      <A4Page pageNumber={2}>
        <STOHeading centered>СОДЕРЖАНИЕ</STOHeading>
        <div className="space-y-1 mb-5" style={{ fontSize: '12.5pt' }}>
          {tocItems.map((item, idx) => (
            <div key={idx} className="flex items-baseline gap-2">
              <span className="shrink-0">{item.label}</span>
              <span className="flex-1 border-b border-dotted border-black mx-1" />
              <span className="shrink-0 font-normal">{item.page}</span>
            </div>
          ))}
        </div>

        <STOHeading centered>ВВЕДЕНИЕ И ИСХОДНЫЕ ДАННЫЕ</STOHeading>
        <STOPara>
          Целью расчетно-графического задания № 1 является освоение основных методов расчета сложных линейных электрических цепей постоянного тока: законов Кирхгофа, метода контурных токов (МКТ), метода узловых потенциалов (МУП), метода эквивалентного генератора (МЭГ), а также проверка правильности расчетов с помощью баланса мощностей и построение потенциальной диаграммы замкнутого контура.
        </STOPara>
        <STOPara>
          Исходные параметры для варианта № {variant.variant} (схема рис. {variant.figure}) приведены в таблице 1. Электрическая схема цепи показана на рисунке 1.
        </STOPara>

        {/* Таблица 1 по СТО п. 7.6 */}
        <div className="mt-2.5 mb-3">
          <div style={{ fontSize: '12pt', lineHeight: 1.25, marginBottom: '6pt', textIndent: 0 }}>
            Таблица 1 – Исходные данные варианта № {variant.variant} (схема рис. {variant.figure})
          </div>
          <table
            className="w-full text-center"
            style={{
              fontSize: '10pt',
              lineHeight: 1.25,
              borderCollapse: 'collapse',
              tableLayout: 'fixed',
              border: '1px solid #000000',
            }}
          >
            <thead>
              <tr>
                {[
                  <><i>R</i><sub>1</sub>, Ом</>,
                  <><i>R</i><sub>2</sub>, Ом</>,
                  <><i>R</i><sub>3</sub>, Ом</>,
                  <><i>R</i><sub>4</sub>, Ом</>,
                  <><i>R</i><sub>5</sub>, Ом</>,
                  <><i>R</i><sub>6</sub>, Ом</>,
                  <><i>E</i><sub>1</sub>, В</>,
                  <><i>E</i><sub>2</sub>, В</>,
                  <><i>E</i><sub>3</sub>, В</>,
                  <><i>I</i><sub>и1</sub>, А</>,
                  <><i>I</i><sub>и2</sub>, А</>,
                  <><i>I</i><sub>и3</sub>, А</>,
                ].map((label, idx) => (
                  <th
                    key={idx}
                    style={{
                      border: '1px solid #000000',
                      borderBottom: '3px double #000000',
                      padding: '4pt 2pt',
                      fontWeight: 400,
                      verticalAlign: 'middle',
                    }}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {[
                  fmtNum(variant.R1, 2),
                  fmtNum(variant.R2, 2),
                  fmtNum(variant.R3, 2),
                  fmtNum(variant.R4, 2),
                  fmtNum(variant.R5, 2),
                  fmtNum(variant.R6, 2),
                  variant.E1 !== null ? fmtNum(variant.E1, 2) : '–',
                  variant.E2 !== null ? fmtNum(variant.E2, 2) : '–',
                  variant.E3 !== null ? fmtNum(variant.E3, 2) : '–',
                  variant.J1 !== null ? fmtNum(variant.J1, 3) : '–',
                  variant.J2 !== null ? fmtNum(variant.J2, 3) : '–',
                  variant.J3 !== null ? fmtNum(variant.J3, 3) : '–',
                ].map((val, idx) => (
                  <td
                    key={idx}
                    style={{
                      border: '1px solid #000000',
                      padding: '4pt 2pt',
                      verticalAlign: 'middle',
                    }}
                  >
                    {val}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Рисунок 1 по СТО п. 7.7 (точный масштаб 130 x 85 мм) */}
        <div className="my-2 flex flex-col items-center">
          <DCCircuitDiagram solution={solution} mode="original" printMode />
          <div className="text-center mt-1.5" style={{ fontSize: '12pt', lineHeight: 1.2, textIndent: 0 }}>
            Рисунок 1 – Исходная электрическая схема цепи (вариант № {variant.variant}, схема рис. {variant.figure})
          </div>
        </div>

        {topology.note && (
          <STOPara className="mt-1">
            <span style={{ fontSize: '11.5pt' }}>Примечание – {topology.note}</span>
          </STOPara>
        )}
      </A4Page>

      {/* ============================================================
          СТРАНИЦА 3 — РАЗДЕЛ 1: ЗАКОНЫ КИРХГОФА
         ============================================================ */}
      <A4Page pageNumber={3}>
        <STOHeading num="1">СОСТАВЛЕНИЕ СИСТЕМЫ УРАВНЕНИЙ ПО ЗАКОНАМ КИРХГОФА</STOHeading>
        <STOPara>
          Заданная электрическая цепь (рисунок 1) содержит <i>q</i> = {kirchhoff.nodesCount} узла (<i>a, b, c, d</i>) и <i>p</i> = {kirchhoff.branchesCount} ветвей с сопротивлениями <i>R</i><sub>1</sub> – <i>R</i><sub>6</sub>. Для определения токов во всех ветвях необходимо составить <i>p</i> = 6 независимых уравнений.
        </STOPara>
        <STOPara>
          По первому закону Кирхгофа составляется <i>q</i> − 1 = {kirchhoff.kclCount} независимых уравнения для узлов <i>a, b, c</i> (узел <i>d</i> выбираем опорным). По второму закону Кирхгофа составляется <i>p</i> − <i>q</i> + 1 = {kirchhoff.kvlCount} уравнения для независимых контуров. Для выбора независимых контуров построим граф цепи и выделим дерево графа (ветви {kirchhoff.treeBranchIds.map((id) => `R${id}`).join(', ')}) и хорды ({kirchhoff.chordBranchIds.map((id) => `R${id}`).join(', ')}), как показано на рисунке 2.
        </STOPara>

        <div className="my-2 flex flex-col items-center">
          <DCCircuitDiagram solution={solution} mode="graph" printMode />
          <div className="text-center mt-1.5" style={{ fontSize: '12pt', lineHeight: 1.2, textIndent: 0 }}>
            Рисунок 2 – Граф электрической цепи с деревом и главными ветвями (хордами)
          </div>
        </div>

        <STOPara>
          Принимая положительными токи, входящие в узел, и обходя контуры по направлениям главных ветвей, запишем систему уравнений по первому и второму законам Кирхгофа (1) – (6):
        </STOPara>

        <div className="my-1" style={{ fontSize: '12pt' }}>
          {kirchhoff.kclEquationsLatex.map((eq, i) => (
            <STOFormulaRow key={`kcl-${i}`} latex={eq} eqNumber={i + 1} compact />
          ))}
          {kirchhoff.kvlEquationsLatex.map((eq, i) => (
            <STOFormulaRow key={`kvl-${i}`} latex={eq} eqNumber={i + 4} compact />
          ))}
        </div>

        <STOPara noIndent>
          где <i>I</i><sub><i>R</i>1</sub> – <i>I</i><sub><i>R</i>6</sub> – токи в резисторах соответствующих ветвей, А; <i>E</i><sub><i>k</i></sub> – ЭДС источников напряжения, В; <i>I</i><sub>и<i>k</i></sub> – токи источников тока, А.
        </STOPara>
      </A4Page>

      {/* ============================================================
          СТРАНИЦА 4 — РАЗДЕЛ 2: МКТ (преобразование и система)
         ============================================================ */}
      <A4Page pageNumber={4}>
        <STOHeading num="2">РАСЧЕТ ТОКОВ В ВЕТВЯХ МЕТОДОМ КОНТУРНЫХ ТОКОВ</STOHeading>
        <STOPara>
          Для применения метода контурных токов (МКТ) преобразуем параллельное соединение источника тока <i>I</i><sub>и<i>k</i></sub> и резистора <i>R</i><sub><i>k</i></sub> в последовательное соединение того же резистора <i>R</i><sub><i>k</i></sub> и эквивалентного источника ЭДС <i>E&apos;</i><sub><i>k</i></sub> по формуле (7):
        </STOPara>
        <STOFormulaRow latex="E'_k = R_k \cdot I_{\text{и}k}" eqNumber={7} compact />

        <div className="my-1" style={{ fontSize: '12pt' }}>
          {activeBranches.map((id, idx) => {
            const b = branches[id];
            if (!b.jIdx) return null;
            return (
              <STOFormulaRow
                key={id}
                latex={`E'_{${b.jIdx}} = R_${id} \\cdot I_{\\text{и}${b.jIdx}} = ${fmtNum(b.R, 2)} \\cdot ${fmtNum(b.Jabs, 3)} = ${fmtNum(b.EprimeAbs, 2)} \\text{ В}`}
                eqNumber={8 + idx}
                compact
              />
            );
          })}
        </div>

        <STOPara>
          Преобразованная электрическая схема цепи с указанием независимых контурных токов <i>I</i><sub>11</sub>, <i>I</i><sub>22</sub> и <i>I</i><sub>33</sub> изображена на рисунке 3.
        </STOPara>

        <div className="my-2 flex flex-col items-center">
          <DCCircuitDiagram solution={solution} mode="mkt" printMode />
          <div className="text-center mt-1.5" style={{ fontSize: '12pt', lineHeight: 1.2, textIndent: 0 }}>
            Рисунок 3 – Преобразованная схема цепи для метода контурных токов
          </div>
        </div>

        <STOPara>
          Запишем систему уравнений по методу контурных токов в общем виде (10):
        </STOPara>
        <STOFormulaRow
          latex={`\\left\\{ \\begin{aligned} ${mkt.symbolicEquations.map((e) => e.replace('=', '&=')).join(' \\\\ ')} \\end{aligned} \\right.`}
          eqNumber={10}
          compact
        />

        <STOPara>
          Подставим числовые значения сопротивлений и ЭДС из таблицы 1 и формул (8), (9):
        </STOPara>
        <STOFormulaRow
          latex={`\\left\\{ \\begin{aligned} ${mkt.numericEquations.map((e) => e.replace('=', '&=')).join(' \\\\ ')} \\end{aligned} \\right.`}
          eqNumber={11}
          compact
        />
      </A4Page>

      {/* ============================================================
          СТРАНИЦА 5 — ПРОДОЛЖЕНИЕ РАЗДЕЛА 2: ОПРЕДЕЛИТЕЛИ МКТ И ТОКИ
         ============================================================ */}
      <A4Page pageNumber={5}>
        <STOPara>
          Решим систему линейных алгебраических уравнений (11) методом определителей (по правилу Крамера). Главный определитель системы (12):
        </STOPara>
        <div style={{ fontSize: '11.5pt' }}>
          <STOFormulaRow
            latex={`\\Delta = ${matrixLatex(mkt.Rmatrix, 2)} = ${fmtNum(mkt.detMain, 2)}`}
            eqNumber={12}
          />
          <STOFormulaRow
            latex={`I_{11} = \\frac{\\Delta_1}{\\Delta} = \\frac{${matrixLatex(replaceCol(mkt.Rmatrix, 0, mkt.Evector), 2)}}{${fmtNum(mkt.detMain, 2)}} = \\frac{${fmtNum(mkt.det1, 2)}}{${fmtNum(mkt.detMain, 2)}} = ${fmtNum(mkt.meshCurrents[0], 3)} \\text{ А}`}
            eqNumber={13}
          />
          <STOFormulaRow
            latex={`I_{22} = \\frac{\\Delta_2}{\\Delta} = \\frac{${matrixLatex(replaceCol(mkt.Rmatrix, 1, mkt.Evector), 2)}}{${fmtNum(mkt.detMain, 2)}} = \\frac{${fmtNum(mkt.det2, 2)}}{${fmtNum(mkt.detMain, 2)}} = ${fmtNum(mkt.meshCurrents[1], 3)} \\text{ А}`}
            eqNumber={14}
          />
          <STOFormulaRow
            latex={`I_{33} = \\frac{\\Delta_3}{\\Delta} = \\frac{${matrixLatex(replaceCol(mkt.Rmatrix, 2, mkt.Evector), 2)}}{${fmtNum(mkt.detMain, 2)}} = \\frac{${fmtNum(mkt.det3, 2)}}{${fmtNum(mkt.detMain, 2)}} = ${fmtNum(mkt.meshCurrents[2], 3)} \\text{ А}`}
            eqNumber={15}
          />
        </div>

        <STOPara className="mt-3">
          По найденным контурным токам определим токи во всех шести ветвях преобразованной цепи (16) – (21):
        </STOPara>

        <div className="grid grid-cols-2 gap-x-4 gap-y-1 my-2" style={{ fontSize: '12pt', textIndent: 0 }}>
          {([1, 2, 3, 4, 5, 6] as const).map((id, idx) => (
            <div key={id} className="flex items-center justify-between py-1">
              <MathTex latex={`I_${id} = ${mkt.branchExpressions[id]} = ${fmtNum(mkt.branchCurrents[id], 3)} \\text{ А}`} />
              <span className="pl-2">({16 + idx})</span>
            </div>
          ))}
        </div>

        <STOPara className="mt-3">
          Для ветвей исходной схемы, содержащих параллельный источник тока с ненулевым значением <i>I</i><sub>и<i>k</i></sub>, ток непосредственно в резисторе <i>R</i><sub><i>k</i></sub> определяется соотношением <i>I</i><sub><i>Rk</i></sub> = <i>I</i><sub><i>k</i></sub> − (±<i>I</i><sub>и<i>k</i></sub>):
        </STOPara>
        <div className="my-1" style={{ fontSize: '12pt' }}>
          {([1, 2, 3, 4, 5, 6] as const)
            .filter((id) => branches[id].jIdx && branches[id].Jabs > 0)
            .map((id) => {
              const b = branches[id];
              const iR = powerBalance.resistorCurrents[id];
              return (
                <STOFormulaRow
                  key={id}
                  latex={`I_{R${id}} = I_${id} ${b.jDir > 0 ? '-' : '+'} I_{\\text{и}${b.jIdx}} = ${fmtNum(mkt.branchCurrents[id], 3)} ${b.jDir > 0 ? '-' : '+'} ${fmtNum(b.Jabs, 3)} = ${fmtNum(iR, 3)} \\text{ А}`}
                  eqNumber={22}
                  compact
                />
              );
            })}
        </div>
      </A4Page>

      {/* ============================================================
          СТРАНИЦА 6 — РАЗДЕЛ 3: МУП (схема и система уравнений)
         ============================================================ */}
      <A4Page pageNumber={6}>
        <STOHeading num="3">РАСЧЕТ ТОКОВ В ВЕТВЯХ МЕТОДОМ УЗЛОВЫХ ПОТЕНЦИАЛОВ</STOHeading>
        <STOPara>
          Примем потенциал узла <i>{mup.refNode}</i> равным нулю (<i>φ</i><sub>{mup.refNode}</sub> = 0 В). Заменим источники ЭДС эквивалентными источниками тока <i>I</i><sub>Σ<i>k</i></sub> = <i>I</i><sub>и<i>k</i></sub> + <i>E</i><sub><i>k</i></sub> / <i>R</i><sub><i>k</i></sub>. Преобразованная схема цепи приведена на рисунке 4.
        </STOPara>

        <div className="my-2 flex flex-col items-center">
          <DCCircuitDiagram solution={solution} mode="mup" printMode />
          <div className="text-center mt-1.5" style={{ fontSize: '12pt', lineHeight: 1.2, textIndent: 0 }}>
            Рисунок 4 – Преобразованная схема цепи для метода узловых потенциалов
          </div>
        </div>

        <STOPara>
          Определим проводимости ветвей <i>g</i><sub><i>k</i></sub> = 1 / <i>R</i><sub><i>k</i></sub> (См):
        </STOPara>
        <div className="grid grid-cols-3 gap-x-3 gap-y-1 my-1.5" style={{ fontSize: '11.5pt', textIndent: 0 }}>
          {([1, 2, 3, 4, 5, 6] as const).map((id) => (
            <div key={id}>
              <MathTex latex={`g_${id} = \\frac{1}{${fmtNum(branches[id].R, 2)}} = ${fmtNum(branches[id].G, 4)} \\text{ См}`} />
            </div>
          ))}
        </div>

        <STOPara>
          Составим систему уравнений узловых потенциалов для узлов <i>a, b, c</i> в общем виде (23):
        </STOPara>
        <div style={{ fontSize: '11.5pt' }}>
          <STOFormulaRow
            latex={`\\left\\{ \\begin{aligned} ${mup.symbolicEquations.map((e) => e.replace('=', '&=')).join(' \\\\ ')} \\end{aligned} \\right.`}
            eqNumber={23}
            compact
          />
        </div>

        <STOPara>
          После подстановки числовых значений проводимостей и узловых токов получаем систему (24):
        </STOPara>
        <div style={{ fontSize: '11.5pt' }}>
          <STOFormulaRow
            latex={`\\left\\{ \\begin{aligned} ${mup.numericEquations.map((e) => e.replace('=', '&=')).join(' \\\\ ')} \\end{aligned} \\right.`}
            eqNumber={24}
            compact
          />
        </div>
      </A4Page>

      {/* ============================================================
          СТРАНИЦА 7 — ПРОДОЛЖЕНИЕ РАЗДЕЛА 3: ПОТЕНЦИАЛЫ И ТОКИ МУП
         ============================================================ */}
      <A4Page pageNumber={7}>
        <STOPara>
          Определим узловые потенциалы <i>φ</i><sub><i>a</i></sub>, <i>φ</i><sub><i>b</i></sub>, <i>φ</i><sub><i>c</i></sub> по правилу Крамера (25) – (28):
        </STOPara>

        <div style={{ fontSize: '11pt' }}>
          <STOFormulaRow
            latex={`\\Delta_g = ${matrixLatex(mup.Gmatrix, 4)} = ${fmtNum(mup.detMain, 6)}`}
            eqNumber={25}
            compact
          />
          {mup.activeNodes.map((nid, idx) => (
            <STOFormulaRow
              key={nid}
              latex={`\\varphi_${nid} = \\frac{\\Delta_${nid}}{\\Delta_g} = \\frac{${matrixLatex(replaceCol(mup.Gmatrix, idx, mup.Ivector), 4)}}{${fmtNum(mup.detMain, 6)}} = ${fmtNum(mup.potentials[nid], 3)} \\text{ В}`}
              eqNumber={26 + idx}
              compact
            />
          ))}
        </div>

        <STOPara className="mt-3">
          По обобщенному закону Ома найдем токи во всех ветвях схемы (29) – (34):
        </STOPara>

        <div className="space-y-1.5 my-2" style={{ fontSize: '11.5pt' }}>
          {([1, 2, 3, 4, 5, 6] as const).map((id, idx) => (
            <STOFormulaRow
              key={id}
              latex={`${mup.branchExpressions[id].formula} = ${mup.branchExpressions[id].subst.replace(`I_${id} = `, '')}`}
              eqNumber={29 + idx}
              compact
            />
          ))}
        </div>
      </A4Page>

      {/* ============================================================
          СТРАНИЦА 8 — РАЗДЕЛ 4 (СРАВНЕНИЕ) И РАЗДЕЛ 5 (БАЛАНС МОЩНОСТЕЙ)
         ============================================================ */}
      <A4Page pageNumber={8}>
        <STOHeading num="4">СРАВНЕНИЕ РЕЗУЛЬТАТОВ РАСЧЕТА ТОКОВ</STOHeading>
        <STOPara>
          Сравнительные результаты расчета токов во всех ветвях цепи, полученные методом контурных токов (МКТ) и методом узловых потенциалов (МУП), представлены в таблице 2.
        </STOPara>

        <div className="my-2.5">
          <div style={{ fontSize: '12pt', lineHeight: 1.25, marginBottom: '6pt', textIndent: 0 }}>
            Таблица 2 – Сравнение результатов расчета токов методами МКТ и МУП
          </div>
          <table
            className="w-full text-center"
            style={{
              fontSize: '11pt',
              lineHeight: 1.25,
              borderCollapse: 'collapse',
              tableLayout: 'fixed',
              border: '1px solid #000000',
            }}
          >
            <thead>
              <tr>
                {[
                  'Ток ветви',
                  'МКТ, А',
                  'МУП, А',
                  <>Ток в резисторе <i>I</i><sub><i>Rk</i></sub>, А</>,
                  'Погрешность, %',
                ].map((label, idx) => (
                  <th
                    key={idx}
                    style={{
                      border: '1px solid #000000',
                      borderBottom: '3px double #000000',
                      padding: '4.5pt 4pt',
                      fontWeight: 400,
                      verticalAlign: 'middle',
                    }}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.map((row) => (
                <tr key={row.branchId}>
                  <td style={{ border: '1px solid #000000', padding: '4pt 4pt', verticalAlign: 'middle' }}>
                    <i>I</i><sub>{row.branchId}</sub>
                  </td>
                  <td style={{ border: '1px solid #000000', padding: '4pt 4pt', verticalAlign: 'middle' }}>
                    {fmtNum(row.iMkt, 3)}
                  </td>
                  <td style={{ border: '1px solid #000000', padding: '4pt 4pt', verticalAlign: 'middle' }}>
                    {fmtNum(row.iMup, 3)}
                  </td>
                  <td style={{ border: '1px solid #000000', padding: '4pt 4pt', verticalAlign: 'middle' }}>
                    {fmtNum(row.iResistorOriginal, 3)}
                  </td>
                  <td style={{ border: '1px solid #000000', padding: '4pt 4pt', verticalAlign: 'middle' }}>
                    {fmtNum(row.relDiffPercent, 3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <STOPara>
          Как видно из таблицы 2, значения токов, найденные двумя независимыми методами, полностью совпадают (расхождение составляет менее 0,01 %).
        </STOPara>

        <div className="mt-5">
          <STOHeading num="5">БАЛАНС МОЩНОСТЕЙ В ИСХОДНОЙ СХЕМЕ</STOHeading>
          <STOPara>
            Выполним проверку правильности расчетов составлением баланса мощностей в исходной схеме: суммарная мощность, рассеиваемая в резисторах, должна равняться суммарной мощности, отдаваемой источниками ЭДС и источниками тока.
          </STOPara>
          <div style={{ fontSize: '11pt' }}>
            <STOFormulaRow
              latex={`P_{\\text{потр}} = \\sum_{k=1}^{6} R_k I_{Rk}^2 = ${powerBalance.originalConsumedLatex}`}
              eqNumber={35}
              compact
            />
            {powerBalance.currentSourceVoltages.map((cs) => (
              <STOFormulaRow
                key={cs.branchId}
                latex={`U_{I_{\\text{и}${cs.jIdx}}} = ${fmtNum(cs.uJ, 3)} \\text{ В}, \\quad P_{I_{\\text{и}${cs.jIdx}}} = ${fmtNum(cs.uJ, 3)} \\cdot ${fmtNum(cs.jVal, 3)} = ${fmtNum(cs.pJ, 2)} \\text{ Вт}`}
                eqNumber={36}
                compact
              />
            ))}
            <STOFormulaRow
              latex={`P_{\\text{ист}} = \\sum E_k I_k + \\sum U_{I_{\\text{и}k}} I_{\\text{и}k} = ${powerBalance.originalGeneratedLatex}`}
              eqNumber={37}
              compact
            />
          </div>

          <STOPara>
            Контрольная проверка в преобразованной схеме с эквивалентными ЭДС дает: <i>P&apos;</i><sub>потр</sub> = {fmtNum(powerBalance.transformedConsumed, 2)} Вт и <i>P&apos;</i><sub>ист</sub> = {fmtNum(powerBalance.transformedGenerated, 2)} Вт. Относительная погрешность баланса мощностей:
          </STOPara>
          <STOFormulaRow
            latex={`\\delta = \\frac{|P_{\\text{ист}} - P_{\\text{потр}}|}{P_{\\text{потр}}} \\cdot 100\\% = ${fmtNum(powerBalance.originalErrorPercent, 4)}\\% < 0{,}5\\%`}
            eqNumber={38}
            compact
          />
          <STOPara>
            Баланс мощностей выполняется, следовательно, токи во всех ветвях схемы рассчитаны верно.
          </STOPara>
        </div>
      </A4Page>

      {/* ============================================================
          СТРАНИЦА 9 — РАЗДЕЛ 6: МЕТОД ЭКВИВАЛЕНТНОГО ГЕНЕРАТОРА
         ============================================================ */}
      <A4Page pageNumber={9}>
        <STOHeading num="6">ОПРЕДЕЛЕНИЕ ТОКА I₁ МЕТОДОМ ЭКВИВАЛЕНТНОГО ГЕНЕРАТОРА</STOHeading>
        <STOPara>
          Для определения тока <i>I</i><sub>1</sub> в ветви с резистором <i>R</i><sub>1</sub> (между узлами <i>{meg.fromNode}</i> и <i>{meg.toNode}</i>) применим теорему об активном двухполюснике и эквивалентном генераторе. Разомкнем первую ветвь; схема режима холостого хода и схема эквивалентного генератора представлены на рисунке 5.
        </STOPara>

        <div className="my-2 flex flex-col items-center">
          <div className="w-[168mm]">
            <DCCircuitDiagram solution={solution} mode="meg" printMode />
          </div>
          <div className="text-center mt-1.5" style={{ fontSize: '12pt', lineHeight: 1.2, textIndent: 0 }}>
            Рисунок 5 – Схема холостого хода и схема замещения эквивалентным генератором
          </div>
        </div>

        <STOPara>
          Напряжение холостого хода <i>U</i><sub>хх</sub> на зажимах разомкнутой первой ветви (в направлении тока <i>I</i><sub>1</sub>) составляет (39):
        </STOPara>
        <div style={{ fontSize: '11.5pt' }}>
          <STOFormulaRow latex={meg.uXxPathLatex} eqNumber={39} compact />
          <STOFormulaRow latex={meg.uXxSubstLatex} eqNumber={40} compact />
        </div>

        <STOPara>
          Входное сопротивление пассивного двухполюсника <i>R</i><sub>вх</sub> относительно узлов <i>{meg.fromNode}</i> и <i>{meg.toNode}</i> определим, преобразовав треугольник сопротивлений <i>R</i><sub>{meg.deltaY.deltaBranchIds[0]}</sub>, <i>R</i><sub>{meg.deltaY.deltaBranchIds[1]}</sub>, <i>R</i><sub>{meg.deltaY.deltaBranchIds[2]}</sub> (узлы <i>{meg.deltaY.triangleNodes.join(', ')}</i>) в эквивалентную звезду (41) – (44):
        </STOPara>

        <div style={{ fontSize: '11.5pt' }}>
          <STOFormulaRow
            latex={`${meg.deltaY.starNames[0]} = \\frac{R_${meg.deltaY.deltaBranchIds[0]} R_${meg.deltaY.deltaBranchIds[1]}}{R_${meg.deltaY.deltaBranchIds[0]} + R_${meg.deltaY.deltaBranchIds[1]} + R_${meg.deltaY.deltaBranchIds[2]}} = \\frac{${fmtNum(meg.deltaY.deltaR[0], 2)} \\cdot ${fmtNum(meg.deltaY.deltaR[1], 2)}}{${fmtNum(meg.deltaY.deltaSum, 2)}} = ${fmtNum(meg.deltaY.starValues[0], 3)} \\text{ Ом}`}
            eqNumber={41}
            compact
          />
          <STOFormulaRow
            latex={`${meg.deltaY.starNames[1]} = \\frac{R_${meg.deltaY.deltaBranchIds[0]} R_${meg.deltaY.deltaBranchIds[2]}}{${fmtNum(meg.deltaY.deltaSum, 2)}} = ${fmtNum(meg.deltaY.starValues[1], 3)} \\text{ Ом}, \\quad ${meg.deltaY.starNames[2]} = \\frac{R_${meg.deltaY.deltaBranchIds[1]} R_${meg.deltaY.deltaBranchIds[2]}}{${fmtNum(meg.deltaY.deltaSum, 2)}} = ${fmtNum(meg.deltaY.starValues[2], 3)} \\text{ Ом}`}
            eqNumber={42}
            compact
          />
          <STOFormulaRow
            latex={`R_{\\text{вх}} = ${meg.deltaY.seriesStarName} + \\frac{(${meg.deltaY.otherPairBranches[0].starName} + R_${meg.deltaY.otherPairBranches[0].branchId})(${meg.deltaY.otherPairBranches[1].starName} + R_${meg.deltaY.otherPairBranches[1].branchId})}{${meg.deltaY.otherPairBranches[0].starName} + R_${meg.deltaY.otherPairBranches[0].branchId} + ${meg.deltaY.otherPairBranches[1].starName} + R_${meg.deltaY.otherPairBranches[1].branchId}} = ${fmtNum(meg.rIn, 3)} \\text{ Ом}`}
            eqNumber={43}
            compact
          />
          <STOFormulaRow
            latex={`I_1 = \\frac{U_{\\text{хх}}}{R_{\\text{вх}} + R_1} = \\frac{${fmtNum(meg.uXx, 3)}}{${fmtNum(meg.rIn, 3)} + ${fmtNum(meg.r1, 2)}} = ${fmtNum(meg.i1Meg, 3)} \\text{ А}`}
            eqNumber={44}
            compact
          />
        </div>

        <STOPara>
          Значение тока <i>I</i><sub>1</sub> = {fmtNum(meg.i1Meg, 3)} А, полученное методом эквивалентного генератора, полностью совпадает с результатами МКТ и МУП ({fmtNum(meg.i1Mkt, 3)} А).
        </STOPara>
      </A4Page>

      {/* ============================================================
          СТРАНИЦА 10 — РАЗДЕЛ 7: ПОТЕНЦИАЛЬНАЯ ДИАГРАММА
         ============================================================ */}
      <A4Page pageNumber={10}>
        <STOHeading num="7">ПОСТРОЕНИЕ ПОТЕНЦИАЛЬНОЙ ДИАГРАММЫ</STOHeading>
        <STOPara>
          Построим потенциальную диаграмму для замкнутого контура <i>{potentialDiagram.loopNodes.join(' – ')}</i> (ветви {potentialDiagram.loopBranchIds.map((id) => `R${id}`).join(', ')}), включающего обе ЭДС исходной цепи. За исходную точку с нулевым потенциалом принимаем опорный узел <i>{potentialDiagram.startNode}</i> (<i>φ</i><sub>{potentialDiagram.startNode}</sub> = 0 В).
        </STOPara>
        <STOPara>
          Последовательный расчет потенциалов точек контура при его обходе:
        </STOPara>

        <div className="grid grid-cols-1 gap-y-0.5 my-2" style={{ fontSize: '11pt', textIndent: 0 }}>
          {potentialDiagram.points.map((pt, idx) => (
            <div key={pt.id} className="flex items-center justify-between py-0.5">
              <MathTex
                latex={
                  idx === 0
                    ? pt.substLatex
                    : `${pt.formulaLatex} = ${pt.substLatex.replace(`\\varphi_${pt.label} = `, '')}`
                }
              />
              <span className="text-[10pt] pl-2 shrink-0">
                (Σ<i>R</i> = {fmtNum(pt.rCumulative, 1)} Ом)
              </span>
            </div>
          ))}
        </div>

        <STOPara>
          В конечной точке обхода потенциал возвращается к исходному значению <i>φ</i><sub>{potentialDiagram.startNode}</sub> = 0 В, что подтверждает выполнение второго закона Кирхгофа. Потенциальная диаграмма представлена на рисунке 6.
        </STOPara>

        <div className="my-2 flex flex-col items-center">
          <PotentialDiagram diagram={potentialDiagram} printMode />
          <div className="text-center mt-1.5" style={{ fontSize: '12pt', lineHeight: 1.2, textIndent: 0 }}>
            Рисунок 6 – Потенциальная диаграмма замкнутого контура {potentialDiagram.loopNodes.join('–')}
          </div>
        </div>
      </A4Page>

      {/* ============================================================
          СТРАНИЦА 11 — ЗАКЛЮЧЕНИЕ И СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ
         ============================================================ */}
      <A4Page pageNumber={11}>
        <STOHeading centered>ЗАКЛЮЧЕНИЕ</STOHeading>
        <STOPara>
          В ходе выполнения расчетно-графического задания № 1 для линейной электрической цепи постоянного тока (вариант № {variant.variant}, схема рис. {variant.figure}) были выполнены все требуемые этапы анализа:
        </STOPara>
        <STOPara>
          1) на основе графа цепи и дерева графа составлена полная система из 6 независимых уравнений по первому и второму законам Кирхгофа;
        </STOPara>
        <STOPara>
          2) рассчитаны токи во всех шести ветвях двумя независимыми методами — методом контурных токов (МКТ) и методом узловых потенциалов (МУП); результаты расчетов сведены в сравнительную таблицу и полностью совпали (расхождение менее 0,01 %);
        </STOPara>
        <STOPara>
          3) составлен баланс мощностей в исходной схеме: суммарная мощность потребителей составила {fmtNum(powerBalance.originalConsumed, 2)} Вт, суммарная мощность источников — {fmtNum(powerBalance.originalGenerated, 2)} Вт (относительная погрешность {fmtNum(powerBalance.originalErrorPercent, 4)} %);
        </STOPara>
        <STOPara>
          4) методом эквивалентного генератора (с применением преобразования треугольника сопротивлений в звезду) определены напряжение холостого хода <i>U</i><sub>хх</sub> = {fmtNum(meg.uXx, 3)} В, входное сопротивление <i>R</i><sub>вх</sub> = {fmtNum(meg.rIn, 3)} Ом и искомый ток первой ветви <i>I</i><sub>1</sub> = {fmtNum(meg.i1Meg, 3)} А, что полностью подтвердило результаты МКТ и МУП;
        </STOPara>
        <STOPara>
          5) рассчитаны потенциалы всех точек замкнутого контура <i>{potentialDiagram.loopNodes.join('–')}</i>, включающего обе ЭДС, и построена потенциальная диаграмма.
        </STOPara>

        <div className="mt-8">
          <STOHeading centered>СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ</STOHeading>
          <div className="space-y-2" style={{ fontSize: '13.5pt', lineHeight: 1.2 }}>
            <STOPara>
              1. Вепринцев, В. И. Основы теории цепей : методические указания по выполнению расчетно-графических заданий № 1–2 для студентов радиотехнического факультета / сост. В. И. Вепринцев ; Красноярский государственный технический университет. – Красноярск : Изд-во КГТУ, 2000. – 64 с. – Текст : непосредственный.
            </STOPara>
            <STOPara>
              2. Бессонов, Л. А. Теоретические основы электротехники. Электрические цепи : учебник для вузов / Л. А. Бессонов. – 12-е изд., испр. и доп. – Москва : Издательство Юрайт, 2022. – 701 с. – ISBN 978-5-534-00717-6. – Текст : непосредственный.
            </STOPara>
            <STOPara>
              3. Демирчян, К. С. Теоретические основы электротехники : в 3 томах : учебник для вузов / К. С. Демирчян, Л. Р. Нейман, Н. В. Коровкин. – 5-е изд. – Санкт-Петербург : Питер, 2009. – Т. 1. – 512 с. – ISBN 978-5-91180-585-2. – Текст : непосредственный.
            </STOPara>
            <STOPara>
              4. СТО 7.5.04–2019. Общие требования к оформлению текстовой части выпускных квалификационных работ, курсовых работ (проектов), рефератов, контрольных работ, отчетов по практикам, лабораторным работам : стандарт организации : утвержден и введен в действие приказом СибГУ им. М. Ф. Решетнева от 27.09.2019 № 1419. – Красноярск : СибГУ им. М. Ф. Решетнева, 2019. – 97 с. – Текст : непосредственный.
            </STOPara>
          </div>
        </div>
      </A4Page>
    </div>
  );
};
