UV ?= uv
NPM ?= npm

.PHONY: help setup backend-install frontend-install e2e-install db-migrate db-seed db-init db-reset backend-dev frontend-dev dev test test-backend test-e2e lint backend-lint backend-format-check frontend-lint typecheck build check format compose-up compose-down compose-reset

help:
	@printf '%s\n' \
		'M01 - Walking Skeleton' \
		'' \
		'Setup:' \
		'  make setup            Install locked backend, frontend and E2E dependencies' \
		'' \
		'Database:' \
		'  make db-init          Apply migrations and seed the local SQLite database' \
		'  make db-migrate       Apply pending Alembic migrations' \
		'  make db-seed          Insert or update the canonical seed data' \
		'  make db-reset         Delete the local database and recreate it (destructive)' \
		'' \
		'Development:' \
		'  make dev              Start backend and frontend together' \
		'  make backend-dev      Start the backend on http://localhost:8000' \
		'  make frontend-dev     Start the frontend on http://localhost:5173' \
		'' \
		'Testing and checks:' \
		'  make test             Run backend and Playwright tests' \
		'  make test-backend     Run isolated backend integration tests' \
		'  make test-e2e         Run Playwright against the real stack' \
		'  make lint             Run backend and frontend linters' \
		'  make format           Format backend code with Ruff' \
		'  make typecheck        Type-check frontend and E2E TypeScript' \
		'  make build            Build the frontend for production' \
		'  make check            Run every non-Docker quality gate used by CI' \
		'' \
		'Docker Compose:' \
		'  make compose-up       Build and start the application with Compose' \
		'  make compose-down     Stop Compose services' \
		'  make compose-reset    Stop Compose services and delete the database volume'

setup: backend-install frontend-install e2e-install

backend-install:
	cd backend && $(UV) sync --locked

frontend-install:
	cd frontend && $(NPM) ci

e2e-install:
	cd e2e && $(NPM) ci
	cd e2e && npx playwright install chromium

db-migrate:
	cd backend && $(UV) run alembic upgrade head

db-seed:
	cd backend && $(UV) run python -m app.seed

db-init: db-migrate db-seed

db-reset:
	cd backend && $(UV) run python -m app.reset_db
	$(MAKE) db-init

backend-dev:
	cd backend && $(UV) run uvicorn app.main:app --reload --port 8000

frontend-dev:
	cd frontend && $(NPM) run dev

dev: db-init
	@echo "Starting backend on :8000 and frontend on :5173. Press Ctrl+C to stop both."
	@set -e; \
	(cd backend && $(UV) run uvicorn app.main:app --reload --port 8000) & backend_pid=$$!; \
	(cd frontend && $(NPM) run dev) & frontend_pid=$$!; \
	trap 'kill $$backend_pid $$frontend_pid 2>/dev/null || true' INT TERM EXIT; \
	wait

test: test-backend test-e2e

test-backend:
	cd backend && $(UV) run pytest

test-e2e:
	cd e2e && $(NPM) test

lint: backend-lint frontend-lint

backend-lint:
	cd backend && $(UV) run ruff check .

backend-format-check:
	cd backend && $(UV) run ruff format --check .

format:
	cd backend && $(UV) run ruff format .

frontend-lint:
	cd frontend && $(NPM) run lint

typecheck:
	cd frontend && $(NPM) run typecheck
	cd e2e && $(NPM) run typecheck

build:
	cd frontend && $(NPM) run build

check: backend-lint backend-format-check test-backend frontend-lint typecheck build test-e2e

compose-up:
	docker compose up --build

compose-down:
	docker compose down

compose-reset:
	docker compose down -v
