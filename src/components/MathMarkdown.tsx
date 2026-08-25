import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

interface MathMarkdownProps {
  content: string;
  className?: string;
}

export const MathMarkdown: React.FC<MathMarkdownProps> = ({ content, className = '' }) => {
  return (
    <div className={`prose prose-invert max-w-none text-slate-200 leading-relaxed font-sans text-sm md:text-base space-y-3 ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-xl md:text-2xl font-bold text-emerald-400 mt-4 mb-2 pb-1 border-b border-slate-800">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-lg md:text-xl font-semibold text-emerald-300 mt-4 mb-2">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-base md:text-lg font-medium text-slate-100 mt-3 mb-1">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="my-2 leading-relaxed">{children}</p>,
          ul: ({ children }) => <ul className="list-disc pl-5 my-2 space-y-1 text-slate-300">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-5 my-2 space-y-1 text-slate-300">{children}</ol>,
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-emerald-500/60 bg-emerald-950/20 pl-4 py-2 my-3 rounded-r text-emerald-200/90 italic">
              {children}
            </blockquote>
          ),
          code: ({ children, className: codeClass }) => {
            const isBlock = codeClass && codeClass.includes('language-');
            if (isBlock) {
              return (
                <div className="my-3 rounded-lg overflow-hidden border border-slate-800 bg-slate-900/90">
                  <pre className="p-3 text-xs md:text-sm font-mono overflow-x-auto text-emerald-300">
                    <code>{children}</code>
                  </pre>
                </div>
              );
            }
            return (
              <code className="px-1.5 py-0.5 rounded bg-slate-800/80 text-emerald-300 font-mono text-xs md:text-sm border border-slate-700/50">
                {children}
              </code>
            );
          },
          table: ({ children }) => (
            <div className="overflow-x-auto my-3">
              <table className="min-w-full divide-y divide-slate-800 border border-slate-800 rounded-lg text-left text-xs md:text-sm">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="bg-slate-900 px-3 py-2 font-semibold text-slate-200 border-b border-slate-800">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 border-b border-slate-800/60 text-slate-300">
              {children}
            </td>
          ),
          hr: () => <hr className="my-4 border-slate-800" />
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
