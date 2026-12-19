import React from 'react';
import katex from 'katex';

interface MathTexProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export const MathTex: React.FC<MathTexProps> = ({
  latex,
  display = false,
  className = '',
}) => {
  const html = React.useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex, display]);

  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
};

interface STOFormulaRowProps {
  latex: string;
  eqNumber?: string | number;
  compact?: boolean;
}

/**
 * Формула по СТО 7.5.04–2019 (п. 7.5):
 * выровнена по центру на отдельной строке, номер в круглых скобках у правого поля.
 */
export const STOFormulaRow: React.FC<STOFormulaRowProps> = ({
  latex,
  eqNumber,
  compact = false,
}) => {
  return (
    <div
      className={`flex items-center justify-between w-full ${compact ? 'my-1.5 py-0.5' : 'my-2.5 py-1'}`}
      style={{ textIndent: 0, lineHeight: 1.35 }}
    >
      <div className="flex-1 flex justify-center overflow-visible px-1">
        <MathTex latex={latex} display={false} />
      </div>
      {eqNumber !== undefined && (
        <div className="shrink-0 pl-3 text-right select-none" style={{ fontSize: '12.5pt' }}>
          ({eqNumber})
        </div>
      )}
    </div>
  );
};
