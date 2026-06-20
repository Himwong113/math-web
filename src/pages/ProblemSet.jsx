import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { allProblems } from '../data/problems';
import { useProgress } from '../hooks/useProgress';
import './ProblemSet.css';

const difficultyOrder = { easy: 1, medium: 2, hard: 3 };

export default function ProblemSet() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const { isCompleted, getStats } = useProgress();

  const gradeFilter = searchParams.get('grade') || '';
  const difficultyFilter = searchParams.get('difficulty') || '';

  const filtered = useMemo(() => {
    return allProblems
      .filter(p => {
        if (gradeFilter && !p.id.startsWith(gradeFilter)) return false;
        if (difficultyFilter && p.difficulty !== difficultyFilter) return false;
        if (search) {
          const q = search.toLowerCase();
          return p.title.toLowerCase().includes(q) || p.tags.some(t => t.includes(q));
        }
        return true;
      })
      .sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
  }, [gradeFilter, difficultyFilter, search]);

  const stats = getStats(allProblems);

  function toggleDifficulty(d) {
    const next = new URLSearchParams(searchParams);
    if (next.get('difficulty') === d) {
      next.delete('difficulty');
    } else {
      next.set('difficulty', d);
    }
    setSearchParams(next);
  }

  return (
    <div className="problemset">
      <div className="problemset-header">
        <h1>Problemset</h1>
        <div className="stats">Solved {stats.solved} / {stats.total}</div>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Search problems..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="search-input"
        />
        <div className="filter-tags">
          {['easy', 'medium', 'hard'].map(d => (
            <button
              key={d}
              className={`difficulty-tag ${d} ${difficultyFilter === d ? 'active' : ''}`}
              onClick={() => toggleDifficulty(d)}
            >
              {d[0].toUpperCase() + d.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <table className="problem-table">
        <thead>
          <tr>
            <th>Status</th>
            <th>Title</th>
            <th>Grade</th>
            <th>Difficulty</th>
            <th>Tags</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map(p => (
            <tr key={p.id} className={isCompleted(p.id) ? 'completed' : ''}>
              <td className="status-cell">{isCompleted(p.id) ? '✓' : ''}</td>
              <td>
                <Link to={`/activity/${p.id}`} className="problem-link">{p.title}</Link>
              </td>
              <td>{p.grade}</td>
              <td>
                <span className={`difficulty-badge ${p.difficulty}`}>{p.difficulty}</span>
              </td>
              <td>
                {p.tags.map(t => (
                  <span key={t} className="tag">{t}</span>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
