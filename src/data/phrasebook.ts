export type PhraseCategory = 'greetings' | 'politeness' | 'everyday' | 'community';

export type PhraseVerificationLevel =
  | 'widely_verified'
  | 'community_review_recommended';

export interface PhraseForm {
  /** Must match an id in src/data/kenyanLanguages.ts */
  languageId: string;
  /** Verified phrase text in the language's standard or common orthography */
  text: string;
  /** Optional common reply when the greeting/expression is paired */
  response?: string;
  /** Brief plain-language note about time of day, regional variation, or usage */
  note?: string;
  /** Honest verification confidence level */
  verification: PhraseVerificationLevel;
}

export interface PhraseEntry {
  id: string;
  category: PhraseCategory;
  meaningEn: string;
  meaningSw: string;
  /** Respectful context shared across communities */
  contextNote: string;
  forms: PhraseForm[];
}

export interface CulturalGlossaryEntry {
  id: string;
  /** Must match an id in src/data/kenyanLanguages.ts */
  languageId: string;
  /** Respectful overview of how the language is commonly introduced and used */
  summary: string;
  /** Key everyday greeting and respect norms */
  greetingEtiquette: string;
  /** Helpful orthography, variety, or pronunciation notes */
  languageNotes: string;
  /** Short respectful expressions speakers frequently highlight */
  keyTerms: Array<{
    term: string;
    meaning: string;
    context: string;
  }>;
  verification: PhraseVerificationLevel;
}

export const PHRASE_CATEGORY_LABELS: Readonly<Record<PhraseCategory, string>> = {
  greetings: 'Greetings',
  politeness: 'Politeness & respect',
  everyday: 'Everyday questions',
  community: 'Community & hospitality',
};

/**
 * Curated offline phrasebook bundled directly with LughaLink Kenya.
 *
 * Editorial policy:
 * - Only include widely attested, respectful expressions.
 * - Do NOT invent entries to fill gaps; leave a language out of a phrase card
 *   when reliable wording is uncertain.
 * - Mark regional or multi-variety groups with `community_review_recommended`.
 */
export const PHRASEBOOK_ENTRIES: readonly PhraseEntry[] = [
  {
    id: 'greet_general',
    category: 'greetings',
    meaningEn: 'How are you? / Peace to you',
    meaningSw: 'Habari yako? / Hujambo?',
    contextNote:
      'In many Kenyan communities, greeting warmly before asking a question or starting business is a sign of mutual respect.',
    forms: [
      {
        languageId: 'kiswahili',
        text: 'Habari yako?',
        response: 'Nzuri sana, asante.',
        note: 'Everyday polite greeting suitable across age groups and regions.',
        verification: 'widely_verified',
      },
      {
        languageId: 'gikuyu',
        text: 'Ũhoro waku?',
        response: 'Nĩ mwega.',
        note: 'Literally asks for your news. For a group or formal plural, use "Ũhoro wanyu?".',
        verification: 'widely_verified',
      },
      {
        languageId: 'dholuo',
        text: 'Idhi nade?',
        response: 'Adhi maber.',
        note: 'Literally "How are you going?". Often paired with asking after family or the day.',
        verification: 'widely_verified',
      },
      {
        languageId: 'kikamba',
        text: 'Ũvoo waku?',
        response: 'Nĩ mũseo.',
        note: 'Common friendly greeting; "Ũvoo wenyu?" addresses a group or shows formality.',
        verification: 'widely_verified',
      },
      {
        languageId: 'somali',
        text: 'Sidee tahay?',
        response: 'Waan fiicanahay, mahadsanid.',
        note: 'Common everyday greeting. Frequently paired with "Nabad" (peace) or "Iska warran?".',
        verification: 'widely_verified',
      },
      {
        languageId: 'kalenjin',
        text: 'Chamgei',
        response: 'Chamgei mising',
        note: 'Widely recognized across Kalenjin communities; specific greetings vary across Kipsigis, Nandi, Tugen, and other Kalenjin languages.',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'luhya',
        text: 'Mulembe',
        response: 'Mulembe sana / Mirembe',
        note: 'Shared peace greeting across many Luhya communities. Exact pronunciation and follow-up phrasing differ by language.',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'maa',
        text: 'Supa',
        response: 'Ipa',
        note: 'Widely used greeting among peers. When greeting elders, younger speakers often use respectful forms such as "Sobai".',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'kimiiru',
        text: 'Ũkũrĩga?',
        response: 'Nĩkũega',
        note: 'Commonly heard wording varies across Meru varieties; confirm local phrasing with a speaker.',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'kiembu',
        text: 'Ũhoro waku?',
        response: 'Nĩ mwega.',
        note: 'Closely shares greeting forms with neighboring central Kenya Bantu languages; local phrasing may differ.',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'sheng',
        text: 'Sasa / Niaje?',
        response: 'Poa / Fiti.',
        note: 'Informal urban greeting among peers. Use standard Kiswahili or heritage greetings in formal or elder settings.',
        verification: 'community_review_recommended',
      },
    ],
  },
  {
    id: 'greet_morning',
    category: 'greetings',
    meaningEn: 'Good morning',
    meaningSw: 'Habari za asubuhi',
    contextNote:
      'Morning greetings often check how a person and their household slept.',
    forms: [
      {
        languageId: 'kiswahili',
        text: 'Habari za asubuhi?',
        response: 'Nzuri, asante.',
        verification: 'widely_verified',
      },
      {
        languageId: 'dholuo',
        text: 'Oyawore',
        response: 'Oyawore ahinya',
        note: 'Used from early morning until late morning.',
        verification: 'widely_verified',
      },
      {
        languageId: 'gikuyu',
        text: 'Wĩ mwega rũciinĩ?',
        response: 'Nĩ mwega.',
        note: 'Literally asks if you are well this morning.',
        verification: 'widely_verified',
      },
      {
        languageId: 'kikamba',
        text: 'Wĩ mũseo kĩoko?',
        response: 'Nĩ mũseo.',
        verification: 'widely_verified',
      },
      {
        languageId: 'somali',
        text: 'Subax wanaagsan',
        response: 'Subax wanaagsan.',
        verification: 'widely_verified',
      },
      {
        languageId: 'ekegusii',
        text: 'Bwakire?',
        response: 'Bwakire buya.',
        note: 'Literally asks whether morning has dawned well.',
        verification: 'widely_verified',
      },
      {
        languageId: 'oromo-borana',
        text: 'Nagayaan bultee?',
        response: 'Nagaya, fayyaa.',
        note: 'Literally asks whether you spent the night in peace; plural form differs.',
        verification: 'community_review_recommended',
      },
    ],
  },
  {
    id: 'greet_evening',
    category: 'greetings',
    meaningEn: 'Good evening / How was your day?',
    meaningSw: 'Habari za jioni',
    contextNote:
      'Evening greetings acknowledge the end of the day’s work and wish rest for the household.',
    forms: [
      {
        languageId: 'kiswahili',
        text: 'Habari za jioni?',
        response: 'Nzuri sana.',
        verification: 'widely_verified',
      },
      {
        languageId: 'dholuo',
        text: 'Oimore',
        response: 'Oimore ahinya',
        note: 'Traditional late-afternoon and evening greeting.',
        verification: 'widely_verified',
      },
      {
        languageId: 'gikuyu',
        text: 'Ũrindĩire atĩa?',
        response: 'Nĩ wega.',
        note: 'Asks how the afternoon/day has passed.',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'somali',
        text: 'Fiid wanaagsan',
        response: 'Fiid wanaagsan.',
        verification: 'widely_verified',
      },
      {
        languageId: 'ekegusii',
        text: 'Bwarire?',
        response: 'Bwarire buya.',
        note: 'Evening counterpart to "Bwakire?".',
        verification: 'community_review_recommended',
      },
    ],
  },
  {
    id: 'polite_thank_you',
    category: 'politeness',
    meaningEn: 'Thank you very much',
    meaningSw: 'Asante sana',
    contextNote:
      'Expressing gratitude warmly reinforces community bonds and hospitality.',
    forms: [
      {
        languageId: 'kiswahili',
        text: 'Asante sana',
        response: 'Karibu sana.',
        verification: 'widely_verified',
      },
      {
        languageId: 'gikuyu',
        text: 'Nĩ wega mũno',
        response: 'Wega nĩ waku / Ti ũndũ.',
        note: '"Nĩ wega" is also commonly used for a brief thank you.',
        verification: 'widely_verified',
      },
      {
        languageId: 'dholuo',
        text: 'Erokamano ahinya',
        response: 'Erokamano bende.',
        note: '"Erokamano" is the shorter everyday form.',
        verification: 'widely_verified',
      },
      {
        languageId: 'kikamba',
        text: 'Nĩ asante mũno',
        response: 'Karibu.',
        note: '"Nĩ mũseo mũno" is also used to express appreciation depending on context.',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'somali',
        text: 'Waad mahadsan tahay',
        response: 'Adaa mudan.',
        note: 'Use "Waad mahadsan tihiin" when thanking a group.',
        verification: 'widely_verified',
      },
      {
        languageId: 'kalenjin',
        text: 'Kongoi mising',
        response: 'Karibu / Kongoi.',
        note: '"Kongoi" is the shorter widely recognized form.',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'ekegusii',
        text: 'Mbuya mono',
        response: 'Mbuya.',
        verification: 'widely_verified',
      },
      {
        languageId: 'maa',
        text: 'Ashe oleng',
        response: 'Ashe.',
        note: '"Ashe" is commonly used on its own for thank you.',
        verification: 'widely_verified',
      },
      {
        languageId: 'luhya',
        text: 'Orio muno / Asanti',
        note: 'Words for "thank you" vary across Luhya languages (for example, "Orio" in several varieties, "Webale" in others). Verify the speaker’s community preference.',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'sheng',
        text: 'Shukran / Asanti',
        note: 'Casual everyday gratitude common in urban speech.',
        verification: 'community_review_recommended',
      },
    ],
  },
  {
    id: 'polite_sorry',
    category: 'politeness',
    meaningEn: 'Excuse me / I am sorry',
    meaningSw: 'Samahani / Pole',
    contextNote:
      'In Kenyan English and Kiswahili, "Pole" expresses empathy for hardship or fatigue, not necessarily personal fault.',
    forms: [
      {
        languageId: 'kiswahili',
        text: 'Samahani / Pole',
        response: 'Usijali / Asante.',
        note: '"Samahani" asks pardon or gets attention; "Pole" expresses sympathy.',
        verification: 'widely_verified',
      },
      {
        languageId: 'gikuyu',
        text: 'Nĩndakũhoya rũtha / Ũndekere',
        note: '"Ũndekere" asks forgiveness; "Nĩ kũũrũ" expresses sympathy for difficulty.',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'dholuo',
        text: 'Kiyie / Mos',
        note: '"Mos" is widely used to offer comfort, empathy, or "excuse me" when passing.',
        verification: 'widely_verified',
      },
      {
        languageId: 'somali',
        text: 'Iga raalli noqo',
        response: 'Dhib ma leh.',
        note: 'Polite phrase for asking pardon or saying excuse me.',
        verification: 'widely_verified',
      },
      {
        languageId: 'kikamba',
        text: 'Nĩngũkũvoya ũekeo',
        note: 'Formal request for pardon; phrasing softens in casual family speech.',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'maa',
        text: 'Palai',
        note: 'Used to express "sorry" or ask pardon.',
        verification: 'community_review_recommended',
      },
    ],
  },
  {
    id: 'polite_welcome',
    category: 'community',
    meaningEn: 'You are welcome / Welcome home',
    meaningSw: 'Karibu sana',
    contextNote:
      'Hospitality is central across Kenya. Offering a seat, water, or tea often accompanies a welcome.',
    forms: [
      {
        languageId: 'kiswahili',
        text: 'Karibu sana',
        response: 'Asante, nimekaribia.',
        verification: 'widely_verified',
      },
      {
        languageId: 'gikuyu',
        text: 'Ũka na wega / Wĩ mũkaribũ',
        note: 'Invites a visitor warmly.',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'dholuo',
        text: 'Marwaki / Bi',
        note: '"Bi" means "come", often said warmly alongside "Marwaki" (welcome).',
        verification: 'widely_verified',
      },
      {
        languageId: 'somali',
        text: 'Ku soo dhawoow',
        response: 'Mahadsanid.',
        note: 'For multiple guests, say "Ku soo dhawaada".',
        verification: 'widely_verified',
      },
      {
        languageId: 'kikamba',
        text: 'Karibu mũno / Ũka nesa',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'kigiriama',
        text: 'Karibu / Uya',
        note: 'Coastal Bantu communities frequently share hospitality expressions with Kiswahili alongside Giriama phrasing.',
        verification: 'community_review_recommended',
      },
    ],
  },
  {
    id: 'everyday_name',
    category: 'everyday',
    meaningEn: 'What is your name?',
    meaningSw: 'Unaitwa nani? / Jina lako ni nani?',
    contextNote:
      'Introducing yourself first shows warmth and helps build trust across communities.',
    forms: [
      {
        languageId: 'kiswahili',
        text: 'Unaitwa nani?',
        response: 'Ninaitwa…',
        verification: 'widely_verified',
      },
      {
        languageId: 'gikuyu',
        text: 'Wĩtagwo atĩa?',
        response: 'Njĩtagwo…',
        verification: 'widely_verified',
      },
      {
        languageId: 'dholuo',
        text: 'Nyingi ng’a?',
        response: 'Nyinga en…',
        verification: 'widely_verified',
      },
      {
        languageId: 'kikamba',
        text: 'Wĩtawa ata?',
        response: 'Nĩtawa…',
        verification: 'widely_verified',
      },
      {
        languageId: 'somali',
        text: 'Magacaa?',
        response: 'Magacaygu waa…',
        verification: 'widely_verified',
      },
      {
        languageId: 'ekegusii',
        text: 'Ogotokwa inaki?',
        note: 'Confirm preferred regional phrasing with a fluent Ekegusii speaker.',
        verification: 'community_review_recommended',
      },
    ],
  },
  {
    id: 'everyday_understand',
    category: 'everyday',
    meaningEn: 'I do not understand (please speak slowly)',
    meaningSw: 'Sielewi, tafadhali sema polepole',
    contextNote:
      'Helpful when learning a new language or using a bridge translation—most speakers appreciate honest effort.',
    forms: [
      {
        languageId: 'kiswahili',
        text: 'Sielewi, tafadhali sema polepole.',
        verification: 'widely_verified',
      },
      {
        languageId: 'gikuyu',
        text: 'Ndirĩ mũgũta / Ndirataũkĩrwo.',
        note: '"Ndirataũkĩrwo" politely means "I have not understood".',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'dholuo',
        text: 'Ok awinj maber, mos mos.',
        note: 'Asks politely to slow down because you did not catch it clearly.',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'somali',
        text: 'Ma fahmin, fadlan tartiib u hadal.',
        verification: 'widely_verified',
      },
    ],
  },
  {
    id: 'community_peace',
    category: 'community',
    meaningEn: 'Go in peace / Stay well',
    meaningSw: 'Kwa heri / Nenda salama',
    contextNote:
      'Parting words across Kenyan communities commonly invoke peace, safety on the journey, and hope to meet again.',
    forms: [
      {
        languageId: 'kiswahili',
        text: 'Kwa heri / Tutaonana',
        response: 'Kwa heri, safari njema.',
        verification: 'widely_verified',
      },
      {
        languageId: 'gikuyu',
        text: 'Tigwo na wega / Thiĩ na thayũ',
        note: '"Tigwo na wega" (stay well) is said to the person remaining; "Thiĩ na thayũ" (go in peace) to the traveler.',
        verification: 'widely_verified',
      },
      {
        languageId: 'dholuo',
        text: 'Oriti / Dhi maber',
        note: '"Oriti" (goodbye) and "Dhi maber" (go well).',
        verification: 'widely_verified',
      },
      {
        languageId: 'somali',
        text: 'Nabadgelyo',
        response: 'Nabadgelyo.',
        note: 'Literally means "go with peace".',
        verification: 'widely_verified',
      },
      {
        languageId: 'kikamba',
        text: 'Enda nesa / Tiwa na mũuo',
        note: '"Enda nesa" (go well) and "Tiwa na mũuo" (stay in peace).',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'luhya',
        text: 'Obe na mulembe',
        note: 'Wishes peace when parting; exact wording differs across Luhya communities.',
        verification: 'community_review_recommended',
      },
    ],
  },
  {
    id: 'community_family',
    category: 'community',
    meaningEn: 'How is the family / home?',
    meaningSw: 'Nyumbani hawajambo?',
    contextNote:
      'Checking on someone’s family and elders is often as important as asking how the individual is doing.',
    forms: [
      {
        languageId: 'kiswahili',
        text: 'Nyumbani hawajambo?',
        response: 'Hawajambo, asante.',
        verification: 'widely_verified',
      },
      {
        languageId: 'gikuyu',
        text: 'Mũciĩ kũrĩ atĩa?',
        response: 'Nĩ kwega.',
        verification: 'widely_verified',
      },
      {
        languageId: 'dholuo',
        text: 'Dala nade?',
        response: 'Dala ber.',
        verification: 'widely_verified',
      },
      {
        languageId: 'kikamba',
        text: 'Mũsyĩ kũilyĩ ata?',
        response: 'Nĩ kũseo.',
        verification: 'community_review_recommended',
      },
      {
        languageId: 'somali',
        text: 'Reerka sidee yihiin?',
        response: 'Waa fiican yihiin.',
        verification: 'widely_verified',
      },
      {
        languageId: 'oromo-borana',
        text: 'Warri nagayaa?',
        response: 'Nagaya.',
        note: 'Checks on the peace and well-being of the household.',
        verification: 'community_review_recommended',
      },
    ],
  },
];

/**
 * Respectful cultural & linguistic context notes for Kenya’s supported local
 * and bridge languages. Avoids stereotypes and honours intra-community diversity.
 */
export const CULTURAL_GLOSSARY: readonly CulturalGlossaryEntry[] = [
  {
    id: 'gloss_kiswahili',
    languageId: 'kiswahili',
    summary:
      'A national and official bridge language across Kenya, connecting coastal Swahili heritage with everyday communication in cities, markets, and rural areas.',
    greetingEtiquette:
      'Use "Shikamoo" (reply: "Marahaba") when addressing elders with respect. "Habari" and "Hujambo" work comfortably in most everyday situations.',
    languageNotes:
      'Coastal, Nairobi, and upcountry Kenyan varieties share core grammar while incorporating local phrasing. Standard Kiswahili (Kiswahili Sanifu) is the safest choice for formal writing and bridge translations.',
    keyTerms: [
      { term: 'Shikamoo', meaning: 'Respectful greeting to an elder', context: 'Answered with "Marahaba".' },
      { term: 'Pole', meaning: 'Empathy / sympathy', context: 'Said when someone is tired, unwell, or facing difficulty.' },
      { term: 'Harambee', meaning: 'Pulling together', context: 'Reflects collective community effort and mutual support.' },
    ],
    verification: 'widely_verified',
  },
  {
    id: 'gloss_gikuyu',
    languageId: 'gikuyu',
    summary:
      'A central Kenya Bantu language spoken widely in Central Kenya, the Rift Valley, Nairobi, and the diaspora.',
    greetingEtiquette:
      'Greetings commonly ask after news ("Ũhoro"), health, and the household ("mũciĩ"). Addressing elders warmly before stating your purpose is valued.',
    languageNotes:
      'Standard Gĩkũyũ uses seven vowels, including "ĩ" and "ũ", which distinguish meaning from "i" and "u". When typing without diacritics, automated detection can confuse Gĩkũyũ with closely related Kĩembu or Kĩmĩĩrũ.',
    keyTerms: [
      { term: 'Thayũ', meaning: 'Peace / tranquility', context: 'Commonly shared in parting blessings and community gatherings.' },
      { term: 'Mũciĩ', meaning: 'Home / homestead', context: 'Asking "Mũciĩ kũrĩ atĩa?" checks respectfully on family.' },
      { term: 'Nĩ wega', meaning: 'Thank you / It is well', context: 'Used both to express gratitude and to confirm well-being.' },
    ],
    verification: 'widely_verified',
  },
  {
    id: 'gloss_dholuo',
    languageId: 'dholuo',
    summary:
      'A Western Nilotic language spoken across the Lake Victoria region, western Kenya, urban centers, and diaspora communities.',
    greetingEtiquette:
      'Time-of-day greetings ("Oyawore" in the morning, "Oimore" in the evening) and asking about home ("Dala nade?") show attentiveness and care.',
    languageNotes:
      'Dholuo is a tonal language where vowel quality and pitch can alter meaning. Written messages often omit tone marks, so context matters when translating.',
    keyTerms: [
      { term: 'Mos', meaning: 'Take it gently / excuse me / sorry', context: 'Versatile word showing care, empathy, or courtesy.' },
      { term: 'Dala', meaning: 'Home / family homestead', context: 'Carries deep emotional and kinship meaning.' },
      { term: 'Erokamano', meaning: 'Thank you', context: 'Add "ahinya" for heartfelt emphasis ("thank you very much").' },
    ],
    verification: 'widely_verified',
  },
  {
    id: 'gloss_kikamba',
    languageId: 'kikamba',
    summary:
      'A Bantu language spoken widely in eastern Kenya (including Machakos, Makueni, and Kitui) as well as coastal and urban communities.',
    greetingEtiquette:
      'Greetings like "Ũvoo waku?" and "Ũvoo wenyu?" open conversations warmly. Respect for elders and extended family is woven into everyday introductions.',
    languageNotes:
      'Like Gĩkũyũ, Kĩkamba uses a seven-vowel system written with "ĩ" and "ũ". Regional speech across Kitui, Machakos, and Makueni shares strong mutual understanding with distinct local expressions.',
    keyTerms: [
      { term: 'Mũuo', meaning: 'Peace', context: 'Invoked in greetings and parting wishes ("Tiwa na mũuo").' },
      { term: 'Mũsyĩ', meaning: 'Home / household', context: 'Central to asking after the well-being of loved ones.' },
      { term: 'Nesa', meaning: 'Well / nicely', context: 'Used in "Enda nesa" (go well) and everyday encouragement.' },
    ],
    verification: 'widely_verified',
  },
  {
    id: 'gloss_somali',
    languageId: 'somali',
    summary:
      'A Cushitic language spoken widely across northern and eastern Kenya, Nairobi (including Eastleigh), and the broader Horn of Africa.',
    greetingEtiquette:
      'Conversations often begin with warm wishes of peace ("Assalamu alaykum" or "Nabad") followed by asking after the person and their family.',
    languageNotes:
      'Standard Somali uses the Latin alphabet where doubled vowels ("aa", "ee", "ii", "oo", "uu") mark vowel length and affect meaning.',
    keyTerms: [
      { term: 'Nabad', meaning: 'Peace', context: 'At the heart of greetings, farewells ("Nabadgelyo"), and community life.' },
      { term: 'Reer', meaning: 'Family / household', context: 'Commonly asked after during greetings.' },
      { term: 'Mahadsanid', meaning: 'Thank you', context: 'Polite everyday expression of gratitude.' },
    ],
    verification: 'widely_verified',
  },
  {
    id: 'gloss_kalenjin',
    languageId: 'kalenjin',
    summary:
      'A closely related group of Southern Nilotic languages spoken across the Rift Valley and western highlands, including Kipsigis, Nandi, Tugen, Keiyo, Marakwet, Sabaot, and others.',
    greetingEtiquette:
      '"Chamgei" is widely understood across the broader Kalenjin community, while age-appropriate and time-of-day greetings differ across specific communities.',
    languageNotes:
      'Because "Kalenjin" is an umbrella term rather than a single uniform speech variety, automated tools may blend wording. Individual languages are listed separately in our directory for future accuracy.',
    keyTerms: [
      { term: 'Chamgei', meaning: 'Hello / greeting', context: 'Widely recognized greeting with local follow-up phrases.' },
      { term: 'Kongoi', meaning: 'Thank you', context: 'Add "mising" for "thank you very much".' },
    ],
    verification: 'community_review_recommended',
  },
  {
    id: 'gloss_luhya',
    languageId: 'luhya',
    summary:
      'A rich family of Bantu languages spoken across western Kenya and nationwide, encompassing Lubukusu, Lulogooli, Olunyore, Olukhayo, Olumarachi, Lukabras, Lwisukha, and more.',
    greetingEtiquette:
      'The greeting "Mulembe" (peace) serves as a unifying welcome across many Luhya communities, though day-to-day responses and family greetings vary from one language to another.',
    languageNotes:
      'Treating Luhya as a single uniform language can overlook meaningful vocabulary differences. Where possible, ask which specific community language a speaker prefers.',
    keyTerms: [
      { term: 'Mulembe', meaning: 'Peace / hello', context: 'Widely shared symbol of warmth and unity across Luhya communities.' },
    ],
    verification: 'community_review_recommended',
  },
  {
    id: 'gloss_maa',
    languageId: 'maa',
    summary:
      'An Eastern Nilotic language spoken by Maasai, Samburu, and closely related communities across southern and northern Kenya.',
    greetingEtiquette:
      'Greeting practices reflect age-group respect and communal care. Peer greetings ("Supa" / "Ipa") differ from greetings offered to elders.',
    languageNotes:
      'Maa has distinct regional expressions between Maasai and Samburu speakers, and automated translation currently has limited coverage—confirm sensitive phrasing with a speaker.',
    keyTerms: [
      { term: 'Supa', meaning: 'Peer greeting', context: 'Commonly answered with "Ipa".' },
      { term: 'Ashe', meaning: 'Thank you', context: 'Add "oleng" for extra emphasis.' },
    ],
    verification: 'community_review_recommended',
  },
  {
    id: 'gloss_ekegusii',
    languageId: 'ekegusii',
    summary:
      'A Bantu language spoken widely in Kisii and Nyamira counties, across Kenya, and in diaspora communities.',
    greetingEtiquette:
      'Time-of-day greetings such as "Bwakire?" (morning) and "Bwarire?" (evening) are warm opening exchanges before conversation.',
    languageNotes:
      'Ekegusii has distinct vowel length and tone patterns. Because automated tools currently have limited data, reviewing translations with a fluent speaker is recommended.',
    keyTerms: [
      { term: 'Mbuya', meaning: 'Good / thank you', context: '"Mbuya mono" means "thank you very much".' },
      { term: 'Bwakire', meaning: 'Morning greeting', context: 'Answered with "Bwakire buya".' },
    ],
    verification: 'community_review_recommended',
  },
  {
    id: 'gloss_sheng',
    languageId: 'sheng',
    summary:
      'A creative, fast-evolving urban register rooted in Kiswahili grammar and blended with English and Kenya’s local languages, especially among youth in Nairobi and other towns.',
    greetingEtiquette:
      'Great for informal conversation with peers. In formal spaces, official correspondence, or when speaking with elders, standard Kiswahili, English, or the listener’s preferred local language is more respectful.',
    languageNotes:
      'Sheng has no official ISO 639 code and changes quickly across neighborhoods and generations. It complements—rather than replaces—Kenya’s heritage languages.',
    keyTerms: [
      { term: 'Niaje', meaning: 'How is it? (casual)', context: 'Common urban peer greeting; often answered "Poa" or "Fiti".' },
      { term: 'Sawa', meaning: 'Okay / understood', context: 'Shared across Kiswahili and urban speech.' },
    ],
    verification: 'community_review_recommended',
  },
];
