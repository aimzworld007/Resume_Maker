"use server";

import { UserRole } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdminId() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== UserRole.ADMIN || session.user.isRevoked) {
    throw new Error("Admin access required.");
  }

  const admin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, isRevoked: true }
  });

  if (!admin || admin.role !== UserRole.ADMIN || admin.isRevoked) {
    throw new Error("Admin access required.");
  }

  return session.user.id;
}

function getUserId(formData: FormData) {
  const userId = formData.get("userId");
  if (typeof userId !== "string" || !userId) {
    throw new Error("User id is required.");
  }

  return userId;
}

function revalidateAdminUsers() {
  revalidatePath("/admin");
  revalidatePath("/admin/users");
}

export async function revokeUserAccess(formData: FormData) {
  const adminId = await requireAdminId();
  const userId = getUserId(formData);

  if (userId === adminId) {
    throw new Error("You cannot revoke your own admin account.");
  }

  await prisma.$transaction([
    prisma.session.deleteMany({ where: { userId } }),
    prisma.user.update({
      where: { id: userId },
      data: {
        isRevoked: true,
        revokedAt: new Date()
      }
    })
  ]);

  revalidateAdminUsers();
}

export async function restoreUserAccess(formData: FormData) {
  await requireAdminId();
  const userId = getUserId(formData);

  await prisma.user.update({
    where: { id: userId },
    data: {
      isRevoked: false,
      revokedAt: null
    }
  });

  revalidateAdminUsers();
}

export async function setUserRole(formData: FormData) {
  const adminId = await requireAdminId();
  const userId = getUserId(formData);
  const role = formData.get("role");

  if (role !== UserRole.ADMIN && role !== UserRole.USER) {
    throw new Error("Invalid role.");
  }

  if (userId === adminId && role !== UserRole.ADMIN) {
    throw new Error("You cannot remove your own admin role.");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role }
  });

  revalidateAdminUsers();
}
