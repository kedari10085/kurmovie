import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ProfileClient } from "@/components/movies/ProfileClient";
import { getMemberLists, getTasteProfile } from "@/lib/catalog-service";
import { getHydratedMovies } from "@/lib/tmdb-hydrate";
import { DEVICE_COOKIE_NAME, TASTE_COOKIE_NAME } from "@/lib/constants";
import type { TasteProfile } from "@/types/kurmovie";

export const metadata: Metadata = {
  title: "My Lists & Taste Profile",
  description: "Manage your Watchlist, Watched films, Favourites, and personal KurMovie taste settings.",
};

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const movies = await getHydratedMovies();
  const cookieStore = await cookies();
  const deviceId = cookieStore.get(DEVICE_COOKIE_NAME)?.value || "";
  const memberLists = deviceId
    ? getMemberLists(deviceId)
    : { watchlist: [], watched: [], favourites: [] };

  let taste: TasteProfile | null = null;
  const rawTaste = cookieStore.get(TASTE_COOKIE_NAME)?.value;
  if (rawTaste) {
    try {
      taste = JSON.parse(rawTaste) as TasteProfile;
    } catch {
      taste = null;
    }
  } else if (deviceId) {
    taste = getTasteProfile(deviceId);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--km-text)]">My Lists &amp; Taste Profile</h1>
        <p className="mt-1 text-sm text-[var(--km-text-muted)]">
          Organise your Watchlist, Watched films, and Favourites, or update your &ldquo;For You&rdquo; preferences.
        </p>
      </div>
      <ProfileClient movies={movies} memberLists={memberLists} initialTaste={taste} />
    </div>
  );
}
