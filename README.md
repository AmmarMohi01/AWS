# AWS URL Shortener — Cloud Engineering Lab

A Node.js and PostgreSQL URL shortener with an AWS deployment learning path. The repository contains an Express API, PostgreSQL queries and Jest/Supertest tests.

## Architecture

```mermaid
flowchart LR
  Client --> API[Express API]
  API --> DB[(PostgreSQL)]
```

The proposed AWS deployment places an Application Load Balancer and reverse proxy in front of application instances backed by Amazon RDS. Deployment steps are documented in [INSTRUCTIONS.md](INSTRUCTIONS.md). Cloud resources have not been independently verified.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | / | Health check |
| POST | /shorten | Create a shortened URL |
| GET | /go/:path | Redirect to the original URL |

## Local setup
Install Node.js and PostgreSQL, then run:
```bash
npm ci
```
Create a database named `url_shortener` and initialize its table:
```sql
CREATE TABLE urls (
  id SERIAL PRIMARY KEY,
  short_path TEXT UNIQUE NOT NULL,
  original_url TEXT NOT NULL
);
```
Configure DB_USER, DB_HOST, DB_NAME, DB_PASSWORD and DB_PORT in an untracked .env file. Start the service with `npm run dev`. Use `npm test` for the existing test suite.

## Engineering roadmap
- Require validated HTTP/HTTPS URLs and add abuse controls.
- Replace default database credentials and configure certificate-verified TLS for cloud connections.
- Add structured logging, health checks and CI validation.
- Document least-privilege IAM, private database networking and rollback procedures.
- Implement infrastructure-as-code and deployment workflows before claiming continuous deployment.

## Status
Application source and tests are present. AWS hosting, autoscaling, CI/CD and production readiness have not been verified in this documentation revision.

## Attribution
The deployment instructions reference the upstream learning repository https://github.com/jamezmca/aws-full-course. Preserve original attribution and check applicable licensing before redistribution.
