import { ImageResponse } from "next/og";

export const runtime = "edge";

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const size = Math.min(512, Math.max(48, Number(searchParams.get("size")) || 512));
  const maskable = searchParams.get("maskable") === "1";
  const pad = maskable ? size * 0.14 : size * 0.04;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #2563eb 0%, #7c3aed 55%, #06b6d4 100%)",
          padding: pad
        }}
      >
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            width: "62%",
            height: "74%",
            background: "white",
            borderRadius: size * 0.06,
            padding: size * 0.09,
            gap: size * 0.045
          }}
        >
          <div style={{ width: "62%", height: size * 0.045, borderRadius: 999, background: "#2563eb" }} />
          <div style={{ width: "46%", height: size * 0.038, borderRadius: 999, background: "#93c5fd" }} />
          <div style={{ width: "72%", height: size * 0.038, borderRadius: 999, background: "#93c5fd" }} />
          <div
            style={{
              position: "absolute",
              right: -size * 0.07,
              bottom: -size * 0.05,
              width: size * 0.26,
              height: size * 0.26,
              borderRadius: 999,
              background: "#10b981",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: size * 0.16,
              fontWeight: 700
            }}
          >
            ✓
          </div>
        </div>
      </div>
    ),
    { width: size, height: size }
  );
}
