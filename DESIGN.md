# Design

**Idea:** deep navy, white paper and one clear blue. The landing page shows the product itself: a phone, the quote that lifts off it, a stamp and the invoice copy.

## Colour (`app/assets/tailwind/application.css`)

| Token | Use |
|---|---|
| `ink` | Text, main buttons, the dark summary panel |
| `ink-soft` | Secondary text |
| `paper` / `surface` / `line` | Panels, the page behind them, rules |
| `accent` / `accent-soft` | The brand blue. The one button that moves a job on, the current tab, link underlines |
| `duplicate` | Invoices, like the yellow copy on a paper pad |
| `stamp` | Overdue, declined, errors and the accepted stamp |
| `paid` | Paid, only |

`ink` is also the landing page's background. Blue text on navy fails contrast, so text there is white.

## Type

- **Bricolage Grotesque**, heavy and tight: headings and large amounts.
- **IBM Plex Sans**: everything you read. Figures are equal width so columns line up.

## Parts

- Buttons: `.btn-accent` for the step that moves a job on (one per screen), `.btn-primary`, `.btn-quiet`, `.btn-danger`.
- `.panel` holds forms and lists. `.sheet` is a document: square corners and a tear-off edge.
- `.row` is one record in a list. On wide screens invoices line up as a table.
- `.tag-*` shows a status in words, never by colour alone.
- `.notice` confirms or warns. `.callout` asks for the next step.
- `.app-nav` is a tab bar on phones and a sidebar from 1024px.
- Icons are [Lucide](https://lucide.dev) (ISC licence), inlined by the `icon` helper. Words always sit beside them.

## Motion and 3D

3D appears on the landing page and when a customer accepts. Working screens stay flat and quick. With reduced motion, still pictures replace it.

On the landing page, text never scrolls across the 3D:

- **Wide screens** (at least 21:20): text in a left column, the 3D on the right.
- **Narrow screens:** each card stays in one slot at the bottom and changes with the scroll. The scene measures the text and fits itself into the space left.
