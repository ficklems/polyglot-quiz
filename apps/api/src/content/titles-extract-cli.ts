/**
 * Lists the film, series and book titles the questions mention (content/titles/candidates.json).
 * Pushing a changed list runs the Wikidata lookup in GitHub Actions (.github/workflows/titles.yml).
 *   npm run content:titles-extract
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_CONTENT_DIR, loadContent } from './load-content';
import { titleCandidates } from './titles';

const candidates = titleCandidates(loadContent().questions.map((q) => q.record));
const dir = join(DEFAULT_CONTENT_DIR, 'titles');
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'candidates.json'), JSON.stringify(candidates, null, 1) + '\n');
process.stdout.write(`Wrote ${candidates.length} titles to content/titles/candidates.json\n`);
