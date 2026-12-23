import as_config, {
  normalizeAssameseNBestTokens,
  normalizeAssameseText,
} from './as';

describe('as_config', () => {
  it('uses the as language code', () => {
    expect(as_config.language_code).toBe('as');
  });

  it('lists single Bengali-script vowel signs without duplicates', () => {
    expect(new Set(as_config.vowel).size).toBe(as_config.vowel.length);
    for (const sign of as_config.vowel) {
      expect([...sign]).toHaveLength(1);
      const code = sign.codePointAt(0);
      expect(code).toBeGreaterThanOrEqual(0x0980);
      expect(code).toBeLessThanOrEqual(0x09ff);
    }
  });
});

describe('normalizeAssameseText (ALL-1072)', () => {
  it('turns Bengali র into Assamese ৰ', () => {
    expect(normalizeAssameseText('আমার ঘর')).toBe('আমাৰ ঘৰ');
  });

  it('keeps Assamese ৰ and other letters as they are', () => {
    expect(normalizeAssameseText('আমাৰ গাঁৱত এখন ঘৰ আছে')).toBe(
      'আমাৰ গাঁৱত এখন ঘৰ আছে',
    );
  });

  it('makes precomposed and split য় equal', () => {
    expect(normalizeAssameseText('\u09DF')).toBe(
      normalizeAssameseText('\u09AF\u09BC'),
    );
  });

  it('passes non-string values through', () => {
    expect(normalizeAssameseText(undefined)).toBeUndefined();
  });
});

describe('normalizeAssameseNBestTokens (ALL-1072)', () => {
  it('normalizes words and token keys and keeps key order', () => {
    const result = normalizeAssameseNBestTokens([
      {
        word: 'ঘর',
        tokens: [
          { ঘ: 0.9, '': 0.1 },
          { র: 0.8, ল: 0.2 },
        ],
      },
    ]);
    expect(result[0].word).toBe('ঘৰ');
    expect(Object.entries(result[0].tokens[1])).toEqual([
      ['ৰ', 0.8],
      ['ল', 0.2],
    ]);
  });

  it('keeps the first score when র and ৰ collide', () => {
    const result = normalizeAssameseNBestTokens([
      { word: 'ৰ', tokens: [{ ৰ: 0.9, র: 0.3 }] },
    ]);
    expect(result[0].tokens[0]).toEqual({ ৰ: 0.9 });
  });

  it('passes non-array values through', () => {
    expect(normalizeAssameseNBestTokens(undefined)).toBeUndefined();
  });
});
