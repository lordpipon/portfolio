/** The song on lordpipon's radio café right now, or null when unavailable. */
export async function GET() {
  let song: { title: string; artist: string } | null = null;
  try {
    const response = await fetch("https://radio.lordpipon.com/api/station", {
      next: { revalidate: 15 },
      signal: AbortSignal.timeout(4000),
    });
    const station = response.ok ? await response.json() : null;
    if (station?.current?.title && !station.paused)
      song = {
        title: String(station.current.title),
        artist: String(station.current.artist ?? ""),
      };
  } catch {
    // The card simply leaves the line out.
  }
  return Response.json(song, {
    headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30" },
  });
}
