// Volleyball commentary: picks the language packs. The four packs live in
// volleyPhrasesBho.js, volleyPhrasesNag.js, volleyPhrasesHi.js and volleyPhrasesEn.js.
import bho from './volleyPhrasesBho.js';
import nag from './volleyPhrasesNag.js';
import hi from './volleyPhrasesHi.js';
import en from './volleyPhrasesEn.js';

export const LANGS = [
  { id: 'bho', label: 'भोजपुरी', voice: 'hi-IN' },
  { id: 'nag', label: 'नागपुरी', voice: 'hi-IN' },
  { id: 'hi', label: 'हिंदी', voice: 'hi-IN' },
  { id: 'en', label: 'English', voice: 'en-IN' },
];

export const PHRASES = { bho, nag, hi, en };
