import React, { useState } from 'react';
import katex from 'katex';
import { CalculationStep } from '../types';
import { HelpCircle, ChevronDown, ChevronUp, Sparkles, Loader2 } from 'lucide-react';

interface FormulaBlockProps {
  step: CalculationStep;
  formulaNumberFormat?: string; // e.g. "(1)" or "(1.1)"
}

export const FormulaBlock: React.FC<FormulaBlockProps> = ({
  step,
  formulaNumberFormat,
}) => {
  const [showExplanation, setShowExplanation] = useState(false);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(step.explanation || null);

  const renderKatex = (latex: string, displayMode: boolean = true) => {
    try {
      return (
        <span
          dangerouslySetInnerHTML={{
            __html: katex.renderToString(latex, {
              displayMode,
              throwOnError: false,
              strict: false,
            }),
          }}
        />
      );
    } catch {
      return <code className="font-mono text-sm bg-slate-100 px-1 py-0.5 rounded">{latex}</code>;
    }
  };

  const handleExplainStep = async () => {
    if (aiExplanation) {
      setShowExplanation(!showExplanation);
      return;
    }

    setLoadingAi(true);
    setShowExplanation(true);
    try {
      const res = await fetch('/api/explain-formula', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formulaLatex: step.formulaLatex,
          context: step.description,
          question: `Объясни физический смысл и порядок расчета для формулы: ${step.formulaLatex}`,
        }),
      });
      const data = await res.json();
      if (data.explanation) {
        setAiExplanation(data.explanation);
      } else {
        setAiExplanation('Формула определяет параметры ветви по законам Кирхгофа и Ома в комплексной форме.');
      }
    } catch (err: any) {
      setAiExplanation('Формула связывает действующие значения и фазовые углы токов и напряжений в соответствии с законами электротехники.');
    } finally {
      setLoadingAi(false);
    }
  };

  const eqNumber = formulaNumberFormat || `(${step.stepNumber})`;

  return (
    <div className="my-3 py-2 px-3 rounded-lg bg-slate-50/70 border border-slate-200/80 hover:border-blue-300 transition-colors">
      {/* Description */}
      <div className="flex items-start justify-between gap-2 text-sm text-slate-800 mb-1.5">
        <div className="font-serif leading-relaxed">
          <span className="font-semibold text-blue-700 mr-2">{step.stepNumber}.</span>
          {step.description}
        </div>
        <button
          onClick={handleExplainStep}
          title="Подробный теоретический разбор формулы с Gemini AI"
          className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 shrink-0 px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 transition cursor-pointer"
        >
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>Пояснение</span>
          {showExplanation ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>

      {/* Main Formula (Symbolic) according to STO with right-aligned equation number */}
      <div className="relative flex items-center justify-between py-1 px-2 overflow-x-auto">
        <div className="mx-auto text-base text-slate-900 py-1">
          {renderKatex(step.formulaLatex, true)}
        </div>
        <div className="shrink-0 text-sm font-serif font-medium text-slate-600 pl-4 select-none">
          {eqNumber}
        </div>
      </div>

      {/* Substitution Step with numeric values and final answer */}
      {step.substitutionLatex && (
        <div className="mt-1 pt-1 border-t border-slate-200/60 text-sm flex items-center justify-between overflow-x-auto text-slate-700">
          <div className="text-xs text-slate-500 mr-2 font-serif italic">Подстановка:</div>
          <div className="mx-auto text-sm py-0.5">
            {renderKatex(step.substitutionLatex, true)}
          </div>
          <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 shrink-0 ml-2">
            {step.result}
          </div>
        </div>
      )}

      {/* Interactive AI Explanation Panel */}
      {showExplanation && (
        <div className="mt-2 p-2.5 rounded bg-amber-50/60 border border-amber-200/80 text-xs text-slate-700">
          <div className="flex items-center gap-1.5 font-semibold text-amber-900 mb-1">
            <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
            <span>Физический смысл и методические указания по СТО:</span>
          </div>
          {loadingAi ? (
            <div className="flex items-center gap-2 py-2 text-slate-600">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span>Генерация академического пояснения...</span>
            </div>
          ) : (
            <div className="leading-relaxed whitespace-pre-line font-serif text-[13px]">
              {aiExplanation || step.explanation || 'Подробное обоснование подготовлено в соответствии с учебной программой ТОЭ.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
