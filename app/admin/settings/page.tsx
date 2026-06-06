import { AiProvider } from "@prisma/client";
import { updateSystemAiSettings } from "@/actions/admin-actions";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSystemAiSetting, hasStoredSecret, providerDefaults, providerModelOptions } from "@/lib/ai-settings";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const providerOptions = [AiProvider.OPENAI, AiProvider.GEMINI, AiProvider.OPENROUTER];

export default async function AdminSettingsPage() {
  const [flags, aiSetting] = await Promise.all([
    prisma.featureFlag.findMany({ orderBy: { key: "asc" } }),
    getSystemAiSetting()
  ]);

  return (
    <DashboardShell>
      <div className="mb-6">
        <p className="text-sm text-muted-foreground">Admin</p>
        <h1 className="text-3xl font-bold">System Settings</h1>
        <p className="mt-2 text-muted-foreground">Configure the shared AI provider and review platform flags.</p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>AI Resume Builder API</CardTitle>
          <CardDescription>
            This key is used when a user has not configured their own API key. Stored keys are encrypted with AUTH_SECRET.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={updateSystemAiSettings} className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center gap-2 md:col-span-2">
              <input id="system-ai-enabled" name="enabled" type="checkbox" defaultChecked={aiSetting.enabled} className="h-4 w-4" />
              <Label htmlFor="system-ai-enabled">Enable shared system AI</Label>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="system-ai-provider">Provider</Label>
              <select
                id="system-ai-provider"
                name="provider"
                defaultValue={aiSetting.provider}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {providerOptions.map((provider) => (
                  <option key={provider} value={provider}>
                    {providerDefaults[provider].label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="system-ai-model">Model</Label>
              <Input
                id="system-ai-model"
                name="model"
                list="system-ai-model-options"
                defaultValue={aiSetting.model}
                placeholder={providerDefaults[aiSetting.provider].model}
              />
              <datalist id="system-ai-model-options">
                {providerOptions.flatMap((provider) =>
                  providerModelOptions[provider].map((model) => (
                    <option key={`${provider}-${model.value}`} value={model.value}>
                      {providerDefaults[provider].label}: {model.label}
                    </option>
                  ))
                )}
              </datalist>
              <p className="text-xs text-muted-foreground">Use a suggested model or paste any provider model slug.</p>
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label htmlFor="system-ai-key">API Key</Label>
              <Input id="system-ai-key" name="apiKey" type="password" placeholder={hasStoredSecret(aiSetting.encryptedKey) ? "Configured. Leave blank to keep current key." : "Paste API key"} />
              <p className="text-xs text-muted-foreground">
                Current key: {hasStoredSecret(aiSetting.encryptedKey) ? "Configured" : "Not configured"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input id="system-ai-clear-key" name="clearKey" type="checkbox" className="h-4 w-4" />
              <Label htmlFor="system-ai-clear-key">Clear saved key</Label>
            </div>
            <div className="flex justify-start md:justify-end">
              <Button type="submit">Save AI Settings</Button>
            </div>
          </form>
          <div className="mt-6 grid gap-3 rounded-md border bg-muted/30 p-4 text-sm md:grid-cols-3">
            {providerOptions.map((provider) => (
              <div key={provider} className="space-y-1">
                <a
                  href={providerDefaults[provider].keyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  Get {providerDefaults[provider].label} API key
                </a>
                <p className="text-xs text-muted-foreground">{providerDefaults[provider].tip}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <h2 className="mb-4 text-xl font-semibold">Feature Flags</h2>
      <div className="rounded-lg border bg-card">
        {flags.map((flag) => (
          <div key={flag.id} className="flex items-center justify-between border-b p-4 last:border-b-0">
            <div>
              <p className="font-medium">{flag.key}</p>
              <p className="text-sm text-muted-foreground">{flag.description}</p>
            </div>
            <span className="rounded-md bg-secondary px-2 py-1 text-xs">{flag.enabled ? "Enabled" : "Disabled"}</span>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
