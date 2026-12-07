from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import AlbumRead, TrackRead
from app.services import fetch_album, fetch_track_by_slug

router = APIRouter(prefix="/api/v1", tags=["catalogue"])

DatabaseSession = Annotated[Session, Depends(get_db)]


@router.get(
    "/album",
    response_model=AlbumRead,
    summary="Get the album and its available tracks",
    responses={status.HTTP_404_NOT_FOUND: {"description": "The album has not been seeded"}},
)
def read_album(session: DatabaseSession) -> AlbumRead:
    album = fetch_album(session)
    if album is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Album not found")
    return AlbumRead.model_validate(album)


@router.get(
    "/tracks/{slug}",
    response_model=TrackRead,
    summary="Get one track by its URL slug",
    responses={status.HTTP_404_NOT_FOUND: {"description": "No track exists with this slug"}},
)
def read_track(slug: str, session: DatabaseSession) -> TrackRead:
    track = fetch_track_by_slug(session, slug)
    if track is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Track not found")
    return TrackRead.model_validate(track)
