import { useState, useCallback } from 'react';

const STORAGE_KEY = 'primarymath_progress';

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function useProgress() {
  const [progress, setProgress] = useState(loadProgress);

  const markCompleted = useCallback((problemId) => {
    setProgress(prev => {
      const next = { ...prev, [problemId]: { completed: true, timestamp: Date.now() } };
      saveProgress(next);
      return next;
    });
  }, []);

  const isCompleted = useCallback((problemId) => {
    return !!progress[problemId]?.completed;
  }, [progress]);

  const getStats = useCallback((problems) => {
    const solved = problems.filter(p => isCompleted(p.id)).length;
    return { solved, total: problems.length };
  }, [isCompleted]);

  return { progress, markCompleted, isCompleted, getStats };
}
