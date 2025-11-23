export function convertToneNumbersToMarks(text: string): string {
  const toneMarks: { [key: string]: string[] } = {
    a: ["ā", "á", "ǎ", "à", "a"],
    e: ["ē", "é", "ě", "è", "e"],
    i: ["ī", "í", "ǐ", "ì", "i"],
    o: ["ō", "ó", "ǒ", "ò", "o"],
    u: ["ū", "ú", "ǔ", "ù", "u"],
    v: ["ǖ", "ǘ", "ǚ", "ǜ", "ü"],
    ü: ["ǖ", "ǘ", "ǚ", "ǜ", "ü"],
  };

  // Regex to find syllables with tone numbers (e.g., ni3, hao3, lv4)
  // Matches: (vowels and consonants) + (1-5)
  return text.replace(/([a-zA-ZüÜ]+)(\d)/g, (match, syllable, toneNum) => {
    let tone = parseInt(toneNum, 10);
    if (tone < 1 || tone > 5) return match; // Keep as is if invalid tone
    if (tone === 5) tone = 0; // Neutral tone often treated as 0 or 5. logic below uses 1-4, 5th is neutral (no mark)

    // Tone placement rules:
    // 1. 'a' or 'e' -> they take the tone
    // 2. 'ou' -> 'o' takes the tone
    // 3. Otherwise -> last vowel takes the tone

    // Helper to replace a specific character index with its toned version
    const replaceChar = (char: string, t: number) => {
        const base = char.toLowerCase();
        if (toneMarks[base]) {
            // If tone is 5 (neutral), we usually leave it plain or use the 5th index?
            // Standard pinyin uses no mark for neutral.
            if (t === 5) return char; 
            return toneMarks[base][t - 1];
        }
        return char;
    };

    if (syllable.includes('a')) {
        return syllable.replace('a', replaceChar('a', tone));
    }
    if (syllable.includes('e')) {
        return syllable.replace('e', replaceChar('e', tone));
    }
    if (syllable.includes('ou')) {
        return syllable.replace('o', replaceChar('o', tone));
    }
    
    // Find the last vowel
    const vowels = ['a', 'e', 'i', 'o', 'u', 'v', 'ü'];
    for (let i = syllable.length - 1; i >= 0; i--) {
        const char = syllable[i].toLowerCase();
        if (vowels.includes(char)) {
            // Replace this vowel
            return syllable.substring(0, i) + replaceChar(syllable[i], tone) + syllable.substring(i + 1);
        }
    }

    return match;
  });
}
