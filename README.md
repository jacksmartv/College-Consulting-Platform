# College Consulting Platform

A full-stack, containerized web application built to demonstrate a production-style stack: a **Rust (Rocket)** REST API backed by **MongoDB**, and a **React (Remix)** frontend styled with **Tailwind CSS**. It implements a realistic multi-tenant admissions-consulting portal — students, staff, and admins collaborating over colleges, high schools, practice tests, meetings, files, and more.

This repository started as client work and has been genericized into a standalone template: all client data, credentials, and business-specific content have been removed or replaced with placeholders. It's meant to be read, run locally, and used as a reference for how the pieces fit together — not deployed as-is against real infrastructure.

## Stack

**Backend** ([backend/](backend/))
- Rust, [Rocket](https://rocket.rs/) web framework, OpenAPI docs via `rocket_okapi` + Swagger UI
- MongoDB via the official `mongodb` driver
- JWT-based auth, bcrypt password hashing
- File uploads (GridFS-style), Vimeo API integration for hosted video

**Frontend** ([frontend/](frontend/))
- React + [Remix](https://remix.run/)
- Tailwind CSS
- TanStack Table, Fuse.js (fuzzy search), Playwright (E2E tests)
- AWS S3 for file storage

**Infra**
- Docker Compose for local dev and multi-stage builds (dev/stage/prod)
- Caddy as a reverse proxy / TLS terminator in production
- GitHub Actions for CI (fmt, clippy, tests, Playwright) and Docker Hub publishing

## Features demonstrated

- Role-based views (admin/staff vs. student), each with its own navigation and permissions
- CRUD across a real, non-trivial domain model: colleges, high schools, summer programs, competitions, practice tests, FAQs, announcements, meetings, calendar events
- File uploads to S3 and a GridFS-backed document store, with per-user document requests (editing requests, "apps guide")
- Public, unauthenticated "embed" routes meant to be iframed into an external marketing site
- Third-party API integration (Vimeo) proxied through the backend so API credentials never reach the client
- OpenAPI schema generation + Swagger UI served directly from the Rust backend

## Running locally

Requires Docker and Docker Compose.

1. Copy the example env files and fill in your own values (see each file for what's required):
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```
2. Start everything:
   ```bash
   make dev-build
   ```
3. Visit `http://localhost:3000` for the app, and `http://localhost:8000/docs` for the API's Swagger UI.

See [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md) for service-specific setup, environment variables, and scripts.

## Project layout

```
backend/     Rust/Rocket API (see backend/README.md)
frontend/    React/Remix app (see frontend/README.md)
docker-compose*.yaml   Local, staging, and production compose files
Caddyfile, staging.Caddyfile   Reverse proxy config for deployed environments
Makefile     Shortcuts for common dev/build/deploy commands
```

## Notes on this being a portfolio template

- No real credentials, API keys, or customer data are included anywhere in this repo. Every secret is read from environment variables (see the `.env.example` files).
- The domain model (college admissions consulting) is kept intact since it's a good showcase of relational data modeling, role-based access, and file handling — but all program names, contact emails, and third-party resource IDs are placeholders.
- The deployment files (Caddyfile, `docker-compose.*.aws.yaml`) describe a real deployment shape (Caddy + Docker Compose on a single host) but point at placeholder domains — treat them as a reference, not a ready-to-use deploy target.
