# Primary Math Learning

A LeetCode-style problemset UI for primary school math activities. Built with React and Vite.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
```

Output goes to `dist/`.

## Data

Activities are defined in `src/data/problems.js` (mirrored in `_data/grades.yml`).

## Progress

Completion status is stored in `localStorage` under the key `primarymath_progress`.
