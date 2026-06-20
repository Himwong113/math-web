import { useState, useEffect, useCallback } from 'react';
import GameLayout from './GameLayout';
import WhiteBoard from './WhiteBoard';
import './EquationQuiz.css';

function pickRational() {
  const dens = [5, 10, 100];
  const d = dens[Math.floor(Math.random() * dens.length)];
  const num = Math.floor(Math.random() * (d - 1)) + 1;
  return num / d;
}

export default function RationalEquation({ onComplete, onBack }) {
  const [questionCount, setQuestionCount] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [questionText, setQuestionText] = useState('');
  const [correctN, setCorrectN] = useState(null);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [gameOver, setGameOver] = useState(false);

  const loadQuestion = useCallback(() => {
    let a, b, op, result;
    do {
      a = Math.floor(Math.random() * 9) + 1;
      const n = pickRational();
      op = Math.random() < 0.5 ? '+' : '-';
      b = Math.floor(Math.random() * 9) + 1;
      result = op === '+' ? a * n + b : a * n - b;
      result = Math.round(result * 100) / 100;
      setCorrectN(n);
    } while (result <= 0);

    setQuestionText(a === 1 ? `n ${op} ${b} = ${result}` : `${a}n ${op} ${b} = ${result}`);
    setAnswer('');
    setFeedback(null);
  }, []);

  useEffect(() => {
    if (!gameOver && questionCount === 0) {
      setQuestionCount(1);
      loadQuestion();
    }
  }, [gameOver, questionCount, loadQuestion]);

  const handleSubmit = () => {
    if (feedback || gameOver) return;
    const val = parseFloat(answer);
    if (isNaN(val)) return;
    if (Math.abs(val - correctN) < 0.001) {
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

  useEffect(() => {
    if (!feedback || gameOver) return;
    const timer = setTimeout(() => {
      setQuestionCount(c => c + 1);
      loadQuestion();
    }, 1000);
    return () => clearTimeout(timer);
  }, [feedback, gameOver, loadQuestion]);

  return (
    <GameLayout title="P6 Rational Equation Quiz" onBack={onBack}>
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
          <div className="equation-question">{questionText}</div>
          <div className="equation-input-row">
            <input
              type="text"
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              placeholder="n"
              className="equation-input"
            />
            <button className="equation-submit" onClick={handleSubmit}>Submit</button>
          </div>
          <div className="equation-feedback">
            {feedback === 'correct' ? '✓' : feedback === 'wrong' ? '✗' : ''}
          </div>
          <WhiteBoard resetKey={questionCount} />
        </>
      )}
    </GameLayout>
  );
}
