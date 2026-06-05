import { redirect } from "next/navigation";
import { AiProvider } from "@prisma/client";
import { updateUserAiSettings } from "@/actions/user-ai-actions";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth } from "@/lib/auth";
import { getSystemAiSetting, hasStoredSecret, providerDefaults } from "@/lib/ai-settings";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function UserAiSettingsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/settings/ai");
  }

  const [credential, systemSetting] = await Promise.all([
    prisma.userAiCredential.findUnique({ where: { userId: session.user.id } }),
    getSystemAiSetting()
  ]);
  const provider = credential?.provider ?? AiProvider.OPENAI;

  return (
    <DashboardShell>
      <div className="mb-6">
        <p className="text-sm text-muted-foreground">Settings</p>
        <h1 className="text-3xl font-bold">AI API Key</h1>
        <p className="mt-2 text-muted-foreground">Use your own provider key for AI resume generation, rewriting, ATS checks, and cover letters.</p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Your AI Provider</CardTitle>
          <CardDescription>
            When enabled, your key is used before the shared system API. Stored keys are encrypted with the app secret.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={updateUserAiSettings} className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center gap-2 md:col-span-2">
              <input id="user-ai-enabled" name="enabled" type="checkbox" defaultChecked={credential?.enabled ?? false} className="h-4 w-4" />
              <Label htmlFor="user-ai-enabled">Use my API key for AI features</Label>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="user-ai-provider">Provider</Label>
              <select
                id="user-ai-provider"
                name="provider"
                defaultValue={provider}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value={AiProvider.OPENAI}>{providerDefaults.OPENAI.label}</option>
                <option value={AiProvider.GEMINI}>{providerDefaults.GEMINI.label}</option>
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="user-ai-model">Model</Label>
              <Input id="user-ai-model" name="model" defaultValue={credential?.model ?? providerDefaults[provider].model} placeholder={providerDefaults[provider].model} />
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label htmlFor="user-ai-key">API Key</Label>
              <Input id="user-ai-key" name="apiKey" type="password" placeholder={hasStoredSecret(credential?.encryptedKey) ? "Configured. Leave blank to keep current key." : "Paste API key"} />
              <p className="text-xs text-muted-foreground">
                Your key: {hasStoredSecret(credential?.encryptedKey) ? "Configured" : "Not configured"} · System fallback:{" "}
                {systemSetting.enabled && hasStoredSecret(systemSetting.encryptedKey) ? `${providerDefaults[systemSetting.provider].label} enabled` : "Unavailable"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input id="user-ai-clear-key" name="clearKey" type="checkbox" className="h-4 w-4" />
              <Label htmlFor="user-ai-clear-key">Clear saved key</Label>
            </div>
            <div className="flex justify-start md:justify-end">
              <Button type="submit">Save AI Key</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
