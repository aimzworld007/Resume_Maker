export const authSecret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;

function configuredEnv(value: string | undefined) {
  const trimmed = value?.trim();
  if (!trimmed || trimmed.startsWith("paste-your-")) return undefined;

  return trimmed;
}

export const googleClientId = configuredEnv(process.env.GOOGLE_CLIENT_ID) ?? configuredEnv(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);
export const googleClientSecret = configuredEnv(process.env.GOOGLE_CLIENT_SECRET);

export function getAdminCredentials() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) return null;

  return { email, password };
}

export function getGoogleOAuthCredentials() {
  if (!googleClientId || !googleClientSecret) return null;

  return {
    clientId: googleClientId,
    clientSecret: googleClientSecret
  };
}
