// 上次設定還原規則的測試：node --test apps/word-test/tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  restoreUser,
  restoreTest,
  serializeRange,
  restoreRange,
  restoreBoolean,
} = require('../settings-store.js');

const CUSTOM = '__custom__';

test('考生還在名單中才還原', () => {
  assert.equal(restoreUser('Vic', ['Vic', 'Ethan']), 'Vic');
  assert.equal(restoreUser('Amy', ['Vic', 'Ethan']), '');
  assert.equal(restoreUser(null, ['Vic']), '');
});

test('考卷可用或是自訂單字才還原，否則退回預設考卷', () => {
  const tests = ['1A', '3AAll'];
  assert.equal(restoreTest('1A', tests, CUSTOM, '3AAll'), '1A');
  assert.equal(restoreTest(CUSTOM, tests, CUSTOM, '3AAll'), CUSTOM);
  assert.equal(restoreTest('Gone', tests, CUSTOM, '3AAll'), '3AAll');
  assert.equal(restoreTest(null, tests, CUSTOM, '3AAll'), '3AAll');
  assert.equal(restoreTest(null, tests, CUSTOM, 'Missing'), '');
});

test('同一份考卷的範圍可以還原', () => {
  assert.deepEqual(restoreRange(serializeRange('1A', 5, 20), '1A', 130), { start: 5, end: 20 });
});

test('不同考卷的範圍不還原', () => {
  assert.equal(restoreRange(serializeRange('1A', 5, 20), '3AAll', 130), null);
});

test('範圍超出題數時夾到合法範圍', () => {
  assert.deepEqual(restoreRange(serializeRange('1A', 0, 200), '1A', 30), { start: 1, end: 30 });
  assert.deepEqual(restoreRange(serializeRange('1A', 10, 50), '1A', 30), { start: 10, end: 30 });
});

test('壞掉或不合理的範圍記錄回傳 null', () => {
  assert.equal(restoreRange('not json', '1A', 30), null);
  assert.equal(restoreRange(null, '1A', 30), null);
  assert.equal(restoreRange(JSON.stringify({ test: '1A', start: 'x', end: 3 }), '1A', 30), null);
  assert.equal(restoreRange(serializeRange('1A', 20, 5), '1A', 30), null);
  assert.equal(restoreRange(serializeRange('1A', 1, 5), '1A', 0), null);
});

test('布林值只有 "true" 才是勾選', () => {
  assert.equal(restoreBoolean('true'), true);
  assert.equal(restoreBoolean('false'), false);
  assert.equal(restoreBoolean(null), false);
});
