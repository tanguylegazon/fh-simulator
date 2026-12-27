const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');

const root = join(__dirname, '..');
const lock = JSON.parse(readFileSync(join(root, 'vendor-lock.json'), 'utf8'));
const bundle = 'assets/vendor/chart.js/chart.umd.min.js';
const sourceMap = `${bundle}.map`;

test('vendored Chart.js matches the recorded release', () => {
    assert.equal(lock.name, 'chart.js');
    assert.equal(lock.version, '4.5.1');
    assert.deepEqual(Object.keys(lock.files).sort(), [bundle, sourceMap].sort());
    for (const [file, {sha256, bytes}] of Object.entries(lock.files)) {
        const content = readFileSync(join(root, file));
        assert.equal(content.length, bytes);
        assert.equal(createHash('sha256').update(content).digest('hex'), sha256);
    }
    const chart = require(join(root, bundle));
    assert.equal(chart.version, lock.version);
});

test('simulator loads the local bundle and resolves its local source map', () => {
    const html = readFileSync(join(root, 'index.html'), 'utf8');
    assert.ok(html.includes(`<script src="${bundle}" defer></script>`));
    assert.doesNotMatch(html, /<script\b[^>]*\bsrc\s*=\s*["'](?:https?:)?\/\//i);
    const chart = readFileSync(join(root, bundle), 'utf8');
    assert.match(chart, /\/\/# sourceMappingURL=chart\.umd\.min\.js\.map\s*$/);
    const map = JSON.parse(readFileSync(join(root, sourceMap), 'utf8'));
    assert.equal(map.file, 'chart.umd.min.js');
});
