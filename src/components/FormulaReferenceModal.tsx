import React, { useState } from 'react';
import { X, Search, FileText, ExternalLink, Bookmark } from 'lucide-react';
import { MathMarkdown } from './MathMarkdown';

interface FormulaReferenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPage?: number;
}

interface FormulaSection {
  page: number;
  title: string;
  category: string;
  markdown: string;
}

const FORMULA_SECTIONS: FormulaSection[] = [
  {
    page: 25,
    title: 'Differential Calculus',
    category: 'Calculus',
    markdown: `### Standard Derivatives (Formulae & Tables Booklet p. 25)

| Function $f(x)$ | Derivative $f'(x)$ |
| :--- | :--- |
| $x^n$ | $n x^{n-1}$ |
| $\\ln(x)$ | $\\frac{1}{x}$ |
| $e^x$ | $e^x$ |
| $e^{ax}$ | $a e^{ax}$ |
| $a^x$ | $a^x \\ln(a)$ |
| $\\sin(x)$ | $\\cos(x)$ |
| $\\cos(x)$ | $-\\sin(x)$ |
| $\\tan(x)$ | $\\sec^2(x)$ |
| $\\sin^{-1}\\left(\\frac{x}{a}\\right)$ | $\\frac{1}{\\sqrt{a^2 - x^2}}$ |
| $\\tan^{-1}\\left(\\frac{x}{a}\\right)$ | $\\frac{a}{a^2 + x^2}$ |

#### Key Rules:
- **Product Rule:** $\\frac{d}{dx}[uv] = u \\frac{dv}{dx} + v \\frac{du}{dx}$
- **Quotient Rule:** $\\frac{d}{dx}\\left[\\frac{u}{v}\\right] = \\frac{v \\frac{du}{dx} - u \\frac{dv}{dx}}{v^2}$
- **Chain Rule:** $\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}$`
  },
  {
    page: 26,
    title: 'Integral Calculus',
    category: 'Calculus',
    markdown: `### Standard Integrals (Formulae & Tables Booklet p. 26)

| Function $f(x)$ | Indefinite Integral $\\int f(x) dx$ |
| :--- | :--- |
| $x^n \\; (n \\neq -1)$ | $\\frac{x^{n+1}}{n+1} + C$ |
| $\\frac{1}{x}$ | $\\ln|x| + C$ |
| $e^{ax}$ | $\\frac{1}{a} e^{ax} + C$ |
| $a^x$ | $\\frac{a^x}{\\ln a} + C$ |
| $\\cos(ax)$ | $\\frac{1}{a} \\sin(ax) + C$ |
| $\\sin(ax)$ | $-\\frac{1}{a} \\cos(ax) + C$ |
| $\\frac{1}{\\sqrt{a^2 - x^2}}$ | $\\sin^{-1}\\left(\\frac{x}{a}\\right) + C$ |
| $\\frac{1}{a^2 + x^2}$ | $\\frac{1}{a}\\tan^{-1}\\left(\\frac{x}{a}\\right) + C$ |

#### Integration by Parts:
$$\\int u \\frac{dv}{dx} dx = uv - \\int v \\frac{du}{dx} dx$$`
  },
  {
    page: 13,
    title: 'Trigonometry & Identities',
    category: 'Trigonometry',
    markdown: `### Trigonometric Identities (Formulae & Tables Booklet p. 13–15)

#### Core Triangle Rules:
- **Sine Rule:** $\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}$
- **Cosine Rule:** $a^2 = b^2 + c^2 - 2bc \\cos A$
- **Area of Triangle:** $\\text{Area} = \\frac{1}{2} ab \\sin C$

#### Compound Angle Formulas:
- $\\cos(A \\pm B) = \\cos A \\cos B \\mp \\sin A \\sin B$
- $\\sin(A \\pm B) = \\sin A \\cos B \\pm \\cos A \\sin B$
- $\\tan(A \\pm B) = \\frac{\\tan A \\pm \\tan B}{1 \\mp \\tan A \\tan B}$

#### Double Angle Formulas:
- $\\cos(2A) = \\cos^2 A - \\sin^2 A = 2\\cos^2 A - 1 = 1 - 2\\sin^2 A$
- $\\sin(2A) = 2\\sin A \\cos A$
- $\\tan(2A) = \\frac{2\\tan A}{1 - \\tan^2 A}$`
  },
  {
    page: 20,
    title: 'Complex Numbers & De Moivre',
    category: 'Algebra',
    markdown: `### Complex Numbers (Formulae & Tables Booklet p. 20)

- **Standard Form:** $z = a + bi$
- **Modulus:** $|z| = r = \\sqrt{a^2 + b^2}$
- **Polar Form:** $z = r(\\cos \\theta + i \\sin \\theta)$
- **De Moivre's Theorem:**
  $$[r(\\cos \\theta + i \\sin \\theta)]^n = r^n(\\cos n\\theta + i \\sin n\\theta)$$
- **Roots of Complex Numbers ($n$-th roots):**
  $$z_k = r^{1/n} \\left[ \\cos\\left(\\frac{\\theta + 2k\\pi}{n}\\right) + i \\sin\\left(\\frac{\\theta + 2k\\pi}{n}\\right) \\right], \\quad k = 0, 1, 2, \\dots, n-1$$`
  },
  {
    page: 21,
    title: 'Algebra & Logarithms',
    category: 'Algebra',
    markdown: `### Algebra & Logs (Formulae & Tables Booklet p. 21)

- **Quadratic Formula:** $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$
- **Laws of Indices:**
  - $a^p a^q = a^{p+q}$
  - $\\frac{a^p}{a^q} = a^{p-q}$
  - $(a^p)^q = a^{pq}$
  - $a^{-p} = \\frac{1}{a^p}$
- **Laws of Logarithms:**
  - $\\log_a(xy) = \\log_a x + \\log_a y$
  - $\\log_a\\left(\\frac{x}{y}\\right) = \\log_a x - \\log_a y$
  - $\\log_a(x^q) = q \\log_a x$
  - $\\log_b x = \\frac{\\log_a x}{\\log_a b}$`
  },
  {
    page: 22,
    title: 'Sequences & Series',
    category: 'Number',
    markdown: `### Sequences & Series (Formulae & Tables Booklet p. 22)

#### Arithmetic Progression (AP):
- $T_n = a + (n - 1)d$
- $S_n = \\frac{n}{2}[2a + (n - 1)d] = \\frac{n}{2}(a + l)$

#### Geometric Progression (GP):
- $T_n = a r^{n-1}$
- $S_n = \\frac{a(1 - r^n)}{1 - r} = \\frac{a(r^n - 1)}{r - 1}$
- $S_\\infty = \\frac{a}{1 - r} \\quad (|r| < 1)$`
  },
  {
    page: 30,
    title: 'Financial Mathematics',
    category: 'Financial',
    markdown: `### Financial Mathematics (Formulae & Tables Booklet p. 30–31)

- **Compound Interest (Future Value):** $F = P(1 + i)^t$
- **Present Value:** $P = \\frac{F}{(1 + i)^t}$
- **Depreciation (Reducing Balance):** $F = P(1 - i)^t$
- **Amortisation / Mortgages (Monthly Repayment $A$):**
  $$A = P \\frac{i(1 + i)^t}{(1 + i)^t - 1}$$`
  },
  {
    page: 33,
    title: 'Probability & Statistics',
    category: 'Statistics',
    markdown: `### Statistics & Probability (Formulae & Tables Booklet p. 33–36)

- **Addition Rule:** $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$
- **Conditional Probability:** $P(A | B) = \\frac{P(A \\cap B)}{P(B)}$
- **Binomial Distribution (Bernoulli Trials):**
  $$P(X = r) = \\binom{n}{r} p^r (1-p)^{n-r}$$
- **Standard Normal Z-Score:**
  $$z = \\frac{x - \\mu}{\\sigma} \\quad \\text{or} \\quad z = \\frac{\\bar{x} - \\mu}{\\frac{\\sigma}{\\sqrt{n}}}$$
- **Margin of Error (95% Confidence):** $\\approx \\frac{1}{\\sqrt{n}}$`
  }
];

export const FormulaReferenceModal: React.FC<FormulaReferenceModalProps> = ({
  isOpen,
  onClose,
  defaultPage
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (!isOpen) return null;

  const categories = ['All', 'Calculus', 'Trigonometry', 'Algebra', 'Number', 'Financial', 'Statistics'];

  const filteredSections = FORMULA_SECTIONS.filter(sec => {
    const matchesCategory = selectedCategory === 'All' || sec.category === selectedCategory;
    const matchesSearch = 
      sec.title.toLowerCase().includes(search.toLowerCase()) ||
      sec.markdown.toLowerCase().includes(search.toLowerCase()) ||
      `p. ${sec.page}`.includes(search);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
                Official Formulae and Tables Booklet
              </h2>
              <p className="text-xs text-slate-400">
                State Examinations Commission (SEC) Mathematics Reference
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/80 flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-transparent'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search derivative, p. 25, sin..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/60 transition-colors"
            />
          </div>
        </div>

        {/* Modal Content / Formula Sections */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
          {filteredSections.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              No formulas matching "{search}".
            </div>
          ) : (
            filteredSections.map(section => (
              <div
                key={section.page}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 sm:p-5 shadow-sm"
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-amber-950/80 text-amber-300 font-mono text-xs font-bold border border-amber-800/40">
                      SEC Page {section.page}
                    </span>
                    <h3 className="font-semibold text-sm sm:text-base text-slate-200">
                      {section.title}
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {section.category}
                  </span>
                </div>
                <MathMarkdown content={section.markdown} />
              </div>
            ))
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-800 bg-slate-950 text-xs text-slate-400 flex items-center justify-between">
          <span>Official SEC Reference 2026</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
