import { useState, useEffect, useCallback } from 'react';
import GameLayout from './GameLayout';
import WhiteBoard from './WhiteBoard';
import { generateDirectedNumbersPDF } from '../../utils/pdfGenerator';
import './DirectedNumbers.css';

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function signed(n) {
  if (n === 0) return '(0)';
  return n < 0 ? `(−${Math.abs(n)})` : `(+${n})`;
}

function fmt(n) {
  if (n === 0) return '0';
  return n < 0 ? `−${Math.abs(n)}` : `${n}`;
}

function parseAnswer(value) {
  const cleaned = value.trim().replace(/−/g, '-');
  const num = parseInt(cleaned, 10);
  return isNaN(num) ? null : num;
}

function makeCompare() {
  let a = rand(-20, 20);
  let b = rand(-20, 20);
  if (a === b) a += 1;
  const correct = a > b ? '>' : '<';
  return { type: 'compare', text: `${signed(a)} ___ ${signed(b)}`, correct, choices: ['>', '<', '='] };
}

function makeAddSub() {
  const a = rand(-20, 20);
  const b = rand(-20, 20);
  const op = Math.random() < 0.5 ? '+' : '−';
  const correct = op === '+' ? a + b : a - b;
  return { type: 'arithmetic', text: `${signed(a)} ${op} ${signed(b)} = ?`, correct };
}

function makeMulDiv() {
  const isMul = Math.random() < 0.7;
  if (isMul) {
    const a = rand(-12, 12);
    const b = rand(-12, 12);
    return { type: 'arithmetic', text: `${signed(a)} × ${signed(b)} = ?`, correct: a * b };
  }
  const b = rand(-12, 12);
  if (b === 0) return makeMulDiv();
  const q = rand(-12, 12);
  const a = b * q;
  return { type: 'arithmetic', text: `${signed(a)} ÷ ${signed(b)} = ?`, correct: q };
}

function makeBracketMultiply() {
  const a = rand(-12, 12);
  const b = rand(-12, 12);
  return { type: 'arithmetic', text: `${signed(a)}${signed(b)} = ?`, correct: a * b };
}

function makeMixedMultiplyAddSub() {
  const a = rand(-10, 10);
  const b = rand(-10, 10);
  const c = rand(-20, 20);
  const op = Math.random() < 0.5 ? '+' : '−';
  const correct = op === '+' ? a * b + c : a * b - c;
  return { type: 'arithmetic', text: `${signed(a)}${signed(b)} ${op} ${signed(c)} = ?`, correct };
}

function makeCombined() {
  const a = rand(-15, 15);
  const b = rand(-15, 15);
  const c = rand(-15, 15);
  const op1 = Math.random() < 0.5 ? '+' : '−';
  const op2 = Math.random() < 0.5 ? '+' : '−';
  let res = op1 === '+' ? a + b : a - b;
  res = op2 === '+' ? res + c : res - c;
  return { type: 'arithmetic', text: `${signed(a)} ${op1} ${signed(b)} ${op2} ${signed(c)} = ?`, correct: res };
}

function makeWord() {
  const templates = [
    () => {
      const start = rand(-10, 30);
      const drop = rand(5, 25);
      const correct = start - drop;
      return { type: 'arithmetic', text: `The temperature was ${fmt(start)}°C and fell by ${fmt(drop)}°C. What is the final temperature?`, correct };
    },
    () => {
      const gain = rand(50, 200);
      const loss = rand(50, 200);
      const correct = gain - loss;
      return { type: 'arithmetic', text: `A shopkeeper gained $${gain} and then lost $${loss}. What is the net gain/loss?`, correct };
    },
    () => {
      const below = rand(50, 200);
      const above = rand(50, 300);
      const correct = above - (-below);
      return { type: 'arithmetic', text: `A submarine is ${below} m below sea level. A rocket is ${above} m above sea level. How high is the rocket above the submarine?`, correct };
    },
    () => {
      const isIncrease = Math.random() < 0.5;
      const change = rand(5, 30);
      const finalTemp = rand(-20, 40);
      const correct = isIncrease ? finalTemp - change : finalTemp + change;
      const word = isIncrease ? 'increased' : 'decreased';
      return { type: 'arithmetic', text: `The temperature ${word} by ${change}°C to ${fmt(finalTemp)}°C. What was the original temperature?`, correct };
    },
  ];
  return templates[rand(0, templates.length - 1)]();
}

function generateQuestion() {
  const r = Math.random();
  if (r < 0.15) return makeCompare();
  if (r < 0.3) return makeAddSub();
  if (r < 0.45) return makeMulDiv();
  if (r < 0.6) return makeBracketMultiply();
  if (r < 0.75) return makeMixedMultiplyAddSub();
  if (r < 0.9) return makeCombined();
  return makeWord();
}

export default function DirectedNumbers({ onComplete, onBack }) {
  const [questionCount, setQuestionCount] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [gameOver, setGameOver] = useState(false);

  const loadQuestion = useCallback(() => {
    setQuestion(generateQuestion());
    setAnswer('');
    setFeedback(null);
  }, []);

  useEffect(() => {
    if (!gameOver && questionCount === 0) {
      setQuestionCount(1);
      loadQuestion();
    }
  }, [gameOver, questionCount, loadQuestion]);

  const handleAnswer = (value) => {
    if (feedback || gameOver || !question) return;
    const isCorrect = value === question.correct;
    if (isCorrect) {
      setScore(s => s + 1);
      setFeedback('correct');
    } else {
      setLives(l => {
        const next = l - 1;
        if (next <= 0) setGameOver(true);
        return next;
      });
      setFeedback('wrong');
    }
  };

  const handleSubmit = () => {
    if (question.type === 'compare') return;
    const val = parseAnswer(answer);
    if (val === null) return;
    handleAnswer(val);
  };

  useEffect(() => {
    if (!feedback || gameOver) return;
    const timer = setTimeout(() => {
      setQuestionCount(c => c + 1);
      loadQuestion();
    }, 1200);
    return () => clearTimeout(timer);
  }, [feedback, gameOver, loadQuestion]);

  return (
    <GameLayout
      title="Directed Numbers"
      onBack={onBack}
      extraActions={
        <button
          className="export-pdf-btn"
          onClick={() => generateDirectedNumbersPDF()}
          title="Export 100 questions as PDF"
        >
          📄 Export PDF
        </button>
      }
    >
      <div className="lives-bar">
        {[0, 1, 2].map(i => (
          <span key={i} className={`life ${i >= lives ? 'lost' : ''}`}>❤️</span>
        ))}
      </div>
      <div className="game-counter">Question: {questionCount}</div>
      <div className="game-score">Score: {score}</div>

      {gameOver ? (
        <div className="game-over">
          <h3>Game Over!</h3>
          <p>Your score: {score}</p>
          <button onClick={() => onComplete && onComplete(score)}>Back to Problemset</button>
        </div>
      ) : (
        <>
          <div className={`directed-question ${question?.type === 'arithmetic' ? 'word-problem' : ''}`}>
            {question?.text}
          </div>

          {question?.type === 'compare' ? (
            <div className="compare-options">
              {question.choices.map(choice => {
                let cls = 'compare-btn';
                if (feedback) {
                  if (choice === question.correct) cls += ' correct';
                  else cls += ' disabled';
                }
                return (
                  <button
                    key={choice}
                    className={cls}
                    onClick={() => handleAnswer(choice)}
                    disabled={!!feedback}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div className="directed-input-row">
                <input
                  type="text"
                  value={answer}
                  onChange={e => setAnswer(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  placeholder="?"
                  className="directed-input"
                />
                <button className="directed-submit" onClick={handleSubmit}>Submit</button>
              </div>
              <div className="directed-feedback">
                {feedback === 'correct' ? '✓' : feedback === 'wrong' ? `✗ (Answer: ${fmt(question.correct)})` : ''}
              </div>
            </>
          )}
          <WhiteBoard resetKey={questionCount} />
        </>
      )}
    </GameLayout>
  );
}
