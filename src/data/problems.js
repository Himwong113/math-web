export const grades = [
  {
    id: 'p1',
    title: 'Primary 1',
    topics: [
      { id: 'p1-counting', slug: 'counting', title: 'Counting & Numbers', grade: 'P1', difficulty: 'easy', tags: ['numbers', 'counting'], component: null },
      { id: 'p1-shapes', slug: 'shapes', title: 'Shapes', grade: 'P1', difficulty: 'easy', tags: ['geometry'], component: null },
    ],
  },
  {
    id: 'p2',
    title: 'Primary 2',
    topics: [
      { id: 'p2-multiplication', slug: 'multiplication', title: '1-Digit Multiplication', grade: 'P2', difficulty: 'easy', tags: ['multiplication', 'arithmetic'], component: 'MultiplicationQuiz' },
      { id: 'p2-multiplication-easy', slug: 'multiplication-easy', title: 'Multiplication (Easy)', grade: 'P2', difficulty: 'easy', tags: ['multiplication', 'timed'], component: 'MultiplicationEasy', timer: 15 },
      { id: 'p2-multiplication-pro', slug: 'multiplication-pro', title: 'Multiplication (Pro)', grade: 'P2', difficulty: 'medium', tags: ['multiplication', 'timed'], component: 'MultiplicationPro', timer: 7 },
      { id: 'p2-multiplication-god', slug: 'multiplication-god', title: 'Multiplication (God)', grade: 'P2', difficulty: 'hard', tags: ['multiplication', 'timed'], component: 'MultiplicationGod', timer: 3 },
      { id: 'p2-tictactoe', slug: 'tictactoe', title: 'Tic-Tac-Toe vs Computer', grade: 'P2', difficulty: 'easy', tags: ['game', 'logic'], component: 'TicTacToe' },
    ],
  },
  { id: 'p3', title: 'Primary 3', topics: [] },
  { id: 'p4', title: 'Primary 4', topics: [] },
  {
    id: 'p5',
    title: 'Primary 5',
    topics: [
      { id: 'p5-integer-equation', slug: 'integer-equation', title: 'Integer Equation Quiz', grade: 'P5', difficulty: 'medium', tags: ['equations', 'algebra'], component: 'IntegerEquation' },
    ],
  },
  {
    id: 'p6',
    title: 'Primary 6',
    topics: [
      { id: 'p6-rational-equation', slug: 'rational-equation', title: 'Rational Equation Quiz', grade: 'P6', difficulty: 'hard', tags: ['equations', 'fractions', 'algebra'], component: 'RationalEquation' },
    ],
  },
  { id: 's1', title: 'Secondary 1', topics: [
    { id: 's1-directed-numbers', slug: 'directed-numbers', title: 'Directed Numbers', grade: 'S1', difficulty: 'easy', tags: ['numbers', 'integers'], component: 'DirectedNumbers' },
    { id: 's1-algebraic-expressions-equations', slug: 'algebraic-expressions-equations', title: 'Algebraic Expressions & Equations', grade: 'S1', difficulty: 'hard', tags: ['algebra', 'equations'], component: 'AlgebraQuiz' },
    { id: 's1-laws-of-indices', slug: 'laws-of-indices', title: 'Laws of Integral Indices', grade: 'S1', difficulty: 'medium', tags: ['indices', 'powers'], component: 'IndicesQuiz' },
    { id: 's1-polynomials', slug: 'polynomials', title: 'Polynomials', grade: 'S1', difficulty: 'medium', tags: ['algebra', 'polynomials'], component: 'PolynomialQuiz' },
    { id: 's1-using-percentages', slug: 'using-percentages', title: 'Using Percentages', grade: 'S1', difficulty: 'easy', tags: ['percentages'], component: null },
    { id: 's1-approximate-values-estimation', slug: 'approximate-values-estimation', title: 'Approximate Values & Estimation', grade: 'S1', difficulty: 'easy', tags: ['estimation', 'rounding'], component: null },
    { id: 's1-introduction-to-geometry', slug: 'introduction-to-geometry', title: 'Introduction to Geometry', grade: 'S1', difficulty: 'easy', tags: ['geometry'], component: null },
    { id: 's1-symmetry-and-transformation', slug: 'symmetry-and-transformation', title: 'Symmetry and Transformation', grade: 'S1', difficulty: 'easy', tags: ['geometry', 'symmetry'], component: null },
    { id: 's1-congruence-and-similarity', slug: 'congruence-and-similarity', title: 'Congruence and Similarity', grade: 'S1', difficulty: 'medium', tags: ['geometry', 'similarity'], component: null },
    { id: 's1-estimation-in-measurements', slug: 'estimation-in-measurements', title: 'Estimation in Measurements', grade: 'S1', difficulty: 'easy', tags: ['measurement', 'estimation'], component: null },
    { id: 's1-area-and-volume', slug: 'area-and-volume', title: 'Area and Volume', grade: 'S1', difficulty: 'medium', tags: ['measurement', 'area', 'volume'], component: null },
    { id: 's1-introduction-to-coordinates', slug: 'introduction-to-coordinates', title: 'Introduction to Coordinates', grade: 'S1', difficulty: 'easy', tags: ['coordinates'], component: null },
    { id: 's1-introduction-to-statistics', slug: 'introduction-to-statistics', title: 'Introduction to Statistics', grade: 'S1', difficulty: 'easy', tags: ['statistics'], component: null },
  ] },
];

export const allProblems = grades.flatMap(g => g.topics);
