import { useState, useCallback } from 'react';
import GameLayout from './GameLayout';
import './TicTacToe.css';

const WINS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export default function TicTacToe({ onComplete, onBack }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [gameOver, setGameOver] = useState(false);
  const [message, setMessage] = useState('');

  const checkWinner = useCallback((mark, b) => {
    return WINS.some(combo => combo.every(i => b[i] === mark));
  }, []);

  const isDraw = useCallback((b) => b.every(cell => cell !== null), []);

  const getWinner = useCallback((b) => {
    if (checkWinner('O', b)) return 'O';
    if (checkWinner('X', b)) return 'X';
    if (isDraw(b)) return 'draw';
    return null;
  }, [checkWinner, isDraw]);

  const minimax = useCallback((b, depth, isMaximizing) => {
    const result = getWinner(b);
    if (result === 'O') return 10 - depth;
    if (result === 'X') return depth - 10;
    if (result === 'draw') return 0;

    const empty = b.map((v, i) => (v === null ? i : null)).filter(i => i !== null);

    if (isMaximizing) {
      let best = -Infinity;
      for (const i of empty) {
        const next = [...b];
        next[i] = 'O';
        const score = minimax(next, depth + 1, false);
        best = Math.max(best, score);
      }
      return best;
    }

    let best = Infinity;
    for (const i of empty) {
      const next = [...b];
      next[i] = 'X';
      const score = minimax(next, depth + 1, true);
      best = Math.min(best, score);
    }
    return best;
  }, [getWinner]);

  const getBestMove = useCallback((currentBoard) => {
    const empty = currentBoard
      .map((v, i) => (v === null ? i : null))
      .filter(i => i !== null);
    let bestScore = -Infinity;
    let move = null;
    for (const i of empty) {
      const next = [...currentBoard];
      next[i] = 'O';
      const score = minimax(next, 0, false);
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
    return move;
  }, [minimax]);

  const computerMove = useCallback((currentBoard) => {
    const choice = getBestMove(currentBoard);
    if (choice === null) return;
    const next = [...currentBoard];
    next[choice] = 'O';
    setBoard(next);
    if (checkWinner('O', next)) {
      setMessage('Computer wins!');
      setGameOver(true);
    } else if (isDraw(next)) {
      setMessage('Draw!');
      setGameOver(true);
    }
  }, [getBestMove, checkWinner, isDraw]);

  const handlePlayerMove = (idx) => {
    if (board[idx] || gameOver) return;
    const next = [...board];
    next[idx] = 'X';
    setBoard(next);
    if (checkWinner('X', next)) {
      setMessage('You win!');
      setGameOver(true);
      if (onComplete) onComplete(1);
      return;
    }
    if (isDraw(next)) {
      setMessage('Draw!');
      setGameOver(true);
      return;
    }
    setTimeout(() => computerMove(next), 500);
  };

  const reset = () => {
    setBoard(Array(9).fill(null));
    setGameOver(false);
    setMessage('');
  };

  return (
    <GameLayout title="Tic-Tac-Toe vs Computer" onBack={onBack}>
      <div className="ttt-board">
        {board.map((cell, idx) => (
          <button
            key={idx}
            className={`ttt-cell ${cell || gameOver ? 'disabled' : ''}`}
            onClick={() => handlePlayerMove(idx)}
            disabled={!!cell || gameOver}
          >
            {cell || ''}
          </button>
        ))}
      </div>
      <div className="ttt-message">{message}</div>
      <button className="ttt-reset" onClick={reset}>Restart Game</button>
    </GameLayout>
  );
}
