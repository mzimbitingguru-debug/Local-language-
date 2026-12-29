import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BRIDGE_LANGUAGES, KENYAN_LANGUAGES } from '../src/data/kenyanLanguages.ts';
import {
  canSwapPair,
  evaluateLanguagePair,
  filterLanguages,
  formatConfidencePercent,
  formatPairLabel,
  getUiStateSummary,
} from '../src/lib/languageUtils.ts';

describe('Kenyan languages registry integrity', () => {
  it('contains unique language IDs and only Kiswahili and English as bridges', () => {
    const ids = KENYAN_LANGUAGES.map((l) => l.id);
    assert.equal(new Set(ids).size, ids.length, 'Duplicate language IDs found');
    assert.deepEqual(
      BRIDGE_LANGUAGES.map((l) => l.id).sort(),
      ['english', 'kiswahili'],
    );
  });

  it('uses null instead of inventing an ISO code for Sheng', () => {
    const sheng = KENYAN_LANGUAGES.find((l) => l.id === 'sheng');
    assert.ok(sheng, 'Sheng entry should exist');
    assert.equal(sheng.languageCode, null);
  });

  it('avoids disrespectful terminology in language metadata', () => {
    const bannedTerms = ['obscure', 'inferior', 'primitive', 'merely a dialect'];
    for (const lang of KENYAN_LANGUAGES) {
      const combined = `${lang.displayName} ${lang.statusNote}`.toLowerCase();
      for (const term of bannedTerms) {
        assert.ok(
          !combined.includes(term),
          `Language "${lang.id}" contains banned term "${term}"`,
        );
      }
    }
  });
});

describe('Language filtering', () => {
  it('matches display names ignoring diacritics', () => {
    const results = filterLanguages('gikuyu');
    assert.ok(results.some((l) => l.id === 'gikuyu'));
  });

  it('matches alternative names and ISO codes', () => {
    assert.ok(filterLanguages('Luo').some((l) => l.id === 'dholuo'));
    assert.ok(filterLanguages('guz').some((l) => l.id === 'ekegusii'));
    assert.ok(filterLanguages('Maragoli').some((l) => l.id === 'lulogooli'));
  });

  it('filters by linguistic family and local-only flag', () => {
    const niloticLocal = filterLanguages('', { family: 'Nilotic', onlyLocal: true });
    assert.ok(niloticLocal.length > 0);
    assert.ok(niloticLocal.every((l) => l.family === 'Nilotic' && !l.isBridge));
  });
});

describe('Supported/unsupported pair evaluation and swap logic', () => {
  it('routes local-to-bridge pairs directly', () => {
    const evaluation = evaluateLanguagePair('gikuyu', 'kiswahili');
    assert.equal(evaluation.supported, true);
    assert.equal(evaluation.route, 'direct');
    assert.equal(evaluation.requiresBridge, false);
  });

  it('routes local-to-local pairs transparently via a bridge language', () => {
    const evaluation = evaluateLanguagePair('gikuyu', 'dholuo', 'kiswahili');
    assert.equal(evaluation.supported, true);
    assert.equal(evaluation.route, 'bridge');
    assert.equal(evaluation.requiresBridge, true);
    assert.equal(evaluation.recommendedBridgeId, 'kiswahili');
  });

  it('supports switching bridge to English', () => {
    const evaluation = evaluateLanguagePair('gikuyu', 'dholuo', 'english');
    assert.equal(evaluation.recommendedBridgeId, 'english');
  });

  it('rejects same-language and unsupported coming-soon/KSL pairs', () => {
    assert.equal(evaluateLanguagePair('kiswahili', 'kiswahili').supported, false);
    assert.equal(evaluateLanguagePair('ngaturkana', 'kiswahili').supported, false);
    assert.equal(evaluateLanguagePair('english', 'ksl').supported, false);
  });

  it('checks swap eligibility accurately', () => {
    assert.equal(canSwapPair('gikuyu', 'kiswahili'), true);
    assert.equal(canSwapPair('gikuyu', 'dholuo'), true);
    assert.equal(canSwapPair('kiswahili', 'kiswahili'), false);
    assert.equal(canSwapPair('gikuyu', 'ngaturkana'), false);
  });
});

describe('Formatting & UI state helpers', () => {
  it('formats direct and bridge route labels clearly', () => {
    assert.equal(formatPairLabel('Gĩkũyũ', 'Kiswahili'), 'Gĩkũyũ → Kiswahili');
    assert.equal(
      formatPairLabel('Gĩkũyũ', 'Dholuo', 'Kiswahili'),
      'Gĩkũyũ → Kiswahili → Dholuo',
    );
  });

  it('formats confidence scores safely', () => {
    assert.equal(formatConfidencePercent(0.842), '84%');
    assert.equal(formatConfidencePercent(null), null);
    assert.equal(formatConfidencePercent(1.4), '100%');
  });

  it('derives offline, empty, long, and too-long UI states', () => {
    const offlineState = getUiStateSummary({
      isOnline: false,
      inputLength: 10,
      maxLength: 2500,
      errorMessage: null,
      isUncertain: false,
      mode: 'live',
    });
    assert.equal(offlineState.canSubmit, false);
    assert.ok(offlineState.offlineWarning);

    const tooLongState = getUiStateSummary({
      isOnline: true,
      inputLength: 2600,
      maxLength: 2500,
      errorMessage: null,
      isUncertain: false,
      mode: 'live',
    });
    assert.equal(tooLongState.canSubmit, false);
    assert.equal(tooLongState.lengthState, 'too_long');

    const longState = getUiStateSummary({
      isOnline: true,
      inputLength: 1300,
      maxLength: 2500,
      errorMessage: null,
      isUncertain: false,
      mode: 'live',
    });
    assert.equal(longState.canSubmit, true);
    assert.equal(longState.lengthState, 'long');
  });
});
