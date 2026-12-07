from pathlib import Path

import pytest

from app.config import Settings
from app.reset_db import DEFAULT_DATABASE_URL, reset_database


def test_reset_removes_the_default_database(tmp_path: Path) -> None:
    database_path = tmp_path / "albums.sqlite3"
    database_path.touch()

    reset_database(Settings(database_url=DEFAULT_DATABASE_URL), database_path)

    assert not database_path.exists()


def test_reset_refuses_a_custom_database_url(tmp_path: Path) -> None:
    database_path = tmp_path / "custom.sqlite3"
    database_path.touch()
    custom_url = "postgresql://user:secret@db.example/app"

    with pytest.raises(SystemExit, match="Refusing to reset a custom database") as exc_info:
        reset_database(Settings(database_url=custom_url), database_path)

    assert "secret" not in str(exc_info.value)
    assert database_path.exists()
