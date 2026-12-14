# AWS URL Shortener — Cloud Engineering Lab

An Express and PostgreSQL URL-shortening application, adapted from an attributed AWS course. The lab illustrates REST API design, persistent storage and a possible EC2/RDS/ALB deployment.

## Architecture

```mermaid
flowchart LR
 Client --> API[Express API]
 API --> DB[(PostgreSQL)]
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | / | Liveness |
| GET | /ready | Database readiness |
| POST | /shorten | Create a short path |
| GET | /go/:path | Redirect |

## Local setup

Install Node.js 22 and PostgreSQL. Run `npm ci`. Copy `.env.example` to `.env` and supply your own database credentials. Initialize a dedicated database:

```sql
CREATE TABLE urls (
  id SERIAL PRIMARY KEY,
  short_path TEXT UNIQUE NOT NULL,
  original_url TEXT NOT NULL
);
```

Run `npm run dev`. Example:

```bash
curl -X POST http://localhost:3000/shorten -H 'Content-Type: application/json' -d '{"originalUrl":"https://example.com"}'
```

## Maintenance improvements (December 2026)

- HTTP/HTTPS input validation, including validation of previously stored redirect destinations.
- Atomic conflict-safe inserts and bounded collision retries.
- Separate liveness and readiness endpoints, generic storage failure responses.
- Environment-based credentials, optional certificate-verified PostgreSQL TLS.
- Mocked storage tests that never drop real tables, plus a CI workflow.
- Optional explicit CORS origin.

Run `npm test -- --runInBand`. Tests mock PostgreSQL; real database integration and AWS infrastructure must be validated separately. Check GitHub Actions for actual CI results.

## Cloud learning and limitations

See [INSTRUCTIONS.md](INSTRUCTIONS.md) for the original learning path. Review all commands and configurations before using them; do not deploy with sample credentials. This is not a production URL shortener: authentication, abuse reporting, rate limits, monitoring, infrastructure-as-code and live deployment verification remain future work. Use only a controlled local environment until these are addressed.

## Attribution

Original course: https://github.com/jamezmca/aws-full-course. The December 2026 maintenance revision is separate from the original learning exercise. No claim of independent authorship of upstream code or verified AWS production deployment is made.
