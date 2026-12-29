export type LanguageFamily =
  | 'Bridge'
  | 'Bantu'
  | 'Nilotic'
  | 'Cushitic'
  | 'Urban Register'
  | 'Sign Language';

export type SupportStatus =
  | 'supported'
  | 'limited'
  | 'coming_soon'
  | 'not_yet_supported';

export interface KenyanLanguage {
  /** Stable internal identifier used across API requests and UI state */
  id: string;
  /** Preferred respectful display name */
  displayName: string;
  /** Community self-name where established */
  endonym?: string;
  /** Alternative spellings or commonly searched names */
  alternativeNames: string[];
  /** Verified ISO 639-1 or 639-3 code, or null when no standard code exists */
  languageCode: string | null;
  /** Linguistic family or category (never derogatory labels) */
  family: LanguageFamily;
  /** True only for Kiswahili and English bridge languages */
  isBridge: boolean;
  /** Whether the configured live provider can attempt detection for this language */
  detectionSupported: boolean;
  /** Whether the configured live provider can attempt translation for this language */
  translationSupported: boolean;
  /**
   * Whether direct translation to/from another local language is offered without a bridge.
   * For accuracy and honesty, only bridge languages support direct pairing with local languages by default.
   */
  directPairWithLocal: boolean;
  /** Current support maturity label */
  status: SupportStatus;
  /** Honest plain-language note shown to users */
  statusNote: string;
}

/**
 * Single configurable registry of languages spoken in Kenya for LughaLink Kenya.
 *
 * Important guidelines when adding or updating entries:
 * - Only enter verified ISO 639-1 or 639-3 codes; use `null` if no code is established.
 * - Do not mark `detectionSupported` or `translationSupported` as `true` until tested
 *   with your active provider.
 * - Use respectful display names and community terminology.
 */
export const KENYAN_LANGUAGES: readonly KenyanLanguage[] = [
  // Bridge languages (quick-access options, not the sole identity of the app)
  {
    id: 'kiswahili',
    displayName: 'Kiswahili',
    endonym: 'Kiswahili',
    alternativeNames: ['Swahili', 'Kiswahili Sanifu', 'Kenyan Swahili'],
    languageCode: 'sw',
    family: 'Bridge',
    isBridge: true,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: true,
    status: 'supported',
    statusNote: 'National bridge language. Well supported for direct and bridged translation.',
  },
  {
    id: 'english',
    displayName: 'English',
    endonym: 'English',
    alternativeNames: ['Kiingereza', 'Kenyan English'],
    languageCode: 'en',
    family: 'Bridge',
    isBridge: true,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: true,
    status: 'supported',
    statusNote: 'Official bridge language. Well supported for direct and bridged translation.',
  },

  // Actively supported local languages (with bridge routing between local pairs)
  {
    id: 'gikuyu',
    displayName: 'Gĩkũyũ',
    endonym: 'Gĩkũyũ',
    alternativeNames: ['Kikuyu', 'Gikuyu', 'Agikuyu'],
    languageCode: 'ki',
    family: 'Bantu',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'supported',
    statusNote: 'Supported via live provider with Kiswahili or English bridge for local-to-local pairs. Please verify nuanced phrasing.',
  },
  {
    id: 'dholuo',
    displayName: 'Dholuo',
    endonym: 'Dholuo',
    alternativeNames: ['Luo', 'Joluo', 'Nilotic Luo'],
    languageCode: 'luo',
    family: 'Nilotic',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'supported',
    statusNote: 'Supported via live provider with Kiswahili or English bridge for local-to-local pairs. Please verify nuanced phrasing.',
  },
  {
    id: 'kikamba',
    displayName: 'Kĩkamba',
    endonym: 'Kĩkamba',
    alternativeNames: ['Kamba', 'Kikamba', 'Akamba'],
    languageCode: 'kam',
    family: 'Bantu',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'supported',
    statusNote: 'Supported via live provider with Kiswahili or English bridge for local-to-local pairs.',
  },
  {
    id: 'somali',
    displayName: 'Somali',
    endonym: 'Af-Soomaali',
    alternativeNames: ['Af Soomaali', 'Af-Somali', 'Kisomali'],
    languageCode: 'so',
    family: 'Cushitic',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'supported',
    statusNote: 'Supported via live provider with Kiswahili or English bridge for local-to-local pairs.',
  },
  {
    id: 'ekegusii',
    displayName: 'Ekegusii',
    endonym: 'Ekegusii',
    alternativeNames: ['Kisii', 'Gusii', 'Igisii', 'Abagusii'],
    languageCode: 'guz',
    family: 'Bantu',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'limited',
    statusNote: 'Limited support. Translations can miss idioms or tone—verify with a fluent speaker for important messages.',
  },
  {
    id: 'kalenjin',
    displayName: 'Kalenjin',
    endonym: 'Kalenjin',
    alternativeNames: ['Kalenjin languages', 'Kipsigis', 'Nandi', 'Tugen'],
    languageCode: 'kln',
    family: 'Nilotic',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'limited',
    statusNote: 'Limited support across the Kalenjin language group. Wording may blend varieties; verify with a speaker.',
  },
  {
    id: 'luhya',
    displayName: 'Luhya',
    endonym: 'Luluhya',
    alternativeNames: ['Luyia', 'Oluluhya', 'Abaluhya'],
    languageCode: 'luy',
    family: 'Bantu',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'limited',
    statusNote: 'Limited support using the Luhya macrolanguage label. Individual Luhya languages differ and are tracked separately.',
  },
  {
    id: 'kimiiru',
    displayName: 'Kĩmĩĩrũ',
    endonym: 'Kĩmĩĩrũ',
    alternativeNames: ['Meru', 'Kimeru', 'Kimiru', 'Ameru'],
    languageCode: 'mer',
    family: 'Bantu',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'limited',
    statusNote: 'Limited support. Live translations are experimental and benefit from community review.',
  },
  {
    id: 'maa',
    displayName: 'Maa',
    endonym: 'ɔl Maa',
    alternativeNames: ['Maasai', 'Kimaasai', 'Samburu', 'Ol Maa'],
    languageCode: 'mas',
    family: 'Nilotic',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'limited',
    statusNote: 'Limited support. Spoken across Maasai and Samburu communities; verify accuracy before sharing.',
  },
  {
    id: 'oromo-borana',
    displayName: 'Borana',
    endonym: 'Afaan Booranaa',
    alternativeNames: ['Afaan Oromo', 'Oromo', 'Orma', 'Boran'],
    languageCode: 'gax',
    family: 'Cushitic',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'limited',
    statusNote: 'Limited support. Providers sometimes blend Borana with broader Oromo varieties.',
  },
  {
    id: 'kiembu',
    displayName: 'Kĩembu',
    endonym: 'Kĩembu',
    alternativeNames: ['Embu', 'Kiembu', 'Aembu', 'Mbeere'],
    languageCode: 'ebu',
    family: 'Bantu',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'limited',
    statusNote: 'Limited support. Closely related to neighboring central Kenya languages, so detection may need confirmation.',
  },
  {
    id: 'kigiriama',
    displayName: 'Kĩgĩriama',
    endonym: 'Kigiriama',
    alternativeNames: ['Giriama', 'Giryama', 'Mijikenda'],
    languageCode: 'nyf',
    family: 'Bantu',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'limited',
    statusNote: 'Limited support. Shares vocabulary with Kiswahili; please confirm detected language when needed.',
  },
  {
    id: 'kidawida',
    displayName: 'Kidawida',
    endonym: 'Kidawida',
    alternativeNames: ['Taita', 'Kitaita', 'Dawida'],
    languageCode: 'dav',
    family: 'Bantu',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'limited',
    statusNote: 'Limited support. Live output should be reviewed by a fluent Kidawida speaker.',
  },
  {
    id: 'sheng',
    displayName: 'Sheng',
    endonym: 'Sheng',
    alternativeNames: ['Nairobi Sheng', 'Urban Kiswahili slang'],
    languageCode: null,
    family: 'Urban Register',
    isBridge: false,
    detectionSupported: true,
    translationSupported: true,
    directPairWithLocal: false,
    status: 'limited',
    statusNote: 'Dynamic urban register blending Kiswahili, English, and local languages. No official ISO 639 code exists.',
  },

  // Recognized Kenyan languages marked honestly as Coming soon (not yet enabled for translation)
  {
    id: 'lubukusu',
    displayName: 'Lubukusu',
    endonym: 'Lubukusu',
    alternativeNames: ['Bukusu', 'Babukusu'],
    languageCode: 'bxk',
    family: 'Bantu',
    isBridge: false,
    detectionSupported: false,
    translationSupported: false,
    directPairWithLocal: false,
    status: 'coming_soon',
    statusNote: 'Coming soon. Listed individually so it is represented accurately; provider quality is not yet verified.',
  },
  {
    id: 'lulogooli',
    displayName: 'Lulogooli',
    endonym: 'Lulogooli',
    alternativeNames: ['Logooli', 'Maragoli', 'Ragoli', 'Avalogooli'],
    languageCode: 'rag',
    family: 'Bantu',
    isBridge: false,
    detectionSupported: false,
    translationSupported: false,
    directPairWithLocal: false,
    status: 'coming_soon',
    statusNote: 'Coming soon. Awaiting dedicated provider evaluation and fluent speaker review.',
  },
  {
    id: 'ngaturkana',
    displayName: 'Ng’aturkana',
    endonym: 'Ng’aturkana',
    alternativeNames: ['Turkana', 'Kiturkana'],
    languageCode: 'tuv',
    family: 'Nilotic',
    isBridge: false,
    detectionSupported: false,
    translationSupported: false,
    directPairWithLocal: false,
    status: 'coming_soon',
    statusNote: 'Coming soon. Not yet enabled for automated detection or translation.',
  },
  {
    id: 'pokot',
    displayName: 'Pokot',
    endonym: 'Pökoot',
    alternativeNames: ['Pökoot', 'Kipokot', 'Suk'],
    languageCode: 'pko',
    family: 'Nilotic',
    isBridge: false,
    detectionSupported: false,
    translationSupported: false,
    directPairWithLocal: false,
    status: 'coming_soon',
    statusNote: 'Coming soon. Not yet verified with the active provider.',
  },
  {
    id: 'ateso',
    displayName: 'Ateso',
    endonym: 'Ateso',
    alternativeNames: ['Iteso', 'Teso', 'Kiteso'],
    languageCode: 'teo',
    family: 'Nilotic',
    isBridge: false,
    detectionSupported: false,
    translationSupported: false,
    directPairWithLocal: false,
    status: 'coming_soon',
    statusNote: 'Coming soon. Listed for community visibility while provider support is evaluated.',
  },
  {
    id: 'igikuria',
    displayName: 'Igikuria',
    endonym: 'Igikuria',
    alternativeNames: ['Kuria', 'Kikuria', 'Abakuria'],
    languageCode: 'kuj',
    family: 'Bantu',
    isBridge: false,
    detectionSupported: false,
    translationSupported: false,
    directPairWithLocal: false,
    status: 'coming_soon',
    statusNote: 'Coming soon. Automated translation is not yet verified.',
  },
  {
    id: 'kipsigis',
    displayName: 'Kipsigis',
    endonym: 'Kipsigis',
    alternativeNames: ['Kipsikis'],
    languageCode: 'sgc',
    family: 'Nilotic',
    isBridge: false,
    detectionSupported: false,
    translationSupported: false,
    directPairWithLocal: false,
    status: 'coming_soon',
    statusNote: 'Coming soon. Tracked separately from the broader Kalenjin group for future accuracy.',
  },
  {
    id: 'nandi',
    displayName: 'Nandi',
    endonym: 'Nandi',
    alternativeNames: ['Naandi'],
    languageCode: 'niq',
    family: 'Nilotic',
    isBridge: false,
    detectionSupported: false,
    translationSupported: false,
    directPairWithLocal: false,
    status: 'coming_soon',
    statusNote: 'Coming soon. Tracked separately from the broader Kalenjin group for future accuracy.',
  },
  {
    id: 'tugen',
    displayName: 'Tugen',
    endonym: 'Tugen',
    alternativeNames: ['Tuken'],
    languageCode: 'tuy',
    family: 'Nilotic',
    isBridge: false,
    detectionSupported: false,
    translationSupported: false,
    directPairWithLocal: false,
    status: 'coming_soon',
    statusNote: 'Coming soon. Awaiting verified provider support.',
  },
  {
    id: 'rendille',
    displayName: 'Rendille',
    endonym: 'Af-Rendille',
    alternativeNames: ['Randile'],
    languageCode: 'rel',
    family: 'Cushitic',
    isBridge: false,
    detectionSupported: false,
    translationSupported: false,
    directPairWithLocal: false,
    status: 'coming_soon',
    statusNote: 'Coming soon. Not yet supported by the active provider.',
  },
  {
    id: 'suba',
    displayName: 'Suba',
    endonym: 'Olusuba',
    alternativeNames: ['Olusuba', 'Abasuba'],
    languageCode: 'sxb',
    family: 'Bantu',
    isBridge: false,
    detectionSupported: false,
    translationSupported: false,
    directPairWithLocal: false,
    status: 'coming_soon',
    statusNote: 'Coming soon. Not yet supported by the active provider.',
  },
  {
    id: 'kitaveta',
    displayName: 'Kitaveta',
    endonym: 'Kitaveta',
    alternativeNames: ['Taveta', 'Tubeta'],
    languageCode: 'tvs',
    family: 'Bantu',
    isBridge: false,
    detectionSupported: false,
    translationSupported: false,
    directPairWithLocal: false,
    status: 'coming_soon',
    statusNote: 'Coming soon. Not yet supported by the active provider.',
  },

  // Recognized non-text Kenyan language
  {
    id: 'ksl',
    displayName: 'Kenyan Sign Language',
    endonym: 'KSL',
    alternativeNames: ['KSL', 'Lugha ya Ishara ya Kenya'],
    languageCode: 'xki',
    family: 'Sign Language',
    isBridge: false,
    detectionSupported: false,
    translationSupported: false,
    directPairWithLocal: false,
    status: 'not_yet_supported',
    statusNote: 'Not yet supported. KSL is a visual, signed language and requires video-based technology rather than text translation.',
  },
];

export const LANGUAGE_BY_ID: Readonly<Record<string, KenyanLanguage>> = Object.fromEntries(
  KENYAN_LANGUAGES.map((lang) => [lang.id, lang]),
);

export const BRIDGE_LANGUAGES: readonly KenyanLanguage[] = KENYAN_LANGUAGES.filter(
  (lang) => lang.isBridge,
);

export const LOCAL_LANGUAGES: readonly KenyanLanguage[] = KENYAN_LANGUAGES.filter(
  (lang) => !lang.isBridge,
);

export const DETECTION_SUPPORTED_LANGUAGES: readonly KenyanLanguage[] = KENYAN_LANGUAGES.filter(
  (lang) => lang.detectionSupported,
);

export const TRANSLATION_SUPPORTED_LANGUAGES: readonly KenyanLanguage[] = KENYAN_LANGUAGES.filter(
  (lang) => lang.translationSupported,
);
