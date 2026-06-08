import { redirect } from "next/navigation";
import { AiProvider } from "@prisma/client";
import { KeyRound, ShieldCheck } from "lucide-react";
import { updateUserAiSettings } from "@/actions/user-ai-actions";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth } from "@/lib/auth";
import { getSystemAiSetting, hasStoredSecret, providerDefaults, providerModelOptions } from "@/lib/ai-settings";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const providerOptions = [AiProvider.OPENAI, AiProvider.GEMINI, AiProvider.OPENROUTER];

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
                {providerOptions.map((option) => (
                  <option key={option} value={option}>
                    {providerDefaults[option].label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="user-ai-model">Model</Label>
              <Input
                id="user-ai-model"
                name="model"
                list="user-ai-model-options"
                defaultValue={credential?.model ?? providerDefaults[provider].model}
                placeholder={providerDefaults[provider].model}
              />
              <datalist id="user-ai-model-options">
                {providerOptions.flatMap((option) =>
                  providerModelOptions[option].map((model) => (
                    <option key={`${option}-${model.value}`} value={model.value}>
                      {providerDefaults[option].label}: {model.label}
                    </option>
                  ))
                )}
              </datalist>
              <p className="text-xs text-muted-foreground">Pick a suggested free/low-cost model or paste any compatible model name.</p>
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
          <div className="mt-6 grid gap-3 rounded-md border bg-muted/30 p-4 text-sm md:grid-cols-3">
            {providerOptions.map((option) => (
              <div key={option} className="space-y-1">
                <a
                  href={providerDefaults[option].keyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  Get {providerDefaults[option].label} API key
                </a>
                <p className="text-xs text-muted-foreground">{providerDefaults[option].tip}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-3 rounded-md border bg-secondary/40 p-4 text-sm md:grid-cols-2">
            <div className="flex gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <p className="leading-6 text-muted-foreground">
                Your saved API key is encrypted before storage and is used only for your AI resume actions.
              </p>
            </div>
            <div className="flex gap-3">
              <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <p className="leading-6 text-muted-foreground">
                Leave the key field blank to keep the current key, or use Clear saved key to remove it.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
