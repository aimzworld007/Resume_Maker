import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { SiteHeader } from "@/components/site-header";

export default function LoginPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto grid min-h-[calc(100vh-64px)] max-w-md content-center px-4 py-12">
        <LoginForm />
        <p className="mt-4 text-center text-sm text-muted-foreground">
          New here? <Link className="text-primary" href="/register">Create an account</Link>
        </p>
      </main>
    </div>
  );
}
