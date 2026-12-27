# Fairhand

Quotes and invoices for tradespeople. A plumber writes a quote on a phone, the customer accepts it from a link, and it becomes an invoice.

**This is a concept project.** The businesses and people in it are made up. It is not live yet.

<img src="docs/screenshots/mobile-accepted.png" alt="A quote stamped as accepted, with the yellow invoice copy under it" width="320">

## What it does

- A landing page that tells the story in 3D: a quote written on a phone lifts off as paper, a stamp lands, and a yellow copy peels away as the invoice.
- An overview of what is owed, overdue and waiting.
- Customers, quotes with line items, and totals that update as you type.
- A public page for each sent quote, where the customer accepts or declines with no account.
- An invoice raised the moment a quote is accepted, shown as due, overdue or paid.
- PDF quotes and invoices.
- Currency, timezone, tax name and rates, payment days and 12 or 24 hour time set per business.
- No sign-up: each visitor gets a private demo business, deleted after 7 days without use.

Left out on purpose: taking payments, bank connections, full accounting and sending email.

## Stack

Ruby 3.4.13, Rails 8.1, PostgreSQL, Hotwire, Tailwind CSS, Three.js, Prawn for PDFs.

## Run it

Needs Ruby 3.4.13, PostgreSQL 17 and Google Chrome. With Homebrew:

```sh
export PATH="$(brew --prefix postgresql@17)/bin:$PATH"
bin/setup   # installs gems, prepares the database, starts the server
bin/ci      # everything GitHub checks: style, security scans, tests
```

`bin/setup` also turns on a pre-push hook that runs `bin/ci`, so a failing change is stopped before it reaches GitHub.

## Decisions

- **Money is whole pence or cents**, and tax rates are basis points. Floats cannot hold money exactly. Tax is rounded once per rate, not once per line. See `app/models/quote_totals.rb`.
- **An answered quote cannot change.** The model refuses, and database triggers refuse too. A change means a new quote.
- **The customer accepts what they saw.** The form carries the quote's version. If the owner edited it meanwhile, the customer is asked to read it again.
- **Two taps make one invoice.** Accepting locks the quote row, and a unique index allows one invoice per quote.
- **No account for the demo.** A signed cookie points at the visitor's own business. A real product would need sign-in.
- **3D that stays out of the way.** Still pictures show first and the scene loads after the page. With reduced motion it is never downloaded. All models are built in code (`app/javascript/scene`).
- **No job worker.** Old demos are removed when new ones start, so the app runs as one small process.

## Changing the 3D

- `tools/three/build.sh` rebuilds the trimmed Three.js file after adding an import to `tools/three/entry.js`.
- `tools/render-stills.mjs` renders the still pictures again after the scene changes.

## Deploying

See [docs/deploy.md](docs/deploy.md).

## Credits

- [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), SIL Open Font License, via Fontsource.
- [IBM Plex Sans](https://github.com/IBM/plex), SIL Open Font License.
- [Lucide](https://lucide.dev) icons, ISC licence.
- [Three.js](https://threejs.org), MIT licence.
- The icon, 3D models, still pictures, social image and screenshots are made for this project.
- The phone is drawn in code to look like an iPhone 18 Pro Max, using the proportions on [Apple's spec page](https://www.apple.com/iphone-18-pro/specs/). It carries no Apple logo. iPhone is a trademark of Apple Inc., which has no part in this project.
