import { siteConfig } from "@/lib/site-config";

// Data layer for the homepage Instagram section (reels + posts).
//
// Uses the Instagram API with Unified (Facebook) Login on graph.facebook.com,
// authenticated with a never-expiring system-user token. Env vars:
//   INSTAGRAM_ACCESS_TOKEN  system-user token (EA…)
//   INSTAGRAM_USER_ID       Instagram account ID; if unset it's looked up via
//                           /me/assigned_instagram_accounts
// See README.md → "Instagram feed setup".
// Responses are cached for REVALIDATE_SECONDS via Next's fetch cache, so the
// page picks up each day's new reel without hitting Meta on every request.

export type InstagramMedia = {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_product_type?: "REELS" | "FEED" | "STORY" | "AD";
  media_url?: string; // can be missing if a post contains copyrighted audio
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
  like_count?: number;
  comments_count?: number;
};

export type InstagramProfile = {
  username: string;
  profile_picture_url?: string;
  followers_count?: number;
  media_count?: number;
};

export type InstagramFeed = {
  profile: InstagramProfile;
  items: InstagramMedia[];
  /** True when showing placeholder content instead of the live account. */
  fallback: boolean;
};

const API = "https://graph.facebook.com";
const REVALIDATE_SECONDS = 3600;
const FETCH_LIMIT = 25;

const MEDIA_FIELDS =
  "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";

const PROFILE_FIELDS = "username,followers_count,media_count,profile_picture_url";

const fallbackHandle = siteConfig.instagramHandle.replace(/^@/, "");

// PLACEHOLDER reels — only rendered in development (production hides the
// section instead) so the layout can be worked on before a token is set.
const FALLBACK_ITEMS: InstagramMedia[] = [
  ["1523240795612-9a054b0db644", "Student visa checklist: 5 documents you can't skip 🎓"],
  ["1521737604893-d14cc237f11d", "Skilled migration points test — explained in 60 seconds"],
  ["1517245386807-bb43f82c33c4", "Partner visa evidence: what case officers actually look for"],
  ["1522202176988-66273c2fd55f", "Subclass 485 changes this year — here's what's new"],
  ["1600880292203-757bb62b4baf", "Employer sponsorship myths, busted ✅"],
  ["1531482615713-2afd69097998", "Visa refused? Your options for a merits review"],
  ["1454165804606-c3d57bc86b40", "Citizenship test tips from our Melbourne team 🇦🇺"],
].map(([photo, caption], i) => ({
  id: `placeholder-${i}`,
  caption,
  media_type: "VIDEO",
  media_product_type: "REELS",
  thumbnail_url: `https://images.unsplash.com/photo-${photo}?q=80&w=600&h=1067&auto=format&fit=crop`,
  permalink: siteConfig.instagramUrl,
  timestamp: new Date(Date.now() - i * 86_400_000).toISOString(),
  like_count: 180 - i * 17,
  comments_count: 24 - i * 3,
}));

function fallbackFeed(): InstagramFeed {
  return {
    profile: { username: fallbackHandle },
    items: FALLBACK_ITEMS,
    fallback: true,
  };
}

async function graphGet<T>(path: string, token: string): Promise<T> {
  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`${API}${path}${sep}access_token=${encodeURIComponent(token)}`, {
    next: { revalidate: REVALIDATE_SECONDS, tags: ["instagram"] },
  });
  if (!res.ok) {
    // Meta returns a JSON error body; surface its message (never the token).
    const body = await res.text().catch(() => "");
    throw new Error(`Instagram API ${res.status} on ${path.split("?")[0]}: ${body.slice(0, 300)}`);
  }
  return res.json() as Promise<T>;
}

/** Reels and posts together, newest first, exactly as they appear on Instagram. */
function pickItems(all: InstagramMedia[]): InstagramMedia[] {
  return all
    .filter((m) => m.media_url || m.thumbnail_url)
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
}

/** INSTAGRAM_USER_ID if set, otherwise the first account assigned to the system user. */
async function resolveUserId(token: string): Promise<string> {
  const fromEnv = process.env.INSTAGRAM_USER_ID?.trim();
  if (fromEnv) return fromEnv;

  const res = await graphGet<{ data?: { id: string }[] }>(
    "/me/assigned_instagram_accounts",
    token
  );
  const id = res.data?.[0]?.id;
  if (!id) throw new Error("No Instagram account is assigned to this system user");
  return id;
}

export async function getInstagramFeed(): Promise<InstagramFeed> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return fallbackFeed();

  try {
    const userId = await resolveUserId(token);
    const [media, profile] = await Promise.all([
      graphGet<{ data?: InstagramMedia[] }>(
        `/${userId}/media?fields=${MEDIA_FIELDS}&limit=${FETCH_LIMIT}`,
        token
      ),
      // Profile is a nice-to-have: don't fail the whole section without it.
      graphGet<InstagramProfile>(`/${userId}?fields=${PROFILE_FIELDS}`, token).catch(
        (error) => {
          console.error("Instagram profile fetch failed:", error);
          return { username: fallbackHandle } as InstagramProfile;
        }
      ),
    ]);

    const items = pickItems(media.data ?? []);
    if (items.length === 0) return fallbackFeed();

    return { profile, items, fallback: false };
  } catch (error) {
    console.error("Failed to fetch Instagram feed:", error);
    return fallbackFeed();
  }
}
