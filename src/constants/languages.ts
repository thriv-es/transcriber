export const WHISPER_LANGUAGES = {
  en: 'English',
  zh: 'Chinese',
  de: 'German',
  es: 'Spanish',
  ru: 'Russian',
  ko: 'Korean',
  fr: 'French',
  ja: 'Japanese',
  pt: 'Portuguese',
  tr: 'Turkish',
  pl: 'Polish',
  ca: 'Catalan',
  nl: 'Dutch',
  ar: 'Arabic',
  sv: 'Swedish',
  it: 'Italian',
  id: 'Indonesian',
  hi: 'Hindi',
  fi: 'Finnish',
  vi: 'Vietnamese',
  uk: 'Ukrainian',
  el: 'Greek',
  ms: 'Malay',
  cs: 'Czech',
  ro: 'Romanian',
  da: 'Danish',
  hu: 'Hungarian',
  ta: 'Tamil',
  no: 'Norwegian',
  th: 'Thai',
  ur: 'Urdu',
  hr: 'Croatian',
  bg: 'Bulgarian',
  lt: 'Lithuanian',
  la: 'Latin',
  mi: 'Maori',
  ml: 'Malayalam',
  cy: 'Welsh',
  sk: 'Slovak',
  te: 'Telugu',
  fa: 'Persian',
  lv: 'Latvian',
  bn: 'Bengali',
  sr: 'Serbian',
  az: 'Azerbaijani',
  sl: 'Slovenian',
  kn: 'Kannada',
  et: 'Estonian',
  mk: 'Macedonian',
  br: 'Breton',
  eu: 'Basque',
  is: 'Icelandic',
  hy: 'Armenian',
  ne: 'Nepali',
  mn: 'Mongolian',
  bs: 'Bosnian',
  kk: 'Kazakh',
  sq: 'Albanian',
  sw: 'Swahili',
  gl: 'Galician',
  mr: 'Marathi',
  pa: 'Punjabi',
  si: 'Sinhala',
  km: 'Khmer',
  sn: 'Shona',
  yo: 'Yoruba',
  so: 'Somali',
  af: 'Afrikaans',
  oc: 'Occitan',
  nn: 'Nynorsk',
  ht: 'Haitian Creole',
  ps: 'Pashto',
  tk: 'Turkmen',
  nl_informal: 'Dutch (informal)',
  fr_ca: 'French (Canadian)',
  pt_br: 'Portuguese (Brazilian)',
  es_419: 'Spanish (Latin American)',
  de_at: 'German (Austrian)',
  de_ch: 'German (Swiss)',
  zh_yue: 'Chinese (Cantonese)',
  zh_min: 'Chinese (Min)',
  zh_wu: 'Chinese (Wu)',
  zh_hokkien: 'Chinese (Hokkien)',
} as const;

export const COMMON_LANGUAGES = ['en', 'zh', 'de', 'es', 'fr', 'ja', 'pt', 'ru', 'ko', 'hi'] as const;

export type LanguageCode = keyof typeof WHISPER_LANGUAGES;

export const LANGUAGE_OPTIONS = Object.entries(WHISPER_LANGUAGES).map(
  ([code, name]) => ({
    code: code as LanguageCode,
    name,
  })
);

export function getLanguageName(code: string): string {
  return WHISPER_LANGUAGES[code as LanguageCode] || code;
}

export function getLanguageCode(name: string): string | undefined {
  const entry = Object.entries(WHISPER_LANGUAGES).find(
    ([, n]) => n.toLowerCase() === name.toLowerCase()
  );
  return entry?.[0];
}
