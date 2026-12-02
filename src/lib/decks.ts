/* Turns a deck file's Markdown into slides.

   A slide is the text between two lines that hold only `---`. It can open
   with a settings comment and end with speaker notes:

     <!--
     layout: stat
     eyebrow: Since January
     seconds: 20
     -->
     # 300+
     people have come through The Labs.

     Notes:
     Say the number, then stop. Let it land.

   Anything not set falls back to the layout's defaults below. A bad layout
   or background name fails the build and names the file and the slide. */
import { getCollection, type CollectionEntry } from "astro:content";
import { Marked } from "marked";

export const LAYOUTS = {
  cover: "cover",
  section: "ink",
  statement: "paper",
  text: "paper",
  steps: "paper",
  stat: "paper",
  quote: "navy",
  image: "navy",
  split: "paper",
  qr: "paper",
  session: "ink",
} as const;
export type Layout = keyof typeof LAYOUTS;

export const BACKGROUNDS = ["cover", "ink", "navy", "paper"] as const;
export type Background = (typeof BACKGROUNDS)[number];

export type Slide = {
  n: number;
  layout: Layout;
  bg: Background;
  eyebrow: string;
  /** Planned seconds, for the pacing timer in the notes view. */
  seconds: number;
  /** A one-line prompt for the speaker, shown in practice mode and on the phone. */
  cue: string;
  notes: string;
  /** image, split: a path in public/ or a full URL. */
  image: string;
  /** image: alt text. Leave empty when the photo is only a backdrop. */
  alt: string;
  /** qr: the address the code opens. */
  url: string;
  /** cover: show the partner logos along the bottom. */
  partners: boolean;
  /** qr: show the next session under the address. */
  next: boolean;
  html: string;
};

export type Deck = CollectionEntry<"decks">;

const md = new Marked({ gfm: true, breaks: false });

const OPTIONS = /^\s*<!--([\s\S]*?)-->\s*/;
const NOTES = /^\s*Notes:\s*$/im;

function parseOptions(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of block.split("\n")) {
    const m = line.match(/^\s*([a-z]+)\s*:\s*(.*?)\s*$/i);
    if (m) out[m[1].toLowerCase()] = m[2];
  }
  return out;
}

const yes = (v: string | undefined) => v !== undefined && /^(true|yes|1)$/i.test(v);

export function slidesOf(deck: Deck): Slide[] {
  const body = deck.body ?? "";
  if (deck.data.href) return [];
  const chunks = body.split(/^\s*---\s*$/m).filter((c) => c.trim());
  return chunks.map((chunk, i) => {
    const n = i + 1;
    const where = `content/decks/${deck.id}.md, slide ${n}`;
    let rest = chunk;
    let opts: Record<string, string> = {};
    const o = rest.match(OPTIONS);
    if (o) {
      opts = parseOptions(o[1]);
      rest = rest.slice(o[0].length);
    }
    let notes = "";
    const nm = rest.match(NOTES);
    if (nm && nm.index !== undefined) {
      notes = rest.slice(nm.index + nm[0].length).trim().replace(/\s*\n\s*/g, " ");
      rest = rest.slice(0, nm.index);
    }
    const layout = (opts.layout || "text") as Layout;
    if (!(layout in LAYOUTS)) throw new Error(`${where}: unknown layout "${opts.layout}". Use one of: ${Object.keys(LAYOUTS).join(", ")}.`);
    const bg = (opts.bg || LAYOUTS[layout]) as Background;
    if (!BACKGROUNDS.includes(bg)) throw new Error(`${where}: unknown bg "${opts.bg}". Use one of: ${BACKGROUNDS.join(", ")}.`);
    if ((layout === "image" || layout === "split") && !opts.image) throw new Error(`${where}: the ${layout} layout needs an image.`);
    if (layout === "qr" && !opts.url) throw new Error(`${where}: the qr layout needs a url.`);
    const seconds = opts.seconds ? Number(opts.seconds) : 0;
    if (Number.isNaN(seconds)) throw new Error(`${where}: seconds must be a number.`);
    return {
      n,
      layout,
      bg,
      eyebrow: opts.eyebrow ?? "",
      seconds,
      cue: opts.cue ?? "",
      notes,
      image: opts.image ?? "",
      alt: opts.alt ?? "",
      url: opts.url ?? "",
      partners: yes(opts.partners),
      next: yes(opts.next),
      html: md.parse(rest.trim()) as string,
    };
  });
}

/** Every deck, listed ones first by most recently updated. */
export async function allDecks(): Promise<Deck[]> {
  const decks = await getCollection("decks");
  return decks.sort((a, b) => b.data.updated.localeCompare(a.data.updated) || a.data.title.localeCompare(b.data.title));
}
