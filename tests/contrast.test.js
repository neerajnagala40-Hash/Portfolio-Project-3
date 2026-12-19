import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { themes } from '../src/theme/tokens.js';
import { contrastRatio } from '../src/lib/contrast.js';

// Every text colour × every background it is used on, in both themes.
const TEXT_PAIRS = [
  ['text', 'bg'], ['text', 'surface'], ['text', 'surfaceAlt'],
  ['textMuted', 'bg'], ['textMuted', 'surface'], ['textMuted', 'surfaceAlt'],
  ['primary', 'bg'], ['primary', 'surface'], ['primary', 'surfaceAlt'],
  ['onPrimary', 'primary'], ['onPrimary', 'primaryHover'],
  ['danger', 'surface'], ['danger', 'bg'], ['success', 'surface'], ['success', 'bg'],
  ['warningText', 'warningBg']
];
// Control borders and focus rings only need 3:1 (WCAG 1.4.11).
const UI_PAIRS = [
  ['border', 'surface'], ['border', 'bg'], ['border', 'surfaceAlt'],
  ['focus', 'bg'], ['focus', 'surface'], ['focus', 'surfaceAlt'], ['primary', 'surface']
];

for (const name of Object.keys(themes)) {
  describe(`contrast: ${name} theme`, function contrastSuite() {
    const t = themes[name];
    for (const [fg, bg] of TEXT_PAIRS) {
      test(`${fg} on ${bg} ≥ 4.5`, function checkText() {
        const ratio = contrastRatio(t[fg], t[bg]);
        assert.ok(ratio >= 4.5, `${fg} ${t[fg]} on ${bg} ${t[bg]} is ${ratio.toFixed(2)}`);
      });
    }
    for (const [fg, bg] of UI_PAIRS) {
      test(`${fg} on ${bg} ≥ 3`, function checkUi() {
        const ratio = contrastRatio(t[fg], t[bg]);
        assert.ok(ratio >= 3, `${fg} ${t[fg]} on ${bg} ${t[bg]} is ${ratio.toFixed(2)}`);
      });
    }
  });
}
