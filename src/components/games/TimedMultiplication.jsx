import { useState, useEffect, useCallback, useRef } from 'react';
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

export default function TimedMultiplication({ title, timerSeconds, onComplete, onBack }) {
  const [questionCount, setQuestionCount] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [question, setQuestion] = useState(null);
  const [choices, setChoices] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [gameOver, setGameOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timerSeconds);
  const intervalRef = useRef(null);

  const clearTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const startTimer = useCallback(() => {
    clearTimer();
    setTimeLeft(timerSeconds);
    intervalRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearTimer();
          setLives(l => {
            const next = l - 1;
            if (next <= 0) setGameOver(true);
            return next;
          });
          setFeedback('wrong');
          return timerSeconds;
        }
        return t - 1;
      });
    }, 1000);
  }, [timerSeconds]);

  const loadQuestion = useCallback(() => {
    const a = Math.floor(Math.random() * 9) + 1;
    const b = Math.floor(Math.random() * 9) + 1;
    const result = a * b;
    const correct = b;
    const allChoices = shuffle(Array.from({ length: 9 }, (_, i) => i + 1));
    setQuestion({ text: `${a} × __ = ${result}`, correct });
    setChoices(allChoices);
    setFeedback(null);
    startTimer();
  }, [startTimer]);

  useEffect(() => {
    if (!gameOver && questionCount === 0) {
      setQuestionCount(1);
      loadQuestion();
    }
    return clearTimer;
  }, [gameOver, questionCount, loadQuestion]);

  const handleAnswer = (value) => {
    if (feedback || gameOver || !question) return;
    clearTimer();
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
    <GameLayout title={title} onBack={onBack}>
      <div className="lives-bar">
        {[0, 1, 2].map(i => (
          <span key={i} className={`life ${i >= lives ? 'lost' : ''}`}>❤️</span>
        ))}
      </div>
      <div className="game-counter">Question: {questionCount}</div>
      <div className="game-score">Score: {score}</div>
      <div className="game-timer">Time: {timeLeft}s</div>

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
