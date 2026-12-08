# @mx/brand

The protected Maurinex wordmark and its brand tokens.

**Do not redesign these files.** The wordmark is text styled by CSS gradients, not
an SVG or an image. Every rule in `wordmark.css` is load-bearing:

- `letter-spacing: 55px` + `padding-left: 55px` on `.metallic-wordmark`
- the two-layer gold gradient with `background-size: 250vw 100%` and
  `background-attachment: fixed` (the sweep is shared across the viewport)
- `@keyframes mx-ray` (6 s) — applies only to gold letters
- the crimson ramp is intentionally static (`Λ` and `I` never shimmer)
- the mobile overrides disable the animation and glow for performance

## Usage

```jsx
import { MetallicWordmark } from '@mx/brand';
import '@mx/brand/src/brand-tokens.css'; // only if the host app has no tokens
import '@mx/brand/src/wordmark.css';

<MetallicWordmark />          // hero (clamp 32→88px)
<MetallicWordmark size="nav" />     // 18px / 4px tracking
<MetallicWordmark size="footer" />  // 22px / 5px tracking
```

Sizes are **not** free-form. There are exactly three.

## Files

| File | Purpose |
|---|---|
| `src/MetallicWordmark.jsx` | the component (verbatim) |
| `src/wordmark.css` | base + gold + crimson + keyframes + nav/footer + mobile |
| `src/wordmark-service-card.css` | the Media Management card treatment; inert until `.svcCardTitleSplit` exists |
| `src/brand-tokens.css` | colors + font stacks required by the wordmark |

## Accessibility

The wordmark is `aria-hidden="true"`. The accessible name must come from the
parent: `<h1 aria-label="Maurinex">` on the hero, or the brand link's `alt` in the
navigation. Preserve that pattern.

## Font dependency

Josefin Sans 300/400/600 from Google Fonts must be loaded by the host document.
Without it the letterforms change — that is a wordmark regression, not a fallback.
