# @mx/services

Single source of truth for what Maurinex sells.

## Rules

- **Never edit prices, deliverables or tier names to "improve" them.** These are the
  company's actual commitments. Changes require an owner decision.
- Presentation flags (`highlight`, `phoenix`) are hints for the UI, not business data.
  Keep them, but do not add new ones without a design reason.
- Copy is currently English-only. Tier names, descriptions and feature lists must
  move into the translation model (EN/FR/ES/HT) without changing meaning. Prices are
  language-neutral and must not be converted or reworded.

## Shape

`SERVICES` — array of 5 categories:

| id | title | tiers |
|---|---|---|
| `web` | Web & Identity | Brand Foundation ($80) · Web + Identity ($200) · Full Platform ($150/mo) |
| `video` | Video Editing | Starter Pack ($150–225) · Premium Pack ($2,400/mo) |
| `media-management` | MAURINEX MEDIA SETUP | Entry ($65/d) · Standard ($1,200/mo) · Advanced ($2.5k+/mo) |
| `stream` | Streaming Setup | Solo Stream ($50/d) · Full Broadcast ($75/d) |
| `tech` | Tech Support | Full System Checkup (from $50) |

Tier: `{ name, price, priceRange, desc, inheritLabel?, features[], highlight?, phoenix? }`

`PROJECTS` — 5 portfolio entries (MaurAIR, MaurTransfer, Victoria's Platform, MCCEE, MaurMarket).

`COMPANY` / `COMPANY_STATS` — contact details and the about-page figures.

## Known inconsistencies (do not "fix" silently)

- Home page states **3 years**; work page states **2 years**.
- Instagram link on the live site is `href="#"` — no profile URL exists.
- `Brand & Identity.jpeg` is imported in `services.js` but not referenced by any tier.
- Service tier copy is not translated yet.
