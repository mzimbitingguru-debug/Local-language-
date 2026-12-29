import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { APP_CONFIG } from '../src/config/app.ts';
import {
  validateDetectRequest,
  validateSuggestionPayload,
  validateTranslateRequest,
} from '../server/validation.ts';

describe('Server-side detection validation', () => {
  it('rejects empty or whitespace-only input', () => {
    const emptyRes = validateDetectRequest({ text: '   ' });
    assert.equal(emptyRes.ok, false);
    if (!emptyRes.ok) {
      assert.equal(emptyRes.error.code, 'EMPTY_INPUT');
      assert.equal(emptyRes.status, 400);
    }
  });

  it('rejects text exceeding max input length', () => {
    const longRes = validateDetectRequest({ text: 'a'.repeat(APP_CONFIG.maxInputLength + 1) });
    assert.equal(longRes.ok, false);
    if (!longRes.ok) {
      assert.equal(longRes.error.code, 'TEXT_TOO_LONG');
      assert.equal(longRes.status, 413);
    }
  });

  it('accepts valid text and restricts candidates to detection-enabled Kenyan languages', () => {
    const okRes = validateDetectRequest({ text: 'Habari yako?' });
    assert.equal(okRes.ok, true);
    if (okRes.ok) {
      assert.ok(okRes.data.candidateLanguageIds.includes('kiswahili'));
      assert.ok(okRes.data.candidateLanguageIds.includes('gikuyu'));
      assert.ok(!okRes.data.candidateLanguageIds.includes('ksl'));
      assert.ok(!okRes.data.candidateLanguageIds.includes('ngaturkana'));
    }
  });
});

describe('Server-side translation validation', () => {
  it('rejects unknown languages outside the Kenyan registry', () => {
    const res = validateTranslateRequest({
      text: 'Hello',
      sourceLanguageId: 'english',
      targetLanguageId: 'french',
    });
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.error.code, 'UNKNOWN_LANGUAGE');
  });

  it('rejects identical source and target languages', () => {
    const res = validateTranslateRequest({
      text: 'Habari',
      sourceLanguageId: 'kiswahili',
      targetLanguageId: 'kiswahili',
    });
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.error.code, 'SAME_LANGUAGE');
  });

  it('rejects coming-soon and non-text languages with 422', () => {
    const res = validateTranslateRequest({
      text: 'Habari',
      sourceLanguageId: 'kiswahili',
      targetLanguageId: 'lubukusu',
    });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.status, 422);
      assert.equal(res.error.code, 'UNSUPPORTED_PAIR');
    }
  });

  it('assigns bridge route for local-to-local pairs', () => {
    const res = validateTranslateRequest({
      text: 'Ũhoro waku?',
      sourceLanguageId: 'gikuyu',
      targetLanguageId: 'dholuo',
      bridgeLanguageId: 'english',
    });
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.data.route, 'bridge');
      assert.equal(res.data.bridgeLanguageId, 'english');
    }
  });
});

describe('Anonymous suggestion validation', () => {
  it('rejects incomplete suggestions', () => {
    const res = validateSuggestionPayload({
      category: 'missing_language',
      languageName: 'X',
      description: 'short',
    });
    assert.equal(res.ok, false);
  });

  it('accepts valid anonymous suggestions without PII', () => {
    const res = validateSuggestionPayload({
      category: 'missing_language',
      languageName: 'Olunyore',
      description: 'Please consider adding Olunyore in future provider reviews.',
    });
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.data.languageName, 'Olunyore');
    }
  });
});
