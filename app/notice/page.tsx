import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Megaphone, MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Notice for NCPians | BuildCV.online",
  description:
    "Kindly use BuildCV.online to prepare your resume to submit for position. Love from ncpdauae.org."
};

export default function NoticePage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-14">
      <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-10">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-primary">
          <Megaphone className="h-4 w-4" />
          Notice
        </p>
        <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
          For NCPians
        </h1>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">
          Kindly use{" "}
          <a href="https://buildcv.online" className="font-semibold text-primary hover:underline">
            buildcv.online
          </a>{" "}
          to prepare your resume to submit for position.
        </p>

        <Link
          href="/builder?step=template"
          className="mt-7 flex h-12 w-full items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground sm:w-auto"
        >
          Prepare My Resume
        </Link>

        <div className="mt-10 space-y-2 border-t pt-6 text-sm leading-7 text-muted-foreground">
          <p>
            Love from{" "}
            <a href="https://ncpdauae.org" target="_blank" rel="noreferrer" className="font-semibold text-foreground hover:underline">
              ncpdauae.org
            </a>
          </p>
          <p className="flex flex-wrap items-center gap-1.5">
            Build with <Heart className="h-4 w-4 fill-red-500 text-red-500" aria-label="love" /> by{" "}
            <a href="https://naxasit.com" target="_blank" rel="noreferrer" className="font-semibold text-foreground hover:underline">
              Naxas IT (naxasit.com)
            </a>
          </p>
        </div>

        <div className="mt-8 rounded-xl bg-secondary/60 p-5">
          <h2 className="font-semibold">For any technical issue and support</h2>
          <a
            href="https://wa.me/971522849291?text=Assalamu%20Alaikum%2C%20I%20need%20technical%20support%20for%20BuildCV.online"
            target="_blank"
            rel="noreferrer"
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 text-sm font-bold text-white sm:w-auto"
          >
            <MessageCircle className="h-5 w-5" />
            WhatsApp: 0522849291
          </a>
          <p className="mt-3 text-sm text-muted-foreground">
            DevOps &amp; Developer — Ainul Islam
          </p>
        </div>
      </div>
    </main>
  );
}
