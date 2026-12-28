const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const {test} = require('node:test');

const source = readFileSync(join(__dirname, '../script.js'), 'utf8');
const html = readFileSync(join(__dirname, '../index.html'), 'utf8');
const css = readFileSync(join(__dirname, '../style.css'), 'utf8');

function fixture() {
    const listeners = new Map();
    const elements = new Map();
    const element = (value = '') => ({
        value, style: {}, classList: {add() {}, remove() {}}, offsetHeight: 200,
        appendChild() {}, addEventListener(type, callback) { this[type] = callback; }
    });
    for (const [id, value] of [['nb-phones', '3'], ['nb-frequencies', '5'], ['hsn', '0'], ['speed-slider', '1']]) {
        elements.set(id, element(value));
    }
    const document = {
        getElementById(id) {
            if (!elements.has(id)) elements.set(id, element());
            return elements.get(id);
        },
        querySelectorAll: () => [],
        addEventListener: (type, callback) => listeners.set(type, callback),
        createElement: () => element()
    };
    const context = vm.createContext({document, window: {addEventListener() {}}, setInterval() {}, clearInterval() {}});
    vm.runInContext(source, context);
    return {context, elements, listeners};
}

test('HSN input sanitization works without an inline event handler', () => {
    const {elements, context} = fixture();
    const input = elements.get('hsn');
    for (const [value, expected] of [['a2b3', 23], ['abc', 0], ['', 0], ['64', 63], ['0007', 7]]) {
        input.value = value;
        input.input();
        assert.equal(input.value, String(expected));
        assert.equal(vm.runInContext('hsnValue', context), expected);
    }
    assert.doesNotMatch(html, /\boninput\s*=/i);
});

test('Space preserves focused controls and toggles playback elsewhere', () => {
    const {context, listeners} = fixture();
    vm.runInContext('updateSimulationParameters()', context);
    const keydown = listeners.get('keydown');
    for (const control of ['button', 'input', 'select', 'textarea', 'a[href]', '[contenteditable]']) {
        let prevented = false;
        keydown({code: 'Space', target: {closest: selector => selector.split(', ').includes(control) ? {} : null},
            preventDefault: () => { prevented = true; }});
        assert.equal(prevented, false);
        assert.equal(vm.runInContext('isPlaying', context), true);
    }
    let prevented = false;
    keydown({code: 'Space', target: {closest: () => null}, preventDefault: () => { prevented = true; }});
    assert.equal(prevented, true);
    assert.equal(vm.runInContext('isPlaying', context), false);
});

test('counter controls have distinct accessible names and inputs retain native focus outlines', () => {
    const names = [...html.matchAll(/<button class="counter-(?:decrease|increase)" aria-label="([^"]+)"/g)].map(match => match[1]);
    assert.equal(names.length, 6);
    assert.equal(new Set(names).size, 6);
    assert.doesNotMatch(css, /input:focus\s*\{[^}]*outline\s*:\s*none/);
    assert.match(html, /<canvas id="graph" role="img" aria-label="[^"]+"/);
});
