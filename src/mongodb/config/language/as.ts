const as_config = {
  vowel: [
    'া',
    'ি',
    'ী',
    'ু',
    'ূ',
    'ৃ',
    'ে',
    'ৈ',
    'ো',
    'ৌ',
    'ং',
    'ঃ',
    'ঁ',
    '্',
    '়',
  ],
  language_code: 'as',
};

// ALL-1072: র (U+09B0, Bengali ra) and ৰ (U+09F0, Assamese ra) are the same letter.
// Dhruva ASR returns ৰ, content may be typed with র, so score both as ৰ.
// NFC also makes precomposed and split forms (e.g. য় / য + ়) compare equal.
const BENGALI_RA = /\u09B0/g;
const ASSAMESE_RA = '\u09F0';

export function normalizeAssameseText(text: string): string {
  if (typeof text !== 'string') {
    return text;
  }
  return text.normalize('NFC').replaceAll(BENGALI_RA, ASSAMESE_RA);
}

// Same normalization for the token keys of the ASR nBestTokens, keeping key order
// (first key = token, second key = anomaly token). If two keys become the same, keep the first.
export function normalizeAssameseNBestTokens(nBestTokens: any[]): any[] {
  if (!Array.isArray(nBestTokens)) {
    return nBestTokens;
  }
  return nBestTokens.map((wordEle) => ({
    ...wordEle,
    word: normalizeAssameseText(wordEle?.word),
    tokens: Array.isArray(wordEle?.tokens)
      ? wordEle.tokens.map((token) => {
          const normalizedToken = {};
          for (const [key, value] of Object.entries(token ?? {})) {
            const normalizedKey = normalizeAssameseText(key);
            if (!(normalizedKey in normalizedToken)) {
              normalizedToken[normalizedKey] = value;
            }
          }
          return normalizedToken;
        })
      : wordEle?.tokens,
  }));
}

export default as_config;
