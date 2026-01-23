import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createCheckoutSession } from "@/lib/stripe";
import { db } from "@/lib/db";

export async function POST() {
    try {
        const session = await auth();
        if (!session?.user?.id || !session.user.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Check if already Pro
        const user = await db.user.findUnique({
            where: { id: session.user.id },
            select: { subscriptionStatus: true },
        });

        if (user?.subscriptionStatus === "PRO") {
            return NextResponse.json(
                { error: "Already subscribed to Pro" },
                { status: 400 }
            );
        }

        const checkoutSession = await createCheckoutSession(
            session.user.id,
            session.user.email
        );

        return NextResponse.json({ url: checkoutSession.url });
    } catch (error) {
        console.error("Error creating checkout session:", error);
        return NextResponse.json(
            { error: "Failed to create checkout session" },
            { status: 500 }
        );
    }
}
