"use client";

import { useEffect, useRef, useState } from "react";
import { Crop, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

const outputSize = 600;

export function ProfilePhotoCropDialog({
  open,
  source,
  onOpenChange,
  onCrop
}: {
  open: boolean;
  source: string;
  onOpenChange: (open: boolean) => void;
  onCrop: (photo: string) => void;
}) {
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [imageReady, setImageReady] = useState(false);

  useEffect(() => {
    if (!open) return;
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setImageReady(false);
  }, [open, source]);

  function saveCrop() {
    const image = imageRef.current;
    if (!image?.naturalWidth || !image.naturalHeight) return;

    const cropSize = Math.min(image.naturalWidth, image.naturalHeight) / zoom;
    const availableX = image.naturalWidth - cropSize;
    const availableY = image.naturalHeight - cropSize;
    const sourceX = availableX / 2 + (offsetX / 100) * (availableX / 2);
    const sourceY = availableY / 2 + (offsetY / 100) * (availableY / 2);
    const canvas = document.createElement("canvas");
    canvas.width = outputSize;
    canvas.height = outputSize;
    const context = canvas.getContext("2d");
    if (!context) return;

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, outputSize, outputSize);
    context.drawImage(image, sourceX, sourceY, cropSize, cropSize, 0, 0, outputSize, outputSize);
    onCrop(canvas.toDataURL("image/jpeg", 0.9));
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[min(92vw,560px)]">
        <div>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Crop className="h-5 w-5" />
            Crop Profile Photo
          </DialogTitle>
          <DialogDescription className="mt-2">
            Position the photo inside the square. The saved image will fit the resume photo box.
          </DialogDescription>
        </div>

        <div className="mx-auto aspect-square w-full max-w-[360px] overflow-hidden rounded-xl border bg-secondary">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imageRef}
            src={source}
            alt="Profile photo crop preview"
            className="h-full w-full object-cover"
            onLoad={() => setImageReady(true)}
            style={{
              objectPosition: `${50 + offsetX / 2}% ${50 + offsetY / 2}%`,
              transform: `scale(${zoom})`
            }}
          />
        </div>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="photo-zoom" className="flex items-center gap-2">
              <ZoomIn className="h-4 w-4" />
              Zoom
            </Label>
            <input
              id="photo-zoom"
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              className="w-full accent-primary"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="photo-horizontal">Horizontal position</Label>
            <input
              id="photo-horizontal"
              type="range"
              min="-100"
              max="100"
              value={offsetX}
              onChange={(event) => setOffsetX(Number(event.target.value))}
              className="w-full accent-primary"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="photo-vertical">Vertical position</Label>
            <input
              id="photo-vertical"
              type="range"
              min="-100"
              max="100"
              value={offsetY}
              onChange={(event) => setOffsetY(Number(event.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={saveCrop} disabled={!imageReady}>
            Use Cropped Photo
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
