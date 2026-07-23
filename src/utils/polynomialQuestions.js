const variables = ['a', 'b', 'x', 'y'];

const categoryPlan = [
  ['index', 40],
  ['monomialMultiply', 40],
  ['expand', 20],
];

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choice(arr) {
  return arr[rand(0, arr.length - 1)];
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function signedNumber(n) {
  if (n === 0) return '0';
  return n > 0 ? `${n}` : `-${Math.abs(n)}`;
}

function signedCoeff(n) {
  if (n === 1) return '+';
  if (n === -1) return '-';
  return n > 0 ? `+${n}` : `-${Math.abs(n)}`;
}

function formatPower(variable, exponent) {
  if (exponent === 0) return '';
  if (exponent === 1) return variable;
  return `${variable}^{${exponent}}`;
}

function formatMonomial(coefficient, powers = {}) {
  const literal = Object.keys(powers)
    .filter((key) => powers[key] !== 0)
    .sort()
    .map((key) => formatPower(key, powers[key]))
    .join('');

  if (!literal) return signedNumber(coefficient);
  if (coefficient === 1) return literal;
  if (coefficient === -1) return `-${literal}`;
  return `${coefficient}${literal}`;
}

function formatPolynomial(terms) {
  const filtered = terms.filter((term) => term.coefficient !== 0);
  if (!filtered.length) return '0';

  return filtered.map((term, index) => {
    const body = formatMonomial(Math.abs(term.coefficient), term.powers);
    if (index === 0) {
      return term.coefficient < 0 ? `-${body}` : body;
    }
    return `${term.coefficient < 0 ? '-' : '+'}${body}`;
  }).join('');
}

function normalizeLatex(value) {
  return value.replace(/\s+/g, '');
}

function uniqueChoices(correct, wrongs) {
  const values = [];
  for (const value of [correct, ...wrongs]) {
    if (!values.some((item) => normalizeLatex(item) === normalizeLatex(value))) {
      values.push(value);
    }
    if (values.length === 4) break;
  }

  let offset = 1;
  while (values.length < 4) {
    const fallback = `${correct}+${offset}`;
    if (!values.some((item) => normalizeLatex(item) === normalizeLatex(fallback))) {
      values.push(fallback);
    }
    offset++;
  }

  return shuffle(values);
}

function buildQuestion(topic, promptLatex, answerLatex, wrongs, difficulty = 'medium') {
  const choices = uniqueChoices(answerLatex, wrongs);
  return {
    id: `${topic}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    topic,
    difficulty,
    promptLatex,
    answerLatex,
    choices,
  };
}

function makeIndexQuestion() {
  const v = choice(variables);
  const type = choice(['product', 'quotient', 'power', 'multi']);

  if (type === 'product') {
    const m = rand(2, 8);
    const n = rand(2, 8);
    return buildQuestion(
      'index',
      `${v}^{${m}}${v}^{${n}}`,
      `${v}^{${m + n}}`,
      [`${v}^{${m * n}}`, `${v}^{${Math.abs(m - n)}}`, `${v}^{${m}}`, `${v}^{${n}}`],
      'easy',
    );
  }

  if (type === 'quotient') {
    const n = rand(2, 6);
    const m = n + rand(2, 7);
    return buildQuestion(
      'index',
      `\\frac{${v}^{${m}}}{${v}^{${n}}}`,
      `${v}^{${m - n}}`,
      [`${v}^{${m + n}}`, `${v}^{${m * n}}`, `${v}^{${n - m}}`, `${v}^{${n}}`],
    );
  }

  if (type === 'power') {
    const m = rand(2, 5);
    const n = rand(2, 4);
    return buildQuestion(
      'index',
      `(${v}^{${m}})^{${n}}`,
      `${v}^{${m * n}}`,
      [`${v}^{${m + n}}`, `${v}^{${m + 1}}`, `${v}^{${n}}`, `${v}^{${m - n}}`],
    );
  }

  const u = choice(variables.filter((item) => item !== v));
  const a = rand(2, 5);
  const b = rand(2, 5);
  const c = rand(2, 5);
  return buildQuestion(
    'index',
    `${v}^{${a}}${u}^{${b}}${v}^{${c}}`,
    `${v}^{${a + c}}${u}^{${b}}`,
    [`${v}^{${a * c}}${u}^{${b}}`, `${v}^{${a}}${u}^{${b + c}}`, `${v}^{${a + b + c}}${u}`, `${v}^{${a + c}}${u}^{${b + 1}}`],
  );
}

function makeMonomialMultiplyQuestion() {
  const v = choice(variables);
  const u = choice(variables.filter((item) => item !== v));
  const hasTwoVars = Math.random() < 0.45;
  const a = rand(2, 9);
  const b = rand(2, 9);
  const m = rand(1, 5);
  const n = rand(1, 5);
  const p = hasTwoVars ? rand(1, 4) : 0;
  const left = formatMonomial(a, { [v]: m, ...(hasTwoVars ? { [u]: p } : {}) });
  const right = formatMonomial(b, { [v]: n });
  const answer = formatMonomial(a * b, { [v]: m + n, ...(hasTwoVars ? { [u]: p } : {}) });
  return buildQuestion(
    'monomialMultiply',
    `(${left})(${right})`,
    answer,
    [
      formatMonomial(a + b, { [v]: m + n, ...(hasTwoVars ? { [u]: p } : {}) }),
      formatMonomial(a * b, { [v]: m * n, ...(hasTwoVars ? { [u]: p } : {}) }),
      formatMonomial(a * b, { [v]: m + n + 1, ...(hasTwoVars ? { [u]: p } : {}) }),
      formatMonomial(a * b, { [v]: Math.abs(m - n) || 1, ...(hasTwoVars ? { [u]: p } : {}) }),
    ],
    'medium',
  );
}

function makeExpandQuestion() {
  const v = choice(variables);
  const outsideCoef = rand(2, 7);
  const outsideExp = rand(1, 3);
  const firstCoef = rand(2, 8);
  const firstExp = rand(1, 3);
  const secondCoef = choice([-7, -6, -5, -4, 3, 4, 5, 6]);
  const outside = formatMonomial(outsideCoef, { [v]: outsideExp });
  const inside = formatPolynomial([
    { coefficient: firstCoef, powers: { [v]: firstExp } },
    { coefficient: secondCoef, powers: {} },
  ]);
  const answer = formatPolynomial([
    { coefficient: outsideCoef * firstCoef, powers: { [v]: outsideExp + firstExp } },
    { coefficient: outsideCoef * secondCoef, powers: { [v]: outsideExp } },
  ]);
  return buildQuestion(
    'expand',
    `${outside}(${inside})`,
    answer,
    [
      formatPolynomial([{ coefficient: outsideCoef + firstCoef, powers: { [v]: outsideExp + firstExp } }, { coefficient: outsideCoef + secondCoef, powers: { [v]: outsideExp } }]),
      formatPolynomial([{ coefficient: outsideCoef * firstCoef, powers: { [v]: outsideExp * firstExp } }, { coefficient: outsideCoef * secondCoef, powers: { [v]: outsideExp } }]),
      formatPolynomial([{ coefficient: outsideCoef * firstCoef, powers: { [v]: outsideExp + firstExp } }, { coefficient: secondCoef, powers: {} }]),
      formatPolynomial([{ coefficient: outsideCoef * firstCoef, powers: { [v]: outsideExp + firstExp + 1 } }, { coefficient: outsideCoef * secondCoef, powers: { [v]: outsideExp } }]),
    ],
    'hard',
  );
}

function makeMixedQuestion() {
  const question = choice([
    makeIndexQuestion,
    makeMonomialMultiplyQuestion,
    makeExpandQuestion,
  ])();
  return { ...question, topic: 'mixed', difficulty: 'mixed' };
}

const generators = {
  index: makeIndexQuestion,
  monomialMultiply: makeMonomialMultiplyQuestion,
  expand: makeExpandQuestion,
  mixed: makeMixedQuestion,
};

export function generatePolynomialQuestionSet(count = 100) {
  const planned = categoryPlan.flatMap(([category, total]) => (
    Array.from({ length: total }, () => generators[category]())
  ));

  if (count <= planned.length) {
    return shuffle(planned).slice(0, count).map((question, index) => ({ ...question, id: `poly-${index + 1}` }));
  }

  const extra = Array.from({ length: count - planned.length }, makeMixedQuestion);
  return shuffle([...planned, ...extra]).map((question, index) => ({ ...question, id: `poly-${index + 1}` }));
}

export function generatePolynomialQuestion() {
  return generatePolynomialQuestionSet(1)[0];
}
