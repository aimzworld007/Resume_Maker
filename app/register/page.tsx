import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";
import { SiteHeader } from "@/components/site-header";
import { googleClientId } from "@/lib/env";

export default function RegisterPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto grid min-h-[calc(100vh-64px)] max-w-md content-center px-4 py-12">
        <RegisterForm googleClientId={googleClientId} />
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Already have an account? <Link className="text-primary" href="/login">Login</Link>
        </p>
      </main>
    </div>
  );
}
