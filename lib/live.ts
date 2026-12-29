import { github } from "@/lib/content";

export type Push = { name: string; note: string; at: string; href: string };
export type Song = { title: string; artist: string };

const inTime = (ms: number) => AbortSignal.timeout(ms);

/** The repository pushed to most recently, leaving out this website. */
export async function latestPush(): Promise<Push | null> {
  try {
    const response = await fetch(
      "https://api.github.com/users/lordpipon/repos?sort=pushed&per_page=8",
      { next: { revalidate: 900 }, signal: inTime(5000) },
    );
    if (!response.ok) throw new Error(String(response.status));
    const repos: {
      name: string;
      description: string | null;
      pushed_at: string;
      html_url: string;
      fork: boolean;
      archived: boolean;
    }[] = await response.json();
    const repo = repos.find((r) => !r.fork && !r.archived && r.name !== "portfolio");
    if (repo)
      return {
        name: repo.name,
        note: repo.description ?? "",
        at: repo.pushed_at,
        href: repo.html_url,
      };
  } catch {
    // The feed below has no hourly limit, so it covers for the API.
  }
  try {
    const response = await fetch(`${github}.atom`, {
      next: { revalidate: 900 },
      signal: inTime(5000),
    });
    if (!response.ok) return null;
    for (const entry of (await response.text()).split("<entry>").slice(1)) {
      const name = entry.match(/<title[^>]*>lordpipon pushed ([\w.-]+)</)?.[1];
      const at = entry.match(/<published>([^<]+)</)?.[1];
      if (!name || !at || name === "portfolio") continue;
      return {
        name,
        note: "",
        at: new Date(at.replace(" UTC", "Z").replace(" ", "T")).toISOString(),
        href: `${github}/${name}`,
      };
    }
  } catch {
    // The card falls back to a plain link.
  }
  return null;
}

/** The song on the radio right now. */
export async function currentSong(): Promise<Song | null> {
  try {
    const response = await fetch("https://radio.lordpipon.com/api/station", {
      next: { revalidate: 15 },
      signal: inTime(4000),
    });
    const station = response.ok ? await response.json() : null;
    if (!station?.current?.title || station.paused) return null;
    return {
      title: String(station.current.title),
      artist: String(station.current.artist ?? ""),
    };
  } catch {
    return null;
  }
}
