const INTEGER_VALUES = [-9, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 9];
const DECIMAL_VALUES = [-2.5, -2, -1.5, -1.2, -0.8, -0.5, 0.5, 0.8, 1.2, 1.5, 2, 2.5];
const FRACTION_VALUES = [
  [-9, 4], [-7, 3], [-5, 2], [-4, 3], [-3, 2], [-2, 3], [-1, 2],
  [1, 2], [2, 3], [3, 2], [4, 3], [5, 2], [7, 3], [9, 4],
];

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x || 1;
}

export function rational(numerator, denominator = 1) {
  if (!Number.isInteger(numerator) || !Number.isInteger(denominator) || denominator === 0) {
    throw new Error('Rational values require integer numerator and non-zero denominator');
  }
  const sign = denominator < 0 ? -1 : 1;
  const divisor = gcd(numerator, denominator);
  return { n: sign * numerator / divisor, d: sign * denominator / divisor };
}

export const ZERO = rational(0);
export const ONE = rational(1);

export function add(a, b) {
  return rational(a.n * b.d + b.n * a.d, a.d * b.d);
}

export function subtract(a, b) {
  return rational(a.n * b.d - b.n * a.d, a.d * b.d);
}

export function multiply(a, b) {
  return rational(a.n * b.n, a.d * b.d);
}

export function divide(a, b) {
  if (b.n === 0) throw new Error('Cannot divide by zero');
  return rational(a.n * b.d, a.d * b.n);
}

export function negate(a) {
  return rational(-a.n, a.d);
}

export function equal(a, b) {
  return a.n === b.n && a.d === b.d;
}

function absolute(a) {
  return rational(Math.abs(a.n), a.d);
}

function isNegative(a) {
  return a.n < 0;
}

function isZero(a) {
  return a.n === 0;
}

function magnitude(a) {
  return Math.abs(a.n / a.d);
}

function decimalValue(value) {
  const [whole, fraction = ''] = String(value).split('.');
  const denominator = 10 ** fraction.length;
  return rational(Number(`${whole}${fraction}`), denominator);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function randomRational(style) {
  if (style === 'integer') return rational(randomItem(INTEGER_VALUES));
  if (style === 'decimal') return decimalValue(randomItem(DECIMAL_VALUES));
  const [n, d] = randomItem(FRACTION_VALUES);
  return rational(n, d);
}

function randomNonZero(style) {
  let value = randomRational(style);
  while (isZero(value)) value = randomRational(style);
  return value;
}

function formatAbsolute(value, style = 'auto') {
  const abs = absolute(value);
  if (abs.d === 1) return String(abs.n);

  const power = 10 ** String(abs.d).length;
  if ((power % abs.d === 0) && (style === 'decimal' || style === 'auto')) {
    const digits = Math.ceil(Math.log10(power));
    const number = (abs.n * (power / abs.d)) / power;
    return number.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  }
  return `${abs.n}/${abs.d}`;
}

export function formatRational(value, style = 'auto') {
  if (isZero(value)) return '0';
  const body = formatAbsolute(value, style);
  return isNegative(value) ? `−${body}` : body;
}

function formatPositive(value, style) {
  return formatAbsolute(absolute(value), style);
}

function formatTerm(coefficient, style) {
  const abs = absolute(coefficient);
  if (abs.d === 1 && abs.n === 1) return isNegative(coefficient) ? '−x' : 'x';
  const body = abs.d === 1 ? `${abs.n}x` : `(${formatPositive(abs, style)})x`;
  return isNegative(coefficient) ? `−${body}` : body;
}

function formatLinear(coefficient, constant, style) {
  const parts = [];
  if (!isZero(coefficient)) parts.push(formatTerm(coefficient, style));
  if (!isZero(constant)) {
    const sign = isNegative(constant) ? ' − ' : ' + ';
    const body = formatPositive(constant, style);
    if (!parts.length) parts.push(isNegative(constant) ? `−${body}` : body);
    else parts.push(`${sign}${body}`);
  }
  return parts.join('') || '0';
}

function formatProduct(multiplier, content, style, open = '(', close = ')') {
  const body = `${open}${content}${close}`;
  const abs = absolute(multiplier);
  if (abs.d === 1 && abs.n === 1) return isNegative(multiplier) ? `−${body}` : body;
  const coefficient = formatPositive(abs, style);
  return isNegative(multiplier) ? `−${coefficient}${body}` : `${coefficient}${body}`;
}

function appendConstant(text, value, style) {
  if (isZero(value)) return text;
  const sign = isNegative(value) ? ' − ' : ' + ';
  return `${text}${sign}${formatPositive(value, style)}`;
}

function appendProduct(text, multiplier, content, style) {
  if (isZero(multiplier)) return text;
  const sign = isNegative(multiplier) ? ' − ' : ' + ';
  return `${text}${sign}${formatPositive(multiplier, style)}(${content})`;
}

function expression(coefficient, constant, text, flags = {}) {
  return { coefficient, constant, text, ...flags };
}

function makeQuestion(category, difficulty, style, left, right, flags = {}) {
  if (equal(left.coefficient, right.coefficient)) return null;
  if (magnitude(left.coefficient) > 80 || magnitude(right.coefficient) > 80) return null;
  if (magnitude(left.constant) > 80 || magnitude(right.constant) > 80) return null;
  const answer = divide(subtract(right.constant, left.constant), subtract(left.coefficient, right.coefficient));
  if (magnitude(answer) > 20) return null;
  return {
    category,
    difficulty,
    numberStyle: style,
    prompt: `${left.text} = ${right.text}`,
    answer,
    answerText: formatRational(answer),
    left: { coefficient: left.coefficient, constant: left.constant },
    right: { coefficient: right.coefficient, constant: right.constant },
    ...flags,
  };
}

function makeSignedLinear(style) {
  const x = randomRational(style);
  const parameterStyle = 'integer';
  const a = randomNonZero(parameterStyle);
  let c = randomNonZero(parameterStyle);
  while (equal(a, c)) c = randomNonZero(parameterStyle);
  const b = randomNonZero(parameterStyle);
  const d = add(multiply(subtract(a, c), x), b);
  if (isZero(d)) return null;
  return makeQuestion(
    'signed-linear',
    'hard',
    style,
    expression(a, b, formatLinear(a, b, style)),
    expression(c, d, formatLinear(c, d, style)),
    { requiresDistribution: false, requiresDenominators: style === 'fraction' },
  );
}

function makeDistributive(style) {
  const x = randomRational(style);
  const parameterStyle = 'integer';
  const multiplier = randomNonZero(parameterStyle);
  const insideConstant = randomNonZero(parameterStyle);
  const outsideConstant = randomNonZero(parameterStyle);
  const rightCoefficient = randomNonZero(parameterStyle);
  const leftCoefficient = multiplier;
  const leftConstant = add(multiply(multiplier, insideConstant), outsideConstant);
  const rightConstant = add(subtract(multiply(subtract(leftCoefficient, rightCoefficient), x), ZERO), leftConstant);
  if (isZero(rightConstant)) return null;

  const bracket = formatProduct(multiplier, formatLinear(ONE, insideConstant, style), style);
  const leftText = appendConstant(bracket, outsideConstant, style);
  return makeQuestion(
    'distributive',
    'hard',
    style,
    expression(leftCoefficient, leftConstant, leftText),
    expression(rightCoefficient, rightConstant, formatLinear(rightCoefficient, rightConstant, style)),
    { requiresDistribution: true, requiresDenominators: style === 'fraction' },
  );
}

function makeNested(style) {
  const x = randomRational(style);
  const parameterStyle = 'integer';
  const k = randomNonZero(parameterStyle);
  const p = randomNonZero(parameterStyle);
  const m = randomNonZero(parameterStyle);
  const q = randomNonZero(parameterStyle);
  const r = randomNonZero(parameterStyle);
  const s = randomNonZero(parameterStyle);
  const t = randomNonZero(parameterStyle);
  const rightCoefficient = randomNonZero(parameterStyle);

  const innerConstant = add(multiply(q, r), s);
  const middleConstant = add(p, multiply(m, innerConstant));
  const leftCoefficient = multiply(k, multiply(m, q));
  const leftConstant = add(multiply(k, middleConstant), t);
  const rightConstant = add(subtract(multiply(subtract(leftCoefficient, rightCoefficient), x), ZERO), leftConstant);
  if (isZero(rightConstant)) return null;

  const inner = `${formatProduct(q, formatLinear(ONE, r, style), style)}${isNegative(s) ? ' − ' : ' + '}${formatPositive(s, style)}`;
  const middle = `${formatRational(p, style)}${isNegative(m) ? ' − ' : ' + '}${formatPositive(m, style)}(${inner})`;
  const leftText = `${formatProduct(k, middle, style, '[', ']')}${isNegative(t) ? ' − ' : ' + '}${formatPositive(t, style)}`;
  return makeQuestion(
    'advanced',
    'challenge',
    style,
    expression(leftCoefficient, leftConstant, leftText),
    expression(rightCoefficient, rightConstant, formatLinear(rightCoefficient, rightConstant, style)),
    { requiresDistribution: true, requiresDenominators: false, nested: true },
  );
}

function makeMultipleBrackets(style) {
  const x = randomRational(style);
  const parameterStyle = 'integer';
  const k = randomNonZero(parameterStyle);
  const m = randomNonZero(parameterStyle);
  const p = randomNonZero(parameterStyle);
  const q = randomNonZero(parameterStyle);
  const r = randomNonZero(parameterStyle);
  const s = randomNonZero(parameterStyle);

  const leftCoefficient = add(k, multiply(p, q));
  const leftConstant = add(multiply(k, m), multiply(p, r));
  const rightCoefficient = randomNonZero(parameterStyle);
  if (equal(leftCoefficient, rightCoefficient)) return null;
  const targetRightConstant = add(subtract(multiply(subtract(leftCoefficient, rightCoefficient), x), ZERO), leftConstant);
  const t = subtract(targetRightConstant, multiply(rightCoefficient, s));
  if (isZero(t) || magnitude(t) > 30) return null;

  const leftText = `${formatProduct(k, formatLinear(ONE, m, style), style)}${isNegative(p) ? ' − ' : ' + '}${formatPositive(p, style)}${formatProduct(ONE, formatLinear(q, r, style), style)}`;
  const rightText = `${formatProduct(rightCoefficient, formatLinear(ONE, s, style), style)}${isNegative(t) ? ' − ' : ' + '}${formatPositive(t, style)}`;
  return makeQuestion(
    'advanced',
    'challenge',
    style,
    expression(leftCoefficient, leftConstant, leftText),
    expression(rightCoefficient, targetRightConstant, rightText),
    { requiresDistribution: true, requiresDenominators: false, nested: false },
  );
}

function makeDenominatorEquation(style) {
  const x = randomRational(style);
  const parameterStyle = 'integer';
  const a = randomNonZero(parameterStyle);
  const b = randomNonZero(parameterStyle);
  const c = randomNonZero(parameterStyle);
  const d = randomNonZero(parameterStyle);
  const denominatorA = randomItem([2, 3, 4, 5]);
  const denominatorB = randomItem([3, 4, 5, 6]);
  const leftCoefficient = add(divide(a, rational(denominatorA)), divide(c, rational(denominatorB)));
  const leftConstant = add(divide(b, rational(denominatorA)), divide(d, rational(denominatorB)));
  const rightConstant = add(multiply(leftCoefficient, x), leftConstant);
  if (isZero(leftCoefficient) || isZero(rightConstant)) return null;

  const first = `(${formatLinear(a, b, style)}) / ${denominatorA}`;
  const second = `(${formatLinear(c, d, style)}) / ${denominatorB}`;
  return makeQuestion(
    'advanced',
    'challenge',
    style,
    expression(leftCoefficient, leftConstant, `${first} + ${second}`),
    expression(ZERO, rightConstant, formatRational(rightConstant, style)),
    { requiresDistribution: false, requiresDenominators: true, nested: false },
  );
}

function buildQuestion(category, style) {
  const factories = {
    'signed-linear': makeSignedLinear,
    distributive: makeDistributive,
    advanced: () => {
      const advancedFactories = style === 'decimal'
        ? [makeNested, makeMultipleBrackets]
        : style === 'fraction'
          ? [makeNested, makeMultipleBrackets, makeDenominatorEquation]
          : [makeNested, makeMultipleBrackets, makeDenominatorEquation];
      return randomItem(advancedFactories)(style);
    },
  };
  for (let attempt = 0; attempt < 100; attempt++) {
    const question = factories[category](style);
    if (question) return question;
  }
  return makeSignedLinear('integer');
}

function withId(question, index) {
  return { ...question, id: `algebra-${index + 1}` };
}

export function generateAlgebraQuestion() {
  const roll = Math.random();
  const category = roll < 0.2 ? 'signed-linear' : roll < 0.6 ? 'distributive' : 'advanced';
  const style = randomItem(['integer', 'integer', 'decimal', 'decimal', 'decimal', 'fraction']);
  return withId(buildQuestion(category, style), 0);
}

export function generateAlgebraQuestionSet(count = 100) {
  const signedCount = Math.floor(count * 0.2);
  const distributiveCount = Math.floor(count * 0.4);
  const advancedCount = count - signedCount - distributiveCount;
  const categories = [
    ...Array.from({ length: signedCount }, () => 'signed-linear'),
    ...Array.from({ length: distributiveCount }, () => 'distributive'),
    ...Array.from({ length: advancedCount }, () => 'advanced'),
  ];
  const questions = categories.map((category, index) => {
    const style = ['integer', 'decimal', 'integer', 'integer', 'fraction', 'decimal', 'integer', 'decimal', 'integer', 'fraction'][index % 10];
    return withId(buildQuestion(category, style), index);
  });
  return questions.sort(() => Math.random() - 0.5);
}

export function parseAlgebraAnswer(input) {
  const value = String(input ?? '').trim().replace(/−/g, '-');
  if (!value) return null;

  const fraction = value.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
  if (fraction) {
    const numerator = Number(fraction[1]);
    const denominator = Number(fraction[2]);
    if (denominator <= 0 || gcd(numerator, denominator) !== 1) return null;
    return rational(numerator, denominator);
  }

  const decimal = value.match(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/);
  if (!decimal) return null;
  const sign = value.startsWith('-') ? -1 : 1;
  const unsigned = value.replace(/^[+-]/, '');
  const [whole, digits = ''] = unsigned.split('.');
  return rational(sign * Number(`${whole}${digits}`), 10 ** digits.length);
}

export function rationalToNumber(value) {
  return value.n / value.d;
}
