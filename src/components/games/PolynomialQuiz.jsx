import { useState, useEffect, useCallback } from 'react';
import GameLayout from './GameLayout';
import WhiteBoard from './WhiteBoard';
import { generatePolynomialPDF } from '../../utils/pdfGenerator';
import { generatePolynomialQuestionSet } from '../../utils/polynomialQuestions';
import './MultiplicationQuiz.css';
import './IndicesQuiz.css';
import './PolynomialQuiz.css';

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

function parseLatex(latex) {
  const parts = [];
  let i = 0;

  while (i < latex.length) {
    if (latex.startsWith('\\text{', i)) {
      const end = latex.indexOf('}', i + 6);
      parts.push({ type: 'text', value: latex.slice(i + 6, end) });
      i = end + 1;
      continue;
    }

    if (latex.startsWith('\\times', i)) {
      parts.push({ type: 'text', value: ' x ' });
      i += 6;
      continue;
    }

    if (latex.startsWith('\\div', i)) {
      parts.push({ type: 'text', value: ' / ' });
      i += 4;
      continue;
    }

    if (latex.startsWith('\\frac{', i)) {
      const numerator = readLatexGroup(latex, i + 5);
      const denominator = readLatexGroup(latex, numerator.end + 1);
      parts.push({
        type: 'fraction',
        numerator: numerator.value,
        denominator: denominator.value,
      });
      i = denominator.end + 1;
      continue;
    }

    if (latex.startsWith('^{', i)) {
      const exponent = readLatexGroup(latex, i + 1);
      parts.push({ type: 'sup', value: exponent.value });
      i = exponent.end + 1;
      continue;
    }

    if (latex[i] === '\\') {
      i++;
      continue;
    }

    parts.push({ type: 'text', value: latex[i] });
    i++;
  }

  return parts;
}

function MathExpression({ latex }) {
  return (
    <span className="poly-math">
      {parseLatex(latex).map((part, index) => {
        if (part.type === 'sup') return <sup key={index}>{part.value}</sup>;
        if (part.type === 'fraction') {
          return (
            <span key={index} className="poly-fraction">
              <span className="poly-fraction-row">
                <MathExpression latex={part.numerator} />
              </span>
              <span className="poly-fraction-row">
                <MathExpression latex={part.denominator} />
              </span>
            </span>
          );
        }
        return <span key={index}>{part.value}</span>;
      })}
    </span>
  );
}

export default function PolynomialQuiz({ onComplete, onBack }) {
  const [questionSet, setQuestionSet] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    setQuestionSet(generatePolynomialQuestionSet(100));
  }, []);

  const currentQuestion = questionSet[questionIndex];

  const finishGame = useCallback(() => {
    setGameOver(true);
  }, []);

  const handleAnswer = (value) => {
    if (feedback || gameOver || !currentQuestion) return;

    setSelected(value);
    if (value === currentQuestion.answerLatex) {
      setScore((s) => s + 1);
      setFeedback('correct');
    } else {
      setLives((l) => {
        const next = l - 1;
        if (next <= 0) finishGame();
        return next;
      });
      setFeedback('wrong');
    }
  };

  useEffect(() => {
    if (!feedback || gameOver) return undefined;
    const timer = setTimeout(() => {
      if (questionIndex >= questionSet.length - 1) {
        finishGame();
        return;
      }
      setQuestionIndex((index) => index + 1);
      setSelected(null);
      setFeedback(null);
    }, 1000);
    return () => clearTimeout(timer);
  }, [feedback, finishGame, gameOver, questionIndex, questionSet.length]);

  return (
    <GameLayout
      title="S1 Polynomials"
      onBack={onBack}
      extraActions={
        <button
          className="export-pdf-btn"
          onClick={() => generatePolynomialPDF()}
          title="Export 100 polynomial questions as PDF"
        >
          Export 100 Questions PDF
        </button>
      }
    >
      <div className="lives-bar">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`life ${i >= lives ? 'lost' : ''}`}>*</span>
        ))}
      </div>
      <div className="game-counter">Question: {Math.min(questionIndex + 1, 100)} / 100</div>
      <div className="game-score">Score: {score}</div>

      {gameOver ? (
        <div className="game-over">
          <h3>Training Complete</h3>
          <p>Your score: {score} / 100</p>
          <button onClick={() => onComplete && onComplete(score)}>Back to Problemset</button>
        </div>
      ) : (
        <>
          <div className="polynomial-topic">{currentQuestion?.topic}</div>
          <div className="indices-question polynomial-question">
            {currentQuestion ? <MathExpression latex={currentQuestion.promptLatex} /> : 'Loading...'}
          </div>
          <div className="indices-options-grid polynomial-options-grid">
            {currentQuestion?.choices.map((choice) => {
              let cls = 'option-btn indices-option polynomial-option';
              if (feedback) {
                if (choice === currentQuestion.answerLatex) cls += ' correct';
                else if (choice === selected) cls += ' wrong';
                else cls += ' disabled';
              }
              return (
                <button
                  key={choice}
                  className={cls}
                  onClick={() => handleAnswer(choice)}
                  disabled={!!feedback}
                >
                  <MathExpression latex={choice} />
                </button>
              );
            })}
          </div>
          <div className="equation-feedback">
            {feedback === 'correct' ? 'OK' : feedback === 'wrong' ? (
              <span>
                Answer: <MathExpression latex={currentQuestion.answerLatex} />
              </span>
            ) : ''}
          </div>
          <WhiteBoard resetKey={questionIndex} />
        </>
      )}
    </GameLayout>
  );
}
