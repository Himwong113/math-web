import './GameLayout.css';

export default function GameLayout({ title, children, onBack, extraActions }) {
  return (
    <div className="game-layout">
      <div className="game-header">
        <h2>{title}</h2>
        <div className="game-header-actions">
          {extraActions}
          {onBack && <button className="back-btn" onClick={onBack}>Back to Problemset</button>}
        </div>
      </div>
      <div className="game-content">{children}</div>
    </div>
  );
}
