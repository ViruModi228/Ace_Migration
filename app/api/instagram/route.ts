import { NextResponse } from "next/server";
import { getInstagramFeed } from "@/lib/instagram";

export const revalidate = 3600;

// Returns only the fields the UI renders: no Meta `paging` object and no
// URLs other than public CDN media links and post permalinks.
export async function GET() {
  const { profile, items, fallback } = await getInstagramFeed();

  return NextResponse.json({
    fallback,
    profile: {
      username: profile.username,
      followers_count: profile.followers_count,
      media_count: profile.media_count,
      profile_picture_url: profile.profile_picture_url,
    },
    items: items.map((m) => ({
      id: m.id,
      caption: m.caption,
      media_type: m.media_type,
      media_url: m.media_url,
      thumbnail_url: m.thumbnail_url,
      permalink: m.permalink,
      timestamp: m.timestamp,
    })),
  });
}
