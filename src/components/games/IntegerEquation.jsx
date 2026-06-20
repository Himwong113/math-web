import { useState, useEffect, useCallback } from 'react';
import GameLayout from './GameLayout';
import WhiteBoard from './WhiteBoard';
import './EquationQuiz.css';

export default function IntegerEquation({ onComplete, onBack }) {
  const [questionCount, setQuestionCount] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [questionText, setQuestionText] = useState('');
  const [correctB, setCorrectB] = useState(null);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [gameOver, setGameOver] = useState(false);

  const loadQuestion = useCallback(() => {
    let a, b, c, op, result;
    const ops = ['+', '-'];
    do {
      a = Math.floor(Math.random() * 9) + 1;
      b = Math.floor(Math.random() * 9) + 1;
      c = Math.floor(Math.random() * 9) + 1;
      op = ops[Math.floor(Math.random() * ops.length)];
      result = op === '+' ? a * b + c : a * b - c;
    } while (result <= 0);

    setCorrectB(b);
    setQuestionText(a === 1 ? `n ${op} ${c} = ${result}` : `${a}n ${op} ${c} = ${result}`);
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
    const val = parseInt(answer, 10);
    if (isNaN(val)) return;
    if (val === correctB) {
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
    <GameLayout title="P5 Integer Equation Quiz" onBack={onBack}>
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
