import { DefaultSession } from "next-auth";
import { UserRole } from "@prisma/client";

declare module "next-auth" {
  interface User {
    role: UserRole;
    isRevoked?: boolean;
  }

  interface Session {
    user: {
      id: string;
      role: UserRole;
      isRevoked?: boolean;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
    isRevoked?: boolean;
    lastActiveSync?: number;
  }
}
