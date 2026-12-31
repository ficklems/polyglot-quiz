import {
  DEFAULT_DIFFICULTY,
  DEFAULT_REGION,
  LANGUAGES,
  QUESTIONS_PER_ROUND,
  resolveRegion,
  type CatalogQuery,
  type CatalogResponse,
  type Collection,
  type Language,
} from '@pq/shared';
import type { Database } from '../db/database';
import { PLAYABLE_TYPES_SQL, SERVE_COLUMN } from '../routes/topics/service';
import { textIndex, type QuestionTexts } from './giveaways';
import type { ContentBundle } from './load-content';
import {
  collectionPlan,
  collectionSettings,
  effectiveRegion,
  matchesCollection,
  matchesSettings,
  type QuestionMeta,
  type SettingsFilter,
} from './selection';

/**
 * The playable questions per language (metadata only), read from the database once.
 * Content only changes when the API restarts, so it is safe to keep in memory, and it
 * spares every round request a scan of 24k JSON rows.
 */
export class QuestionPool {
  private readonly byLang = new Map<Language, QuestionMeta[]>();
  private readonly catalogs = new Map<string, CatalogResponse>();
  private readonly collectionById: Map<string, Collection>;
  private texts?: Map<Language, Map<string, QuestionTexts>>;

  constructor(
    private readonly db: Database,
    private readonly content: Pick<ContentBundle, 'collections' | 'subcategoryNames'> &
      Partial<Pick<ContentBundle, 'questions'>>,
  ) {
    this.collectionById = new Map(content.collections.map((c) => [c.id, c]));
  }

  /** Prompt and answer text of a question in one language, to keep giveaways out of a round. */
  textsOf(lang: Language): (id: string) => QuestionTexts | undefined {
    this.texts ??= textIndex({ questions: this.content.questions ?? [] });
    const byId = this.texts.get(lang);
    return (id) => byId?.get(id);
  }

  questions(lang: Language): QuestionMeta[] {
    let pool = this.byLang.get(lang);
    if (!pool) {
      const rows = this.db
        .prepare(
          `SELECT id, category_id, subcategory, type, region, difficulty, tags FROM questions
            WHERE ${SERVE_COLUMN[lang]} = 1 AND type IN (${PLAYABLE_TYPES_SQL})
            ORDER BY id`,
        )
        .all() as {
        id: string;
        category_id: string;
        subcategory: string;
        type: string;
        region: string;
        difficulty: QuestionMeta['difficulty'];
        tags: string;
      }[];
      pool = rows.map((r) => ({
        id: r.id,
        category: r.category_id,
        subcategory: r.subcategory,
        type: r.type,
        region: r.region,
        difficulty: r.difficulty,
        tags: JSON.parse(r.tags) as string[],
      }));
      this.byLang.set(lang, pool);
    }
    return pool;
  }

  collection(id: string): Collection | undefined {
    return this.collectionById.get(id);
  }

  /**
   * Categories with their non-empty subcategories, and the themed quizzes, with counts under
   * the player's language, region and difficulty settings.
   */
  catalog({ lang, region, difficulty, formats }: CatalogQuery): CatalogResponse {
    const key = `${lang}|${region}|${difficulty}|${formats.join(',')}`;
    const cached = this.catalogs.get(key);
    if (cached) return cached;

    const all = this.questions(lang);
    const filter: SettingsFilter = { region: resolveRegion(region, lang), difficulty, formats };
    const pool = all.filter((q) => matchesSettings(q, filter));
    const perCategory = new Map<string, number>();
    const perSubcategory = new Map<string, number>();
    for (const q of pool) {
      perCategory.set(q.category, (perCategory.get(q.category) ?? 0) + 1);
      const ref = `${q.category}/${q.subcategory}`;
      perSubcategory.set(ref, (perSubcategory.get(ref) ?? 0) + 1);
    }

    const categories = (
      this.db
        .prepare('SELECT id, names, subcategories FROM categories ORDER BY sort_order')
        .all() as {
        id: string;
        names: string;
        subcategories: string;
      }[]
    ).map((row) => {
      const subIds = JSON.parse(row.subcategories) as string[];
      // Subcategories that only appear in questions (not declared) are listed too.
      for (const ref of perSubcategory.keys()) {
        const [cat, sub] = ref.split('/') as [string, string];
        if (cat === row.id && !subIds.includes(sub)) subIds.push(sub);
      }
      return {
        id: row.id,
        name: (JSON.parse(row.names) as Record<Language, string>)[lang],
        questionCount: perCategory.get(row.id) ?? 0,
        subcategories: subIds
          .map((sub) => ({
            id: `${row.id}/${sub}`,
            name: this.content.subcategoryNames[sub]?.[lang] ?? sub.replaceAll('_', ' '),
            questionCount: perSubcategory.get(`${row.id}/${sub}`) ?? 0,
          }))
          .filter((s) => s.questionCount > 0),
      };
    });

    const collections = this.content.collections.map((c) => {
      const own = collectionSettings(c);
      const collectionFilter: SettingsFilter = {
        region: effectiveRegion(region, lang, own.strictRegion),
        difficulty,
        formats,
        ...own,
      };
      const questionCount = all.filter(
        (q) => matchesCollection(q, c) && matchesSettings(q, collectionFilter),
      ).length;
      const questionsPerRound = collectionPlan(c, QUESTIONS_PER_ROUND).count;
      return {
        id: c.id,
        name: c.name[lang],
        questionCount,
        questionsPerRound,
        fixedLength: c.settings.questionCount !== undefined,
        ...own,
        playable: questionCount >= Math.max(questionsPerRound, c.minimumUniqueQuestions),
      };
    });

    const catalog: CatalogResponse = {
      lang,
      region,
      difficulty,
      formats,
      categories,
      collections,
    };
    this.catalogs.set(key, catalog);
    return catalog;
  }

  /** Builds the default catalogs up front, so the first player doesn't wait for them. */
  warmUp(): void {
    for (const lang of LANGUAGES) {
      this.catalog({ lang, region: DEFAULT_REGION, difficulty: DEFAULT_DIFFICULTY, formats: [] });
    }
  }
}
