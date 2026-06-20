import { Link, useSearchParams } from 'react-router-dom';
import { grades } from '../data/problems';
import './Sidebar.css';

export default function Sidebar() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeGrade = searchParams.get('grade') || '';
  const activeDifficulty = searchParams.get('difficulty') || '';

  const primary = grades.filter(g => g.id.startsWith('p'));
  const secondary = grades.filter(g => g.id.startsWith('s'));

  function toggleParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (next.get(key) === value) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  }

  function GradeGroup({ title, items }) {
    return (
      <div className="sidebar-section">
        <h3>{title}</h3>
        <ul className="grade-list">
          {items.map(g => (
            <li key={g.id}>
              <button
                className={`sidebar-link ${activeGrade === g.id ? 'active' : ''}`}
                onClick={() => toggleParam('grade', g.id)}
              >
                {g.title}
              </button>
              {g.topics.length > 0 && (
                <ul className="topic-list">
                  {g.topics.map(t => (
                    <li key={t.id}>
                      <Link to={`/activity/${t.id}`} className="topic-link">
                        {t.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <aside className="sidebar">
      <GradeGroup title="Primary" items={primary} />
      <GradeGroup title="Secondary" items={secondary} />
      <div className="sidebar-section">
        <h3>Difficulty</h3>
        <ul>
          {['easy', 'medium', 'hard'].map(d => (
            <li key={d}>
              <button
                className={`sidebar-link ${activeDifficulty === d ? 'active' : ''}`}
                onClick={() => toggleParam('difficulty', d)}
              >
                {d[0].toUpperCase() + d.slice(1)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
