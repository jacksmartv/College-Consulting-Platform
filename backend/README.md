# Backend

A REST API written in Rust using [Rocket](https://rocket.rs/), backed by MongoDB. Serves JSON over HTTP and generates an OpenAPI schema (`/openapi.json`) plus a Swagger UI at `/docs`.

## Requirements

- Rust (see `Cargo.toml` for the toolchain used in CI) and `cargo`
- A running MongoDB instance
- (Optional) [`cargo-watch`](https://crates.io/crates/cargo-watch) for auto-reload during development

## Environment variables

Copy `.env.example` to `.env` (or export these in your shell / Docker Compose) before running:

| Variable | Purpose |
|---|---|
| `MONGO_URI` | Full MongoDB connection string, e.g. `mongodb://root:password@mongo:27017/admin?retryWrites=true&w=majority` |
| `MONGO_DB_NAME` | Database name to use (defaults to `app_data` if unset) |
| `JWT_SECRET` | Secret used to sign/verify auth JWTs. Generate one with `openssl rand -base64 64` |
| `ROCKET_SECRET_KEY` | Rocket's private cookie signing key. Generate one with `openssl rand -base64 64` |
| `VIMEO_ACCESS_TOKEN` | Personal access token for the Vimeo API (used by the video-portfolio routes) |

None of these have working fallback defaults baked into the code — the app panics on startup with a clear message if a required one is missing.

## Running

```bash
cargo run                 # run once
cargo watch -x run        # rerun on file changes
```

Or via the root `Makefile`:

```bash
make be-run        # cargo run
make be-watch      # cargo watch -x run
make be-d-build    # build the Docker image
make be-d-run      # build + run the Docker image
```

## Project structure

```
src/
  main.rs            Rocket setup, route mounting, catchers
  config/db.rs        MongoDB connection + collection handles
  routes/             One module per resource (colleges, high_schools, meetings, ...)
  models/             Domain structs (serde + JSON Schema derives for OpenAPI)
  dto/                 Request/response DTOs distinct from stored models
  utils/               JWT, auth guards, file handling, response helpers
```

## Testing

```bash
cargo test
cargo clippy -- -D warnings
cargo fmt --all -- --check
```

These are the same checks CI runs (see `.github/workflows/ci.yml`).

## Notes

- For authenticated routes, test with Postman or Insomnia rather than the Swagger UI — Swagger's JS client doesn't send cookies correctly ([known issue](https://github.com/swagger-api/swagger-js/issues/1163)).
