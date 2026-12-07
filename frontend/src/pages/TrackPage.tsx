import { Link, useParams } from "react-router-dom";

import { ApiError, type Track } from "../api";
import { formatDuration } from "../format";
import { useApiResource } from "../useApiResource";

function TrackPage() {
  const { slug = "" } = useParams();
  const track = useApiResource<Track>(`/api/v1/tracks/${encodeURIComponent(slug)}`);

  if (track.status === "loading") {
    return (
      <section className="page" aria-busy="true">
        <p className="status-message" role="status">
          Loading the track…
        </p>
      </section>
    );
  }

  if (track.status === "error") {
    const notFound = track.error instanceof ApiError && track.error.status === 404;

    if (notFound) {
      return (
        <section className="page">
          <p className="eyebrow">404</p>
          <h1 className="page-title">Track not found</h1>
          <p className="lede">
            We couldn’t find that track in this album. It may not be part of the catalogue yet.
          </p>
          <Link className="back-link" to="/">
            ← Back to album
          </Link>
        </section>
      );
    }

    return (
      <section className="page">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="page-title">Couldn’t load this track</h1>
        <p className="lede">
          The track data is unavailable right now. Check that the API is running and try again.
        </p>
        <button className="button" type="button" onClick={track.retry}>
          Try again
        </button>
        <Link className="back-link" to="/">
          ← Back to album
        </Link>
      </section>
    );
  }

  const { data } = track;

  return (
    <section className="page">
      <Link className="back-link" to="/">
        ← Back to album
      </Link>

      <article className="track-detail">
        <p className="eyebrow">Track {String(data.position).padStart(2, "0")}</p>
        <h1 className="page-title">{data.title}</h1>

        <dl className="facts">
          <div>
            <dt>Original album position</dt>
            <dd>{data.position}</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{formatDuration(data.duration_seconds)}</dd>
          </div>
        </dl>
      </article>
    </section>
  );
}

export default TrackPage;
