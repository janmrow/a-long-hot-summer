from pydantic import BaseModel, ConfigDict, Field


class TrackSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    slug: str
    title: str
    position: int = Field(ge=1)
    duration_seconds: int | None = Field(default=None, ge=1)


class TrackRead(TrackSummary):
    pass


class AlbumRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    title: str
    artist: str
    release_year: int
    description: str
    tracks: list[TrackSummary]
