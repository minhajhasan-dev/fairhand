# Fairhand

Concept project. Quotes and invoices for tradespeople. The shared rules are in `../PRODUCT.md`.

## Users

- A sole trader or small firm (plumber, electrician, decorator) writing a quote on a phone, often on site.
- Their customer, who opens a link, reads the quote and accepts it. No account.

## Demo moment

A plumber builds a quote on a phone, the customer accepts it from a link, and it becomes an invoice.

## Version 1

Customers, quotes with line items, public accept page, PDF invoice, paid and overdue status.

## Rules that must hold

- Money is stored as whole minor units, never floats.
- An accepted quote cannot be changed. A change means a new quote.
- Currency, timezone, tax name and rates, and phone format are set per business.

## Left out

Bank connections, full accounting, taking payments.
