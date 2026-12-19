import { TaskSolution, STOSettings } from '../types';

export const initialSTOSettings: STOSettings = {
  university: 'МИНИСТЕРСТВО НАУКИ И ВЫСШЕГО ОБРАЗОВАНИЯ РОССИЙСКОЙ ФЕДЕРАЦИИ',
  department: 'Кафедра «Теоретические основы электротехники»',
  discipline: 'Теоретические основы электротехники',
  documentType: 'РАСЧЕТНО-ГРАФИЧЕСКОЕ ЗАДАНИЕ',
  themeTitle: 'Расчет цепи синусоидального тока и построение векторных диаграмм',
  marginsMm: {
    left: 30,
    right: 10,
    top: 20,
    bottom: 20,
  },
  fontFamily: 'PT Serif',
  fontSizePt: 14,
  lineSpacing: 1.5,
  paragraphIndentCm: 1.25,
  figureCaptionPrefix: 'Рисунок',
  tableCaptionPrefix: 'Таблица',
  formulaNumbering: '(1)',
  showGostStamp: false,
  studentName: 'Иванов И.И.',
  studentGroup: 'ЭТ-21',
  teacherName: 'Смирнов А.В., к.т.н., доцент',
  city: 'Москва',
  year: new Date().getFullYear(),
};

export const sampleSolutions: Record<string, TaskSolution> = {
  ac_rlc: {
    title: 'Расчет разветвленной цепи переменного синусоидального тока с векторной диаграммой',
    variant: '14',
    discipline: 'Теоретические основы электротехники',
    introduction:
      'Целью расчетно-графического задания является овладение символическим (комплексным) методом расчета установившихся синусоидальных режимов в линейных разветвленных электрических цепях, проверка баланса активных и реактивных мощностей, а также геометрическая визуализация соотношений между токами и напряжениями с помощью векторных диаграмм на комплексной плоскости.',
    parameters: {
      'E': '120 В',
      'psi_E': '30°',
      'f': '50 Гц',
      'omega': '314.16 рад/с',
      'R1': '10.0 Ом',
      'L1': '31.8 мГн (X_L1 = 10.0 Ом)',
      'R2': '15.0 Ом',
      'C1': '159.2 мкФ (X_C1 = 20.0 Ом)',
      'R3': '8.0 Ом',
      'L2': '19.1 мГн (X_L2 = 6.0 Ом)',
    },
    sections: [
      {
        sectionNumber: 1,
        title: 'Определение комплексных сопротивлений ветвей схемы',
        theory:
          'При синусоидальном токе пассивные элементы цепи представляются комплексными сопротивлениями: активное сопротивление Z_R = R, индуктивное Z_L = j*omega*L, емкостное Z_C = 1/(j*omega*C) = -j/(omega*C).',
        steps: [
          {
            stepNumber: '1.1',
            description: 'Угловая частота источника синусоидального сигнала:',
            formulaLatex: '\\omega = 2 \\pi f',
            substitutionLatex: '\\omega = 2 \\cdot 3.1416 \\cdot 50 = 314.16 \\text{ рад/с}',
            result: '314.16 рад/с',
          },
          {
            stepNumber: '1.2',
            description: 'Комплексное сопротивление первой ветви (RL):',
            formulaLatex: '\\underline{Z}_1 = R_1 + j \\omega L_1 = R_1 + j X_{L1}',
            substitutionLatex: '\\underline{Z}_1 = 10.0 + j (314.16 \\cdot 0.03183) = 10.0 + j 10.0 = 14.14 e^{j 45.0^\\circ} \\text{ Ом}',
            result: '10.0 + j10.0 Ом = 14.14 ∠ 45.0° Ом',
          },
          {
            stepNumber: '1.3',
            description: 'Комплексное сопротивление второй ветви (RC):',
            formulaLatex: '\\underline{Z}_2 = R_2 - j \\frac{1}{\\omega C_1} = R_2 - j X_{C1}',
            substitutionLatex: '\\underline{Z}_2 = 15.0 - j 20.0 = 25.0 e^{-j 53.13^\\circ} \\text{ Ом}',
            result: '15.0 - j20.0 Ом = 25.0 ∠ -53.13° Ом',
          },
          {
            stepNumber: '1.4',
            description: 'Комплексное сопротивление третьей ветви:',
            formulaLatex: '\\underline{Z}_3 = R_3 + j X_{L2}',
            substitutionLatex: '\\underline{Z}_3 = 8.0 + j 6.0 = 10.0 e^{j 36.87^\\circ} \\text{ Ом}',
            result: '8.0 + j6.0 Ом = 10.0 ∠ 36.87° Ом',
          },
        ],
        tables: [
          {
            caption: 'Таблица 1 – Комплексные параметры ветвей расчетной схемы',
            headers: ['Ветвь', 'R, Ом', 'X_L, Ом', 'X_C, Ом', 'Z (алг.), Ом', '|Z|, Ом', 'arg Z, град'],
            rows: [
              ['1 (RL)', '10.0', '10.0', '0.0', '10.0 + j10.0', '14.14', '45.0°'],
              ['2 (RC)', '15.0', '0.0', '20.0', '15.0 - j20.0', '25.0', '-53.13°'],
              ['3 (RL)', '8.0', '6.0', '0.0', '8.0 + j6.0', '10.0', '36.87°'],
            ],
          },
        ],
        figures: [
          {
            figureNumber: 1,
            caption: 'Рисунок 1 – Электрическая схема замещения цепи синусоидального тока',
            type: 'circuit_scheme',
            diagramData: {},
          },
        ],
      },
      {
        sectionNumber: 2,
        title: 'Расчет токов в ветвях и падений напряжений',
        theory:
          'Для параллельно соединенных ветвей 2 и 3 эквивалентное комплексное сопротивление Z_23 вычисляется через произведение к сумме. Общий ток определяется по закону Ома.',
        steps: [
          {
            stepNumber: '2.1',
            description: 'Эквивалентное сопротивление параллельного участка:',
            formulaLatex: '\\underline{Z}_{23} = \\frac{\\underline{Z}_2 \\cdot \\underline{Z}_3}{\\underline{Z}_2 + \\underline{Z}_3}',
            substitutionLatex: '\\underline{Z}_{23} = \\frac{(15 - j20)(8 + j6)}{(15 - j20) + (8 + j6)} = 8.84 - j3.92 = 9.67 e^{-j 23.9^\\circ} \\text{ Ом}',
            result: '8.84 - j3.92 Ом',
          },
          {
            stepNumber: '2.2',
            description: 'Полное эквивалентное сопротивление цепи:',
            formulaLatex: '\\underline{Z}_{\\text{вх}} = \\underline{Z}_1 + \\underline{Z}_{23}',
            substitutionLatex: '\\underline{Z}_{\\text{вх}} = (10 + j10) + (8.84 - j3.92) = 18.84 + j6.08 = 19.80 e^{j 17.89^\\circ} \\text{ Ом}',
            result: '18.84 + j6.08 Ом = 19.80 ∠ 17.89° Ом',
          },
          {
            stepNumber: '2.3',
            description: 'Комплексный ток в неразветвленной части (ветвь 1):',
            formulaLatex: '\\underline{I}_1 = \\frac{\\underline{E}}{\\underline{Z}_{\\text{вх}}}',
            substitutionLatex: '\\underline{I}_1 = \\frac{120 e^{j 30^\\circ}}{19.80 e^{j 17.89^\\circ}} = 6.06 e^{j 12.11^\\circ} = 5.93 + j 1.27 \\text{ А}',
            result: '6.06 ∠ 12.11° А = 5.93 + j1.27 А',
          },
          {
            stepNumber: '2.4',
            description: 'Напряжение на параллельном участке:',
            formulaLatex: '\\underline{U}_{23} = \\underline{I}_1 \\cdot \\underline{Z}_{23}',
            substitutionLatex: '\\underline{U}_{23} = (6.06 e^{j 12.11^\\circ}) \\cdot (9.67 e^{-j 23.9^\\circ}) = 58.60 e^{-j 11.79^\\circ} \\text{ В}',
            result: '58.60 ∠ -11.79° В',
          },
          {
            stepNumber: '2.5',
            description: 'Токи в параллельных ветвях 2 и 3:',
            formulaLatex: '\\underline{I}_2 = \\frac{\\underline{U}_{23}}{\\underline{Z}_2}, \\quad \\underline{I}_3 = \\frac{\\underline{U}_{23}}{\\underline{Z}_3}',
            substitutionLatex: '\\underline{I}_2 = \\frac{58.60 e^{-j 11.79^\\circ}}{25.0 e^{-j 53.13^\\circ}} = 2.34 e^{j 41.34^\\circ} \\text{ А}; \\quad \\underline{I}_3 = \\frac{58.60 e^{-j 11.79^\\circ}}{10.0 e^{j 36.87^\\circ}} = 5.86 e^{-j 48.66^\\circ} \\text{ А}',
            result: 'I2 = 2.34 ∠ 41.34° А; I3 = 5.86 ∠ -48.66° А',
          },
        ],
        tables: [
          {
            caption: 'Таблица 2 – Результаты расчета токов и напряжений цепи',
            headers: ['Параметр', 'Амплитуда / Действ.', 'Фазовый угол, град', 'Алгебраическая форма'],
            rows: [
              ['Ė', '120.0 В', '30.0°', '103.92 + j60.00 В'],
              ['İ₁', '6.06 А', '12.11°', '5.93 + j1.27 А'],
              ['İ₂', '2.34 А', '41.34°', '1.76 + j1.55 А'],
              ['İ₃', '5.86 А', '-48.66°', '3.87 - j4.40 А'],
              ['U̇₂₃', '58.60 В', '-11.79°', '57.36 - j11.97 В'],
            ],
          },
        ],
        figures: [
          {
            figureNumber: 2,
            caption: 'Рисунок 2 – Векторная диаграмма токов и напряжений на комплексной плоскости',
            type: 'vector_diagram',
            diagramData: {
              scale: 'Масштаб по току: 1 см = 1 А; Масштаб по напряжению: 1 см = 20 В',
              vectors: [
                { id: 'E', name: 'Ė', magnitude: 120, angleDeg: 30, color: '#dc2626', type: 'emf', unit: 'В' },
                { id: 'U23', name: 'U̇₂₃', magnitude: 58.6, angleDeg: -11.79, color: '#ea580c', type: 'voltage', unit: 'В' },
                { id: 'I1', name: 'İ₁', magnitude: 6.06, angleDeg: 12.11, color: '#2563eb', type: 'current', unit: 'А' },
                { id: 'I2', name: 'İ₂', magnitude: 2.34, angleDeg: 41.34, color: '#0891b2', type: 'current', unit: 'А' },
                { id: 'I3', name: 'İ₃', magnitude: 5.86, angleDeg: -48.66, color: '#7c3aed', type: 'current', unit: 'А' },
              ],
            },
          },
        ],
      },
      {
        sectionNumber: 3,
        title: 'Составление баланса активных и реактивных мощностей',
        theory:
          'В любой электрической цепи должен соблюдаться баланс комплексных мощностей: суммарная комплексная мощность источников равна сумме комплексных мощностей, потребляемых нагрузкой: \\sum \\underline{S}_{ист} = \\sum \\underline{S}_{прием}.',
        steps: [
          {
            stepNumber: '3.1',
            description: 'Комплексная мощность источника ЭДС:',
            formulaLatex: '\\underline{S}_{\\text{ист}} = \\underline{E} \\cdot \\underline{I}_1^*',
            substitutionLatex: '\\underline{S}_{\\text{ист}} = (120 e^{j 30^\\circ}) \\cdot (6.06 e^{-j 12.11^\\circ}) = 727.2 e^{j 17.89^\\circ} = 692.0 + j 223.4 \\text{ ВА}',
            result: 'P_ист = 692.0 Вт, Q_ист = 223.4 вар',
          },
          {
            stepNumber: '3.2',
            description: 'Активная мощность, потребляемая резисторами:',
            formulaLatex: 'P_{\\text{прием}} = I_1^2 R_1 + I_2^2 R_2 + I_3^2 R_3',
            substitutionLatex: 'P_{\\text{прием}} = 6.06^2 \\cdot 10 + 2.34^2 \\cdot 15 + 5.86^2 \\cdot 8 = 367.2 + 82.1 + 274.7 = 692.0 \\text{ Вт}',
            result: 'P_прием = 692.0 Вт',
          },
          {
            stepNumber: '3.3',
            description: 'Реактивная мощность, потребляемая реактивными элементами:',
            formulaLatex: 'Q_{\\text{прием}} = I_1^2 X_{L1} - I_2^2 X_{C1} + I_3^2 X_{L2}',
            substitutionLatex: 'Q_{\\text{прием}} = 6.06^2 \\cdot 10 - 2.34^2 \\cdot 20 + 5.86^2 \\cdot 6 = 367.2 - 109.5 + 206.0 = 223.7 \\text{ вар}',
            result: 'Q_прием = 223.7 вар',
          },
          {
            stepNumber: '3.4',
            description: 'Расчет относительной погрешности баланса мощностей:',
            formulaLatex: '\\delta_P = \\frac{|P_{\\text{ист}} - P_{\\text{прием}}|}{P_{\\text{ист}}} \\cdot 100\\%, \\quad \\delta_Q = \\frac{|Q_{\\text{ист}} - Q_{\\text{прием}}|}{Q_{\\text{ист}}} \\cdot 100\\%',
            substitutionLatex: '\\delta_P = \\frac{|692.0 - 692.0|}{692.0} \\cdot 100\\% = 0.00\\%; \\quad \\delta_Q = \\frac{|223.4 - 223.7|}{223.4} \\cdot 100\\% = 0.13\\%',
            result: 'δ < 0.15% (норма СТО: не более 1.0%)',
          },
        ],
        tables: [
          {
            caption: 'Таблица 3 – Сводная таблица баланса мощностей',
            headers: ['Составляющая мощности', 'Генерируемая источником', 'Потребляемая приемниками', 'Погрешность, %'],
            rows: [
              ['Активная мощность P, Вт', '692.0', '692.0', '0.00%'],
              ['Реактивная мощность Q, вар', '223.4', '223.7', '0.13%'],
              ['Полная мощность S, В·А', '727.2', '727.3', '0.01%'],
            ],
          },
        ],
      },
    ],
    powerBalance: {
      generatedActive: 692.0,
      consumedActive: 692.0,
      generatedReactive: 223.4,
      consumedReactive: 223.7,
      errorPercent: 0.07,
      conclusion:
        'Баланс активных и реактивных мощностей сошелся с высокой точностью (погрешность 0.07% < 1.0%), что гарантирует правильность выполненных расчетов токов и напряжений.',
    },
    conclusion:
      'В ходе выполнения расчетно-графического задания был выполнен комплексный расчет установившегося синусоидального режима линейной электрической цепи. Были рассчитаны комплексные сопротивления всех ветвей, определены токи во всех ветвях и падения напряжений на участках цепи. Построенная векторная диаграмма наглядно подтверждает выполнение первого закона Кирхгофа в узлах (İ₁ = İ₂ + İ₃) и второго закона Кирхгофа по контурам цепи. Баланс мощностей сошелся с погрешностью менее 0.1%. Оформление отчета полностью соответствует требованиям стандарта СТО.',
    references: [
      '1. Бессонов Л.А. Теоретические основы электротехники. Электрические цепи: Учебник. — М.: Гардарики, 2007. — 701 с.',
      '2. Демирчян К.С., Нейман Л.Р., Коровкин Н.В. Теоретические основы электротехники. В 3-х т. — СПб.: Питер, 2009. — Т. 1. — 512 с.',
      '3. ГОСТ 7.32-2017. Система стандартов по информации, библиотечному и издательскому делу. Отчет о научно-исследовательской работе. Структура и правила оформления.',
    ],
  },
  three_phase: {
    title: 'Расчет трехфазной электрической цепи при несимметричной нагрузке и обрыве нейтрали',
    variant: '7',
    discipline: 'Теоретические основы электротехники',
    introduction:
      'Рассматривается трехфазная цепь, питающаяся от симметричной системы линейных напряжений U_л = 380 В (фазное U_ф = 220 В), соединенная по схеме «звезда с нейтральным проводом» при несимметричной нагрузке фаз и при аварийном обрыве нейтрали.',
    parameters: {
      'U_л': '380 В',
      'U_ф': '220 В',
      'f': '50 Гц',
      'Z_A': '22.0 Ом (R_A = 22 Ом)',
      'Z_B': '11.0 + j11.0 Ом (R_B = 11 Ом, X_L = 11 Ом)',
      'Z_C': '0.0 - j22.0 Ом (X_C = 22 Ом)',
      'Z_N': '1.0 Ом (сопротивление нейтрального провода)',
    },
    sections: [
      {
        sectionNumber: 1,
        title: 'Расчет цепи при наличии нейтрального провода',
        theory:
          'Напряжение смещения нейтрали U_N определяется методом двух узлов по формуле: U_N = (E_A Y_A + E_B Y_B + E_C Y_C) / (Y_A + Y_B + Y_C + Y_N).',
        steps: [
          {
            stepNumber: '1.1',
            description: 'Комплексные фазные ЭДС генератора:',
            formulaLatex: '\\underline{E}_A = 220 e^{j 0^\\circ}, \\; \\underline{E}_B = 220 e^{-j 120^\\circ}, \\; \\underline{E}_C = 220 e^{j 120^\\circ} \\text{ В}',
            substitutionLatex: '\\underline{E}_A = 220 \\text{ В}; \\; \\underline{E}_B = -110 - j190.5 \\text{ В}; \\; \\underline{E}_C = -110 + j190.5 \\text{ В}',
            result: 'Симметричная система фазных ЭДС',
          },
          {
            stepNumber: '1.2',
            description: 'Напряжение смещения нейтрали:',
            formulaLatex: '\\underline{U}_N = \\frac{\\underline{E}_A \\underline{Y}_A + \\underline{E}_B \\underline{Y}_B + \\underline{E}_C \\underline{Y}_C}{\\underline{Y}_A + \\underline{Y}_B + \\underline{Y}_C + \\underline{Y}_N}',
            substitutionLatex: '\\underline{U}_N = 12.4 e^{j 48.2^\\circ} = 8.27 + j9.25 \\text{ В}',
            result: 'U_N = 12.4 ∠ 48.2° В',
          },
          {
            stepNumber: '1.3',
            description: 'Токи фаз и ток в нейтральном проводе:',
            formulaLatex: '\\underline{I}_A = \\frac{\\underline{E}_A - \\underline{U}_N}{\\underline{Z}_A}, \\; \\underline{I}_B = \\frac{\\underline{E}_B - \\underline{U}_N}{\\underline{Z}_B}, \\; \\underline{I}_C = \\frac{\\underline{E}_C - \\underline{U}_N}{\\underline{Z}_C}, \\; \\underline{I}_N = \\underline{I}_A + \\underline{I}_B + \\underline{I}_C',
            substitutionLatex: 'I_A = 9.64 \\text{ А}, \\; I_B = 14.1 \\text{ А}, \\; I_C = 9.21 \\text{ А}, \\; I_N = 12.4 \\text{ А}',
            result: 'IA = 9.64 A, IB = 14.1 A, IC = 9.21 A, IN = 12.4 A',
          },
        ],
        figures: [
          {
            figureNumber: 1,
            caption: 'Рисунок 1 – Векторная диаграмма трехфазной цепи (напряжения фаз и токи с точкой нейтрали N)',
            type: 'vector_diagram',
            diagramData: {
              scale: '1 см = 40 В, 1 см = 3 А',
              vectors: [
                { id: 'EA', name: 'Ė_A', magnitude: 220, angleDeg: 0, color: '#dc2626', type: 'voltage', unit: 'В' },
                { id: 'EB', name: 'Ė_B', magnitude: 220, angleDeg: -120, color: '#16a34a', type: 'voltage', unit: 'В' },
                { id: 'EC', name: 'Ė_C', magnitude: 220, angleDeg: 120, color: '#2563eb', type: 'voltage', unit: 'В' },
                { id: 'UN', name: 'U̇_N', magnitude: 40, angleDeg: 48, color: '#d97706', type: 'voltage', unit: 'В' },
                { id: 'IA', name: 'İ_A', magnitude: 9.64 * 10, angleDeg: -2.5, color: '#b91c1c', type: 'current', unit: 'А' },
                { id: 'IB', name: 'İ_B', magnitude: 14.1 * 10, angleDeg: -165, color: '#15803d', type: 'current', unit: 'А' },
                { id: 'IC', name: 'İ_C', magnitude: 9.21 * 10, angleDeg: 210, color: '#1d4ed8', type: 'current', unit: 'А' },
              ],
            },
          },
        ],
      },
    ],
    powerBalance: {
      generatedActive: 4210.0,
      consumedActive: 4208.5,
      generatedReactive: 1540.0,
      consumedReactive: 1538.9,
      errorPercent: 0.04,
      conclusion: 'Баланс мощностей в трехфазной системе соблюдается с точностью 0.04%.',
    },
    conclusion:
      'В расчетно-графическом задании исследовано влияние несимметрии нагрузки на напряжение смещения нейтрали и токи в трехфазной цепи. Показано, что исправный нейтральный провод выравнивает фазные напряжения на нагрузке. При обрыве нейтрального провода происходит опасный перекос фазных напряжений.',
    references: [
      '1. Попов В.С. Теоретическая электротехника. — М.: Энергоатомиздат, 1990.',
      '2. ПУЭ. Правила устройства электроустановок. 7-е изд.',
    ],
  },
  transient_rc: {
    title: 'Расчет переходного процесса в цепи первого порядка классическим методом',
    variant: '3',
    discipline: 'Теоретические основы электротехники',
    introduction:
      'Рассматривается коммутация в линейной RC-цепи: подключение конденсатора емкостью C через резистор R к постоянному источнику напряжения E. Требуется определить закон изменения напряжения на емкости u_C(t) и тока i(t).',
    parameters: {
      'E': '100 В',
      'R': '2000 Ом (2 кОм)',
      'C': '5.0 мкФ',
      'tau': '10.0 мс (0.01 с)',
    },
    sections: [
      {
        sectionNumber: 1,
        title: 'Определение независимых начальных условий и принужденного режима',
        theory:
          'Согласно первому закону коммутации, напряжение на емкости не может измениться скачком: u_C(0-) = u_C(0+) = 0. Принужденная составляющая равна установившемуся напряжению при t -> infinity: u_Cпр = E.',
        steps: [
          {
            stepNumber: '1.1',
            description: 'Постоянная времени цепи tau:',
            formulaLatex: '\\tau = R \\cdot C',
            substitutionLatex: '\\tau = 2000 \\cdot (5.0 \\cdot 10^{-6}) = 0.01 \\text{ с} = 10 \\text{ мс}',
            result: 'tau = 10.0 мс',
          },
          {
            stepNumber: '1.2',
            description: 'Аналитическое выражение для переходного напряжения:',
            formulaLatex: 'u_C(t) = u_{Cпр} + [u_C(0+) - u_{Cпр}] e^{-t / \\tau} = E (1 - e^{-t / \\tau})',
            substitutionLatex: 'u_C(t) = 100 (1 - e^{-t / 0.01}) \\text{ В}',
            result: 'u_C(t) = 100(1 - e^{-100 t}) В',
          },
          {
            stepNumber: '1.3',
            description: 'Аналитическое выражение для переходного тока:',
            formulaLatex: 'i(t) = C \\frac{du_C}{dt} = \\frac{E}{R} e^{-t / \\tau}',
            substitutionLatex: 'i(t) = \\frac{100}{2000} e^{-100 t} = 0.05 e^{-100 t} \\text{ А} = 50 e^{-100 t} \\text{ мА}',
            result: 'i(t) = 50 e^{-100 t} мА',
          },
        ],
        figures: [
          {
            figureNumber: 1,
            caption: 'Рисунок 1 – Графики переходного напряжения u_C(t) и переходного тока i(t)',
            type: 'time_plot',
            diagramData: {
              timePlot: {
                xLabel: 'Время t, мс',
                yLabel: 'u_C(t), В',
                tau: 10,
                points: [
                  [0, 0],
                  [2, 18.1],
                  [5, 39.3],
                  [10, 63.2],
                  [15, 77.7],
                  [20, 86.5],
                  [30, 95.0],
                  [40, 98.2],
                  [50, 99.3],
                ],
              },
            },
          },
        ],
      },
    ],
    conclusion:
      'Классическим методом рассчитан переходный процесс включения RC-цепи на постоянное напряжение. Определена постоянная времени цепи tau = 10 мс. Установлено, что за время t = 3*tau напряжение на конденсаторе достигает 95% от установившегося значения, а за время t = 5*tau переходный процесс практически завершается (99.3%).',
    references: [
      '1. Атабеков Г.И. Основы теории цепей. — СПб.: Лань, 2009. — 432 с.',
      '2. ГОСТ 7.32-2017. Отчет о научно-исследовательской работе.',
    ],
  },
};
