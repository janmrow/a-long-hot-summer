from pathlib import Path

from app.config import Settings

DEFAULT_DATABASE_URL = "sqlite:///./albums.sqlite3"
BACKEND_DIR = Path(__file__).resolve().parents[1]


def reset_database(settings: Settings, database_path: Path) -> None:
    """Delete the default local database, refusing custom configurations."""
    if settings.database_url != DEFAULT_DATABASE_URL:
        raise SystemExit(
            "Refusing to reset a custom database. Unset DATABASE_URL to reset the local database."
        )
    database_path.unlink(missing_ok=True)


def main() -> None:
    reset_database(Settings(), BACKEND_DIR / "albums.sqlite3")


if __name__ == "__main__":
    main()
