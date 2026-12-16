"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Dialog as DialogPrimitive } from "radix-ui";
import {
  ArrowRight,
  CalendarDays,
  Download,
  ExternalLink,
  FileText,
  X,
} from "lucide-react";
import { siteConfig } from "@/lib/site-config";

// Client FAQ on the 2027 Skilled Migration points test (public/docs/).
// All figures below are taken from that PDF. Update both together.
const PDF_URL = "/docs/points-test-2027-faq.pdf";
const COVER_URL = "/docs/points-test-2027-cover.jpg";
const PDF_TITLE = "New Skilled Migration Points Test 2027";

const highlights = [
  { value: "40", label: "Superior English", was: "was 20" },
  { value: "40", label: "Age 21 to 29", was: "was 30" },
  { value: "50", label: "Doctorate", was: "was 20" },
  { value: "50", label: "Priority skills", was: "new item" },
];

const keyDates = [
  { date: "16 Dec 2026", text: "First changes start" },
  { date: "Apr 2027", text: "EOI updates in SkillSelect" },
  { date: "1 Jul 2027", text: "New points table applies" },
];

/** Phones/tablets get the device's own PDF viewer, which beats an iframe there. */
const prefersNativeViewer = () =>
  window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

function PdfViewer({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const action =
    "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-3 sm:inset-6 lg:inset-x-[max(1.5rem,calc((100vw-72rem)/2))] z-50 flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-gold/25 shadow-2xl shadow-black/60 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0"
        >
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gold/15 text-gold-ink">
              <FileText className="size-4.5" />
            </span>
            <DialogPrimitive.Title className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
              {PDF_TITLE}
              <span className="hidden sm:inline font-normal text-muted-foreground"> · Client FAQ</span>
            </DialogPrimitive.Title>
            <a
              href={PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${action} hidden sm:inline-flex text-muted-foreground hover:text-foreground hover:bg-muted`}
            >
              <ExternalLink className="size-4" /> New tab
            </a>
            <a
              href={PDF_URL}
              download
              className={`${action} bg-gold text-gold-foreground hover:brightness-110`}
            >
              <Download className="size-4" />
              <span className="hidden sm:inline">Download</span>
            </a>
            <DialogPrimitive.Close
              aria-label="Close"
              className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <X className="size-5" />
            </DialogPrimitive.Close>
          </div>
          <iframe
            src={`${PDF_URL}#view=FitH`}
            title={PDF_TITLE}
            className="w-full flex-1 bg-white"
          />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export function PointsTestUpdate() {
  const [viewerOpen, setViewerOpen] = useState(false);

  // Links point at the PDF so it works without JS and on mobile; on desktop
  // we intercept and show it in the in-page viewer instead.
  const openPdf = (e: React.MouseEvent) => {
    if (prefersNativeViewer()) return;
    e.preventDefault();
    setViewerOpen(true);
  };

  return (
    <section id="points-test-2027" className="relative py-24 bg-background overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -left-40 size-[34rem] -translate-y-1/2 rounded-full bg-gold/10 blur-[140px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="rounded-3xl bg-linear-to-br from-gold/40 via-border to-border p-px shadow-2xl shadow-black/30"
        >
          <div className="relative overflow-hidden rounded-[calc(1.5rem-1px)] bg-card">
            {/* Subtle navy wash + grid texture for depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-linear-to-br from-primary/40 via-transparent to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:linear-gradient(var(--foreground)_1px,transparent_1px),linear-gradient(90deg,var(--foreground)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
            />

            <div className="relative grid gap-12 p-6 sm:p-10 lg:grid-cols-12 lg:gap-10 lg:p-14">
              {/* Copy */}
              <div className="lg:col-span-7 flex flex-col">
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-gold-ink">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold opacity-75" />
                    <span className="relative inline-flex size-2 rounded-full bg-gold" />
                  </span>
                  Client update · 15 December 2026
                </span>

                <h2 className="mt-5 font-heading text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-foreground">
                  New Skilled Migration{" "}
                  <span className="text-gold">Points Test 2027</span>
                </h2>

                <p className="mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground">
                  The points test for Subclass 189, 190 and 491 visas is being
                  replaced. The new table applies to applications made on or after{" "}
                  <strong className="font-semibold text-foreground">1 July 2027</strong>,
                  and some changes already apply from 16 December 2026.
                </p>

                {/* Points highlights */}
                <dl className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {highlights.map((h, i) => (
                    <motion.div
                      key={h.label}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: 0.15 + i * 0.07 }}
                      className="rounded-xl border border-border bg-background/60 p-4"
                    >
                      <dt className="sr-only">{h.label}</dt>
                      <dd className="font-heading text-3xl font-semibold text-gold tabular-nums">
                        {h.value}
                        <span className="ml-1 text-sm font-medium text-gold-ink/80">pts</span>
                      </dd>
                      <dd className="mt-1 text-sm font-medium text-foreground">{h.label}</dd>
                      <dd className="text-xs text-muted-foreground">{h.was}</dd>
                    </motion.div>
                  ))}
                </dl>

                {/* Key dates */}
                <ol className="mt-8 grid gap-4 sm:grid-cols-3 sm:gap-0">
                  {keyDates.map((d, i) => (
                    <li key={d.date} className="relative flex gap-3 sm:block sm:pr-4">
                      <span className="flex items-center sm:mb-3">
                        <span
                          className={`relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full ring-4 ring-card ${
                            i === keyDates.length - 1
                              ? "bg-gold text-gold-foreground"
                              : "bg-muted text-gold-ink border border-gold/40"
                          }`}
                        >
                          <CalendarDays className="size-3.5" />
                        </span>
                        {i < keyDates.length - 1 && (
                          <span aria-hidden="true" className="hidden sm:block h-px flex-1 bg-linear-to-r from-gold/50 to-border" />
                        )}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-foreground">{d.date}</span>
                        <span className="block text-sm text-muted-foreground">{d.text}</span>
                      </span>
                    </li>
                  ))}
                </ol>

                {/* Actions */}
                <div className="mt-10 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
                  <a
                    href={PDF_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={openPdf}
                    className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3.5 text-sm font-semibold text-gold-foreground shadow-[0_8px_30px_-8px_var(--gold)] transition hover:brightness-110"
                  >
                    <FileText className="size-4" />
                    Read the full FAQ
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </a>
                  <a
                    href={PDF_URL}
                    download
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-6 py-3.5 text-sm font-semibold text-foreground transition hover:border-gold hover:text-gold-ink"
                  >
                    <Download className="size-4" />
                    Download PDF
                  </a>
                  <a
                    href={siteConfig.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-2 py-3 text-sm font-semibold text-gold-ink underline-offset-4 hover:underline"
                  >
                    Book a points review
                    <ArrowRight className="size-4" />
                  </a>
                </div>

                <p className="mt-6 text-xs text-muted-foreground/80">
                  25 questions answered · 7 pages · General information only, not
                  migration advice for your situation.
                </p>
              </div>

              {/* Document preview */}
              <div className="lg:col-span-5 flex items-center justify-center">
                <a
                  href={PDF_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={openPdf}
                  aria-label={`Open ${PDF_TITLE} (PDF)`}
                  className="group relative block w-full max-w-[19rem] sm:max-w-[22rem] focus-visible:outline-none"
                >
                  <div aria-hidden="true" className="absolute inset-6 rounded-full bg-gold/25 blur-3xl transition-opacity duration-500 group-hover:opacity-80" />
                  {/* Stacked "pages" behind the cover */}
                  <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 rotate-[5deg] rounded-lg bg-white/80 shadow-xl transition-transform duration-500 group-hover:translate-x-5 group-hover:rotate-[8deg]" />
                  <div aria-hidden="true" className="absolute inset-0 translate-x-1.5 translate-y-1.5 rotate-[2.5deg] rounded-lg bg-white/90 shadow-xl transition-transform duration-500 group-hover:translate-x-2.5 group-hover:rotate-[4deg]" />

                  <div className="relative overflow-hidden rounded-lg bg-white shadow-2xl shadow-black/50 ring-1 ring-black/10 transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:-rotate-1 group-focus-visible:ring-4 group-focus-visible:ring-ring">
                    <Image
                      src={COVER_URL}
                      alt={`First page of the ${PDF_TITLE} client FAQ`}
                      width={900}
                      height={1273}
                      sizes="(max-width: 640px) 19rem, 22rem"
                      className="h-auto w-full"
                    />
                    <div className="absolute inset-0 flex items-end justify-center bg-linear-to-t from-black/60 via-black/0 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <span className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-sm font-semibold text-gold-foreground shadow-lg">
                        <FileText className="size-4" /> Open PDF
                      </span>
                    </div>
                  </div>

                  <span className="absolute -top-3 -right-3 rotate-6 rounded-full bg-gold px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-gold-foreground shadow-lg">
                    Free guide
                  </span>
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <PdfViewer open={viewerOpen} onOpenChange={setViewerOpen} />
    </section>
  );
}
