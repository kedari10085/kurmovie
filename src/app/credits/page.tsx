import type { Metadata } from "next";
import licensesData from "@/data/third-party-licenses.json";

export const metadata: Metadata = {
  title: "Data & Open-Source Credits",
  description: "Attributions for TMDB, JustWatch, YouTube API Services, Google Fonts, Lucide Icons, and open-source software.",
};

export default function CreditsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 text-sm text-[var(--km-text-muted)] sm:px-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--km-text)]">Data Sources &amp; Open-Source Credits</h1>
        <p className="mt-2">
          KurMovie acknowledges all film metadata partners and open-source libraries used in building this platform.
        </p>
      </div>

      <section className="space-y-3 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5">
        <h2 className="text-lg font-bold text-[var(--km-text)]">Film Metadata, Streaming &amp; Trailers</h2>
        <ul className="list-disc space-y-2 pl-5 text-xs">
          <li><strong>TMDB:</strong> This product uses the TMDB API but is not endorsed or certified by TMDB. Posters are loaded unaltered via TMDB image CDN strictly for film identification alongside reviews.</li>
          <li><strong>Apple iTunes Search API (Fallback):</strong> When TMDB artwork is temporarily unavailable, fallback promotional movie artwork is provided courtesy of iTunes alongside a direct link to the Apple TV / iTunes Store listing.</li>
          <li><strong>JustWatch:</strong> Streaming availability &ldquo;Where to Watch&rdquo; records are credited to JustWatch via TMDB watch/providers data.</li>
          <li><strong>YouTube:</strong> Official trailers are embedded exclusively through the official YouTube embedded player in accordance with YouTube API Services terms.</li>
          <li><strong>Fonts &amp; Icons:</strong> Display &amp; UI typography via Google Fonts (Cormorant Garamond, Plus Jakarta Sans); icons via Lucide Icons (ISC licence).</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--km-text)]">
          Open-Source Packages ({licensesData.packages.length})
        </h2>
        <p className="text-xs text-[var(--km-text-subtle)]">
          Auto-generated from project dependencies ({licensesData.generated_at.slice(0, 10)}).
        </p>
        <div className="overflow-x-auto rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--km-border)] bg-[var(--km-bg-elevated)] text-[var(--km-text)]">
              <tr>
                <th className="px-4 py-2.5">Package</th>
                <th className="px-4 py-2.5">Version</th>
                <th className="px-4 py-2.5">License</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--km-border)]">
              {licensesData.packages.map((pkg) => (
                <tr key={pkg.name}>
                  <td className="px-4 py-2 font-medium text-[var(--km-text)]">{pkg.name}</td>
                  <td className="px-4 py-2">{pkg.version}</td>
                  <td className="px-4 py-2">{pkg.license}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
