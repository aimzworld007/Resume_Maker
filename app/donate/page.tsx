import Link from "next/link";
import { Coffee, Heart, Code2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { donateUrl } from "@/lib/donate";

export default function DonatePage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm text-muted-foreground">Open source project</p>
          <h1 className="mt-2 text-3xl font-bold">Support AI Resume Builder</h1>
          <p className="mt-3 text-muted-foreground">
            The builder is open source and free to use. Donations help keep the project maintained, improved, and available for everyone.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coffee className="h-5 w-5 text-primary" />
              Buy Me a Coffee
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-md border p-4">
                <Heart className="h-5 w-5 text-primary" />
                <p className="mt-3 text-sm font-medium">Free to use</p>
                <p className="mt-1 text-sm text-muted-foreground">No paid plan required.</p>
              </div>
              <div className="rounded-md border p-4">
                <Code2 className="h-5 w-5 text-primary" />
                <p className="mt-3 text-sm font-medium">Open source</p>
                <p className="mt-1 text-sm text-muted-foreground">Built for community use.</p>
              </div>
              <div className="rounded-md border p-4">
                <Coffee className="h-5 w-5 text-primary" />
                <p className="mt-3 text-sm font-medium">Optional support</p>
                <p className="mt-1 text-sm text-muted-foreground">Donate only if you want to.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <a href={donateUrl} target="_blank" rel="noreferrer">
                  Buy Me a Coffee
                </a>
              </Button>
              <Button asChild variant="outline">
                <Link href="/builder">Start Building</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
