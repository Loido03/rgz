import jsPDF from 'jspdf';
import { domToCanvas } from 'modern-screenshot';

export interface PDFExportOptions {
  filename?: string;
  onProgress?: (percent: number, message: string) => void;
}

/**
 * Generate a multi-page A4 PDF (exact 210 x 297 mm) using browser-native SVG
 * foreignObject rendering via modern-screenshot. Preserves exact baselines,
 * underlines, borders, tables, KaTeX formulas, and exact millimeter dimensions
 * of all technical schematics and diagrams.
 */
export async function generateRgrPdf(
  containerElement: HTMLElement,
  options: PDFExportOptions = {}
): Promise<void> {
  const { filename = 'РГЗ_ТОЭ_Отчет.pdf', onProgress } = options;

  onProgress?.(5, 'Подготовка страниц документа и шрифтов к экспорту...');

  // Ensure web fonts (PT Serif / KaTeX) are fully loaded before capturing
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  // Find all page sections with [data-pdf-page="true"]
  const pageElements = Array.from(
    containerElement.querySelectorAll<HTMLElement>('[data-pdf-page="true"]')
  );

  if (pageElements.length === 0) {
    throw new Error('Не найдены страницы для экспорта в PDF');
  }

  // Create A4 PDF in portrait (exact 210 x 297 mm per ГОСТ 9327-60 / СТО 7.5.04-2019)
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pdfWidth = 210;
  const pdfHeight = 297;

  for (let i = 0; i < pageElements.length; i++) {
    const pageEl = pageElements[i];
    const progressPercent = Math.round(10 + ((i + 1) / pageElements.length) * 82);
    onProgress?.(
      progressPercent,
      `Рендеринг страницы ${i + 1} из ${pageElements.length} (масштаб 1:1 А4)...`
    );

    const rect = pageEl.getBoundingClientRect();
    const width = Math.round(rect.width) || pageEl.offsetWidth;
    const height = Math.round(rect.height) || pageEl.offsetHeight;

    // Render using browser's own layout/text engine at 2.5x (~240 DPI crisp print).
    // Note: intentionally omit font.preferredFormat to avoid modern-screenshot's
    // stateful /g regex bug in filterPreferredFormat that drops alternating @font-face rules.
    const canvas = await domToCanvas(pageEl, {
      scale: 2.5,
      width,
      height,
      backgroundColor: '#ffffff',
      style: {
        margin: '0',
        boxShadow: 'none',
        border: 'none',
        borderColor: 'transparent',
        outline: 'none',
      },
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.96);

    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }

    // Map exact 210x297mm DOM sheet to exact 210x297mm PDF page (1 mm DOM === 1 mm print)
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
  }

  onProgress?.(96, 'Сборка и сохранение PDF файла...');
  pdf.save(filename);
  onProgress?.(100, 'Готово!');
}
