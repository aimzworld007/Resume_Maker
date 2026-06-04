"use client";

import { Coffee, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { donateUrl } from "@/lib/donate";

export function PdfThankYouDialog({
  open,
  onOpenChange
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[min(92vw,520px)] text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Heart className="h-6 w-6" />
        </div>
        <DialogTitle className="text-2xl">Thank you for using AI Resume Builder</DialogTitle>
        <DialogDescription className="mx-auto max-w-md text-base leading-7">
          Your CV PDF has been generated. We hope it helps you move closer to your next opportunity.
        </DialogDescription>
        <p className="rounded-md bg-secondary/50 p-3 text-sm text-muted-foreground">
          This project is available to everyone. If it helped you, an optional donation supports continued improvements.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild>
            <a href={donateUrl} target="_blank" rel="noreferrer">
              <Coffee className="h-4 w-4" />
              Support the Project
            </a>
          </Button>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Continue
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
