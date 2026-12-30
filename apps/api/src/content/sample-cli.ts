/**
 * Draws a random sample of checked rows for the owner (sampling.ts) and writes its sheet to
 * docs/content-review/samples/<id>.md; the sample is logged in content/review/samples.json.
 *   npm run content:sample -- content/translations/uk/music-001.jsonl
 *   npm run content:sample -- content/titles/titles.json
 */
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { translationOverrideSchema } from '@pq/shared';
import { loadContent } from './load-content';
import {
  SAMPLING_PLAN,
  drawSample,
  nextSampleId,
  titleSampleSheet,
  translationSampleSheet,
  type SampleRecord,
} from './sampling';
import {
  REPO_ROOT,
  TITLES_FILE,
  readSamples,
  sampleSheetPath,
  writeMarkdown,
  writeSamples,
} from './sample-file';
import { workLinks, type TitleEntry } from './titles';

const args = process.argv.slice(2);
const target = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--seed');
const seedAt = args.indexOf('--seed');
// The seed is logged, so the same sample can be drawn again.
const seed = seedAt >= 0 ? Number(args[seedAt + 1]) : Math.floor(Math.random() * 2 ** 31);
if (!target || !Number.isInteger(seed)) {
  console.error(
    'Usage: content:sample -- <translations.jsonl | content/titles/titles.json> [--seed n]',
  );
  process.exit(1);
}
const path = resolve(process.env.INIT_CWD ?? process.cwd(), target);
const repoPath = relative(REPO_ROOT, path);
if (!existsSync(path)) {
  console.error(`No such file: ${repoPath}`);
  process.exit(1);
}
const log = readSamples();
const open = log.find((s) => s.target === repoPath && !s.result);
if (open) {
  console.error(`${open.id} for ${repoPath} is still waiting for the owner's verdict`);
  process.exit(1);
}
const content = loadContent();
const byId = new Map(content.questions.map((q) => [q.record.id, q]));
const base = {
  id: nextSampleId(log),
  target: repoPath,
  size: SAMPLING_PLAN.size,
  acceptMax: SAMPLING_PLAN.acceptMax,
  seed,
  createdAt: new Date().toISOString().slice(0, 10),
};

let sample: SampleRecord;
let sheet: string;
if (repoPath === TITLES_FILE) {
  const entries = (JSON.parse(readFileSync(path, 'utf8')) as TitleEntry[]).filter(
    (e) => e.review === 'checked' && e.status !== 'not_found',
  );
  const picked = drawSample(entries, SAMPLING_PLAN.size, seed);
  sample = {
    ...base,
    kind: 'titles',
    population: entries.length,
    items: picked.map((e) => e.title),
  };
  const sources = resolve(REPO_ROOT, 'content/titles/sources.json');
  const filmweb = existsSync(sources)
    ? (JSON.parse(readFileSync(sources, 'utf8')) as { filmwebFormat?: string }).filmwebFormat
    : undefined;
  sheet = titleSampleSheet(
    sample,
    picked.map((entry) => ({
      entry,
      links: workLinks(entry, filmweb),
      prompt: byId.get(entry.questionIds[0]!)?.record.localizations.en.prompt,
    })),
  );
} else {
  // Only rows that would be served once approved: a quarantined record is not worth a look.
  const rows = readFileSync(path, 'utf8')
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => translationOverrideSchema.parse(JSON.parse(line)))
    .filter(
      (r) =>
        r.status === 'checked' &&
        byId.get(r.id)?.exclusions.uk.every((reason) => reason === 'translation_awaiting_review'),
    );
  const picked = drawSample(rows, SAMPLING_PLAN.size, seed);
  sample = {
    ...base,
    kind: 'translations',
    population: rows.length,
    items: picked.map((r) => r.id),
  };
  sheet = translationSampleSheet(
    sample,
    picked.map((row) => {
      const record = byId.get(row.id)!.record;
      const side = (lang: 'en' | 'pl') => ({
        prompt: record.localizations[lang].prompt,
        options: record.localizations[lang].options ?? [],
      });
      return {
        id: row.id,
        category: record.category,
        ...('correctOptionId' in record.answer
          ? { correctOptionId: record.answer.correctOptionId }
          : {}),
        uk: { prompt: row.prompt, options: row.options },
        en: side('en'),
        pl: side('pl'),
      };
    }),
  );
}
await writeMarkdown(sampleSheetPath(sample.id), sheet);
writeSamples([...log, sample]);
process.stdout.write(
  `${sample.id}: ${sample.items.length} of ${sample.population} rows → docs/content-review/samples/${sample.id}.md\n`,
);
