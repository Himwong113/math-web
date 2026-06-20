import { useState, useEffect, useCallback } from 'react';
import GameLayout from './GameLayout';
import WhiteBoard from './WhiteBoard';
import './MultiplicationQuiz.css';
import './IndicesQuiz.css';

const bases = ['a', 'b', 'x', 'y', 'n', 'm', 'p', 'q'];

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function Power({ base, exp }) {
  return (
    <span className="indices-power">
      {base}
      <sup>{exp}</sup>
    </span>
  );
}

function Reciprocal({ base, exp }) {
  return (
    <span className="indices-power">
      1/{base}
      <sup>{exp}</sup>
    </span>
  );
}

function renderTerm(value) {
  if (value === '1') return <span>1</span>;
  if (value.startsWith('1/')) {
    const [, rest] = value.split('/');
    const [b, e] = rest.split('^');
    return <span>(<Reciprocal base={b} exp={e} />)</span>;
  }
  if (value.includes('^')) {
    const [b, e] = value.split('^');
    return <span>(<Power base={b} exp={e} />)</span>;
  }
  return <span>({value})</span>;
}

function renderChoice(value) {
  if (value.includes('*')) {
    const parts = value.split('*');
    return <span>{parts.map((part, i) => <span key={i}>{renderTerm(part)}</span>)}</span>;
  }
  return renderTerm(value);
}

function makeValue(map) {
  const terms = Object.entries(map)
    .filter(([, e]) => e !== 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([b, e]) => `${b}^${e}`);
  return terms.length ? terms.join('*') : '1';
}

function buildChoices(correct, wrongs) {
  const set = new Set([correct]);
  for (const w of wrongs) {
    if (w !== correct) set.add(w);
  }
  if (set.size < 4) {
    const powerMatch = correct.match(/^(\w+)\^(-?\d+)$/);
    if (powerMatch) {
      const b = powerMatch[1];
      let e = parseInt(powerMatch[2], 10);
      let delta = 1;
      while (set.size < 4) {
        set.add(`${b}^${e + delta}`);
        if (set.size < 4) set.add(`${b}^${e - delta}`);
        delta++;
      }
    } else if (correct === '1') {
      for (const w of ['0', '-1', '2']) {
        if (set.size >= 4) break;
        set.add(w);
      }
      let i = 2;
      while (set.size < 4) {
        set.add(`${correct}+${i}`);
        i++;
      }
    } else {
      let i = 1;
      while (set.size < 4) {
        set.add(`${correct}+${i}`);
        i++;
      }
    }
  }
  return shuffle(Array.from(set).slice(0, 4));
}

function generateQuestion() {
  const laws = ['product', 'quotient', 'power', 'zero', 'negative', 'multiBase'];
  const law = laws[rand(0, laws.length - 1)];
  const base = bases[rand(0, bases.length - 1)];

  let question;
  let correct;
  let wrongs;

  switch (law) {
    case 'product': {
      const m = rand(1, 6);
      const n = rand(1, 6);
      question = (
        <span>
          (<Power base={base} exp={m} />)(<Power base={base} exp={n} />)
        </span>
      );
      correct = `${base}^${m + n}`;
      wrongs = [
        `${base}^${m * n}`,
        `${base}^${m}`,
        `${base}^${n}`,
        `${base}^${m - n}`,
        `${base}^${n - m}`,
      ];
      break;
    }
    case 'quotient': {
      const m = rand(1, 8);
      const n = rand(1, 8);
      question = (
        <span>
          (<Power base={base} exp={m} />) / (<Power base={base} exp={n} />)
        </span>
      );
      correct = `${base}^${m - n}`;
      wrongs = [
        `${base}^${m + n}`,
        `${base}^${m * n}`,
        `${base}^${m}`,
        `${base}^${n}`,
        `${base}^${n - m}`,
      ];
      break;
    }
    case 'power': {
      const m = rand(2, 5);
      const n = rand(2, 4);
      question = (
        <span>
          (<Power base={base} exp={m} />)<sup>{n}</sup>
        </span>
      );
      correct = `${base}^${m * n}`;
      wrongs = [
        `${base}^${m + n}`,
        `${base}^${m}`,
        `${base}^${n}`,
        `${base}^${m - n}`,
        `${base}^${n - m}`,
      ];
      break;
    }
    case 'zero': {
      const m = rand(1, 6);
      question = (
        <span>
          (<Power base={base} exp={m} />)(<Power base={base} exp={0} />)
        </span>
      );
      correct = `${base}^${m}`;
      wrongs = [
        '1',
        `${base}^${m + 1}`,
        `${base}^${m - 1}`,
        `${base}^${m * 2}`,
        base,
      ];
      break;
    }
    case 'negative': {
      const n = rand(1, 5);
      question = <Power base={base} exp={-n} />;
      correct = `1/${base}^${n}`;
      wrongs = [
        `${base}^${n}`,
        `-${base}^${n}`,
        `1/${base}^${n + 1}`,
        `-1/${base}^${n}`,
      ];
      break;
    }
    case 'multiBase': {
      const [b1, b2, b3, b4] = shuffle(bases).slice(0, 4);
      const e1 = rand(1, 5);
      const e2 = rand(1, 5);
      const e3 = rand(1, 5);
      const e4 = rand(1, 5);
      question = (
        <span>
          (<Power base={b1} exp={e1} />)(<Power base={b2} exp={e2} />) / (<Power base={b3} exp={e3} />)(<Power base={b4} exp={e4} />)
        </span>
      );
      const num = { [b1]: e1, [b2]: e2 };
      const den = { [b3]: e3, [b4]: e4 };
      const all = [b1, b2, b3, b4];
      const correctMap = {};
      for (const b of all) correctMap[b] = (num[b] || 0) - (den[b] || 0);
      correct = makeValue(correctMap);

      const addMap = {};
      for (const b of all) addMap[b] = (num[b] || 0) + (den[b] || 0);
      const revMap = {};
      for (const b of all) revMap[b] = (den[b] || 0) - (num[b] || 0);
      const denPos = {};
      for (const b of all) denPos[b] = den[b] || 0;
      const flipMap = { ...correctMap };
      flipMap[b1] = -flipMap[b1];

      wrongs = [addMap, revMap, num, denPos, flipMap].map(makeValue);
      break;
    }
    default:
      throw new Error('unknown law');
  }

  const values = buildChoices(correct, wrongs);
  return {
    question,
    correct,
    choices: values.map((v) => ({ value: v, label: renderChoice(v) })),
  };
}

export default function IndicesQuiz({ onComplete, onBack }) {
  const [questionCount, setQuestionCount] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [question, setQuestion] = useState(null);
  const [correctValue, setCorrectValue] = useState(null);
  const [choices, setChoices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [gameOver, setGameOver] = useState(false);

  const loadQuestion = useCallback(() => {
    const q = generateQuestion();
    setQuestion(q.question);
    setCorrectValue(q.correct);
    setChoices(q.choices);
    setSelected(null);
    setFeedback(null);
  }, []);

  useEffect(() => {
    if (!gameOver && questionCount === 0) {
      setQuestionCount(1);
      loadQuestion();
    }
  }, [gameOver, questionCount, loadQuestion]);

  const handleAnswer = (value) => {
    if (feedback || gameOver) return;
    setSelected(value);
    if (value === correctValue) {
      setScore((s) => s + 1);
      setFeedback('correct');
    } else {
      setLives((l) => {
        const next = l - 1;
        if (next <= 0) setGameOver(true);
        return next;
      });
      setFeedback('wrong');
    }
  };

  useEffect(() => {
    if (!feedback || gameOver) return;
    const timer = setTimeout(() => {
      setQuestionCount((c) => c + 1);
      loadQuestion();
    }, 1000);
    return () => clearTimeout(timer);
  }, [feedback, gameOver, loadQuestion]);

  return (
    <GameLayout title="S1 Laws of Integral Indices" onBack={onBack}>
      <div className="lives-bar">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`life ${i >= lives ? 'lost' : ''}`}>
            ❤️
          </span>
        ))}
      </div>
      <div className="game-counter">Question: {questionCount}</div>
      <div className="game-score">Score: {score}</div>

      {gameOver ? (
        <div className="game-over">
          <h3>Game Over!</h3>
          <p>Your score: {score}</p>
          <button onClick={() => onComplete && onComplete(score)}>
            Back to Problemset
          </button>
        </div>
      ) : (
        <>
          <div className="indices-question">{question}</div>
          <div className="indices-options-grid">
            {choices.map((c) => {
              let cls = 'option-btn indices-option';
              if (feedback) {
                if (c.value === correctValue) cls += ' correct';
                else if (c.value === selected) cls += ' wrong';
                else cls += ' disabled';
              }
              return (
                <button
                  key={c.value}
                  className={cls}
                  onClick={() => handleAnswer(c.value)}
                  disabled={!!feedback}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          <WhiteBoard resetKey={questionCount} />
          <div className="equation-feedback">
            {feedback === 'correct' ? '✓' : feedback === 'wrong' ? '✗' : ''}
          </div>
        </>
      )}
    </GameLayout>
  );
}
