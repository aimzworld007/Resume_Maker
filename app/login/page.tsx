import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { SiteHeader } from "@/components/site-header";
import { googleClientId } from "@/lib/env";

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  const safeCallbackUrl = callbackUrl?.startsWith("/") ? callbackUrl : "/dashboard";

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto grid min-h-[calc(100vh-64px)] max-w-md content-center px-4 py-12">
        <LoginForm callbackUrl={safeCallbackUrl} googleClientId={googleClientId} />
        <p className="mt-4 text-center text-sm text-muted-foreground">
          New here? <Link className="text-primary" href="/register">Create an account</Link>
        </p>
      </main>
    </div>
  );
}
