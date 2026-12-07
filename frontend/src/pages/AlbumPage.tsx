import { Link } from "react-router-dom";

import type { Album } from "../api";
import { formatDuration } from "../format";
import { useApiResource } from "../useApiResource";

function AlbumPage() {
  const album = useApiResource<Album>("/api/v1/album");

  if (album.status === "loading") {
    return (
      <section className="page" aria-busy="true">
        <p className="status-message" role="status">
          Loading the album…
        </p>
      </section>
    );
  }

  if (album.status === "error") {
    return (
      <section className="page">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="page-title">Couldn’t load the album</h1>
        <p className="lede">
          The album data is unavailable right now. Check that the API is running and try again.
        </p>
        <button className="button" type="button" onClick={album.retry}>
          Try again
        </button>
      </section>
    );
  }

  const { data } = album;

  return (
    <article>
      <header className="hero">
        <p className="eyebrow">
          {data.artist} · {data.release_year}
        </p>
        <h1 className="hero-title">{data.title}</h1>
        <p className="lede">{data.description}</p>
      </header>

      <section className="tracks" aria-labelledby="tracks-heading">
        <div className="section-heading">
          <p className="eyebrow">Catalogue</p>
          <h2 id="tracks-heading">Tracks</h2>
        </div>

        <ul className="track-list">
          {data.tracks.map((track) => (
            <li key={track.slug}>
              <Link className="track-card" to={`/tracks/${track.slug}`}>
                <span className="track-position" aria-hidden="true">
                  {String(track.position).padStart(2, "0")}
                </span>
                <span className="track-title">{track.title}</span>
                <span className="track-meta">{formatDuration(track.duration_seconds)}</span>
                <span className="track-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="catalogue-note">
          This first release features one track from the album. More will follow.
        </p>
      </section>
    </article>
  );
}

export default AlbumPage;
