import {
  PHRASEBOOK_ENTRIES,
  CULTURAL_GLOSSARY,
  type PhraseCategory,
  type PhraseEntry,
  type CulturalGlossaryEntry,
  type PhraseVerificationLevel,
} from '../data/phrasebook.ts';
import { LANGUAGE_BY_ID } from '../data/kenyanLanguages.ts';
import { normalizeSearchText } from './languageUtils.ts';

export function filterPhrasebookEntries(options: {
  query?: string;
  category?: PhraseCategory | 'all';
  languageId?: string | 'all';
  entries?: readonly PhraseEntry[];
}): PhraseEntry[] {
  const source = options.entries ?? PHRASEBOOK_ENTRIES;
  const query = normalizeSearchText(options.query ?? '');
  const category = options.category ?? 'all';
  const languageId = options.languageId ?? 'all';

  return source
    .filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (languageId !== 'all' && !entry.forms.some((f) => f.languageId === languageId)) {
        return false;
      }

      if (!query) return true;

      const formTextMatches = entry.forms.some((form) => {
        if (languageId !== 'all' && form.languageId !== languageId) return false;
        const langName = LANGUAGE_BY_ID[form.languageId]?.displayName ?? '';
        const altNames = LANGUAGE_BY_ID[form.languageId]?.alternativeNames.join(' ') ?? '';
        return [form.text, form.response ?? '', form.note ?? '', langName, altNames]
          .map(normalizeSearchText)
          .some((val) => val.includes(query));
      });

      const metaMatches = [entry.meaningEn, entry.meaningSw, entry.contextNote]
        .map(normalizeSearchText)
        .some((val) => val.includes(query));

      return formTextMatches || metaMatches;
    })
    .map((entry) => {
      if (languageId === 'all') return entry;
      return {
        ...entry,
        forms: entry.forms.filter((f) => f.languageId === languageId),
      };
    });
}

export function filterGlossaryEntries(options: {
  query?: string;
  languageId?: string | 'all';
  entries?: readonly CulturalGlossaryEntry[];
}): CulturalGlossaryEntry[] {
  const source = options.entries ?? CULTURAL_GLOSSARY;
  const query = normalizeSearchText(options.query ?? '');
  const languageId = options.languageId ?? 'all';

  return source.filter((entry) => {
    if (languageId !== 'all' && entry.languageId !== languageId) return false;
    if (!query) return true;

    const lang = LANGUAGE_BY_ID[entry.languageId];
    const haystacks = [
      lang?.displayName ?? '',
      lang?.endonym ?? '',
      ...(lang?.alternativeNames ?? []),
      entry.summary,
      entry.greetingEtiquette,
      entry.languageNotes,
      ...entry.keyTerms.flatMap((t) => [t.term, t.meaning, t.context]),
    ].map(normalizeSearchText);

    return haystacks.some((val) => val.includes(query));
  });
}

export function getVerificationLabel(level: PhraseVerificationLevel): string {
  return level === 'widely_verified'
    ? 'Widely verified'
    : 'Community review recommended';
}

export function getPhrasebookLanguageIds(): string[] {
  const ids = new Set<string>();
  for (const entry of PHRASEBOOK_ENTRIES) {
    for (const form of entry.forms) {
      ids.add(form.languageId);
    }
  }
  return Array.from(ids);
}
