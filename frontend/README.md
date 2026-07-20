# Frontend

A [Remix](https://remix.run/) + React application styled with Tailwind CSS. Talks to the [backend](../backend/) REST API and to AWS S3 directly for file uploads.

## Requirements

- Node.js >= 14 (CI runs on 16/17; local dev has been used with 19)
- [pnpm](https://pnpm.io/) (the Dockerfiles and Makefile use pnpm; `npm`/CI also work)

## Environment variables

Copy `.env.example` to `.env` (or provide these however your deploy target expects — see `docker-compose.yaml` at the repo root) before running:

| Variable | Purpose |
|---|---|
| `STORAGE_ACCESS_KEY_S3` | AWS access key ID for the S3 bucket used for file uploads |
| `STORAGE_SECRET_S3` | AWS secret access key |
| `STORAGE_BUCKET_S3` | S3 bucket name |
| `STORAGE_REGION_S3` | AWS region for the bucket (defaults to `us-west-2` if unset) |

These are consumed server-side only (`app/utils/s3.server.ts`) and are never bundled into client-side JS.

## Running

```bash
pnpm install
pnpm dev      # start the Remix dev server
pnpm build    # production build
pnpm start    # serve the production build
```

Or via the root `Makefile`:

```bash
make fe-deps       # pnpm install
make fe-run        # pnpm start
make fe-build      # pnpm build
make fe-d-build    # build the Docker image
make fe-d-run      # run the Docker image
```

## Testing

```bash
pnpm lint         # eslint
pnpm typecheck    # tsc --noEmit
pnpm test         # Playwright end-to-end tests
```

## Project structure

```
app/
  routes/         Remix file-based routes (admin/staff views, "students-view" role-scoped views, public "embed" views)
  components/     Shared UI, organized loosely as atoms/molecules/organisms
  hooks/          Custom React hooks
  utils/          API clients, S3 upload handling, formatting helpers (.server.ts files never ship to the client)
  types/          Shared TypeScript types
public/           Static assets served as-is
```

## Notes

- Routes under `routes/students-view/` are role-scoped duplicates of the top-level admin/staff routes, filtered to what a student should see.
- Routes under `routes/_app.embed.*` are intentionally unauthenticated — they're designed to be embedded via `<iframe>` on an external marketing site (see `app/utils/others.ts`'s `copyEmbedLink`).
