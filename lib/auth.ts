import NextAuth from "next-auth";
import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { UserRole } from "@prisma/client";
import { compare } from "bcryptjs";
import { z } from "zod";
import { ensureUserFreeSubscription } from "@/lib/account-provisioning";
import { sendWelcomeEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { authSecret, getAdminCredentials, getGoogleOAuthCredentials } from "@/lib/env";
import { authorizeGoogleSmartLogin } from "@/lib/google-smart-login";
import { ensureUserUsername } from "@/lib/username";
import { verifyMathCaptcha } from "@/lib/math-captcha";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  captchaToken: z.string().optional(),
  captchaAnswer: z.string().optional()
});

const googleSmartLoginSchema = z.object({
  googleCredential: z.string().min(1)
});

const providers: NextAuthConfig["providers"] = [
  Credentials({
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
      googleCredential: { label: "Google Credential", type: "hidden" }
    },
    async authorize(credentials) {
      const googleParsed = googleSmartLoginSchema.safeParse(credentials);
      if (googleParsed.success) {
        const user = await authorizeGoogleSmartLogin(googleParsed.data.googleCredential);
        if (!user) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          isRevoked: user.isRevoked
        };
      }

      const parsed = credentialsSchema.safeParse(credentials);
      if (!parsed.success) return null;
      if (!verifyMathCaptcha(parsed.data.captchaToken, parsed.data.captchaAnswer)) return null;

      const email = parsed.data.email.trim().toLowerCase();
      const adminCredentials = getAdminCredentials();

      if (adminCredentials?.email === email) {
        if (parsed.data.password !== adminCredentials.password) return null;

        const user = await prisma.user.upsert({
          where: { email },
          create: {
            email,
            name: "Admin",
            role: UserRole.ADMIN,
            isRevoked: false,
            revokedAt: null,
            lastActiveAt: new Date(),
            subscriptions: {
              create: {
                plan: "FREE",
                status: "ACTIVE"
              }
            }
          },
          update: {
            role: UserRole.ADMIN,
            isRevoked: false,
            revokedAt: null,
            lastActiveAt: new Date()
          },
          select: {
            id: true,
            email: true,
            name: true,
            image: true,
            role: true,
            isRevoked: true
          }
        });

        await ensureUserUsername(user.id, user.name);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          isRevoked: user.isRevoked
        };
      }

      const user = await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          email: true,
          name: true,
          image: true,
          role: true,
          passwordHash: true,
          emailVerified: true,
          isRevoked: true
        }
      });

      if (!user?.passwordHash || user.isRevoked) return null;

      if (!user.emailVerified) {
        const pendingVerification = await prisma.verificationToken.findFirst({
          where: {
            identifier: `register:${email}`,
            expires: { gt: new Date() }
          },
          select: { token: true }
        });
        if (pendingVerification) return null;
      }

      const valid = await compare(parsed.data.password, user.passwordHash);
      if (!valid) return null;

      await prisma.user.update({
        where: { id: user.id },
        data: { lastActiveAt: new Date() }
      });

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
        role: user.role,
        isRevoked: user.isRevoked
      };
    }
  })
];

const googleOAuthCredentials = getGoogleOAuthCredentials();
if (googleOAuthCredentials) {
  providers.push(
    Google({
      clientId: googleOAuthCredentials.clientId,
      clientSecret: googleOAuthCredentials.clientSecret,
      authorization: {
        params: {
          scope: "openid email profile",
          prompt: "select_account",
          access_type: "offline",
          response_type: "code"
        }
      }
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  secret: authSecret,
  session: { strategy: "jwt" },
  trustHost: true,
  pages: {
    signIn: "/login",
    error: "/login"
  },
  providers,
  events: {
    async createUser({ user }) {
      if (!user.email) return;

      await ensureUserUsername(user.id!, user.name);
      await ensureUserFreeSubscription(user.id!);
      await sendWelcomeEmail({
        email: user.email,
        name: user.name ?? "there"
      }).catch((error) => {
        console.error("Failed to send welcome email", error);
      });
    },
    async signIn({ user }) {
      if (!user.id) return;

      await prisma.user.update({
        where: { id: user.id },
        data: { lastActiveAt: new Date() }
      }).catch((error) => {
        console.error("Failed to update user activity", error);
      });
      await ensureUserFreeSubscription(user.id).catch((error) => {
        console.error("Failed to provision user subscription", error);
      });
    }
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.isRevoked = user.isRevoked ?? false;
        token.lastActiveSync = Date.now();
      }

      const tokenUserId = typeof token.id === "string" ? token.id : "";

      if (tokenUserId) {
        const dbUser = await prisma.user.findUnique({
          where: { id: tokenUserId },
          select: { email: true, isRevoked: true }
        });

        if (!dbUser || dbUser.isRevoked) {
          token.id = "";
          token.role = UserRole.USER;
          token.isRevoked = true;
          return token;
        }

        const adminCredentials = getAdminCredentials();
        token.role = adminCredentials?.email === dbUser.email ? UserRole.ADMIN : UserRole.USER;
        token.isRevoked = false;

        const now = Date.now();
        const lastActiveSync = typeof token.lastActiveSync === "number" ? token.lastActiveSync : 0;
        if (now - lastActiveSync > 15 * 60 * 1000) {
          token.lastActiveSync = now;
          await prisma.user.update({
            where: { id: tokenUserId },
            data: { lastActiveAt: new Date() }
          }).catch((error) => {
            console.error("Failed to refresh user activity", error);
          });
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.isRevoked ? "" : (token.id as string);
        session.user.role = token.isRevoked ? UserRole.USER : (token.role as UserRole);
        session.user.isRevoked = Boolean(token.isRevoked);
      }
      return session;
    }
  }
});
