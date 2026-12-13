import { InstagramIcon } from "@/components/icons/social";
import { InstagramReels } from "@/components/instagram-reels";
import { getInstagramFeed } from "@/lib/instagram";
import { siteConfig } from "@/lib/site-config";

const compact = new Intl.NumberFormat("en-AU", { notation: "compact" });

export async function InstagramFeed() {
  const feed = await getInstagramFeed();

  // Never show placeholder reels to real visitors: if the token is missing or
  // Meta is down in production, the section simply doesn't render.
  if (feed.fallback && process.env.NODE_ENV === "production") return null;

  const { profile } = feed;
  const profileUrl = feed.fallback
    ? siteConfig.instagramUrl
    : `https://www.instagram.com/${profile.username}/`;

  return (
    <section id="instagram" className="relative py-24 bg-background overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 size-[36rem] rounded-full bg-gold/10 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold/30 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl text-center lg:text-left mx-auto lg:mx-0">
            <span className="inline-flex items-center gap-2 text-sm font-medium tracking-wide uppercase text-gold-ink">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-gold" />
              </span>
              Fresh updates daily
            </span>
            <h2 className="mt-2 font-heading text-3xl md:text-4xl font-semibold text-foreground">
              Visa updates, <span className="text-gold">in under a minute</span>
            </h2>
            <p className="mt-3 text-muted-foreground">
              Policy changes, document checklists and real client wins — straight
              from our registered migration agents.
            </p>
            {feed.fallback && (
              <p className="mt-3 text-xs text-muted-foreground/70">
                Dev only: showing placeholder reels — set INSTAGRAM_ACCESS_TOKEN
                to load the live account (see README).
              </p>
            )}
          </div>

          {/* Profile card */}
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group mx-auto lg:mx-0 flex w-full max-w-sm items-center gap-4 rounded-2xl border border-border bg-card/80 p-4 backdrop-blur transition hover:border-gold/60"
          >
            <span className="relative shrink-0 rounded-full bg-linear-to-tr from-gold via-gold-ink to-gold/40 p-[2px]">
              <span className="flex size-14 items-center justify-center overflow-hidden rounded-full bg-background">
                {profile.profile_picture_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.profile_picture_url}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <InstagramIcon className="size-6 text-gold-ink" />
                )}
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-foreground">
                @{profile.username}
              </span>
              <span className="mt-0.5 flex gap-3 text-xs text-muted-foreground">
                {typeof profile.followers_count === "number" && (
                  <span>
                    <strong className="font-semibold text-foreground">
                      {compact.format(profile.followers_count)}
                    </strong>{" "}
                    followers
                  </span>
                )}
                {typeof profile.media_count === "number" && (
                  <span>
                    <strong className="font-semibold text-foreground">
                      {compact.format(profile.media_count)}
                    </strong>{" "}
                    posts
                  </span>
                )}
                {profile.followers_count === undefined &&
                  profile.media_count === undefined && <span>{siteConfig.name}</span>}
              </span>
            </span>
            <span className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-gold px-3.5 py-2 text-sm font-semibold text-gold-foreground transition group-hover:brightness-110">
              <InstagramIcon className="size-4" />
              Follow
            </span>
          </a>
        </div>

        <InstagramReels items={feed.items} />
      </div>
    </section>
  );
}
