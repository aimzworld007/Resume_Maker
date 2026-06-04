import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { SiteHeader } from "@/components/site-header";

export default function ForgotPasswordPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto grid min-h-[calc(100vh-64px)] max-w-md content-center px-4 py-12">
        <ForgotPasswordForm />
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Remembered it? <Link className="text-primary" href="/login">Back to login</Link>
        </p>
      </main>
    </div>
  );
}
