import { Link } from 'react-router-dom';
import './TopNav.css';

export default function TopNav() {
  return (
    <nav className="top-nav">
      <Link to="/" className="nav-brand">PrimaryMath</Link>
      <div className="nav-links">
        <Link to="/">Problemset</Link>
      </div>
    </nav>
  );
}
