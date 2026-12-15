import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Mail, Megaphone, MessageCircle } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { LandingFooter } from "@/components/landing/landing-footer";

export const metadata: Metadata = {
  title: "নোটিশ | সকল দেশের ডায়াস্পোরা এনসিপি আহ্বায়ক কমিটি — সিভি আহ্বান",
  description:
    "সকল দেশের ডায়াস্পোরা এনসিপির আহ্বায়ক কমিটি গঠনের লক্ষ্যে আগ্রহী প্রার্থীদের কাছ থেকে সিভি আহ্বান। শেষ তারিখ: ১৯ ডিসেম্বর ২০২৬, রাত ১১টা ৫৯ মিনিট (স্থানীয় সময়)।"
};

const positions = [
  "আহ্বায়ক",
  "সদস্যসচিব",
  "সাংগঠনিক সম্পাদক",
  "অর্থ সম্পাদক",
  "আন্তর্জাতিক লিয়াজোঁ বিষয়ক সম্পাদক",
  "দপ্তর সম্পাদক",
  "আইন সম্পাদক",
  "প্রচার ও মিডিয়া সম্পাদক",
  "কর্মসূচি ও পরিকল্পনা সম্পাদক",
  "সদস্য ও অন্যান্য"
];

const criteria = [
  "এনসিপির ঘোষিত আদর্শ, লক্ষ্য, উদ্দেশ্য ও গঠনতন্ত্রের প্রতি অঙ্গীকারবদ্ধ এবং দলের সক্রিয় সদস্য হতে হবে।",
  "আহ্বায়ক, সদস্যসচিব ও সাংগঠনিক সম্পাদক পদে প্রার্থীদের বয়স ন্যূনতম ৩০ বছর, অন্যান্য সম্পাদকীয় ও সহ-সম্পাদকীয় পদে ন্যূনতম ২৫ বছর এবং সদস্য পদে ন্যূনতম ২১ বছর হতে হবে।",
  "প্রার্থীকে বাংলাদেশের নাগরিক অথবা বাংলাদেশি বংশোদ্ভূত হতে হবে।",
  "সাংগঠনিক কার্যক্রম পরিচালনা, নেতৃত্ব প্রদান এবং যোগাযোগ ও সমন্বয়ের ক্ষেত্রে দক্ষতা থাকতে হবে।",
  "পূর্ববর্তী সাংগঠনিক কার্যক্রমে সম্পৃক্ততা, দায়িত্ব পালনের অভিজ্ঞতা ও অবদান বিবেচনা করা হবে।",
  "সংশ্লিষ্ট দেশে দলের সাংগঠনিক কার্যক্রম সম্প্রসারণ, নতুন সদস্য অন্তর্ভুক্তি এবং বিদ্যমান সদস্যদের সক্রিয় রাখার সক্ষমতা থাকতে হবে।",
  "সাংগঠনিক দায়িত্ব পালনে পর্যাপ্ত সময়, শ্রম ও আন্তরিকতা দেওয়ার মানসিকতা থাকতে হবে।",
  "সাংগঠনিক শৃঙ্খলা, সততা ও গোপনীয়তা বজায় রাখার মানসিকতা থাকতে হবে।"
];

const banglaDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBanglaNumber(value: number) {
  return String(value).replace(/\d/g, (digit) => banglaDigits[Number(digit)]);
}

export default function NoticePage() {
  return (
    <>
      <SiteHeader />
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14">
      <article className="rounded-2xl border bg-card p-6 shadow-sm sm:p-10">
        <div className="text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-primary">
            <Megaphone className="h-4 w-4" />
            নোটিশ
          </p>
          <p className="mt-3 text-sm text-muted-foreground">তারিখ: ১৪ ডিসেম্বর ২০২৬</p>
          <h1 className="mt-4 text-2xl font-bold leading-snug sm:text-3xl">
            জাতীয় নাগরিক পার্টি-এনসিপি
            <span className="mt-1 block text-xl sm:text-2xl">ডায়াস্পোরা বিষয়ক উপকমিটি</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg font-semibold leading-8">
            সকল দেশের ডায়াস্পোরা এনসিপির আহ্বায়ক কমিটি গঠনের লক্ষ্যে আগ্রহী প্রার্থীদের কাছ থেকে সিভি আহ্বান
          </p>
        </div>

        <div className="mt-8 space-y-5 leading-8 text-muted-foreground">
          <p>
            বিশ্বের বিভিন্ন দেশে জাতীয় নাগরিক পার্টি (এনসিপি)-এর সাংগঠনিক কার্যক্রমকে আরও সুসংগঠিত, গতিশীল ও
            সম্প্রসারিত করার লক্ষ্যে ডায়াস্পোরা বিষয়ক উপকমিটির উদ্যোগে দেশভিত্তিক আহ্বায়ক কমিটি গঠনের উদ্যোগ
            নেওয়া হয়েছে।
          </p>
          <p>
            এরই ধারাবাহিকতায় সকল দেশের ডায়াস্পোরা এনসিপির আহ্বায়ক কমিটির নিম্নোক্ত পদসমূহে দায়িত্ব পালনে আগ্রহী ও
            যোগ্য প্রার্থীদের কাছ থেকে জীবনবৃত্তান্ত (CV) আহ্বান করা হচ্ছে:
          </p>
        </div>

        <ol className="mt-5 grid gap-2 sm:grid-cols-2">
          {positions.map((position, index) => (
            <li key={position} className="rounded-lg bg-secondary/60 px-4 py-3 font-medium">
              {toBanglaNumber(index + 1)}. {position}
            </li>
          ))}
        </ol>

        <h2 className="mt-10 text-xl font-bold">প্রার্থীদের যোগ্যতা ও মূল্যায়নের মানদণ্ড:</h2>
        <ol className="mt-4 space-y-3 leading-8 text-muted-foreground">
          {criteria.map((item, index) => (
            <li key={item} className="flex gap-3">
              <span className="shrink-0 font-bold text-foreground">{toBanglaNumber(index + 1)}.</span>
              <span>{item}</span>
            </li>
          ))}
        </ol>

        <h2 className="mt-10 text-xl font-bold">আবেদনের নিয়মাবলি:</h2>
        <div className="mt-4 space-y-5 leading-8 text-muted-foreground">
          <p>
            আগ্রহী প্রার্থীদের জীবনবৃত্তান্তের (CV) সঙ্গে এনসিপিতে যোগদানের তারিখ, পূর্ববর্তী সাংগঠনিক দায়িত্ব ও
            অভিজ্ঞতা, বর্তমান পেশাগত পরিচিতি এবং নিজ নিজ দেশে দলের সাংগঠনিক কার্যক্রম পরিচালনা ও
            সম্প্রসারণের বিষয়ে নিজস্ব পরিকল্পনা উল্লেখ করতে হবে।
          </p>
          <p>
            প্রাপ্ত আবেদনসমূহ নির্ধারিত যোগ্যতা ও মূল্যায়নের মানদণ্ডের ভিত্তিতে যাচাই-বাছাই করা হবে। প্রাথমিকভাবে
            বাছাইকৃত প্রার্থীদের সঙ্গে ডায়াস্পোরা বিষয়ক উপকমিটির প্রধান, উপপ্রধান, সংশ্লিষ্ট সাংগঠনিক সম্পাদক ও
            সহ-সাংগঠনিক সম্পাদকদের সমন্বয়ে একটি মতবিনিময় সভা অনুষ্ঠিত হবে। সভায় প্রার্থীদের সাংগঠনিক অভিজ্ঞতা,
            নেতৃত্ব প্রদানের সক্ষমতা, ভবিষ্যৎ পরিকল্পনা ও সামগ্রিক উপযুক্ততা বিবেচনায় চূড়ান্ত প্রার্থী নির্বাচন করা
            হবে।
          </p>
          <p className="rounded-xl border border-primary/30 bg-primary/5 p-5 font-medium text-foreground">
            আগ্রহী প্রার্থীদের আগামী <strong>১৯ ডিসেম্বর ২০২৬</strong> তারিখে স্থানীয় সময়{" "}
            <strong>রাত ১১টা ৫৯ মিনিটের</strong> মধ্যে নিম্নোক্ত ইমেইলের মাধ্যমে জীবনবৃত্তান্ত জমা দেওয়ার জন্য
            অনুরোধ করা হলো।
          </p>
          <p className="flex flex-wrap items-center gap-2 text-foreground">
            <Mail className="h-5 w-5 text-primary" />
            <span className="font-semibold">সিভি জমাদানের ইমেইল:</span>
            <a href="mailto:contact@tareqreza.com" className="font-bold text-primary hover:underline">
              contact@tareqreza.com
            </a>
          </p>
        </div>

        <div className="mt-10 border-t pt-6 leading-8">
          <p>আহ্বানে,</p>
          <p className="font-semibold">ডায়াস্পোরা বিষয়ক উপকমিটি</p>
          <p>জাতীয় নাগরিক পার্টি-এনসিপি</p>
        </div>

        <div className="mt-10 rounded-xl bg-secondary/60 p-5 sm:p-6">
          <h2 className="text-lg font-bold">Direction — নির্দেশনা</h2>
          <ol className="mt-4 space-y-3 leading-7 text-muted-foreground">
            <li><strong className="text-foreground">Step 1:</strong> Open buildcv.online and choose the <strong className="text-foreground">NCP Political</strong> template (first in gallery).</li>
            <li><strong className="text-foreground">Step 2:</strong> Fill your personal information, education, experience and political &amp; social activities step by step.</li>
            <li><strong className="text-foreground">Step 3:</strong> Select your <strong className="text-foreground">Apply for Position</strong> from the preset list.</li>
            <li><strong className="text-foreground">Step 4:</strong> Preview and download your CV as PDF.</li>
            <li><strong className="text-foreground">Step 5:</strong> Email your CV to <a href="mailto:contact@tareqreza.com" className="font-bold text-primary hover:underline">contact@tareqreza.com</a> before <strong className="text-foreground">19 December 2026, 11:59 PM</strong> (local time).</li>
          </ol>
          <h3 className="mt-6 font-bold">For NCPians</h3>
          <p className="mt-2 leading-7 text-muted-foreground">
            Kindly use{" "}
            <a href="https://buildcv.online" className="font-semibold text-primary hover:underline">
              buildcv.online
            </a>{" "}
            to prepare your resume to submit for position.
          </p>
          <Link
            href="/builder?step=template"
            className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground sm:w-auto"
          >
            Prepare My Resume
          </Link>
          <div className="mt-6 space-y-2 text-sm leading-7 text-muted-foreground">
            <p className="text-base font-semibold text-foreground">
              সার্বিক সহযোগীতায় — NCP DA UAE (
              <a href="https://ncpdauae.org" target="_blank" rel="noreferrer" className="text-primary hover:underline">
                NCPDAUAE.ORG
              </a>
              )
            </p>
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
          <h3 className="mt-6 font-semibold">For any technical issue and support</h3>
          <a
            href="https://wa.me/971522849291?text=Assalamu%20Alaikum%2C%20I%20need%20technical%20support%20for%20BuildCV.online"
            target="_blank"
            rel="noreferrer"
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 text-sm font-bold text-white sm:w-auto"
          >
            <MessageCircle className="h-5 w-5" />
            WhatsApp: 0522849291
          </a>
          <p className="mt-3 text-sm text-muted-foreground">DevOps &amp; Developer — Ainul Islam</p>
        </div>
      </article>
    </main>
      <LandingFooter />
    </>
  );
}
