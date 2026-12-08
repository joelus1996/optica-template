const EMBED_BASE = "https://www.google.com/maps/embed?origin=mfe&pb=!1m2!2m1!1s";

const embedFromQuery = (query: string) => EMBED_BASE + encodeURIComponent(query.trim());

/**
 * Google blocks framing of normal Maps pages (/maps/place/..., ?q=...&output=embed),
 * so any Google Maps link is converted to an embeddable /maps/embed URL.
 */
export function toMapEmbedUrl(url: string | null | undefined, fallbackQuery?: string | null): string | null {
  if (url) {
    try {
      const u = new URL(url);
      if (u.pathname.startsWith("/maps/embed")) return url;

      const full = decodeURIComponent(u.pathname + u.search);
      const pin = full.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
      if (pin) return embedFromQuery(`${pin[1]},${pin[2]}`);

      const q = u.searchParams.get("q") || u.searchParams.get("query");
      if (q) return embedFromQuery(q);

      const at = u.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
      if (at) return embedFromQuery(`${at[1]},${at[2]}`);

      const place = u.pathname.match(/\/maps\/(?:place|search)\/([^/]+)/);
      if (place) return embedFromQuery(decodeURIComponent(place[1]).replace(/\+/g, " "));
    } catch {
      // Invalid URL: fall back to the address.
    }
  }
  return fallbackQuery ? embedFromQuery(fallbackQuery) : null;
}
