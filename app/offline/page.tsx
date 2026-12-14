import Link from "next/link";

export const metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="text-5xl" aria-hidden>
        📴
      </p>
      <h1 className="mt-4 text-2xl font-bold">You are offline</h1>
      <p className="mt-2 text-muted-foreground">Check your connection, then try again. Your saved draft is safe in this browser.</p>
      <Link href="/builder" className="mt-6 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground">
        Open builder
      </Link>
    </main>
  );
}
