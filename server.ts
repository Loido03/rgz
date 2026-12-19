import express from 'express';
import http from 'http';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Server-side Google GenAI instance
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Endpoint to parse electrical engineering task files & STO guidance
app.post('/api/parse-task-and-sto', async (req, res) => {
  try {
    const { docxText, xlsxData, stoText, variantNumber } = req.body;

    if (!apiKey) {
      return res.status(200).json({
        success: true,
        usingFallback: true,
        message: 'No GEMINI_API_KEY configured; local solver will process standard parameters.',
      });
    }

    const prompt = `Ты — ведущий профессор кафедры ТОЭ (Теоретические основы электротехники) и эксперт по оформлению студенческих расчетно-графических заданий (РГЗ/РГР) по стандартам СТО и ГОСТ.
Проанализируй предоставленный текст задания (из DOCX), таблицу вариантов (из XLSX) и требования СТО (Стандарт организации).
Выбран вариант: ${variantNumber || 'по умолчанию (Вариант 1)'}.

Текст задания DOCX:
"""
${docxText?.slice(0, 15000) || 'Не предоставлен'}
"""

Данные XLSX (таблица вариантов):
"""
${JSON.stringify(xlsxData)?.slice(0, 15000) || 'Не предоставлены'}
"""

Требования СТО к оформлению:
"""
${stoText?.slice(0, 8000) || 'Стандартные требования ГОСТ 7.32-2017: шрифт Times New Roman 14пт, межстрочный 1.5, поля Л:30 П:10 В:20 Н:20, подрисуночные надписи: Рисунок 1 - Название, заголовки таблиц: Таблица 1 - Название, нумерация формул справа (1).'}
"""

Извлеки и структурируй данные в формате JSON:
1. university: Название ВУЗа или кафедры (если есть)
2. discipline: "Теоретические основы электротехники" или "Электротехника"
3. title: Название расчетно-графического задания
4. variant: Номер варианта
5. parameters: Объект ключ-значение параметров для выбранного варианта (например, E1, R1, R2, R3, L1, C1, f, I_k) с единицами измерения.
6. tasks: Массив заданий (текст каждого пункта задания, например "1. Рассчитать токи во всех ветвях методом контурных токов", "2. Построить векторную диаграмму токов и топографическую диаграмму напряжений")
7. circuitDescription: Описание схемы (узлы, ветви, источники, конфигурация)
8. stoFormatting: Объект с правилами оформления:
   - margins: { left: number, right: number, top: number, bottom: number } (в мм)
   - fontSize: number (пт, обычно 14)
   - fontName: string ("Times New Roman" / "PT Serif")
   - lineSpacing: number (обычно 1.5)
   - figureCaptionPrefix: string ("Рисунок" или "Рис.")
   - tableCaptionFormat: string
   - formulaNumbering: string ("(1)", "1.1")
   - useGostStamp: boolean

Ответь ИСКЛЮЧИТЕЛЬНО валидным JSON без markdown обертки.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error('Error parsing task and sto with Gemini:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || 'Failed to process files with AI model',
    });
  }
});

// Endpoint to generate full step-by-step solution with formulas, explanations, and diagram coordinates
app.post('/api/solve-task', async (req, res) => {
  try {
    const { taskInfo, variantParameters, stoSettings } = req.body;

    if (!apiKey) {
      return res.status(200).json({
        success: true,
        usingFallback: true,
        message: 'No GEMINI_API_KEY configured; returning algorithmic solution.',
      });
    }

    const prompt = `Ты — ведущий преподаватель ТОЭ (Теоретические основы электротехники) и электротехники.
Составь безупречный, детальный академический отчет по Расчетно-Графическому Заданию (РГЗ) строго по стандартам СТО и ГОСТ.

Информация о задании:
${JSON.stringify(taskInfo, null, 2)}

Параметры варианта:
${JSON.stringify(variantParameters, null, 2)}

Требования СТО к стилю:
${JSON.stringify(stoSettings, null, 2)}

ВАЖНЫЕ ТРЕБОВАНИЯ К РЕШЕНИЮ:
1. Полное теоретическое обоснование каждого шага: законы Ома, законы Кирхгофа, метод контурных токов (МКТ), метод узловых потенциалов (МУП), метод эквивалентного генератора (МЭГ), комплексный метод расчета цепей синусоидального тока, баланс мощностей, переходные процессы.
2. Каждая формула должна быть приведена сначала в общем буквенном виде с пояснением всех символов, затем с подстановкой конкретных числовых значений варианта, и затем полученное итоговое значение с единицей измерения (В, А, Ом, Гн, Ф, Вт, вар, ВА, Гц, с).
3. Комплексные величины записывать в алгебраической ($a + jb$) и показательной ($A e^{j\\psi}$) форме.
4. Проверка правильности: расчет баланса активных и реактивных мощностей $\\sum S_{ист} = \\sum S_{прием}$, расчет относительной погрешности $\\delta = \\frac{|S_{ист} - S_{прием}|}{|S_{ист}|} \\cdot 100\\% < 0.1\\%$.
5. Для векторных диаграмм предоставь точные числовые координаты и векторы:
   - Массив векторов с метками, амплитудами, фазовыми углами (в градусах), цветами и координатами начала/конца.
6. Для схем замещения опиши элементы (узлы, ветви, тип элементов R, L, C, E, J).
7. Оформи все заголовки, подрисуночные надписи ("${stoSettings?.figureCaptionPrefix || 'Рисунок'} N – Название") и таблицы ("${stoSettings?.tableCaptionFormat || 'Таблица'} N – Название") строго по СТО.

Верни ответ в формате JSON:
{
  "title": "Расчет линейной электрической цепи...",
  "introduction": "Введение / цель работы...",
  "sections": [
    {
      "sectionNumber": 1,
      "title": "Название раздела (например, Составление уравнений по законам Кирхгофа)",
      "theory": "Подробное теоретическое введение и обоснование метода...",
      "steps": [
        {
          "stepNumber": "1.1",
          "description": "Пояснение физического смысла и вывод формулы",
          "formulaLatex": "I_1 = \\\\frac{E_1}{R_1 + R_2}",
          "substitutionLatex": "I_1 = \\\\frac{100}{10 + 15} = 4.0 \\\\text{ А}",
          "result": "I_1 = 4.0 А",
          "explanation": "Подробный комментарий к полученному результату"
        }
      ],
      "tables": [
        {
          "caption": "Таблица 1 - Результаты расчета токов в ветвях",
          "headers": ["Ветвь", "Ток, А", "Напряжение, В", "Мощность, Вт"],
          "rows": [["1", "4.0", "40.0", "160.0"]]
        }
      ],
      "figures": [
        {
          "figureNumber": 1,
          "caption": "Рисунок 1 – Векторная диаграмма токов и напряжений",
          "type": "vector_diagram" | "circuit_scheme" | "time_plot" | "topographic",
          "diagramData": {
            "scale": "1 см = 2 А, 1 см = 20 В",
            "vectors": [
              { "id": "I1", "name": "İ₁", "magnitude": 5.0, "angleDeg": 30, "color": "#2563eb", "type": "current", "unit": "А" },
              { "id": "U1", "name": "U̇₁", "magnitude": 100, "angleDeg": 75, "color": "#dc2626", "type": "voltage", "unit": "В" }
            ],
            "potentials": [
              { "point": "a", "phi": 0, "rCoord": 0 },
              { "point": "b", "phi": 100, "rCoord": 10 }
            ],
            "timePlot": {
              "xLabel": "t, мс",
              "yLabel": "u(t), В",
              "tau": 2.5,
              "points": [[0, 0], [1, 33], [2, 55], [5, 86], [10, 98]]
            }
          }
        }
      ]
    }
  ],
  "powerBalance": {
    "generatedActive": 450.2,
    "consumedActive": 450.1,
    "generatedReactive": 120.5,
    "consumedReactive": 120.4,
    "errorPercent": 0.02,
    "conclusion": "Баланс мощностей сошелся с точностью до 0.02% (< 0.1%), что подтверждает правильность расчета."
  },
  "conclusion": "Общие выводы по расчетно-графическому заданию...",
  "references": [
    "1. Демирчян К.С., Нейман Л.Р., Коровкин Н.В. Теоретические основы электротехники. — СПб.: Питер, 2009.",
    "2. Бессонов Л.А. Теоретические основы электротехники: Электрические цепи. — М.: Гардарики, 2007."
  ]
}

Ответь СТРОГО валидным JSON без постороннего текста.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error('Error generating solution with Gemini:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || 'Failed to solve task with AI model',
    });
  }
});

// Endpoint to explain or clarify a specific step or formula in depth
app.post('/api/explain-formula', async (req, res) => {
  try {
    const { formulaLatex, context, question } = req.body;

    if (!apiKey) {
      return res.status(200).json({
        success: true,
        explanation: 'Для полного разбора подключите ключ GEMINI_API_KEY. Формула рассчитывает параметры цепи по законам электротехники.',
      });
    }

    const prompt = `Ты — преподаватель ТОЭ. Студент просит подробно объяснить формулу или шаг решения:
Формула: ${formulaLatex}
Контекст: ${context}
Вопрос студента: ${question || 'Объясни физический смысл формулы, откуда берутся коэффициенты и размерности.'}

Дай понятное, структурированное объяснение на русском языке с указанием физического смысла, закона (Кирхгофа, Ома, Джоуля-Ленца, комплексных амплитуд) и размерностей величин.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });

    return res.json({ success: true, explanation: response.text });
  } catch (error: any) {
    console.error('Error explaining formula:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || 'Failed to get explanation',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const httpServer = http.createServer(app);

  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
