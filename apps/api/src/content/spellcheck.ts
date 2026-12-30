/**
 * Spelling check of the Ukrainian translations with Hunspell (uk_UA), as one of the automated
 * checks before the independent review. Names stay in Latin letters and start with a capital,
 * so only lowercase Cyrillic words are checked; known good words Hunspell lacks go in
 * content/review/spelling-allowlist-uk.txt.
 */

/** Lowercase Cyrillic words of a text (hyphenated parts separately, apostrophes kept). */
export function wordsToCheck(text: string): string[] {
  return (text.normalize('NFC').match(/[\p{Script=Cyrillic}’ʼ']+/gu) ?? [])
    .map((w) => w.replace(/^[’ʼ']+|[’ʼ']+$/g, '').replace(/[’ʼ]/g, "'"))
    .filter((w) => w.length >= 3 && /^\p{Ll}/u.test(w));
}

/** Words Hunspell rejected, minus the allowlist, with the rows they appear in. */
export function spellingReport(
  rows: readonly { id: string; texts: string[] }[],
  unknown: ReadonlySet<string>,
  allowlist: ReadonlySet<string>,
): { word: string; ids: string[] }[] {
  const byWord = new Map<string, string[]>();
  for (const row of rows) {
    for (const word of new Set(row.texts.flatMap(wordsToCheck))) {
      if (!unknown.has(word) || allowlist.has(word)) continue;
      byWord.set(word, [...(byWord.get(word) ?? []), row.id]);
    }
  }
  return [...byWord.entries()]
    .map(([word, ids]) => ({ word, ids }))
    .sort((a, b) => a.word.localeCompare(b.word, 'uk'));
}
