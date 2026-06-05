import { createRemoteJWKSet, jwtVerify } from "jose";
import { UserRole } from "@prisma/client";
import { ensureUserFreeSubscription } from "@/lib/account-provisioning";
import { googleClientId } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { createUniqueUsername, ensureUserUsername } from "@/lib/username";

const googleJwks = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

type GoogleIdTokenPayload = {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
};

export async function verifyGoogleIdToken(credential: string) {
  if (!googleClientId) return null;

  const { payload } = await jwtVerify(credential, googleJwks, {
    audience: googleClientId,
    issuer: ["https://accounts.google.com", "accounts.google.com"]
  });

  const googlePayload = payload as GoogleIdTokenPayload;
  if (!googlePayload.sub || !googlePayload.email || googlePayload.email_verified !== true) {
    return null;
  }

  return {
    googleAccountId: googlePayload.sub,
    email: googlePayload.email.trim().toLowerCase(),
    name: googlePayload.name,
    image: googlePayload.picture
  };
}

export async function authorizeGoogleSmartLogin(credential: string) {
  const googleProfile = await verifyGoogleIdToken(credential).catch((error) => {
    console.error("Failed to verify Google credential", error);
    return null;
  });

  if (!googleProfile) return null;

  const existingAccount = await prisma.account.findUnique({
    where: {
      provider_providerAccountId: {
        provider: "google",
        providerAccountId: googleProfile.googleAccountId
      }
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          image: true,
          role: true,
          isRevoked: true
        }
      }
    }
  });

  if (existingAccount?.user) {
    if (existingAccount.user.isRevoked) return null;

    await prisma.user.update({
      where: { id: existingAccount.user.id },
      data: {
        name: existingAccount.user.name ?? googleProfile.name,
        image: existingAccount.user.image ?? googleProfile.image,
        emailVerified: new Date(),
        lastActiveAt: new Date()
      }
    });
    await ensureUserUsername(existingAccount.user.id, existingAccount.user.name ?? googleProfile.name);
    await ensureUserFreeSubscription(existingAccount.user.id);

    return existingAccount.user;
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: googleProfile.email },
    select: {
      id: true,
      email: true,
      name: true,
      image: true,
      role: true,
      isRevoked: true
    }
  });

  if (existingUser) {
    if (existingUser.isRevoked) return null;

    await prisma.$transaction([
      prisma.account.create({
        data: {
          userId: existingUser.id,
          type: "oidc",
          provider: "google",
          providerAccountId: googleProfile.googleAccountId
        }
      }),
      prisma.user.update({
        where: { id: existingUser.id },
        data: {
          name: existingUser.name ?? googleProfile.name,
          image: existingUser.image ?? googleProfile.image,
          emailVerified: new Date(),
          lastActiveAt: new Date()
        }
      })
    ]);
    await ensureUserUsername(existingUser.id, existingUser.name ?? googleProfile.name);
    await ensureUserFreeSubscription(existingUser.id);

    return existingUser;
  }

  const user = await prisma.user.create({
    data: {
      email: googleProfile.email,
      emailVerified: new Date(),
      name: googleProfile.name,
      image: googleProfile.image,
      username: await createUniqueUsername(googleProfile.name ?? googleProfile.email.split("@")[0]),
      role: UserRole.USER,
      lastActiveAt: new Date(),
      accounts: {
        create: {
          type: "oidc",
          provider: "google",
          providerAccountId: googleProfile.googleAccountId
        }
      },
      subscriptions: {
        create: {
          plan: "FREE",
          status: "ACTIVE"
        }
      }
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

  return user;
}
