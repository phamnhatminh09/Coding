const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const repoRoot = path.resolve(__dirname, '..');

function isLocalReference(value) {
  if (!value || value.startsWith('#')) return false;
  if (/^(?:[a-z]+:)?\/\//i.test(value)) return false;
  if (/^(?:mailto|tel|data|javascript):/i.test(value)) return false;
  return true;
}

function localHtmlReferences(relativeFile) {
  const filePath = path.join(repoRoot, relativeFile);
  const html = fs.readFileSync(filePath, 'utf8');
  const refs = [];
  const attrPattern = /\b(?:src|href)=["']([^"']+)["']/gi;
  for (const match of html.matchAll(attrPattern)) {
    const raw = match[1];
    if (!isLocalReference(raw)) continue;
    refs.push(raw.split(/[?#]/, 1)[0]);
  }
  return refs;
}

function localCssReferences(relativeFile) {
  const filePath = path.join(repoRoot, relativeFile);
  const css = fs.readFileSync(filePath, 'utf8');
  const refs = [];
  const urlPattern = /url\((?:"([^"]+)"|'([^']+)'|([^'")]+))\)/gi;
  for (const match of css.matchAll(urlPattern)) {
    const raw = (match[1] || match[2] || match[3] || '').trim();
    if (!isLocalReference(raw)) continue;
    refs.push(raw.split(/[?#]/, 1)[0]);
  }
  return refs;
}

function assertReferencesExist(relativeFile, refs) {
  const baseDir = path.dirname(path.join(repoRoot, relativeFile));
  const missing = refs.filter((ref) => !fs.existsSync(path.resolve(baseDir, ref)));
  assert.deepEqual(missing, [], `${relativeFile} has missing local references`);
}

test('baicuoikitin home page references existing local files', () => {
  assertReferencesExist('baicuoikitin/index.html', localHtmlReferences('baicuoikitin/index.html'));
  assertReferencesExist('baicuoikitin/styles.css', localCssReferences('baicuoikitin/styles.css'));
});

test('hk2 Tesla pages reference existing local assets', () => {
  for (const file of ['hk2/index.html', 'hk2/home-charger.html', 'hk2/model-x.html']) {
    assertReferencesExist(file, localHtmlReferences(file));
  }
});
