# Deploying to Koyeb with a Neon database

Not done yet. Check both pricing pages first: Koyeb's plans were changing in December 2026.

## 1. Database (Neon, free plan)

1. Create a project in the Frankfurt region, with PostgreSQL 17.
2. Copy the **direct** connection string, not the pooled one. It starts `postgresql://` and ends `?sslmode=require`.

## 2. App (Koyeb)

1. Create a Web Service from the GitHub repository, using the Dockerfile.
2. Choose the free instance, in Frankfurt.
3. Set the port to `80` and the health check to HTTP `/up`.
4. Add these as secrets:

| Name | Value |
|---|---|
| `DATABASE_URL` | the Neon connection string |
| `RAILS_MASTER_KEY` | the contents of `config/master.key` |

The container creates the tables on first start. The Docker image has not been built yet, so watch the first build.

## 3. Check

- Open the address on a real phone and accept a quote from the link.
- Run Lighthouse mobile on `/`.
- The first visit after an hour of quiet is slow, because the free instance sleeps.
