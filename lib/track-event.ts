export function trackEvent(type: "cv_created" | "cv_downloaded", resumeId?: string | null) {
  try {
    let visitorId = window.localStorage.getItem("buildcv-visitor-id");
    if (!visitorId) {
      visitorId = crypto.randomUUID();
      window.localStorage.setItem("buildcv-visitor-id", visitorId);
    }
    void fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, visitorId, resumeId: resumeId ?? null }),
      keepalive: true
    });
  } catch {
    // Analytics must never break the builder.
  }
}
