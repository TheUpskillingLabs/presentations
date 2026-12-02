# Presentations

The Upskilling Labs' presentation system. Every deck the org presents lives here, opens in any browser and runs in full screen, with a speaker view, a practice mode and PDF export. It's deployed on Vercel from `main`. Every pull request gets its own preview link.

The catalogue at `/` lists every deck. A deck is one file in `content/decks/`.

## Two Kinds of Deck

| Kind | Use it for | What you write |
| --- | --- | --- |
| **Slide deck** (the default) | Talks, pitches, briefings and anything you'll give more than once | A Markdown file in `content/decks/`. The shared engine handles the brand, layouts, notes, timing and PDF. |
| **Standalone deck** | A one-off that needs its own interactions or art direction (the retreat decks) | A hand-built page in `public/<path>/index.html`, plus a short catalogue file in `content/decks/` that points to it with `href`. |

## Writing a Deck

1. Copy `content/decks/_starter.md` and rename it. The file name becomes the address: `board-q1.md` is served at `/board-q1/`.
2. Fill in the front matter.
3. Write the slides. Put a line holding only `---` between slides.
4. Commit. The preview link shows up on the pull request, or on the live site within a couple of minutes if you commit to `main`.

Open `/slide-layouts/` to see every layout, then copy the matching slide from `content/decks/slide-layouts.md`.

### Front Matter

```yaml
---
title: The Ambassador Talk            # Title Case
description: One sentence for the catalogue.
owner: Ambassador program             # a role, never a person
updated: 2026-12-02                   # when the deck was last checked
audience: public                      # public or internal (internal is the default)
short: [1, 5, 6]                      # optional: the slides in ?short
unlisted: false                       # optional: true keeps it off the catalogue
placeholder: false                    # optional: true marks every slide as draft copy
href: /retreat/vision/                # standalone decks only; leave the body empty
---
```

### A Slide

```markdown
<!--
layout: stat
eyebrow: Proof
seconds: 15
cue: One stat. Say it, then stop.
-->
# 300+

people have come through our programs since January 2026.

Notes:
Don't add a second number.
```

The comment at the top holds the slide's settings, and each one is optional. Everything after `Notes:` is speaker notes. They show in Speaker View and in the PDF when notes are included.

| Setting | What it does |
| --- | --- |
| `layout` | One of the layouts below. Default: `text`. |
| `bg` | `cover`, `ink`, `navy` or `paper`. Each layout has a default. Dark slides carry the white lockup at the bottom left. |
| `eyebrow` | The small uppercase line above the heading. |
| `seconds` | Time planned for the slide. The Speaker View timer paces you against the total. |
| `cue` | One line to remember on stage, shown in practice mode and on a phone. |
| `image`, `alt` | For `image` and `split`: a path in `public/` (e.g. `/assets/photo-community.jpg`) or a full URL. Leave `alt` empty when the photo is only a backdrop. |
| `url` | For `qr`: the address the code opens. |
| `next` | For `qr`: `true` adds the next session under the address. |
| `partners` | For `cover`: `true` adds the partner logos from `data/partners.json`. |

### Layouts

| Layout | What goes in it |
| --- | --- |
| `cover` | `#` title, and a line under it if needed |
| `section` | `#` the part's name, and a line under it if needed |
| `statement` | `##` one sentence |
| `text` | `##` heading, then paragraphs or a `-` list |
| `steps` | `##` heading, then a numbered list, shown as a row |
| `stat` | `#` the number, then one line on what it means |
| `quote` | `>` the quote, then a line saying who said it |
| `image` | A full-bleed photo under the brand tint, with an optional `##` |
| `split` | Words on the left, a photo filling the right half |
| `qr` | A QR code on paper with `##` the address beside it |
| `session` | The next session's date, time and place from `data/schedule.json`. The last line is the ask, under a red rule. Any lines before it only show when no session is coming up. |

The build fails if a layout or background name is misspelled, or if a slide is missing an image or url it needs. The error names the file and the slide.

## Presenting

| Address | What it is |
| --- | --- |
| `/<deck>/` | Full screen. Arrows, Space, click or swipe to move. F for full screen, B or W for a black or white screen, a number then Enter to jump. ? lists every key. |
| `/<deck>/?notes` | Speaker View: current and next slide, cue, notes and a pacing timer. **Open Presentation Window** opens a second window that follows it, for the projector. |
| `/<deck>/?practice` | Each slide with its cue and notes underneath. |
| `/<deck>/?short` | The short version, if the deck sets `short`. Flags combine: `?short&notes`. |
| `/<deck>/print/` | Every slide on its own page. **Save as PDF** opens the print dialog. Choose Save as PDF and turn on Background Graphics. **Include Notes** prints each slide on a letter page with its notes. |

Once a deck has been opened, it keeps working offline, so it'll run in a room with bad Wi-Fi.

## Moving Data

- `data/schedule.json` holds upcoming sessions. The `session` layout and the `qr` layout's `next` line read the next future session in the browser, so a deck never shows a date that has passed.
- `data/partners.json` lists the partner logos on the cover rail. Use white or knockout art only.

## Copy Rules

`npm run lint:copy` runs on every build and checks everything in `content/` and `data/`. It flags "TUL", a bare "Labs", exclamation points, emoji, "civic problems", "Sign up" and "Get started", and the banned words (course, class, student, lesson, module).

## Brand Rules the Engine Keeps

- Geologica only, set flush left, on 1920×1080 slides with 144px margins and an 8px baseline.
- The palette is ink, navy, teal, red, paper and white, from `src/styles/colors_and_type.css`. There's no gold.
- The cover gradient pools teal at the top right and keeps the bottom left ink, so the lockup always sits on ink or navy. Paper slides carry no logo.
- Red is reserved for the ask ("Join The Labs").

## Developing

```sh
nvm use            # Node 22.12+
npm install
npm run dev        # http://localhost:4321
npm run build      # copy lint, type check, build, link check
npm run preview    # serve dist/ (the offline cache only runs in a production build)
```

| What | Where |
| --- | --- |
| Decks | `content/decks/*.md` |
| Standalone decks | `public/<path>/` |
| Slide parsing and layout defaults | `src/lib/decks.ts` |
| Slide markup | `src/components/Slides.astro` |
| Presenter controller (keys, sync, timer) | `src/scripts/deck.ts` |
| Slide styles and layouts | `src/styles/deck.css` |
| Print view | `src/pages/[slug]/print.astro`, `src/styles/print.css` |
| Interface text | `content/site/ui.en.json` |

Every internal link goes through `u()` in `src/lib/url.ts`, so the site also works under a sub-path if `BASE_PATH` is set.

## History

This repo started as the Ambassador Guide and then grew into the whole-site rework. That work is kept unchanged on the `archive/site-rework` branch.

## License

All rights reserved. See `LICENSE`.
