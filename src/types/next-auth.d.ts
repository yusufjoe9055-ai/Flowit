import { DefaultSession, DefaultUser } from "next-auth";
import { JWT, DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            subscriptionStatus: string;
            subscriptionEndsAt: Date | null;
        } & DefaultSession["user"];
    }

    interface User extends DefaultUser {
        subscriptionStatus?: string;
        subscriptionEndsAt?: Date | null;
    }
}

declare module "next-auth/jwt" {
    interface JWT extends DefaultJWT {
        id?: string;
        subscriptionStatus?: string;
        subscriptionEndsAt?: Date | null;
    }
}
