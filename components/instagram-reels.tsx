"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { motion, useReducedMotion } from "framer-motion";
import { Dialog as DialogPrimitive } from "radix-ui";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Film,
  GalleryHorizontal,
  ImageIcon,
  Heart,
  MessageCircle,
  Play,
  X,
} from "lucide-react";
import { InstagramIcon } from "@/components/icons/social";
import { cn } from "@/lib/utils";
import type { InstagramMedia } from "@/lib/instagram";

const compact = new Intl.NumberFormat("en-AU", { notation: "compact" });

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("en-AU", { numeric: "auto" });
  if (diff < 3600) return rtf.format(-Math.max(1, Math.round(diff / 60)), "minute");
  if (diff < 86_400) return rtf.format(-Math.round(diff / 3600), "hour");
  if (diff < 604_800) return rtf.format(-Math.round(diff / 86_400), "day");
  return new Date(iso).toLocaleDateString("en-AU", { day: "numeric", month: "short" });
}

const isNew = (iso: string) => Date.now() - new Date(iso).getTime() < 48 * 3600 * 1000;
const isVideo = (m: InstagramMedia) => m.media_type === "VIDEO";
const posterOf = (m: InstagramMedia) => m.thumbnail_url ?? m.media_url;

/** First line of the caption, without trailing hashtag soup. */
function headline(caption?: string) {
  if (!caption) return "";
  // Skip blank lines and a stray leading "Caption" label left in some posts.
  const first =
    caption
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l && !/^caption:?$/i.test(l)) ?? "";
  return first.replace(/(\s#[\w]+)+\s*$/, "").trim();
}

function Stats({ item, className }: { item: InstagramMedia; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 text-xs", className)}>
      {typeof item.like_count === "number" && (
        <span className="inline-flex items-center gap-1">
          <Heart className="size-3.5" aria-hidden="true" />
          <span className="sr-only">Likes:</span>
          {compact.format(item.like_count)}
        </span>
      )}
      {typeof item.comments_count === "number" && (
        <span className="inline-flex items-center gap-1">
          <MessageCircle className="size-3.5" aria-hidden="true" />
          <span className="sr-only">Comments:</span>
          {compact.format(item.comments_count)}
        </span>
      )}
      <span className="ml-auto" suppressHydrationWarning>
        {timeAgo(item.timestamp)}
      </span>
    </div>
  );
}

function ReelCard({
  item,
  onOpen,
  index,
}: {
  item: InstagramMedia;
  onOpen: () => void;
  index: number;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [previewing, setPreviewing] = useState(false);
  const reduceMotion = useReducedMotion();
  const canPreview = isVideo(item) && !!item.media_url && !reduceMotion;
  const title = headline(item.caption);

  const startPreview = (e: React.PointerEvent) => {
    if (!canPreview || e.pointerType !== "mouse") return;
    setPreviewing(true);
  };
  const stopPreview = () => {
    setPreviewing(false);
    videoRef.current?.pause();
  };

  useEffect(() => {
    if (previewing) videoRef.current?.play().catch(() => {});
  }, [previewing]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: Math.min(index, 4) * 0.08 }}
      className="h-full"
    >
      <button
        type="button"
        onClick={onOpen}
        onPointerEnter={startPreview}
        onPointerLeave={stopPreview}
        aria-label={`${isVideo(item) ? "Play reel" : "Open post"}: ${title || "ACE Migration on Instagram"}`}
        className="group relative block w-full rounded-2xl p-px text-left bg-linear-to-b from-border to-border hover:from-gold/70 hover:via-gold/20 hover:to-border transition-colors duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="relative aspect-9/16 overflow-hidden rounded-[calc(1rem-1px)] bg-muted">
          {posterOf(item) &&
            (isVideo(item) ? (
              // Instagram CDN hosts vary per post, so next/image isn't practical here.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={posterOf(item)}
                alt=""
                loading="lazy"
                className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            ) : (
              // Photo posts are square/4:5: show the whole image over a blurred
              // copy of itself instead of cropping it into the 9:16 frame.
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={posterOf(item)}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="absolute inset-0 size-full scale-125 object-cover blur-2xl brightness-50"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={posterOf(item)}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 size-full object-contain transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </>
            ))}

          {previewing && (
            <video
              ref={videoRef}
              src={item.media_url}
              muted
              loop
              playsInline
              preload="auto"
              className="absolute inset-0 size-full object-cover animate-in fade-in duration-500"
            />
          )}

          {/* Legibility gradients */}
          <div className="absolute inset-x-0 top-0 h-20 bg-linear-to-b from-black/60 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/90 via-black/50 to-transparent" />

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 backdrop-blur-md px-2.5 py-1 text-[11px] font-medium text-white ring-1 ring-white/10">
              {isVideo(item) ? (
                <Film className="size-3" aria-hidden="true" />
              ) : item.media_type === "CAROUSEL_ALBUM" ? (
                <GalleryHorizontal className="size-3" aria-hidden="true" />
              ) : (
                <ImageIcon className="size-3" aria-hidden="true" />
              )}
              {isVideo(item) ? "Reel" : item.media_type === "CAROUSEL_ALBUM" ? "Carousel" : "Post"}
            </span>
            {isNew(item.timestamp) && (
              <span
                suppressHydrationWarning
                className="rounded-full bg-gold px-2.5 py-1 text-[11px] font-semibold text-gold-foreground shadow-[0_0_16px_-2px_var(--gold)]"
              >
                New
              </span>
            )}
          </div>

          {isVideo(item) && (
            <span
              aria-hidden="true"
              className={cn(
                "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex size-14 items-center justify-center rounded-full bg-white/15 backdrop-blur-md ring-1 ring-white/30 transition-all duration-300 group-hover:scale-110 group-hover:bg-gold group-hover:ring-gold",
                previewing && "opacity-0 scale-75"
              )}
            >
              <Play className="size-5 translate-x-0.5 fill-white text-white group-hover:fill-gold-foreground group-hover:text-gold-foreground" />
            </span>
          )}

          <div className="absolute inset-x-0 bottom-0 p-4 text-white">
            {title && (
              <p className="line-clamp-2 text-sm font-semibold leading-snug">{title}</p>
            )}
            <Stats item={item} className="mt-2.5 text-white/75" />
          </div>
        </div>
      </button>
    </motion.div>
  );
}

function ReelLightbox({
  items,
  index,
  onIndexChange,
  onClose,
}: {
  items: InstagramMedia[];
  index: number | null;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}) {
  const open = index !== null;
  const item = open ? items[index] : null;
  const hasPrev = open && index > 0;
  const hasNext = open && index < items.length - 1;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && hasPrev) onIndexChange(index - 1);
      if (e.key === "ArrowRight" && hasNext) onIndexChange(index + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, hasPrev, hasNext, onIndexChange]);

  const navBtn =
    "flex size-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 backdrop-blur-md transition hover:bg-gold hover:text-gold-foreground disabled:pointer-events-none disabled:opacity-0";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          {item && (
            <div className="flex w-full max-w-4xl items-center justify-center gap-3 md:gap-5">
              <button
                type="button"
                aria-label="Previous"
                disabled={!hasPrev}
                onClick={() => onIndexChange(index! - 1)}
                className={cn(navBtn, "hidden sm:flex shrink-0")}
              >
                <ChevronLeft className="size-5" />
              </button>

              <div className="flex w-full max-w-[min(26rem,calc((100dvh-3rem)*9/16))] md:max-w-none md:w-auto flex-col md:flex-row overflow-hidden rounded-2xl bg-card ring-1 ring-gold/25 shadow-2xl shadow-black/60">
                <div className="relative aspect-9/16 w-full md:w-auto md:h-[min(85dvh,46rem)] bg-black">
                  {isVideo(item) && item.media_url ? (
                    <video
                      key={item.id}
                      src={item.media_url}
                      poster={posterOf(item)}
                      autoPlay
                      controls
                      playsInline
                      loop
                      className="absolute inset-0 size-full object-contain"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={item.id}
                      src={posterOf(item)}
                      alt={headline(item.caption) || "ACE Migration Instagram post"}
                      className="absolute inset-0 size-full object-contain"
                    />
                  )}
                </div>

                {/* Details panel — below on mobile (compact), beside on desktop */}
                <div className="flex flex-col gap-4 p-4 md:p-6 md:w-80 md:max-h-[min(85dvh,46rem)]">
                  <div className="flex items-center gap-2">
                    <InstagramIcon className="size-4 text-gold-ink" />
                    <DialogPrimitive.Title className="text-sm font-semibold text-foreground">
                      ACE Migration
                    </DialogPrimitive.Title>
                    <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                      {index! + 1} / {items.length}
                    </span>
                  </div>
                  {item.caption && (
                    <p className="hidden md:block flex-1 overflow-y-auto whitespace-pre-line text-sm leading-relaxed text-muted-foreground pr-1">
                      {item.caption}
                    </p>
                  )}
                  <Stats item={item} className="text-muted-foreground" />
                  <a
                    href={item.permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-gold-foreground transition hover:brightness-110"
                  >
                    Watch on Instagram
                    <ArrowUpRight className="size-4" />
                  </a>
                  {/* Mobile prev/next */}
                  <div className="flex sm:hidden items-center justify-between">
                    <button type="button" aria-label="Previous" disabled={!hasPrev} onClick={() => onIndexChange(index! - 1)} className={navBtn}>
                      <ChevronLeft className="size-5" />
                    </button>
                    <button type="button" aria-label="Next" disabled={!hasNext} onClick={() => onIndexChange(index! + 1)} className={navBtn}>
                      <ChevronRight className="size-5" />
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                aria-label="Next"
                disabled={!hasNext}
                onClick={() => onIndexChange(index! + 1)}
                className={cn(navBtn, "hidden sm:flex shrink-0")}
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          )}

          <DialogPrimitive.Close
            aria-label="Close"
            className="absolute top-3 right-3 sm:top-5 sm:right-5 flex size-10 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 backdrop-blur-md transition hover:bg-white/20"
          >
            <X className="size-5" />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export function InstagramReels({ items }: { items: InstagramMedia[] }) {
  const [emblaRef, embla] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: true,
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [progress, setProgress] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const sync = useCallback(() => {
    if (!embla) return;
    setCanPrev(embla.canScrollPrev());
    setCanNext(embla.canScrollNext());
    setProgress(Math.max(0, Math.min(1, embla.scrollProgress())));
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    const frame = requestAnimationFrame(sync);
    embla.on("select", sync).on("reInit", sync).on("scroll", sync);
    return () => {
      cancelAnimationFrame(frame);
      embla.off("select", sync).off("reInit", sync).off("scroll", sync);
    };
  }, [embla, sync]);

  const arrow =
    "flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-gold hover:bg-gold hover:text-gold-foreground disabled:opacity-35 disabled:pointer-events-none";

  return (
    <div>
      <div className="relative">
        <div ref={emblaRef} className="overflow-hidden">
          <div className="-ml-4 flex touch-pan-y">
            {items.map((item, i) => (
              <div
                key={item.id}
                className="min-w-0 shrink-0 grow-0 basis-[68%] pl-4 sm:basis-[42%] md:basis-[31%] lg:basis-[23%] xl:basis-[19.5%]"
              >
                <ReelCard item={item} index={i} onOpen={() => setOpenIndex(i)} />
              </div>
            ))}
          </div>
        </div>
        {/* Right-edge fade hints that the row scrolls */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 right-0 w-16 bg-linear-to-l from-background to-transparent transition-opacity",
            canNext ? "opacity-100" : "opacity-0"
          )}
        />
      </div>

      <div className="mt-8 flex items-center gap-6">
        <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-border">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-gold transition-[width] duration-150"
            style={{ width: `${Math.max(12, progress * 100)}%` }}
          />
        </div>
        <div className="flex gap-2">
          <button type="button" aria-label="Scroll left" disabled={!canPrev} onClick={() => embla?.scrollPrev()} className={arrow}>
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" aria-label="Scroll right" disabled={!canNext} onClick={() => embla?.scrollNext()} className={arrow}>
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      <ReelLightbox
        items={items}
        index={openIndex}
        onIndexChange={setOpenIndex}
        onClose={() => setOpenIndex(null)}
      />
    </div>
  );
}
