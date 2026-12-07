from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Album, Track


def fetch_album(session: Session) -> Album | None:
    statement = select(Album).options(selectinload(Album.tracks)).order_by(Album.id)
    return session.scalars(statement).first()


def fetch_track_by_slug(session: Session, slug: str) -> Track | None:
    return session.scalar(select(Track).where(Track.slug == slug))
