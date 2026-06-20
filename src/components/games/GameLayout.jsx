import './GameLayout.css';

export default function GameLayout({ title, children, onBack }) {
  return (
    <div className="game-layout">
      <div className="game-header">
        <h2>{title}</h2>
        {onBack && <button className="back-btn" onClick={onBack}>Back to Problemset</button>}
      </div>
      <div className="game-content">{children}</div>
    </div>
  );
}
