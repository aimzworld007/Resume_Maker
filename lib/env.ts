export const authSecret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;

export function getAdminCredentials() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) return null;

  return { email, password };
}
