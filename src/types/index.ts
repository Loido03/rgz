export interface ComplexNumber {
  re: number;
  im: number;
}

export interface PhasorVector {
  id: string;
  name: string;
  magnitude: number;
  angleDeg: number;
  color: string;
  type: 'current' | 'voltage' | 'emf' | 'resultant';
  unit: string;
  startX?: number;
  startY?: number;
}

export interface CircuitElement {
  id: string;
  type: 'R' | 'L' | 'C' | 'E' | 'J' | 'wire';
  name: string;
  value: number;
  unit: string;
  nodeFrom: string;
  nodeTo: string;
}

export interface CalculationStep {
  stepNumber: string;
  description: string;
  formulaLatex: string;
  substitutionLatex: string;
  result: string;
  explanation?: string;
}

export interface ReportTable {
  caption: string;
  headers: string[];
  rows: (string | number)[][];
}

export interface DiagramData {
  scale?: string;
  vectors?: PhasorVector[];
  potentials?: { point: string; phi: number; rCoord: number }[];
  timePlot?: {
    xLabel: string;
    yLabel: string;
    tau: number;
    points: [number, number][];
  };
}

export interface ReportFigure {
  figureNumber: number;
  caption: string;
  type: 'vector_diagram' | 'circuit_scheme' | 'time_plot' | 'topographic';
  diagramData: DiagramData;
}

export interface ReportSection {
  sectionNumber: number;
  title: string;
  theory: string;
  steps: CalculationStep[];
  tables?: ReportTable[];
  figures?: ReportFigure[];
}

export interface PowerBalance {
  generatedActive: number;
  consumedActive: number;
  generatedReactive: number;
  consumedReactive: number;
  errorPercent: number;
  conclusion: string;
}

export interface TaskSolution {
  title: string;
  variant: number | string;
  discipline: string;
  introduction: string;
  parameters: Record<string, string | number>;
  sections: ReportSection[];
  powerBalance?: PowerBalance;
  conclusion: string;
  references: string[];
}

export interface STOSettings {
  university: string;
  department: string;
  discipline: string;
  documentType: string;
  themeTitle: string;
  marginsMm: {
    left: number;
    right: number;
    top: number;
    bottom: number;
  };
  fontFamily: string;
  fontSizePt: number;
  lineSpacing: number;
  paragraphIndentCm: number;
  figureCaptionPrefix: string;
  tableCaptionPrefix: string;
  formulaNumbering: string;
  showGostStamp: boolean;
  studentName: string;
  studentGroup: string;
  teacherName: string;
  city: string;
  year: number;
}

export interface VariantData {
  variant: number | string;
  params: Record<string, number | string>;
}

export interface ParsedAssignment {
  sourceDocxName?: string;
  sourceXlsxName?: string;
  sourceStoName?: string;
  taskTitle: string;
  tasksList: string[];
  variants: VariantData[];
  selectedVariant: number | string;
  extractedParameters: Record<string, number | string>;
  stoSummary?: string;
}
