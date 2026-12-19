import React, { useRef } from 'react';
import { STOSettings } from '../types';
import { parseDocxFile, extractSTOSpecs, downloadSampleSTO } from '../utils/fileParsers';
import { BookOpen, Upload, Download, CheckCircle, FileText, Sliders } from 'lucide-react';

interface STOEditorProps {
  sto: STOSettings;
  onChange: (updated: STOSettings) => void;
  onClose?: () => void;
}

export const STOEditor: React.FC<STOEditorProps> = ({
  sto,
  onChange,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      let text = '';
      if (file.name.endsWith('.docx')) {
        const parsed = await parseDocxFile(file);
        text = parsed.text;
      } else {
        text = await file.text();
      }

      const updates = extractSTOSpecs(text, sto);
      onChange({
        ...sto,
        ...updates,
      });
      alert(`Файл СТО «${file.name}» успешно обработан! Обновлены параметры полей и шрифтов.`);
    } catch (err: any) {
      alert(`Ошибка при чтении файла СТО: ${err?.message || err}`);
    }
  };

  const applyPreset = (preset: 'gost_732' | 'eskd' | 'compact') => {
    if (preset === 'gost_732') {
      onChange({
        ...sto,
        fontFamily: 'PT Serif',
        fontSizePt: 14,
        lineSpacing: 1.5,
        paragraphIndentCm: 1.25,
        marginsMm: { left: 30, right: 10, top: 20, bottom: 20 },
        figureCaptionPrefix: 'Рисунок',
        tableCaptionPrefix: 'Таблица',
        showGostStamp: false,
      });
    } else if (preset === 'eskd') {
      onChange({
        ...sto,
        fontFamily: 'PT Serif',
        fontSizePt: 14,
        lineSpacing: 1.5,
        paragraphIndentCm: 1.25,
        marginsMm: { left: 20, right: 10, top: 20, bottom: 20 },
        figureCaptionPrefix: 'Рисунок',
        tableCaptionPrefix: 'Таблица',
        showGostStamp: true,
      });
    } else {
      onChange({
        ...sto,
        fontFamily: 'PT Serif',
        fontSizePt: 12,
        lineSpacing: 1.15,
        paragraphIndentCm: 1.0,
        marginsMm: { left: 20, right: 10, top: 15, bottom: 15 },
        figureCaptionPrefix: 'Рис.',
        tableCaptionPrefix: 'Таблица',
        showGostStamp: false,
      });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-5 max-w-3xl w-full mx-auto my-4 text-slate-800">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Настройки СТО и ГОСТ (Стандарт оформления отчета)
            </h2>
            <p className="text-xs text-slate-500">
              Управление шрифтами, полями, подрисуночными надписями, штампом ЕСКД и титульным листом
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={downloadSampleSTO}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            title="Скачать образец методички/СТО"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Образец СТО (.txt)</span>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 text-sm font-semibold px-2 py-1"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Upload STO File Banner */}
      <div className="mb-4 p-3 rounded-lg bg-blue-50/70 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600 shrink-0" />
          <div className="text-xs text-blue-900">
            <span className="font-semibold">Прикрепить методичку или файл СТО вуза (.docx, .txt):</span>
            <div className="text-blue-700 text-[11px]">
              Система автоматически извлечет требования к шрифтам, интервалам и размерам полей
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".docx,.txt"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shadow-xs transition cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Выбрать файл СТО</span>
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="mb-4">
        <div className="text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
          <Sliders className="w-3.5 h-3.5 text-slate-500" />
          <span>Быстрые шаблоны стандартов:</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <button
            onClick={() => applyPreset('gost_732')}
            className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition cursor-pointer"
          >
            <div className="font-semibold text-slate-900">ГОСТ 7.32 (ВУЗ СТО)</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              TNR 14пт, 1.5 инт., поля: 30-10-20-20 мм, без штампа
            </div>
          </button>

          <button
            onClick={() => applyPreset('eskd')}
            className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition cursor-pointer"
          >
            <div className="font-semibold text-slate-900">ЕСКД ГОСТ 2.105</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              С основной надписью (штамп 40x15 мм), рамка 20-10-20-20 мм
            </div>
          </button>

          <button
            onClick={() => applyPreset('compact')}
            className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition cursor-pointer"
          >
            <div className="font-semibold text-slate-900">Компактный отчет</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              12пт, 1.15 инт., поля: 20-10-15-15 мм, сокращенные подписи
            </div>
          </button>
        </div>
      </div>

      {/* Parameter Settings Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Left Column: Typography & Margins */}
        <div className="space-y-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
          <div className="font-semibold text-slate-800 border-b border-slate-200 pb-1">
            Параметры верстки и шрифтов
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-slate-600 mb-1">Шрифт:</label>
              <select
                value={sto.fontFamily}
                onChange={(e) => onChange({ ...sto, fontFamily: e.target.value })}
                className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white"
              >
                <option value="PT Serif">PT Serif (Times New Roman аналог)</option>
                <option value="'Times New Roman', serif">Times New Roman</option>
                <option value="serif">Стандартный Serif</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-600 mb-1">Кегль (размер шрифта):</label>
              <select
                value={sto.fontSizePt}
                onChange={(e) => onChange({ ...sto, fontSizePt: parseInt(e.target.value, 10) })}
                className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white"
              >
                <option value={14}>14 пт (стандарт ГОСТ)</option>
                <option value={12}>12 пт</option>
                <option value={11}>11 пт</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-slate-600 mb-1">Межстрочный интервал:</label>
              <select
                value={sto.lineSpacing}
                onChange={(e) => onChange({ ...sto, lineSpacing: parseFloat(e.target.value) })}
                className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white"
              >
                <option value={1.5}>1.5 (полуторный)</option>
                <option value={1.15}>1.15</option>
                <option value={1.0}>1.0 (одинарный)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-600 mb-1">Абзацный отступ (см):</label>
              <input
                type="number"
                step="0.05"
                value={sto.paragraphIndentCm}
                onChange={(e) => onChange({ ...sto, paragraphIndentCm: parseFloat(e.target.value) || 1.25 })}
                className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-600 mb-1">Размеры полей страницы А4 (мм):</label>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              <div>
                <span className="text-[10px] text-slate-500">Левое</span>
                <input
                  type="number"
                  value={sto.marginsMm.left}
                  onChange={(e) =>
                    onChange({
                      ...sto,
                      marginsMm: { ...sto.marginsMm, left: parseInt(e.target.value, 10) || 30 },
                    })
                  }
                  className="w-full px-1.5 py-1 text-center rounded border border-slate-300 bg-white"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-500">Правое</span>
                <input
                  type="number"
                  value={sto.marginsMm.right}
                  onChange={(e) =>
                    onChange({
                      ...sto,
                      marginsMm: { ...sto.marginsMm, right: parseInt(e.target.value, 10) || 10 },
                    })
                  }
                  className="w-full px-1.5 py-1 text-center rounded border border-slate-300 bg-white"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-500">Верхнее</span>
                <input
                  type="number"
                  value={sto.marginsMm.top}
                  onChange={(e) =>
                    onChange({
                      ...sto,
                      marginsMm: { ...sto.marginsMm, top: parseInt(e.target.value, 10) || 20 },
                    })
                  }
                  className="w-full px-1.5 py-1 text-center rounded border border-slate-300 bg-white"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-500">Нижнее</span>
                <input
                  type="number"
                  value={sto.marginsMm.bottom}
                  onChange={(e) =>
                    onChange({
                      ...sto,
                      marginsMm: { ...sto.marginsMm, bottom: parseInt(e.target.value, 10) || 20 },
                    })
                  }
                  className="w-full px-1.5 py-1 text-center rounded border border-slate-300 bg-white"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-slate-200">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={sto.showGostStamp}
                onChange={(e) => onChange({ ...sto, showGostStamp: e.target.checked })}
                className="rounded text-blue-600 focus:ring-blue-500"
              />
              <span className="text-slate-700 font-medium">Штамп (основная надпись по ГОСТ 2.104)</span>
            </label>
          </div>
        </div>

        {/* Right Column: Title Page & Metadata */}
        <div className="space-y-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
          <div className="font-semibold text-slate-800 border-b border-slate-200 pb-1">
            Реквизиты титульного листа
          </div>

          <div>
            <label className="block text-slate-600 mb-1">ВУЗ / Министерство:</label>
            <input
              type="text"
              value={sto.university}
              onChange={(e) => onChange({ ...sto, university: e.target.value })}
              className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white"
            />
          </div>

          <div>
            <label className="block text-slate-600 mb-1">Кафедра:</label>
            <input
              type="text"
              value={sto.department}
              onChange={(e) => onChange({ ...sto, department: e.target.value })}
              className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-slate-600 mb-1">Студент (ФИО):</label>
              <input
                type="text"
                value={sto.studentName}
                onChange={(e) => onChange({ ...sto, studentName: e.target.value })}
                className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-1">Группа:</label>
              <input
                type="text"
                value={sto.studentGroup}
                onChange={(e) => onChange({ ...sto, studentGroup: e.target.value })}
                className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-slate-600 mb-1">Преподаватель:</label>
              <input
                type="text"
                value={sto.teacherName}
                onChange={(e) => onChange({ ...sto, teacherName: e.target.value })}
                className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-1">Город и Год:</label>
              <div className="flex gap-1.5 w-full">
                <input
                  type="text"
                  value={sto.city}
                  onChange={(e) => onChange({ ...sto, city: e.target.value })}
                  className="flex-1 min-w-0 px-2 py-1.5 rounded border border-slate-300 bg-white text-xs"
                />
                <input
                  type="number"
                  value={sto.year}
                  onChange={(e) => onChange({ ...sto, year: parseInt(e.target.value, 10) || 2026 })}
                  className="w-16 shrink-0 px-1 py-1.5 rounded border border-slate-300 bg-white text-center font-mono text-xs"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200">
            <div>
              <label className="block text-slate-600 mb-1">Подпись рисунков:</label>
              <select
                value={sto.figureCaptionPrefix}
                onChange={(e) => onChange({ ...sto, figureCaptionPrefix: e.target.value })}
                className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white"
              >
                <option value="Рисунок">Рисунок N – Название</option>
                <option value="Рис.">Рис. N. Название</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-600 mb-1">Подпись таблиц:</label>
              <select
                value={sto.tableCaptionPrefix}
                onChange={(e) => onChange({ ...sto, tableCaptionPrefix: e.target.value })}
                className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white"
              >
                <option value="Таблица">Таблица N – Название</option>
                <option value="Табл.">Табл. N. Название</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-slate-200 flex justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer flex items-center gap-1.5"
        >
          <CheckCircle className="w-3.5 h-3.5" />
          <span>Применить параметры СТО</span>
        </button>
      </div>
    </div>
  );
};
