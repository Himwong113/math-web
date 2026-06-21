import { jsPDF } from 'jspdf';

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
  return { text: `${signed(a)} x ${signed(b)} =`, answer: a * b };
}

function makeDiv() {
  const b = rand(-12, 12);
  if (b === 0) return makeDiv();
  const q = rand(-12, 12);
  const a = b * q;
  return { text: `${signed(a)} / ${signed(b)} =`, answer: q };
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
          const label = showAnswer
            ? `Q${num}) ${fmt(q.answer)}`
            : `Q${num}) ${q.text}`;
          doc.text(label, x + 1.5, y + rowH / 2 + 1.5, {
            align: 'left',
            baseline: 'middle',
          });
        }
      }
    }
  }

  drawGrid('Directed Numbers — Practice', false);
  doc.addPage();
  drawGrid('Directed Numbers — Answer Key', true);

  doc.save('directed-numbers-practice.pdf');
}
