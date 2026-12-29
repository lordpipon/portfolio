import { currentSong } from "@/lib/live";

/** The song on lordpipon's radio café right now, or null when unavailable. */
export async function GET() {
  return Response.json(await currentSong(), {
    headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30" },
  });
}
