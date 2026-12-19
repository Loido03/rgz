import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import { VariantData, STOSettings } from '../types';

/**
 * Extract raw text and HTML from a DOCX file buffer
 */
export async function parseDocxFile(file: File): Promise<{ text: string; html: string }> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
  return {
    text: result.value || '',
    html: htmlResult.value || '',
  };
}

/**
 * Parse an Excel XLSX workbook to extract tables and variant rows
 */
export async function parseXlsxFile(file: File): Promise<{
  sheets: string[];
  rawRows: any[][];
  variants: VariantData[];
  detectedParameters: string[];
}> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  // Raw rows as 2D array
  const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  // Find header row (row containing "вар" or "variant" or parameter names like E, R, L, C)
  let headerIndex = 0;
  for (let i = 0; i < Math.min(10, rawRows.length); i++) {
    const row = rawRows[i];
    if (
      row &&
      row.some((cell: any) =>
        typeof cell === 'string' &&
        /вариант|variant|№|вар|e1|e|r1|r|u/i.test(cell.toString().trim())
      )
    ) {
      headerIndex = i;
      break;
    }
  }

  const headers: string[] = (rawRows[headerIndex] || []).map((h: any, idx: number) =>
    h ? h.toString().trim() : `Col_${idx + 1}`
  );

  const variants: VariantData[] = [];
  const variantColIdx = headers.findIndex((h) =>
    /вариант|variant|№|вар/i.test(h)
  );

  for (let r = headerIndex + 1; r < rawRows.length; r++) {
    const row = rawRows[r];
    if (!row || row.length === 0) continue;

    const variantVal =
      variantColIdx >= 0 && row[variantColIdx] !== undefined
        ? row[variantColIdx]
        : r - headerIndex;

    const params: Record<string, number | string> = {};
    headers.forEach((h, cIdx) => {
      if (cIdx !== variantColIdx && row[cIdx] !== undefined) {
        const val = row[cIdx];
        const num = parseFloat(val);
        params[h] = !isNaN(num) ? num : val;
      }
    });

    if (Object.keys(params).length > 0) {
      variants.push({
        variant: variantVal,
        params,
      });
    }
  }

  const detectedParameters = headers.filter(
    (_, idx) => idx !== variantColIdx
  );

  return {
    sheets: workbook.SheetNames,
    rawRows,
    variants,
    detectedParameters,
  };
}

/**
 * Extract STO formatting specifications from text/docx
 */
export function extractSTOSpecs(text: string, currentSTO: STOSettings): Partial<STOSettings> {
  const updates: Partial<STOSettings> = {};

  // Check margins
  const leftMarginMatch = text.match(/левое\s*(?:поле)?\s*[:–—\-]?\s*(\d+)\s*(?:мм|см)/i);
  if (leftMarginMatch) {
    const val = parseInt(leftMarginMatch[1], 10);
    updates.marginsMm = {
      ...currentSTO.marginsMm,
      left: val > 10 ? val : val * 10,
    };
  }

  const rightMarginMatch = text.match(/правое\s*(?:поле)?\s*[:–—\-]?\s*(\d+)\s*(?:мм|см)/i);
  if (rightMarginMatch) {
    const val = parseInt(rightMarginMatch[1], 10);
    updates.marginsMm = {
      ...(updates.marginsMm || currentSTO.marginsMm),
      right: val > 10 ? val : val * 10,
    };
  }

  // Check font size
  const fontMatch = text.match(/(?:шрифт|кегль)\s*[:–—\-]?\s*(\d+)\s*(?:пт|pt)?/i);
  if (fontMatch) {
    const size = parseInt(fontMatch[1], 10);
    if (size >= 10 && size <= 18) updates.fontSizePt = size;
  }

  // Line spacing
  if (/1[,.]5\s*(?:интервал|межстрочный)/i.test(text)) {
    updates.lineSpacing = 1.5;
  } else if (/одинарный/i.test(text)) {
    updates.lineSpacing = 1.0;
  }

  // Figure captions
  if (/рисунок\s*1\s*[–—\-]/i.test(text)) {
    updates.figureCaptionPrefix = 'Рисунок';
  } else if (/рис\.\s*1/i.test(text)) {
    updates.figureCaptionPrefix = 'Рис.';
  }

  // Stamp requirement
  if (/ескд|основная\s*надпись|гост\s*2\.104|штамп/i.test(text)) {
    updates.showGostStamp = true;
  }

  return updates;
}

/**
 * Generate a downloadable sample DOCX file for testing
 */
export function downloadSampleDocx() {
  const content = `МИНИСТЕРСТВО НАУКИ И ВЫСШЕГО ОБРАЗОВАНИЯ РОССИЙСКОЙ ФЕДЕРАЦИИ
Кафедра «Теоретические основы электротехники»

РАСЧЕТНО-ГРАФИЧЕСКОЕ ЗАДАНИЕ
Дисциплина: «Теоретические основы электротехники»
Тема: «Расчет линейной электрической цепи синусоидального тока и построение векторных диаграмм»

ЦЕЛЬ РАБОТЫ:
Освоить методы расчета разветвленных цепей переменного синусоидального тока символическим (комплексным) методом, научиться определять резонансные режимы, составлять баланс активных и реактивных мощностей, а также строить в масштабе векторные диаграммы токов и потенциальные топографические диаграммы напряжений.

СОДЕРЖАНИЕ ЗАДАНИЯ:
1. Записать мгновенные значения ЭДС и комплексные действующие значения источников.
2. Определить комплексные сопротивления и проводимости всех ветвей цепи.
3. Рассчитать токи во всех ветвях схемы комплексным методом (законы Кирхгофа / метод узловых потенциалов).
4. Определить падения напряжений на каждом элементе цепи (резисторы, катушки, конденсаторы).
5. Проверить правильность расчета составлением баланса активных и реактивных мощностей с определением относительной погрешности.
6. Выбрать масштабы по току (m_I, А/см) и напряжению (m_U, В/см) и построить на комплексной плоскости векторную диаграмму токов и топографическую диаграмму напряжений.
7. Сделать вывод по результатам работы.`;

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Задание_ТОЭ_РГЗ_Образец.txt';
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Generate a downloadable sample XLSX spreadsheet with variants
 */
export function downloadSampleXlsx() {
  const headers = ['Вариант', 'E, В', 'psi_E, град', 'f, Гц', 'R1, Ом', 'R2, Ом', 'L1, мГн', 'C1, мкФ', 'R3, Ом', 'L2, мГн'];
  const data = [headers];

  for (let v = 1; v <= 20; v++) {
    data.push([
      `Вариант ${v}`,
      (100 + v * 10).toString(),
      (v * 15 - 45).toString(),
      '50',
      (10 + (v % 5) * 2).toString(),
      (15 + (v % 4) * 3).toString(),
      (31.8 + (v % 3) * 5).toFixed(1),
      (159.2 - (v % 4) * 10).toFixed(1),
      (20 + (v % 6) * 2).toString(),
      (40.0 + (v % 5) * 4).toFixed(1),
    ]);
  }

  const ws = XLSX.utils.aoa_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Варианты_РГЗ');
  XLSX.writeFile(wb, 'Таблица_Вариантов_ТОЭ.xlsx');
}

/**
 * Generate a downloadable sample STO guidelines file
 */
export function downloadSampleSTO() {
  const stoText = `СТАНДАРТ ОРГАНИЗАЦИИ (СТО ТОЭ-2024)
ПРАВИЛА ОФОРМЛЕНИЯ СТУДЕНЧЕСКИХ РАСЧЕТНО-ГРАФИЧЕСКИХ ЗАДАНИЙ (РГЗ/РГР)

1. ОБЩИЕ ТРЕБОВАНИЯ
1.1. Отчет оформляется на листах формата А4 (210х297 мм).
1.2. Размеры полей:
    - левое поле: 30 мм (для переплета);
    - правое поле: 10 мм;
    - верхнее поле: 20 мм;
    - нижнее поле: 20 мм.
1.3. Основной текст печатается шрифтом Times New Roman (или PT Serif), кегль 14 пт.
1.4. Межстрочный интервал — 1.5.
1.5. Абзацный отступ (красная строка) — 1.25 см.

2. ОФОРМЛЕНИЕ ФОРМУЛ И РАСЧЕТОВ
2.1. Формулы выделяются в отдельную строку. Нумерация формул сквозная арабскими цифрами в круглых скобках в крайнем правом положении, например: (1).
2.2. Пояснения значений символов и числовых коэффициентов приводятся непосредственно под формулой в той же последовательности, в какой они даны в формуле. Первая строка начинается со слова «где» без двоеточия.
2.3. В расчетах обязательно приводится буквенная формула, затем промежуточная подстановка численных значений, затем итоговый результат с указанием единицы измерения по системе СИ (В, А, Ом, Вт, вар, В·А, Гц, с).

3. ОФОРМЛЕНИЕ ИЛЛЮСТРАЦИЙ, СХЕМ И ДИАГРАММ
3.1. Все чертежи, графики, векторные и топографические диаграммы именуются словом «Рисунок».
3.2. Подрисуночная подпись размещается по центру под рисунком:
     Рисунок 1 – Расчетная схема цепи
     Рисунок 2 – Векторная диаграмма токов и напряжений
3.3. Векторные диаграммы строятся на комплексной плоскости с указанием действительной оси (+1) и мнимой (+j), с выбором масштабов по току (m_I) и напряжению (m_U).

4. ОФОРМЛЕНИЕ ТАБЛИЦ
4.1. Таблицы нумеруются арабскими цифрами: Таблица 1 – Баланс мощностей.
4.2. Погрешность сходимости баланса мощностей не должна превышать 0.1%.`;

  const blob = new Blob([stoText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'СТО_Оформление_РГЗ_ТОЭ.txt';
  a.click();
  URL.revokeObjectURL(url);
}
