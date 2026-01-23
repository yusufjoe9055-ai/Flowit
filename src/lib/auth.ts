import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export const { handlers, signIn, signOut, auth } = NextAuth({
    adapter: PrismaAdapter(db),
    session: {
        strategy: "jwt",
    },
    debug: process.env.NODE_ENV === "development",
    pages: {
        signIn: "/login",

        error: "/login",
    },
    providers: [
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
        Credentials({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Email and password are required");
                }

                const user = await db.user.findUnique({
                    where: { email: credentials.email as string },
                });

                if (!user || !user.password) {
                    throw new Error("Invalid credentials");
                }

                const isValid = await bcrypt.compare(
                    credentials.password as string,
                    user.password
                );

                if (!isValid) {
                    throw new Error("Invalid credentials");
                }

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    image: user.image,
                };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user, trigger, session }) {
            if (user) {
                token.id = user.id;
            }

            // Handle session updates
            if (trigger === "update" && session) {
                token = { ...token, ...session };
            }

            // Fetch subscription status from database
            if (token.id) {
                const dbUser = await db.user.findUnique({
                    where: { id: token.id as string },
                    select: {
                        subscriptionStatus: true,
                        subscriptionEndsAt: true,
                    },
                });

                if (dbUser) {
                    token.subscriptionStatus = dbUser.subscriptionStatus;
                    token.subscriptionEndsAt = dbUser.subscriptionEndsAt;
                }
            }

            return token;
        },
        async session({ session, token }) {
            if (token && session.user) {
                session.user.id = token.id as string;
                session.user.subscriptionStatus = (token.subscriptionStatus as string) || "FREE";
                session.user.subscriptionEndsAt = (token.subscriptionEndsAt as Date) || null;
            }
            return session;
        },
    },
    events: {
        async createUser({ user }) {
            // Initialize default values for new users
            await db.user.update({
                where: { id: user.id },
                data: {
                    subscriptionStatus: "FREE",
                },
            });
        },
    },
    trustHost: true,
});

// Helper to get current user in server components
export async function getCurrentUser() {
    const session = await auth();
    if (!session?.user?.id) return null;

    return db.user.findUnique({
        where: { id: session.user.id },
        select: {
            id: true,
            name: true,
            email: true,
            image: true,
            subscriptionStatus: true,
            subscriptionEndsAt: true,
            createdAt: true,
        },
    });
}

// Check if user has active Pro subscription
export async function isPro(userId: string): Promise<boolean> {
    const user = await db.user.findUnique({
        where: { id: userId },
        select: {
            subscriptionStatus: true,
            subscriptionEndsAt: true,
        },
    });

    if (!user) return false;
    if (user.subscriptionStatus !== "PRO") return false;
    if (user.subscriptionEndsAt && new Date() > user.subscriptionEndsAt) return false;

    return true;
}
