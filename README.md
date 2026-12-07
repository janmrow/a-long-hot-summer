# A Long Hot Summer

An unofficial, open-source fan project about Masta Ace's 2004 album *A Long Hot Summer*.

This is not an official release and is not affiliated with Masta Ace or the album's rights
holders. The project does not include or redistribute album artwork, audio recordings, lyrics or
copied editorial content.

## About the project

The long-term vision is an interactive album companion: a modern digital version of liner notes
for exploring the album, its tracks, people, samples and stories. The first milestone deliberately
builds only the foundation needed for that work: one album page, one real track page and a complete
vertical slice from the browser to a relational database.

The project is also a practical learning environment. It focuses on backend and REST API design,
relational databases and integration testing, modern frontend development, software quality
engineering, agent-assisted development, and maintainability and reproducibility.

## What works today

- An album page showing the album title, artist, release year and a short factual introduction.
- A **Beautiful** track page showing its original album position, verified duration and a link back
  to the album.
- Stable human-readable track URLs such as `/tracks/beautiful`; direct navigation and browser refresh
  work.
- Loading states, recoverable API error states and a friendly not-found state for unknown tracks.
- A responsive interface for desktop and mobile screen sizes.
- Album and track metadata served by the API from SQLite rather than hardcoded in the frontend.
- Interactive API documentation at `/docs` and `/redoc`, with the OpenAPI document at
  `/openapi.json`.
- Isolated backend integration tests and browser tests that exercise the real stack.

Only this first album and track slice is implemented. The full tracklist, Polish translations,
artists, sample relationships, search, accounts, external music APIs and administration are not
part of this milestone.

## Technology stack

| Area | Technology |
| --- | --- |
| Backend | Python 3.12, FastAPI, Pydantic, SQLAlchemy 2, Alembic, Uvicorn |
| Database | SQLite |
| Frontend | React 19, TypeScript (strict), Vite, React Router |
| Backend tooling | uv, Ruff, pytest |
| Frontend tooling | npm, ESLint |
| End-to-end tests | Playwright with TypeScript |
| Local packaging | Docker Compose |
| CI | GitHub Actions |

## Architecture

```text
Browser
  |
  |  React + React Router
  v
/api/v1/*  (same-origin requests)
  |
  |  Vite proxy locally and in E2E; Nginx proxy in Compose
  v
FastAPI
  |
  |  synchronous SQLAlchemy sessions
  v
SQLite  <- Alembic migrations + deterministic seed
```

The backend keeps HTTP routes, query logic and persistence separate without adding extra
architectural layers. The frontend uses a small typed API client, React Router and local loading
state; there is no global state library or generated API client.

## Repository layout

```text
backend/              FastAPI app, SQLAlchemy models, Alembic migration, seed and tests
frontend/             React application, Vite configuration and ESLint setup
e2e/                  Playwright configuration, E2E database setup and browser tests
.github/workflows/    GitHub Actions CI workflow
compose.yaml          Local Docker Compose stack
Makefile              Common development commands
```

## Prerequisites

- Python 3.12 (uv can install and manage it)
- uv, tested with 0.12.15
- Node.js 24 and npm
- GNU Make
- Docker with Compose v2 only if you want to use the Compose workflow

The commands below assume a Linux or macOS shell.

## Setup

Install all locked dependencies and the Chromium browser used by Playwright:

```bash
make setup
```

The equivalent manual steps are `uv sync --locked` in `backend/`, `npm ci` in `frontend/` and
`npm ci` plus `npx playwright install chromium` in `e2e/`.

On Linux, the Chromium download can succeed while required system libraries are still missing. If
Playwright reports that the browser cannot start, install them with:

```bash
cd e2e && npx playwright install --with-deps chromium
```

This may require `sudo`. macOS does not need this step.

## Initialise the database

Create the local SQLite database, apply the initial Alembic migration and load the canonical seed
data:

```bash
make db-init
```

The database is `backend/albums.sqlite3`. The seed is idempotent: running `make db-seed` again
updates the canonical values instead of creating duplicate records. To recreate the local database
from scratch:

```bash
make db-reset
```

This deletes the local database and is intentionally destructive. It only manages the default
`backend/albums.sqlite3`; when `DATABASE_URL` is overridden, `make db-reset` refuses to delete
anything so that a custom database cannot be removed by accident.

## Run the application locally

Start the API and frontend together:

```bash
make dev
```

Press `Ctrl+C` to stop both processes. Alternatively, run `make backend-dev` and `make frontend-dev`
in two terminals. `make dev` first applies pending migrations and seeds the canonical data, so it
behaves like running `make db-init` before starting the servers.

- Frontend: <http://localhost:5173>
- Track page: <http://localhost:5173/tracks/beautiful>
- API: <http://localhost:8000/api/v1/album>
- Swagger UI: <http://localhost:8000/docs>
- ReDoc: <http://localhost:8000/redoc>
- OpenAPI JSON: <http://localhost:8000/openapi.json>

The frontend always calls `/api/v1/*`. In local development, Vite proxies those requests to the
backend. This keeps browser requests same-origin and allows direct SPA URLs to work.

### Configuration

The defaults work without configuration. Optional overrides:

| Variable | Used by | Default |
| --- | --- | --- |
| `DATABASE_URL` | Backend and Alembic | `sqlite:///./albums.sqlite3` |
| `VITE_API_PROXY_TARGET` | Vite development and preview servers | `http://127.0.0.1:8000` |

The backend also reads a local `backend/.env` file through Pydantic settings when one exists.
Environment files are ignored by Git.

## Run with Docker Compose

```bash
make compose-up
```

- Application: <http://localhost:8080>
- API and documentation: <http://localhost:8000/docs>

The frontend is built and served by Nginx, which proxies `/api/` to the backend. The backend runs
Alembic and the seed on startup and stores SQLite data in the `backend-data` volume. Stop the stack
with `make compose-down`. `make compose-reset` stops the stack and deletes the data volume; run
`make compose-up` again to start from an empty database.

Docker is optional; the local workflow above does not require it.

## Tests

### Backend integration tests

```bash
make test-backend
```

Each test gets an isolated temporary SQLite database. The suite runs the real Alembic migration and
the same seed function used by the application, then exercises FastAPI through an HTTP test client.
Persistence is not mocked and the development database is never used.

The tests cover successful album and track responses, exact response structure and values, unknown
tracks, empty-database behaviour, unsupported methods, API documentation and direct
database-to-API integration.

### End-to-end tests

```bash
make test-e2e
```

The Playwright command first recreates the isolated E2E database at `e2e/.tmp/e2e.sqlite3`, applies
migrations and seed, and builds the frontend. Playwright then starts a real backend on port 8001 and
the built frontend through Vite preview on port 4173. The happy path therefore exercises the built
frontend, actual backend, real migrations and isolated SQLite data.

The browser tests cover the album page, navigation to the track, direct navigation and refresh,
unknown tracks returning HTTP 404 with a friendly page, a recoverable API failure, and a mobile
viewport. Tests use role-based selectors rather than CSS implementation details. Traces, screenshots
and videos are retained on failure.

Run both suites:

```bash
make test
```

## Quality checks and CI

```bash
make lint           # Ruff lint for backend, ESLint for frontend
make format         # Format backend code with Ruff
make typecheck      # TypeScript type checking for frontend and E2E
make build          # Frontend production build
make check          # All non-Docker gates used by CI, including both test suites
```

GitHub Actions runs on every pull request and on pushes to `main`:

1. **Backend**: locked uv install, Ruff lint, Ruff format check and pytest.
2. **Frontend**: locked npm install, ESLint, TypeScript type check and production build.
3. **Docker images**: validates the Compose file and builds both container images.
4. **End-to-end**: installs all locked dependencies and Playwright Chromium, type-checks the E2E
   sources, recreates the isolated E2E database, builds the frontend and runs Playwright. Diagnostic
   artifacts are uploaded when the job fails.

No coverage or mutation-score thresholds are enforced at this stage.

## API

### `GET /api/v1/album`

Returns the album metadata and the available tracks:

```json
{
  "title": "A Long Hot Summer",
  "artist": "Masta Ace",
  "release_year": 2004,
  "description": "Masta Ace's third solo album, released in 2004, follows an underground rapper through a long, hot summer in Brooklyn.",
  "tracks": [
    {
      "slug": "beautiful",
      "title": "Beautiful",
      "position": 8,
      "duration_seconds": 264
    }
  ]
}
```

### `GET /api/v1/tracks/{slug}`

Returns one track. For example, `GET /api/v1/tracks/beautiful`:

```json
{
  "slug": "beautiful",
  "title": "Beautiful",
  "position": 8,
  "duration_seconds": 264
}
```

An unknown slug returns HTTP `404` with `{"detail": "Track not found"}`. Unsupported HTTP methods
return `405`. The generated OpenAPI schema is available at `/openapi.json`.

## Metadata sources

The album and track metadata are factual and intentionally minimal:

- *A Long Hot Summer* by Masta Ace was released on August 3, 2004 on M3. It is Masta Ace's third solo
  album.
- "Beautiful" is track 8 on the original album, with a duration of 4:24 (264 seconds).

Sources checked on 2026-12-07:

- Wikipedia, *A Long Hot Summer*:
  <https://en.wikipedia.org/wiki/A_Long_Hot_Summer>
- MusicBrainz, release *A Long Hot Summer*:
  <https://musicbrainz.org/release/92814d5c-6e0d-40d1-b1d3-55d50b569c13>

The short album description in the seed data is original project text based on those public facts.
No copyrighted artwork, audio, lyrics or editorial copy is bundled.

## License

The original project code is licensed under the [MIT License](LICENSE). Third-party factual metadata
and any third-party names or materials remain subject to their respective rights. The MIT license
does not grant rights to the album, its artwork, recordings, lyrics or other third-party content.
