from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import Settings
from app.database import create_db_engine, create_session_factory
from app.models import Album, Track

ALBUM = {
    "title": "A Long Hot Summer",
    "artist": "Masta Ace",
    "release_year": 2004,
    "description": (
        "Masta Ace's third solo album, released in 2004, follows an underground rapper "
        "through a long, hot summer in Brooklyn."
    ),
}

TRACKS = [
    {
        "slug": "beautiful",
        "title": "Beautiful",
        "position": 8,
        "duration_seconds": 264,
    }
]


def seed(session: Session) -> None:
    """Insert or update the canonical catalogue data. Safe to run repeatedly."""
    album = session.scalar(
        select(Album).where(
            Album.title == ALBUM["title"],
            Album.artist == ALBUM["artist"],
            Album.release_year == ALBUM["release_year"],
        )
    )
    if album is None:
        album = Album(
            title=ALBUM["title"],
            artist=ALBUM["artist"],
            release_year=ALBUM["release_year"],
            description=ALBUM["description"],
        )
        session.add(album)
    else:
        album.description = ALBUM["description"]
    session.flush()

    for track_data in TRACKS:
        track = session.scalar(select(Track).where(Track.slug == track_data["slug"]))
        if track is None:
            session.add(Track(album=album, **track_data))
            continue

        track.album = album
        track.title = track_data["title"]
        track.position = track_data["position"]
        track.duration_seconds = track_data["duration_seconds"]

    session.commit()


def main() -> None:
    settings = Settings()
    engine = create_db_engine(settings.database_url)
    try:
        with create_session_factory(engine)() as session:
            seed(session)
    finally:
        engine.dispose()
    print("Seeded the album and track catalogue.")


if __name__ == "__main__":
    main()
