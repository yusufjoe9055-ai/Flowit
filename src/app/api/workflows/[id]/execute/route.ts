import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { executeWorkflow } from "@/lib/workflow-engine/executor";
import { db } from "@/lib/db";
import { SUBSCRIPTION_LIMITS } from "@/lib/stripe";

export async function POST(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Check execution limits
        const user = await db.user.findUnique({
            where: { id: session.user.id },
            select: { subscriptionStatus: true },
        });

        const tier = (user?.subscriptionStatus || "FREE") as keyof typeof SUBSCRIPTION_LIMITS;
        const limit = SUBSCRIPTION_LIMITS[tier].maxExecutionsPerMonth;

        // Check this month's executions
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const executionCount = await db.executionLog.count({
            where: {
                userId: session.user.id,
                startedAt: { gte: startOfMonth },
            },
        });

        if (executionCount >= limit) {
            return NextResponse.json(
                { error: "Monthly execution limit reached. Upgrade to Pro for more executions." },
                { status: 403 }
            );
        }

        // Get input from request body
        let input = {};
        try {
            const body = await req.json();
            input = body.input || body;
        } catch {
            // No body or invalid JSON is fine
        }

        // Execute workflow
        const result = await executeWorkflow(params.id, session.user.id, input);

        return NextResponse.json(result);
    } catch (error) {
        console.error("Error executing workflow:", error);
        return NextResponse.json(
            { error: (error as Error).message || "Execution failed" },
            { status: 500 }
        );
    }
}
