import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { SiteHeader } from "@/components/site-header";

export default async function ResetPasswordPage({
  searchParams
}: {
  searchParams: Promise<{ email?: string; otp?: string }>;
}) {
  const { email = "", otp = "" } = await searchParams;

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto grid min-h-[calc(100vh-64px)] max-w-md content-center px-4 py-12">
        <ResetPasswordForm email={email} initialOtp={otp} />
      </main>
    </div>
  );
}
