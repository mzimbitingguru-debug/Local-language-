import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LANGUAGE_BY_ID } from '../src/data/kenyanLanguages.ts';
import { CULTURAL_GLOSSARY, PHRASEBOOK_ENTRIES } from '../src/data/phrasebook.ts';
import {
  filterGlossaryEntries,
  filterPhrasebookEntries,
  getPhrasebookLanguageIds,
} from '../src/lib/phrasebookUtils.ts';

describe('Offline phrasebook & cultural glossary integrity', () => {
  it('uses unique IDs and references only languages in kenyanLanguages.ts', () => {
    const phraseIds = PHRASEBOOK_ENTRIES.map((e) => e.id);
    assert.equal(new Set(phraseIds).size, phraseIds.length);

    for (const entry of PHRASEBOOK_ENTRIES) {
      assert.ok(entry.forms.length > 0, `Phrase "${entry.id}" has no language forms`);
      for (const form of entry.forms) {
        assert.ok(
          LANGUAGE_BY_ID[form.languageId],
          `Phrase "${entry.id}" references unknown language "${form.languageId}"`,
        );
        assert.ok(form.text.trim().length > 0, `Empty phrase text in "${entry.id}"`);
      }
    }

    const glossIds = CULTURAL_GLOSSARY.map((g) => g.id);
    assert.equal(new Set(glossIds).size, glossIds.length);
    for (const entry of CULTURAL_GLOSSARY) {
      assert.ok(
        LANGUAGE_BY_ID[entry.languageId],
        `Glossary "${entry.id}" references unknown language "${entry.languageId}"`,
      );
    }
  });

  it('uses respectful terminology across all phrasebook and glossary notes', () => {
    const bannedTerms = ['obscure', 'inferior', 'primitive', 'merely a dialect'];
    const allText = [
      ...PHRASEBOOK_ENTRIES.flatMap((e) => [
        e.meaningEn,
        e.meaningSw,
        e.contextNote,
        ...e.forms.map((f) => `${f.text} ${f.response ?? ''} ${f.note ?? ''}`),
      ]),
      ...CULTURAL_GLOSSARY.flatMap((g) => [
        g.summary,
        g.greetingEtiquette,
        g.languageNotes,
        ...g.keyTerms.map((t) => `${t.term} ${t.meaning} ${t.context}`),
      ]),
    ]
      .join(' ')
      .toLowerCase();

    for (const term of bannedTerms) {
      assert.ok(!allText.includes(term), `Banned term "${term}" found in phrasebook data`);
    }
  });

  it('filters phrasebook entries by category, language, and diacritic-insensitive search', () => {
    const greetingsOnly = filterPhrasebookEntries({ category: 'greetings' });
    assert.ok(greetingsOnly.length > 0);
    assert.ok(greetingsOnly.every((e) => e.category === 'greetings'));

    const dholuoOnly = filterPhrasebookEntries({ languageId: 'dholuo' });
    assert.ok(dholuoOnly.length > 0);
    assert.ok(
      dholuoOnly.every((e) => e.forms.every((f) => f.languageId === 'dholuo')),
    );

    const searchByPhrase = filterPhrasebookEntries({ query: 'uhoro waku' });
    assert.ok(searchByPhrase.some((e) => e.id === 'greet_general'));

    const searchBySwahili = filterPhrasebookEntries({ query: 'asante' });
    assert.ok(searchBySwahili.some((e) => e.id === 'polite_thank_you'));
  });

  it('filters cultural glossary entries by search query and language', () => {
    const gikuyuGlossary = filterGlossaryEntries({ languageId: 'gikuyu' });
    assert.equal(gikuyuGlossary.length, 1);
    assert.equal(gikuyuGlossary[0]?.languageId, 'gikuyu');

    const peaceSearch = filterGlossaryEntries({ query: 'mulembe' });
    assert.ok(peaceSearch.some((g) => g.languageId === 'luhya'));
  });

  it('returns supported language IDs represented in the phrasebook', () => {
    const ids = getPhrasebookLanguageIds();
    assert.ok(ids.includes('kiswahili'));
    assert.ok(ids.includes('gikuyu'));
    assert.ok(ids.includes('dholuo'));
    assert.ok(!ids.includes('ksl'));
  });
});
