/* The deck catalogue. Every deck is one file in content/decks/:

     - a slide deck: Markdown, slides split by a line with only `---`,
       rendered by the shared engine (src/lib/decks.ts);
     - a standalone deck: front matter only, with `href` pointing at a
       hand-built page in public/ (the retreat decks are these).

   Files whose names start with "_" are ignored, so a draft can sit beside
   the real decks without showing up. The README has the full format. */
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/** YAML reads 2026-12-02 as a date; keep it as the YYYY-MM-DD string. */
const isoDate = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD"),
);

const decks = defineCollection({
  loader: glob({ pattern: ["*.md", "!_*.md"], base: "./content/decks" }),
  schema: z.object({
    title: z.string(),
    /** One sentence for the catalogue: who it's for and when it's used. */
    description: z.string(),
    /** Who answers for the deck: a role, never a person. */
    owner: z.string(),
    /** When the deck was last checked. */
    updated: isoDate,
    /** public: fine to show anyone. internal: share the link with the team only. */
    audience: z.enum(["public", "internal"]).default("internal"),
    /** A standalone HTML deck in public/ (e.g. "/retreat/vision/"). Leave the body empty. */
    href: z.string().startsWith("/").optional(),
    /** Slide numbers for the short version (?short). */
    short: z.array(z.number().int().positive()).optional(),
    /** Built and reachable by link, but left off the catalogue. */
    unlisted: z.boolean().default(false),
    /** Draft copy: every slide shows a [PLACEHOLDER] marker until this is false. */
    placeholder: z.boolean().default(false),
  }),
});

export const collections = { decks };
