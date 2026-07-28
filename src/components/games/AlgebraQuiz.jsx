import { useState, useEffect, useCallback } from 'react';
import GameLayout from './GameLayout';
import WhiteBoard from './WhiteBoard';
import { generateAlgebraPDF } from '../../utils/pdfGenerator';
import {
  equal,
  formatRational,
  generateAlgebraQuestion,
  parseAlgebraAnswer,
} from '../../utils/algebraQuestions';
import './EquationQuiz.css';

export default function AlgebraQuiz({ onComplete, onBack }) {
  const [questionCount, setQuestionCount] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [gameOver, setGameOver] = useState(false);

  const loadQuestion = useCallback(() => {
    setQuestion(generateAlgebraQuestion());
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
    if (!question || feedback || gameOver) return;
    const parsed = parseAlgebraAnswer(answer);
    if (!parsed) return;

    if (equal(parsed, question.answer)) {
      setScore((current) => current + 1);
      setFeedback('correct');
      return;
    }

    setLives((current) => {
      const next = current - 1;
      if (next <= 0) setGameOver(true);
      return next;
    });
    setFeedback('wrong');
  };

  useEffect(() => {
    if (!feedback || gameOver) return undefined;
    const timer = setTimeout(() => {
      setQuestionCount((current) => current + 1);
      loadQuestion();
    }, 1400);
    return () => clearTimeout(timer);
  }, [feedback, gameOver, loadQuestion]);

  return (
    <GameLayout
      title="S1 Challenging Algebra"
      onBack={onBack}
      extraActions={
        <button
          className="export-pdf-btn"
          onClick={() => generateAlgebraPDF()}
          title="Export 100 algebra questions as PDF"
        >
          Export 100 Questions PDF
        </button>
      }
    >
      <div className="lives-bar">
        {[0, 1, 2].map((index) => (
          <span key={index} className={`life ${index >= lives ? 'lost' : ''}`}>❤️</span>
        ))}
      </div>
      <div className="game-counter">Question: {questionCount}</div>
      <div className="game-score">Score: {score}</div>

      {gameOver ? (
        <div className="game-over">
          <h3>Practice Complete</h3>
          <p>Your score: {score}</p>
          <button onClick={() => onComplete && onComplete(score)}>Back to Problemset</button>
        </div>
      ) : (
        <>
          <div className="algebra-question">{question?.prompt || 'Loading...'}</div>
          <div className="algebra-input-row">
            <input
              type="text"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && handleSubmit()}
              placeholder="x"
              className="algebra-input"
              aria-label="Your answer for x"
            />
            <button className="equation-submit" onClick={handleSubmit}>Submit</button>
          </div>
          <div className="algebra-hint">Enter an integer, decimal, or fraction in simplest form.</div>
          <div className="equation-feedback">
            {feedback === 'correct' ? '✓' : feedback === 'wrong' ? (
              `✗  Answer: x = ${formatRational(question.answer)}`
            ) : ''}
          </div>
          <WhiteBoard resetKey={questionCount} />
        </>
      )}
    </GameLayout>
  );
}
