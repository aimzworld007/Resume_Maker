import { auth } from "@/lib/auth";

function isDynamicServerUsage(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    (error as { digest?: string }).digest === "DYNAMIC_SERVER_USAGE"
  );
}

export async function getOptionalSession() {
  try {
    return await auth();
  } catch (error) {
    if (isDynamicServerUsage(error)) {
      throw error;
    }

    console.error("Unable to read auth session.", error);
    return null;
  }
}
