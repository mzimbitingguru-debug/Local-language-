import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DemoTranslationProvider } from '../server/providers/demoProvider.ts';

describe('Demo mode provider honesty', () => {
  const provider = new DemoTranslationProvider();

  it('always labels itself as demo mode', () => {
    assert.equal(provider.mode, 'demo');
    assert.equal(provider.getCapabilities().mode, 'demo');
  });

  it('matches known verified greetings for detection', async () => {
    const detection = await provider.detectLanguage('Habari yako?');
    assert.equal(detection.mode, 'demo');
    assert.equal(detection.detectedLanguageId, 'kiswahili');
    assert.equal(detection.confidenceSource, 'verified_sample');
  });

  it('returns uncertain instead of guessing unknown text', async () => {
    const detection = await provider.detectLanguage('Random sentence not in sample set');
    assert.equal(detection.detectedLanguageId, null);
    assert.equal(detection.isUncertain, true);
  });

  it('never fabricates translations for arbitrary input', async () => {
    const translation = await provider.translateText({
      text: 'This custom sentence is not a sample phrase.',
      sourceLanguageId: 'english',
      targetLanguageId: 'gikuyu',
      bridgeLanguageId: null,
      route: 'direct',
    });
    assert.equal(translation.mode, 'demo');
    assert.equal(translation.available, false);
    assert.equal(translation.translatedText, null);
  });

  it('shows intermediate bridge text clearly for local-to-local sample phrases', async () => {
    const translation = await provider.translateText({
      text: 'Ũhoro waku?',
      sourceLanguageId: 'gikuyu',
      targetLanguageId: 'dholuo',
      bridgeLanguageId: 'kiswahili',
      route: 'bridge',
    });
    assert.equal(translation.mode, 'demo');
    assert.equal(translation.available, true);
    assert.equal(translation.route, 'bridge');
    assert.equal(translation.intermediateText, 'Habari yako?');
    assert.equal(translation.translatedText, 'Idhi nade?');
  });
});
