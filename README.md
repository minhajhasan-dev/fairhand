# Fairhand

Quotes and invoices for tradespeople. A concept project, not a real business or client. In progress.

## Stack

Ruby 3.4, Rails 8.1, Tailwind CSS. PostgreSQL.

## Run it

```sh
bin/setup
bin/rails test
```

## Decisions

- Money is held as whole pence or cents, and tax rates as basis points. Floats cannot hold money exactly.
- Tax is rounded once per rate, not once per line. See `app/models/quote_totals.rb`.
