export interface TrackSummary {
  slug: string;
  title: string;
  position: number;
  duration_seconds: number | null;
}

export interface Album {
  title: string;
  artist: string;
  release_year: number;
  description: string;
  tracks: TrackSummary[];
}

export type Track = TrackSummary;

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, {
    signal,
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    let message = `The API returned HTTP ${response.status}.`;
    try {
      const body: unknown = await response.json();
      if (
        typeof body === "object" &&
        body !== null &&
        "detail" in body &&
        typeof body.detail === "string"
      ) {
        message = body.detail;
      }
    } catch {
      // Keep the generic status message when the error body is not JSON.
    }
    throw new ApiError(response.status, message);
  }

  return (await response.json()) as T;
}
