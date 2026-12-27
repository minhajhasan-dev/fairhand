# Fairhand: case study (draft)

A concept project, not client work.

## The problem

A small trade business often writes quotes in the evening, on paper or in a word processor. The customer replies by text, and the invoice gets typed again from scratch.

## What I built

A quote written on a phone, sent as a link, accepted with a name, and turned into an invoice without retyping. It works like the duplicate quote pad tradespeople already know: a white quote, and a yellow copy that is the invoice. The landing page shows that in 3D, with a quote lifting off a phone, being stamped and turning into an invoice.

## One hard decision

An accepted quote must not change. Hiding the edit button is not enough, so the rule is in the database itself: triggers reject any change to an answered quote or its lines. The customer's form also carries a version number, so nobody can accept something that was edited while they were reading it.

## What is provisional

- There is no sign-in. Each visitor gets a temporary demo business.
- Tax is rounded once per rate. An accountant should confirm that for each country before real use.
- The app sends no email. The owner shares the link from their phone.
- It is not deployed yet.
