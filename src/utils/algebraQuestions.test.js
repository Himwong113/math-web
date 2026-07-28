import test from 'node:test';
import assert from 'node:assert/strict';
import {
  add,
  equal,
  generateAlgebraQuestionSet,
  multiply,
  parseAlgebraAnswer,
  rational,
} from './algebraQuestions.js';

function valueOf(expression, x) {
  return add(multiply(expression.coefficient, x), expression.constant);
}

test('generates the requested algebra category mix', () => {
  const questions = generateAlgebraQuestionSet(100);
  const counts = questions.reduce((result, question) => {
    result[question.category] = (result[question.category] || 0) + 1;
    return result;
  }, {});

  assert.equal(questions.length, 100);
  assert.deepEqual(counts, {
    'signed-linear': 20,
    distributive: 40,
    advanced: 40,
  });
  assert.equal(new Set(questions.map((question) => question.id)).size, 100);
  assert.ok(questions.some((question) => question.numberStyle === 'integer'));
  assert.ok(questions.some((question) => question.numberStyle === 'decimal'));
  assert.ok(questions.some((question) => question.numberStyle === 'fraction'));
});

test('every generated equation is satisfied by its stored answer', () => {
  const questions = Array.from({ length: 20 }, () => generateAlgebraQuestionSet(100)).flat();
  for (const question of questions) {
    assert.ok(equal(valueOf(question.left, question.answer), valueOf(question.right, question.answer)), question.prompt);
    assert.notEqual(question.left.coefficient.n * question.right.coefficient.d, question.right.coefficient.n * question.left.coefficient.d);
    assert.ok(question.prompt.includes('='));
  }
});

test('distributive and advanced questions carry the intended skills', () => {
  const questions = generateAlgebraQuestionSet(100);
  assert.ok(questions.filter((question) => question.category === 'distributive').every((question) => question.requiresDistribution));
  assert.ok(questions.filter((question) => question.category === 'advanced').every((question) => (
    question.requiresDistribution || question.requiresDenominators
  )));
});

test('accepts equivalent integer, decimal, and fraction answers', () => {
  assert.deepEqual(parseAlgebraAnswer('−6'), rational(-6));
  assert.deepEqual(parseAlgebraAnswer('0.75'), rational(3, 4));
  assert.deepEqual(parseAlgebraAnswer(' 3 / 4 '), rational(3, 4));
  assert.deepEqual(parseAlgebraAnswer('+2.50'), rational(5, 2));
  assert.equal(parseAlgebraAnswer('6/8'), null);
  assert.equal(parseAlgebraAnswer('3/0'), null);
  assert.equal(parseAlgebraAnswer('1.2.3'), null);
  assert.equal(parseAlgebraAnswer('3x'), null);
});
