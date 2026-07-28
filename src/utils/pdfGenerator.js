import { jsPDF } from 'jspdf';
import { generatePolynomialQuestionSet } from './polynomialQuestions';
import { generateAlgebraQuestionSet } from './algebraQuestions';

/* ---- formatters (same as DirectedNumbers.jsx) ---- */

function signed(n) {
  if (n === 0) return '(0)';
  return n < 0 ? `(-${Math.abs(n)})` : `(+${n})`;
}

function fmt(n) {
  if (n === 0) return '0';
  return n < 0 ? `-${Math.abs(n)}` : `${n}`;
}

/* ---- question generators (calculation only, no word/compare) ---- */

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeAdd() {
  const a = rand(-20, 20);
  const b = rand(-20, 20);
  return { text: `${signed(a)} + ${signed(b)} =`, answer: a + b };
}

function makeSub() {
  const a = rand(-20, 20);
  const b = rand(-20, 20);
  return { text: `${signed(a)} - ${signed(b)} =`, answer: a - b };
}

function makeMul() {
  const a = rand(-12, 12);
  const b = rand(-12, 12);
  return { text: `${signed(a)}${signed(b)} =`, answer: a * b };
}

function makeDiv() {
  const b = rand(-12, 12);
  if (b === 0) return makeDiv();
  const q = rand(-12, 12);
  const a = b * q;
  return { text: `\\frac{${signed(a)}}{${signed(b)}} =`, answer: q };
}

function makeBracketMul() {
  const a = rand(-12, 12);
  const b = rand(-12, 12);
  return { text: `${signed(a)}${signed(b)} =`, answer: a * b };
}

function makeMixed() {
  const a = rand(-10, 10);
  const b = rand(-10, 10);
  const c = rand(-20, 20);
  const op = Math.random() < 0.5 ? '+' : '-';
  const answer = op === '+' ? a * b + c : a * b - c;
  return { text: `${signed(a)}${signed(b)} ${op} ${signed(c)} =`, answer };
}

function makeCombined() {
  const a = rand(-15, 15);
  const b = rand(-15, 15);
  const c = rand(-15, 15);
  const op1 = Math.random() < 0.5 ? '+' : '-';
  const op2 = Math.random() < 0.5 ? '+' : '-';
  let res = op1 === '+' ? a + b : a - b;
  res = op2 === '+' ? res + c : res - c;
  return { text: `${signed(a)} ${op1} ${signed(b)} ${op2} ${signed(c)} =`, answer: res };
}

/* ---- shuffle ---- */

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---- main export ---- */

export function generateDirectedNumbersPDF() {
  const questions = shuffle([
    ...Array.from({ length: 25 }, makeAdd),
    ...Array.from({ length: 25 }, makeSub),
    ...Array.from({ length: 20 }, makeMul),
    ...Array.from({ length: 15 }, makeDiv),
    ...Array.from({ length: 10 }, makeBracketMul),
    ...Array.from({ length: 5 }, makeMixed),
  ]);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // -- fallback to basic Helvetica to avoid missing glyphs --
  doc.setFont('Helvetica');

  const COLS = 5;
  const ROWS = 20;
  const marginX = 10;
  const marginY = 20;
  const pageW = 210;
  const pageH = 297;
  const usableW = pageW - marginX * 2;
  const usableH = pageH - marginY - 10;
  const colW = usableW / COLS;
  const rowH = usableH / ROWS;
  const fontSize = 8;

  function drawGrid(title, showAnswer) {
    doc.setFontSize(14);
    doc.text(title, pageW / 2, 12, { align: 'center' });

    doc.setFontSize(fontSize);
    doc.setDrawColor(180);

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const idx = row * COLS + col;
        const x = marginX + col * colW;
        const y = marginY + row * rowH;

        // cell border
        doc.rect(x, y, colW, rowH);

        if (idx < questions.length) {
          const q = questions[idx];
          const num = idx + 1;
          const prefix = `Q${num}) `;
          const expression = showAnswer ? fmt(q.answer) : q.text;
          const baseline = y + rowH / 2 + 1.5;
          const prefixX = x + 1.5;
          const expressionX = prefixX + doc.getTextWidth(prefix);

          doc.text(prefix, prefixX, baseline);
          drawLatex(
            doc,
            expression,
            expressionX,
            baseline,
            colW - doc.getTextWidth(prefix) - 3,
            fontSize,
          );
        }
      }
    }
  }

  drawGrid('Directed Numbers — Practice', false);
  doc.addPage();
  drawGrid('Directed Numbers — Answer Key', true);

  doc.save('directed-numbers-practice.pdf');
}

function latexToPlain(latex) {
  return latex
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\times/g, ' x ')
    .replace(/\\div/g, ' / ')
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2')
    .replace(/\^\{([^{}]+)\}/g, '^$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function readLatexGroup(latex, openIndex) {
  let depth = 0;
  for (let i = openIndex; i < latex.length; i++) {
    if (latex[i] === '{') depth++;
    if (latex[i] === '}') depth--;
    if (depth === 0) {
      return {
        value: latex.slice(openIndex + 1, i),
        end: i,
      };
    }
  }
  return { value: '', end: openIndex };
}

function tokenizeLatex(latex) {
  const tokens = [];
  let i = 0;

  while (i < latex.length) {
    if (latex.startsWith('\\text{', i)) {
      const end = latex.indexOf('}', i + 6);
      tokens.push({ type: 'normal', text: latex.slice(i + 6, end) });
      i = end + 1;
      continue;
    }

    if (latex.startsWith('\\times', i)) {
      tokens.push({ type: 'normal', text: ' x ' });
      i += 6;
      continue;
    }

    if (latex.startsWith('\\div', i)) {
      tokens.push({ type: 'normal', text: ' / ' });
      i += 4;
      continue;
    }

    if (latex.startsWith('\\frac{', i)) {
      const numerator = readLatexGroup(latex, i + 5);
      const denominator = readLatexGroup(latex, numerator.end + 1);
      tokens.push({
        type: 'fraction',
        numerator: numerator.value,
        denominator: denominator.value,
      });
      i = denominator.end + 1;
      continue;
    }

    if (latex.startsWith('^{', i)) {
      const exponent = readLatexGroup(latex, i + 1);
      tokens.push({ type: 'sup', text: exponent.value });
      i = exponent.end + 1;
      continue;
    }

    if (latex[i] === '\\') {
      i++;
      continue;
    }

    if (latex[i] === '-' || latex[i] === '−') {
      tokens.push({ type: 'minus' });
      i++;
      continue;
    }

    tokens.push({ type: 'normal', text: latex[i] });
    i++;
  }

  return tokens;
}

function measureLatex(doc, latex, fontSize) {
  let width = 0;
  const tokens = tokenizeLatex(latex);
  for (const token of tokens) {
    if (token.type === 'fraction') {
      const numeratorWidth = measureLatex(doc, token.numerator, fontSize * 0.86);
      const denominatorWidth = measureLatex(doc, token.denominator, fontSize * 0.86);
      width += Math.max(numeratorWidth, denominatorWidth) + 1.6;
    } else if (token.type === 'minus') {
      doc.setFontSize(fontSize);
      width += Math.max(doc.getTextWidth('-') * 1.35, 2.1);
    } else {
      doc.setFontSize(token.type === 'sup' ? fontSize * 0.72 : fontSize);
      width += doc.getTextWidth(token.text);
    }
  }
  return width;
}

function drawLatexTokens(doc, tokens, x, y, fontSize) {
  let cursorX = x;
  for (const token of tokens) {
    if (token.type === 'fraction') {
      const fractionFontSize = fontSize * 0.86;
      const numeratorWidth = measureLatex(doc, token.numerator, fractionFontSize);
      const denominatorWidth = measureLatex(doc, token.denominator, fractionFontSize);
      const fractionWidth = Math.max(numeratorWidth, denominatorWidth) + 1.2;
      const lineY = y - 0.7;

      drawLatexTokens(
        doc,
        tokenizeLatex(token.numerator),
        cursorX + (fractionWidth - numeratorWidth) / 2,
        lineY - 1.0,
        fractionFontSize,
      );
      doc.setLineWidth(0.15);
      doc.line(cursorX, lineY, cursorX + fractionWidth, lineY);
      drawLatexTokens(
        doc,
        tokenizeLatex(token.denominator),
        cursorX + (fractionWidth - denominatorWidth) / 2,
        lineY + 2.4,
        fractionFontSize,
      );
      cursorX += fractionWidth + 0.4;
      continue;
    }

    if (token.type === 'minus') {
      doc.setFontSize(fontSize);
      const minusWidth = Math.max(doc.getTextWidth('-') * 1.35, 2.1);
      doc.setLineWidth(0.28);
      doc.line(cursorX, y - 1.2, cursorX + minusWidth, y - 1.2);
      doc.setLineWidth(0.15);
      cursorX += minusWidth + 0.35;
      continue;
    }

    const isSup = token.type === 'sup';
    doc.setFontSize(isSup ? fontSize * 0.72 : fontSize);
    doc.text(token.text, cursorX, isSup ? y - fontSize * 0.16 : y);
    cursorX += doc.getTextWidth(token.text);
  }
}

function drawLatex(doc, latex, x, y, maxWidth, baseFontSize = 7.6, minFontSize = 5.4) {
  let fontSize = baseFontSize;
  while (fontSize > minFontSize && measureLatex(doc, latex, fontSize) > maxWidth) {
    fontSize -= 0.3;
  }

  drawLatexTokens(doc, tokenizeLatex(latex), x, y, fontSize);
}

export function generatePolynomialPDF() {
  const questions = generatePolynomialQuestionSet(100);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFont('Helvetica');

  const COLS = 5;
  const ROWS = 20;
  const marginX = 10;
  const marginY = 20;
  const pageW = 210;
  const pageH = 297;
  const usableW = pageW - marginX * 2;
  const usableH = pageH - marginY - 10;
  const colW = usableW / COLS;
  const rowH = usableH / ROWS;

  function drawGrid(title, showAnswer) {
    doc.setFontSize(14);
    doc.text(title, pageW / 2, 12, { align: 'center' });
    doc.setDrawColor(180);

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const idx = row * COLS + col;
        const x = marginX + col * colW;
        const y = marginY + row * rowH;

        doc.rect(x, y, colW, rowH);

        if (idx < questions.length) {
          const question = questions[idx];
          const prefix = `${idx + 1}) `;
          const latex = showAnswer ? question.answerLatex : question.promptLatex;
          const baseline = y + rowH / 2 + 1.6;

          doc.setFontSize(7.6);
          doc.text(prefix, x + 1.4, baseline);
          drawLatex(
            doc,
            latex,
            x + 1.4 + doc.getTextWidth(prefix),
            baseline,
            colW - doc.getTextWidth(prefix) - 3,
          );
        }
      }
    }
  }

  drawGrid('Polynomial Daily Practice', false);
  doc.addPage();
  drawGrid('Polynomial Daily Practice - Answers', true);

  doc.save('polynomial-daily-practice.pdf');
}

export function generateAlgebraPDF() {
  const questions = generateAlgebraQuestionSet(100);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFont('Helvetica');

  const COLS = 2;
  const ROWS = 10;
  const PER_PAGE = COLS * ROWS;
  const marginX = 10;
  const marginY = 20;
  const pageW = 210;
  const pageH = 297;
  const usableW = pageW - marginX * 2;
  const usableH = pageH - marginY - 12;
  const colW = usableW / COLS;
  const rowH = usableH / ROWS;

  function safeText(value) {
    return value.replace(/-/g, '−');
  }

  function groupedDivisionToLatex(value) {
    let text = value;
    let changed = true;
    while (changed) {
      changed = false;
      for (let close = 0; close < text.length; close += 1) {
        if (text[close] !== ')') continue;
        let depth = 0;
        let open = close;
        for (; open >= 0; open -= 1) {
          if (text[open] === ')') depth += 1;
          if (text[open] === '(') {
            depth -= 1;
            if (depth === 0) break;
          }
        }
        if (open < 0) continue;
        const suffix = text.slice(close + 1).match(/^\s*\/\s*(\d+)/);
        if (!suffix) continue;
        const replacement = `\\frac{${text.slice(open + 1, close)}}{${suffix[1]}}`;
        text = `${text.slice(0, open)}${replacement}${text.slice(close + 1 + suffix[0].length)}`;
        changed = true;
        break;
      }
    }
    return text;
  }

  function equationToLatex(value) {
    let text = safeText(value);
    text = groupedDivisionToLatex(text);
    text = text.replace(/(^|[^0-9])([−-]?\d+)\/(\d+)(?!\w)/g, '$1\\frac{$2}{$3}');
    return text;
  }

  function rationalToLatex(value) {
    if (value.d === 1) return String(value.n);
    return `\\frac{${value.n}}{${value.d}}`;
  }

  function terminatingDecimal(value) {
    if (value.d === 1) return null;
    let power = 1;
    let digits = 0;
    while (power < value.d && digits < 6) {
      power *= 10;
      digits += 1;
    }
    if (power % value.d !== 0) return null;
    return (value.n * (power / value.d) / power).toFixed(digits)
      .replace(/0+$/, '')
      .replace(/\.$/, '');
  }

  function drawPage(title, pageIndex, showAnswer) {
    doc.setFontSize(14);
    doc.text(title, pageW / 2, 12, { align: 'center' });
    doc.setFontSize(8);
    doc.text('Answers: use a decimal or a fraction in simplest form, e.g. 3/4 (accept: 0.75).', pageW / 2, 17, { align: 'center' });
    doc.setDrawColor(180);

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const localIndex = row * COLS + col;
        const index = pageIndex * PER_PAGE + localIndex;
        const x = marginX + col * colW;
        const y = marginY + row * rowH;
        doc.rect(x, y, colW, rowH);

        if (index >= questions.length) continue;
        const question = questions[index];
        const prefix = `Q${index + 1}) `;
        const baseline = y + 9;
        const fontSize = showAnswer ? 11 : 10;
        doc.setFontSize(fontSize);
        doc.text(prefix, x + 3, baseline);
        const prefixWidth = doc.getTextWidth(prefix);
        const latex = showAnswer ? `x = ${rationalToLatex(question.answer)}` : equationToLatex(question.prompt);
        drawLatex(doc, latex, x + 3 + prefixWidth, baseline, colW - prefixWidth - 6, fontSize, 7.5);

        if (showAnswer) {
          const decimal = terminatingDecimal(question.answer);
          if (decimal) {
            const latexWidth = measureLatex(doc, latex, fontSize);
            doc.setFontSize(7.5);
            doc.text(`(accept: ${decimal})`, x + 3 + prefixWidth + latexWidth + 2, baseline);
          }
        }

        if (!showAnswer) {
          doc.setDrawColor(205);
          doc.line(x + 5, y + rowH - 5, x + colW - 5, y + rowH - 5);
          doc.setDrawColor(180);
        }
      }
    }
  }

  const pageCount = Math.ceil(questions.length / PER_PAGE);
  for (let page = 0; page < pageCount; page++) {
    if (page > 0) doc.addPage();
    drawPage('S1 Challenging Algebra — Practice', page, false);
  }
  for (let page = 0; page < pageCount; page++) {
    doc.addPage();
    drawPage('S1 Challenging Algebra — Answer Key', page, true);
  }

  doc.save('s1-challenging-algebra-practice.pdf');
}

export { latexToPlain };
