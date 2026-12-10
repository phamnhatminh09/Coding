const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');

function readFixture(relativePath) {
  return readFileSync(path.join(root, relativePath), 'utf8');
}

function inlineScripts(html) {
  return [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
}

test('recent inline scripts remain syntactically valid', () => {
  for (const file of ['html/6.html', 'html/7.html', 'html/10.html']) {
    inlineScripts(readFixture(file)).forEach((script, index) => {
      assert.doesNotThrow(() => new vm.Script(script, { filename: `${file}#script-${index}` }));
    });
  }
});

test('calculator does not execute the display string as JavaScript', () => {
  const html = readFixture('html/6.html');

  assert.doesNotMatch(html, /\beval\s*\(/);
  assert.match(html, /function evaluateExpression/);
});

test('calculator parser preserves arithmetic behavior and rejects code', () => {
  const [script] = inlineScripts(readFixture('html/6.html'));
  const context = vm.createContext({
    document: {
      getElementById() {
        return { value: '' };
      },
    },
  });

  vm.runInContext(script, context);

  assert.equal(context.evaluateExpression('2+3*4'), 14);
  assert.equal(context.evaluateExpression('2**3**2'), 512);
  assert.throws(() => context.evaluateExpression('alert(1)'));
});

test('product rows render submitted values as text', () => {
  const html = readFixture('html/7.html');

  assert.doesNotMatch(html, /newRow\.innerHTML\s*=/);
  assert.match(html, /cell\.textContent\s*=\s*value/);
});

test('todo items render task names as text', () => {
  const html = readFixture('html/10.html');

  assert.doesNotMatch(html, /\$\{task\.text\}/);
  assert.match(html, /text\.textContent\s*=\s*task\.text/);
});
