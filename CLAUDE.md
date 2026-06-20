# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.


## Code maintenance
please follow these guidelines when modifying or adding code:
- **Consistency**: Follow the existing code style and patterns. For example, if a component is a function component, continue using that style for new components.
- **Simplicity**: Keep code simple and focused. Avoid over-engineering or adding unnecessary abstractions.
- **Documentation**: Add comments where necessary to explain complex logic or decisions.
- **Dependency Injection**: Prefer dependency injection over hard-coded dependencies to improve testability and flexibility.
- **line limits**: Aim to keep lines under 80 characters for better readability, especially in code snippets. within 600 liunes
## Project overview

React SPA for primary-school math practice, styled like a LeetCode problemset.

- Stack: Vite + React 18 + React Router v6, plain CSS with custom properties for the dark theme.
- Entry point: `src/main.jsx` → `src/App.jsx`.
- Routes:
  - `/` — `ProblemSet` page: LeetCode-style table with search, grade/difficulty filters, and progress tracking.
  - `/activity/:activityId` — `ActivityPage`: renders the selected math activity in a centered quiz layout.
- Data: `src/data/problems.js` (flat list derived from `_data/grades.yml`). Add new activities there first.
- Progress: `src/hooks/useProgress.js` reads/writes `localStorage` key `primarymath_progress`.
- Activities (in `src/components/games/`):
  - `MultiplicationQuiz` — base P2 multiplication, no timer.
  - `TimedMultiplication` — reusable timed variant for easy (15s), pro (7s), god (3s).
  - `TicTacToe` — vs random computer.
  - `IntegerEquation` — P5 integer equations.
  - `RationalEquation` — P6 rational-number equations.
- Shared UI: `TopNav`, `Sidebar`, `Layout` in `src/components/`.

## Commands

```bash
npm install       # install dependencies
npm run dev       # start Vite dev server on http://localhost:5173
npm run build     # production build to dist/
npm run preview   # preview the production build locally
```

There is no test runner or linter configured.

## Adding an activity

1. Add an entry to `src/data/problems.js` with `id`, `title`, `grade`, `difficulty`, `tags`, and `component` name.
2. Create the React component under `src/components/games/`.
3. Map the component name in `src/pages/ActivityPage.jsx`.
4. Update `_data/grades.yml` to keep the YAML source in sync.

## Layout notes

- Keep activity pages centered (the existing quiz feel), not split-pane.
- The dark theme uses CSS variables in `src/index.css`.
- The problemset table relies on `ProblemSet.css`; reuse `.difficulty-badge` classes for difficulty colors.
