import { useState, useEffect, useCallback } from 'react';
import GameLayout from './GameLayout';
import WhiteBoard from './WhiteBoard';
import './MultiplicationQuiz.css';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function MultiplicationQuiz({ onComplete, onBack }) {
  const [questionCount, setQuestionCount] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [question, setQuestion] = useState(null);
  const [choices, setChoices] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [gameOver, setGameOver] = useState(false);

  const loadQuestion = useCallback(() => {
    const a = Math.floor(Math.random() * 9) + 1;
    const b = Math.floor(Math.random() * 9) + 1;
    const result = a * b;
    const correct = b;
    const allChoices = shuffle(Array.from({ length: 9 }, (_, i) => i + 1));
    setQuestion({ text: `${a} × __ = ${result}`, correct });
    setChoices(allChoices);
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
    if (value === question.correct) {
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
    <GameLayout title="1-Digit Multiplication" onBack={onBack}>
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
          <h3 className="game-question">{question?.text}</h3>
          <div className="options-grid">
            {choices.map(value => {
              let cls = 'option-btn';
              if (feedback) {
                if (value === question.correct) cls += ' correct';
                else cls += ' disabled';
              }
              return (
                <button
                  key={value}
                  className={cls}
                  onClick={() => handleAnswer(value)}
                  disabled={!!feedback}
                >
                  {value}
                </button>
              );
            })}
          </div>
          <WhiteBoard resetKey={questionCount} />
        </>
      )}
    </GameLayout>
  );
}
