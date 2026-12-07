from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import delete, func, select

from app.models import Album, Track
from app.seed import seed


def test_album_returns_the_seeded_catalogue(client: TestClient) -> None:
    response = client.get("/api/v1/album")

    assert response.status_code == 200
    assert response.json() == {
        "title": "A Long Hot Summer",
        "artist": "Masta Ace",
        "release_year": 2004,
        "description": (
            "Masta Ace's third solo album, released in 2004, follows an underground rapper "
            "through a long, hot summer in Brooklyn."
        ),
        "tracks": [
            {
                "slug": "beautiful",
                "title": "Beautiful",
                "position": 8,
                "duration_seconds": 264,
            }
        ],
    }


def test_track_returns_verified_metadata(client: TestClient) -> None:
    response = client.get("/api/v1/tracks/beautiful")

    assert response.status_code == 200
    assert response.json() == {
        "slug": "beautiful",
        "title": "Beautiful",
        "position": 8,
        "duration_seconds": 264,
    }


def test_unknown_track_returns_404(client: TestClient) -> None:
    response = client.get("/api/v1/tracks/not-a-real-track")

    assert response.status_code == 404
    assert response.json() == {"detail": "Track not found"}


def test_album_returns_404_when_database_is_empty(app: FastAPI, client: TestClient) -> None:
    with app.state.session_factory() as session:
        session.execute(delete(Track))
        session.execute(delete(Album))
        session.commit()

    response = client.get("/api/v1/album")

    assert response.status_code == 404
    assert response.json() == {"detail": "Album not found"}


def test_write_methods_are_not_exposed(client: TestClient) -> None:
    assert client.post("/api/v1/album").status_code == 405
    assert client.put("/api/v1/tracks/beautiful").status_code == 405


def test_openapi_and_interactive_documentation_are_exposed(client: TestClient) -> None:
    openapi_response = client.get("/openapi.json")
    docs_response = client.get("/docs")

    assert openapi_response.status_code == 200
    assert "/api/v1/album" in openapi_response.json()["paths"]
    assert "/api/v1/tracks/{slug}" in openapi_response.json()["paths"]
    assert docs_response.status_code == 200
    assert "text/html" in docs_response.headers["content-type"]


def test_api_reflects_changes_written_to_the_database(app: FastAPI, client: TestClient) -> None:
    with app.state.session_factory() as session:
        album = session.scalar(select(Album))
        assert album is not None
        album.description = "Updated directly in the integration test database."
        session.commit()

    response = client.get("/api/v1/album")

    assert response.status_code == 200
    assert response.json()["description"] == "Updated directly in the integration test database."


def test_seed_is_idempotent(app: FastAPI) -> None:
    with app.state.session_factory() as session:
        seed(session)
        seed(session)

    with app.state.session_factory() as session:
        album_count = session.scalar(select(func.count()).select_from(Album))
        track_count = session.scalar(select(func.count()).select_from(Track))
        track = session.scalar(select(Track))

    assert album_count == 1
    assert track_count == 1
    assert track is not None
    assert track.slug == "beautiful"
    assert track.position == 8
    assert track.duration_seconds == 264
