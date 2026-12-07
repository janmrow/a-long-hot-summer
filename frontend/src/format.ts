export function formatDuration(seconds: number | null): string {
  if (seconds === null) {
    return "Not verified";
  }

  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${remainder.toString().padStart(2, "0")}`;
}
