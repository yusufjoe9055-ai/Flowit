import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { analyzeWorkflowsForSuggestions } from "@/lib/gemini";
import { db } from "@/lib/db";
import { SUBSCRIPTION_LIMITS } from "@/lib/stripe";

export async function POST() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const user = await db.user.findUnique({
            where: { id: session.user.id },
            select: { subscriptionStatus: true },
        });

        const tier = (user?.subscriptionStatus || "FREE") as keyof typeof SUBSCRIPTION_LIMITS;

        const suggestions = await analyzeWorkflowsForSuggestions(
            session.user.id,
            tier
        );

        return NextResponse.json({ suggestions });
    } catch (error) {
        const message = (error as Error).message;

        if (message.includes("limit reached")) {
            return NextResponse.json(
                { error: message },
                { status: 429 }
            );
        }

        console.error("Error getting AI suggestions:", error);
        return NextResponse.json(
            { error: "Failed to get suggestions" },
            { status: 500 }
        );
    }
}
