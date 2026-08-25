import { SubjectInfo, PracticeQuestion } from '../types';

export const SUBJECTS: SubjectInfo[] = [
  {
    code: 'MATHS',
    name: 'Mathematics',
    icon: 'Calculator',
    status: 'active',
    description: 'Leaving Certificate Higher & Ordinary Level Mathematics (Paper 1 & Paper 2).',
    strands: [
      {
        number: 1,
        name: 'Statistics & Probability',
        topics: [
          {
            id: 'prob-counting',
            title: 'Permutations, Combinations & Probability Rules',
            strandNumber: 1,
            levels: ['HL', 'OL'],
            description: 'Fundamental principle of counting, factorials, permutations nPr, combinations nCr, mutually exclusive events, conditional probability P(A|B).',
            secFormulaPage: 33,
            keyFormulas: [
              'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)',
              'P(A | B) = \\frac{P(A \\cap B)}{P(B)}',
              'P(X = r) = \\binom{n}{r} p^r (1-p)^{n-r}'
            ]
          },
          {
            id: 'prob-distributions',
            title: 'Bernoulli Trials & Normal Distribution',
            strandNumber: 1,
            levels: ['HL'],
            description: 'Binomial distribution, standard normal curve, Z-scores, empirical rule, hypothesis testing, confidence intervals, p-values.',
            secFormulaPage: 36,
            keyFormulas: [
              'z = \\frac{x - \\mu}{\\sigma}',
              'E(X) = \\sum x \\cdot P(X=x)',
              '\\text{Margin of Error} = \\frac{1}{\\sqrt{n}}'
            ]
          },
          {
            id: 'stats-data',
            title: 'Inferential Statistics & Hypothesis Testing',
            strandNumber: 1,
            levels: ['HL', 'OL'],
            description: 'Measures of central tendency, standard deviation, scatter plots, correlation coefficient r, null hypothesis H0 vs H1, 95% confidence intervals.',
            secFormulaPage: 34,
            keyFormulas: [
              '\\sigma = \\sqrt{\\frac{\\sum (x - \\bar{x})^2}{N}}',
              '\\hat{p} \\pm 1.96 \\sqrt{\\frac{\\hat{p}(1-\\hat{p})}{n}}'
            ]
          }
        ]
      },
      {
        number: 2,
        name: 'Geometry & Trigonometry',
        topics: [
          {
            id: 'geom-trig-ratios',
            title: 'Trigonometric Identities & Equations',
            strandNumber: 2,
            levels: ['HL', 'OL'],
            description: 'Sine and Cosine rules, unit circle, compound angle formulas, double angle identities, solving trig equations, 3D trigonometry.',
            secFormulaPage: 13,
            keyFormulas: [
              '\\sin^2(\\theta) + \\cos^2(\\theta) = 1',
              '\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}',
              'a^2 = b^2 + c^2 - 2bc \\cos A',
              '\\sin(2A) = 2\\sin A \\cos A',
              '\\cos(2A) = \\cos^2 A - \\sin^2 A'
            ]
          },
          {
            id: 'geom-coord-line',
            title: 'Coordinate Geometry of the Line',
            strandNumber: 2,
            levels: ['HL', 'OL'],
            description: 'Slope, equation of a line, distance formula, midpoint, perpendicular distance from a point to a line, angle between two lines.',
            secFormulaPage: 18,
            keyFormulas: [
              'd = \\frac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}}',
              '\\tan \\theta = \\pm \\left|\\frac{m_1 - m_2}{1 + m_1 m_2}\\right|',
              'y - y_1 = m(x - x_1)'
            ]
          },
          {
            id: 'geom-coord-circle',
            title: 'Coordinate Geometry of the Circle',
            strandNumber: 2,
            levels: ['HL'],
            description: 'Standard and general equation of a circle, center and radius, tangents to a circle, intersections of lines and circles, touching circles.',
            secFormulaPage: 19,
            keyFormulas: [
              'x^2 + y^2 + 2gx + 2fy + c = 0',
              '\\text{Center} = (-g, -f), \\quad r = \\sqrt{g^2 + f^2 - c}',
              '(x - h)^2 + (y - k)^2 = r^2'
            ]
          }
        ]
      },
      {
        number: 3,
        name: 'Number & Financial Maths',
        topics: [
          {
            id: 'num-sequences-series',
            title: 'Sequences & Series (Arithmetic & Geometric)',
            strandNumber: 3,
            levels: ['HL', 'OL'],
            description: 'Arithmetic progressions (AP), geometric progressions (GP), sum to infinity, sigma notation, proof of sum formulas by induction.',
            secFormulaPage: 22,
            keyFormulas: [
              'T_n = a + (n - 1)d, \\quad S_n = \\frac{n}{2}(2a + (n - 1)d)',
              'T_n = ar^{n-1}, \\quad S_n = \\frac{a(1 - r^n)}{1 - r}',
              'S_\\infty = \\frac{a}{1 - r} \\quad (|r| < 1)'
            ]
          },
          {
            id: 'num-financial',
            title: 'Financial Mathematics & Amortisation',
            strandNumber: 3,
            levels: ['HL', 'OL'],
            description: 'Compound interest, effective annual rate (AER), present value, future value, pensions, annuities, amortisation schedules and mortgages.',
            secFormulaPage: 30,
            keyFormulas: [
              'F = P(1 + i)^t',
              'P = \\frac{F}{(1 + i)^t}',
              'A = P \\frac{i(1 + i)^t}{(1 + i)^t - 1}'
            ]
          },
          {
            id: 'num-induction',
            title: 'Proof by Mathematical Induction',
            strandNumber: 3,
            levels: ['HL'],
            description: 'Formal step-by-step induction: Base step P(1), Inductive hypothesis P(k), Proving P(k+1), and Formal conclusion for sums, divisibility, and inequalities.',
            secFormulaPage: 22,
            keyFormulas: [
              '\\text{Base step: Test } n = 1',
              '\\text{Assumption: True for } n = k',
              '\\text{Prove for: } n = k + 1'
            ]
          }
        ]
      },
      {
        number: 4,
        name: 'Algebra & Complex Numbers',
        topics: [
          {
            id: 'alg-quadratics-polynomials',
            title: 'Algebra: Polynomials, Inequalities & Simultaneous Equations',
            strandNumber: 4,
            levels: ['HL', 'OL'],
            description: 'Factor Theorem, Remainder Theorem, quadratic formulas, non-linear simultaneous equations, modulus equations and inequalities.',
            secFormulaPage: 21,
            keyFormulas: [
              'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
              'b^2 - 4ac > 0 \\implies \\text{Real and distinct roots}',
              '|x - a| < b \\iff a - b < x < a + b'
            ]
          },
          {
            id: 'alg-complex-numbers',
            title: 'Complex Numbers & De Moivre’s Theorem',
            strandNumber: 4,
            levels: ['HL', 'OL'],
            description: 'Arithmetic with i = sqrt(-1), Argand diagram, modulus |z|, argument arg(z), polar form r(cos theta + i sin theta), De Moivre’s Theorem and finding nth roots.',
            secFormulaPage: 20,
            keyFormulas: [
              'z = a + bi, \\quad |z| = \\sqrt{a^2 + b^2}',
              'z = r(\\cos \\theta + i \\sin \\theta)',
              '[r(\\cos \\theta + i \\sin \\theta)]^n = r^n(\\cos n\\theta + i \\sin n\\theta)',
              'z^n = 1 \\implies z_k = \\cos\\left(\\frac{2k\\pi}{n}\\right) + i \\sin\\left(\\frac{2k\\pi}{n}\\right)'
            ]
          },
          {
            id: 'alg-logs-indices',
            title: 'Indices, Exponential Functions & Logarithms',
            strandNumber: 4,
            levels: ['HL', 'OL'],
            description: 'Laws of indices, laws of logs, natural log ln(x), change of base formula, exponential growth and decay models.',
            secFormulaPage: 21,
            keyFormulas: [
              '\\log_a(xy) = \\log_a x + \\log_a y',
              '\\log_a\\left(\\frac{x}{y}\\right) = \\log_a x - \\log_a y',
              '\\log_a(x^k) = k \\log_a x',
              '\\log_a b = \\frac{\\log_c b}{\\log_c a}'
            ]
          }
        ]
      },
      {
        number: 5,
        name: 'Functions & Calculus',
        topics: [
          {
            id: 'calc-diff-rules',
            title: 'Differentiation: Rules & First Principles',
            strandNumber: 5,
            levels: ['HL', 'OL'],
            description: 'Derivative from first principles using limits, Power Rule, Product Rule, Quotient Rule, Chain Rule, trigonometric, exponential and logarithmic derivatives.',
            secFormulaPage: 25,
            keyFormulas: [
              'f\'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}',
              '\\frac{d}{dx}[uv] = u \\frac{dv}{dx} + v \\frac{du}{dx}',
              '\\frac{d}{dx}\\left[\\frac{u}{v}\\right] = \\frac{v \\frac{du}{dx} - u \\frac{dv}{dx}}{v^2}',
              '\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}'
            ]
          },
          {
            id: 'calc-apps-diff',
            title: 'Applications of Differentiation',
            strandNumber: 5,
            levels: ['HL', 'OL'],
            description: 'Tangents and normals, stationary points (local max/min), points of inflection, concavity (second derivative test), rates of change, optimisation problems.',
            secFormulaPage: 25,
            keyFormulas: [
              'f\'(x) = 0 \\implies \\text{Stationary point}',
              'f\'\'(x) > 0 \\implies \\text{Local minimum (concave up)}',
              'f\'\'(x) < 0 \\implies \\text{Local maximum (concave down)}',
              'f\'\'(x) = 0 \\text{ with sign change} \\implies \\text{Point of inflection}'
            ]
          },
          {
            id: 'calc-integration',
            title: 'Integration: Indefinite, Definite & Substitution',
            strandNumber: 5,
            levels: ['HL'],
            description: 'Anti-derivatives, standard integrals, integration by u-substitution, integration by parts, finding the area between curves, average value of a function.',
            secFormulaPage: 26,
            keyFormulas: [
              '\\int x^n dx = \\frac{x^{n+1}}{n+1} + C \\quad (n \\neq -1)',
              '\\int u \\frac{dv}{dx} dx = uv - \\int v \\frac{du}{dx} dx',
              '\\text{Area} = \\int_{a}^{b} [f(x) - g(x)] dx',
              '\\text{Avg Value} = \\frac{1}{b - a} \\int_{a}^{b} f(x) dx'
            ]
          }
        ]
      }
    ]
  },
  {
    code: 'PHYS',
    name: 'Physics',
    icon: 'Zap',
    status: 'coming_soon',
    description: 'Leaving Certificate Physics (Mechanics, Waves, Electricity, Modern Physics).'
  },
  {
    code: 'CHEM',
    name: 'Chemistry',
    icon: 'FlaskConical',
    status: 'coming_soon',
    description: 'Leaving Certificate Chemistry (Organic, Physical, Inorganic, Volumetric Analysis).'
  },
  {
    code: 'BIOL',
    name: 'Biology',
    icon: 'Dna',
    status: 'coming_soon',
    description: 'Leaving Certificate Biology (Cell Biology, Genetics, Human Physiology, Ecology).'
  },
  {
    code: 'BUS',
    name: 'Business',
    icon: 'Briefcase',
    status: 'coming_soon',
    description: 'Leaving Certificate Business (Enterprise, Management, Business Environment).'
  },
  {
    code: 'ACC',
    name: 'Accounting',
    icon: 'ReceiptText',
    status: 'coming_soon',
    description: 'Leaving Certificate Accounting (Final Accounts, Incomplete Records, Cash Flow).'
  },
  {
    code: 'ECON',
    name: 'Economics',
    icon: 'TrendingUp',
    status: 'coming_soon',
    description: 'Leaving Certificate Economics (Microeconomics, Macroeconomics, Fiscal Policy).'
  },
  {
    code: 'ENG',
    name: 'English',
    icon: 'BookOpen',
    status: 'coming_soon',
    description: 'Leaving Certificate English (Paper 1 Comprehension & Composing, Paper 2 Single Text, Comparative, Poetry).'
  }
];

export const SAMPLE_PRACTICE_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'maths-calc-01',
    topicId: 'calc-diff-rules',
    topicTitle: 'Differentiation: Rules & First Principles',
    level: 'HL',
    year: '2023',
    paper: 'Paper 1',
    questionNumber: 'Q6 (a)',
    text: 'Differentiate $f(x) = (3x^2 - 5x + 2)^4$ with respect to $x$. Express your answer in factored form.',
    marks: 10,
    secFormulaPage: 25,
    hints: [
      'Identify the composite structure: this is of the form $u^n$ where $u = 3x^2 - 5x + 2$.',
      'Use the Chain Rule: $\\frac{d}{dx}[u^n] = n u^{n-1} \\cdot \\frac{du}{dx}$.',
      'First differentiate the outer power $(4)$, then multiply by the derivative of the inside quadratic.'
    ],
    stepByStepSolution: `**Step 1: Identify the inside function and apply the Chain Rule**
Let $u(x) = 3x^2 - 5x + 2$ and $f(u) = u^4$.

By the Chain Rule:
$$f'(x) = \\frac{d}{du}[u^4] \\cdot \\frac{du}{dx}$$

**Step 2: Differentiate the outer function**
$$\\frac{d}{du}[u^4] = 4u^3 = 4(3x^2 - 5x + 2)^3$$

**Step 3: Differentiate the inner quadratic**
$$\\frac{du}{dx} = \\frac{d}{dx}(3x^2 - 5x + 2) = 6x - 5$$

**Step 4: Multiply and combine**
$$f'(x) = 4(3x^2 - 5x + 2)^3 (6x - 5)$$
$$f'(x) = (24x - 20)(3x^2 - 5x + 2)^3$$`,
    markingSchemeBreakdown: [
      { step: 'Differentiating outer power (4u^3)', marks: 4, description: 'Partial Credit: Recognises chain rule structure' },
      { step: 'Differentiating inner term (6x - 5)', marks: 4, description: 'Substantial Credit: Correct inner derivative' },
      { step: 'Final factored expression', marks: 2, description: 'Full Credit: Correct final derivative' }
    ]
  },
  {
    id: 'maths-complex-01',
    topicId: 'alg-complex-numbers',
    topicTitle: 'Complex Numbers & De Moivre’s Theorem',
    level: 'HL',
    year: '2022',
    paper: 'Paper 1',
    questionNumber: 'Q3 (b)',
    text: 'Let $z = -1 + i\\sqrt{3}$.\n(i) Express $z$ in polar form $r(\\cos\\theta + i\\sin\\theta)$.\n(ii) Use De Moivre\'s Theorem to calculate $z^6$.',
    marks: 15,
    secFormulaPage: 20,
    hints: [
      'Calculate modulus $r = |z| = \\sqrt{a^2 + b^2} = \\sqrt{(-1)^2 + (\\sqrt{3})^2}$.',
      'Identify the quadrant: $x = -1$ (negative) and $y = \\sqrt{3}$ (positive) means $z$ lies in the 2nd Quadrant.',
      'Reference angle $\\alpha = \\tan^{-1}\\left|\\frac{\\sqrt{3}}{-1}\\right| = \\frac{\\pi}{3}$ or $60^\\circ$. The argument in the 2nd quadrant is $\\theta = \\pi - \\frac{\\pi}{3} = \\frac{2\\pi}{3}$.',
      'Apply De Moivre\'s Theorem: $[r(\\cos\\theta + i\\sin\\theta)]^6 = r^6(\\cos(6\\theta) + i\\sin(6\\theta))$.'
    ],
    stepByStepSolution: `**(i) Polar Form Conversion:**
Modulus $r$:
$$r = \\sqrt{(-1)^2 + (\\sqrt{3})^2} = \\sqrt{1 + 3} = \\sqrt{4} = 2$$

Argument $\\theta$:
Since $z$ is in Quadrant II:
$$\\text{Reference angle } \\alpha = \\tan^{-1}\\left(\\frac{\\sqrt{3}}{1}\\right) = \\frac{\\pi}{3} \\text{ (or } 60^\\circ\\text{)}$$
$$\\theta = \\pi - \\frac{\\pi}{3} = \\frac{2\\pi}{3} \\text{ (or } 120^\\circ\\text{)}$$

Therefore, in polar form:
$$z = 2\\left(\\cos\\frac{2\\pi}{3} + i\\sin\\frac{2\\pi}{3}\\right)$$

---

**(ii) Applying De Moivre's Theorem for $z^6$:**
$$z^6 = \\left[2\\left(\\cos\\frac{2\\pi}{3} + i\\sin\\frac{2\\pi}{3}\\right)\\right]^6$$
$$z^6 = 2^6 \\left(\\cos\\left(6 \\cdot \\frac{2\\pi}{3}\\right) + i\\sin\\left(6 \\cdot \\frac{2\\pi}{3}\\right)\\right)$$
$$z^6 = 64 (\\cos(4\\pi) + i\\sin(4\\pi))$$

Since $\\cos(4\\pi) = 1$ and $\\sin(4\\pi) = 0$:
$$z^6 = 64(1 + 0i) = 64$$`,
    markingSchemeBreakdown: [
      { step: 'Calculating modulus r = 2', marks: 3, description: 'Partial Credit' },
      { step: 'Correct argument theta = 2pi/3 (120 deg)', marks: 4, description: 'Substantial Credit for Polar form' },
      { step: 'Correct statement of De Moivre theorem', marks: 4, description: 'High Partial Credit' },
      { step: 'Final simplification to 64', marks: 4, description: 'Full Credit (15/15)' }
    ]
  },
  {
    id: 'maths-trig-01',
    topicId: 'geom-trig-ratios',
    topicTitle: 'Trigonometric Identities & Equations',
    level: 'HL',
    year: '2024',
    paper: 'Paper 2',
    questionNumber: 'Q5 (a)',
    text: 'Solve the equation $\\cos(2\\theta) = \\sin(\\theta)$ for $0 \\le \\theta \\le 2\\pi$.',
    marks: 10,
    secFormulaPage: 13,
    hints: [
      'Use the double angle identity to convert $\\cos(2\\theta)$ into terms of $\\sin(\\theta)$: $\\cos(2\\theta) = 1 - 2\\sin^2(\\theta)$.',
      'Substitute to form a quadratic in $\\sin(\\theta)$: $2\\sin^2(\\theta) + \\sin(\\theta) - 1 = 0$.',
      'Factorise the quadratic: $(2\\sin\\theta - 1)(\\sin\\theta + 1) = 0$.',
      'Find all values of $\\theta$ in the range $[0, 2\\pi]$.'
    ],
    stepByStepSolution: `**Step 1: Replace $\\cos(2\\theta)$ using standard double-angle identity**
From the Formulae and Tables Booklet (p. 14):
$$\\cos(2\\theta) = 1 - 2\\sin^2(\\theta)$$

The equation becomes:
$$1 - 2\\sin^2(\\theta) = \\sin(\\theta)$$

**Step 2: Rearrange to standard quadratic form**
$$2\\sin^2(\\theta) + \\sin(\\theta) - 1 = 0$$

**Step 3: Factorise the quadratic equation**
$$(2\\sin\\theta - 1)(\\sin\\theta + 1) = 0$$

This yields two cases:
1. $2\\sin\\theta - 1 = 0 \\implies \\sin\\theta = \\frac{1}{2}$
2. $\\sin\\theta + 1 = 0 \\implies \\sin\\theta = -1$

**Step 4: Solve for $\\theta \\in [0, 2\\pi]$**
Case 1: $\\sin\\theta = \\frac{1}{2}$ (Quadrants 1 and 2)
$$\\theta = \\frac{\\pi}{6} \\quad \\text{and} \\quad \\theta = \\pi - \\frac{\\pi}{6} = \\frac{5\\pi}{6}$$

Case 2: $\\sin\\theta = -1$
$$\\theta = \\frac{3\\pi}{2}$$

**Final Solutions:**
$$\\theta = \\frac{\\pi}{6}, \\; \\frac{5\\pi}{6}, \\; \\frac{3\\pi}{2}$$`,
    markingSchemeBreakdown: [
      { step: 'Identity substitution 1 - 2sin^2(theta)', marks: 3, description: 'Partial Credit' },
      { step: 'Quadratic factorisation (2sin theta - 1)(sin theta + 1)', marks: 3, description: 'Substantial Credit' },
      { step: 'Solving for theta = pi/6, 5pi/6', marks: 2, description: 'High Partial Credit' },
      { step: 'Including theta = 3pi/2 and complete set', marks: 2, description: 'Full Credit (10/10)' }
    ]
  }
];
