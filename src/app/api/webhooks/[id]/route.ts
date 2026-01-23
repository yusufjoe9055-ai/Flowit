import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { executeWorkflow } from "@/lib/workflow-engine/executor";

export async function POST(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        // Find workflow by webhook ID
        const workflow = await db.workflow.findFirst({
            where: { webhookId: params.id },
            select: { id: true, userId: true, isActive: true, webhookSecret: true },
        });

        if (!workflow) {
            return NextResponse.json(
                { error: "Webhook not found" },
                { status: 404 }
            );
        }

        if (!workflow.isActive) {
            return NextResponse.json(
                { error: "Workflow is not active" },
                { status: 400 }
            );
        }

        // Optional: Verify webhook secret
        const authHeader = req.headers.get("authorization");
        if (workflow.webhookSecret && authHeader) {
            const token = authHeader.replace("Bearer ", "");
            if (token !== workflow.webhookSecret) {
                return NextResponse.json(
                    { error: "Invalid webhook secret" },
                    { status: 401 }
                );
            }
        }

        // Parse input
        let input: Record<string, unknown> = {};
        const contentType = req.headers.get("content-type");

        if (contentType?.includes("application/json")) {
            try {
                input = await req.json();
            } catch {
                // Invalid JSON, use empty object
            }
        } else if (contentType?.includes("application/x-www-form-urlencoded")) {
            const text = await req.text();
            const params = new URLSearchParams(text);
            input = Object.fromEntries(params.entries());
        }

        // Add request metadata
        input._webhook = {
            id: params.id,
            timestamp: new Date().toISOString(),
            method: req.method,
            headers: Object.fromEntries(
                [...req.headers.entries()].filter(
                    ([key]) => !key.toLowerCase().includes("authorization")
                )
            ),
        };

        // Execute workflow
        const result = await executeWorkflow(workflow.id, workflow.userId, input);

        return NextResponse.json({
            success: result.success,
            executionId: result.executionId,
        });
    } catch (error) {
        console.error("Webhook execution error:", error);
        return NextResponse.json(
            {
                error: "Webhook execution failed",
                details: error instanceof Error ? error.message : String(error)
            },
            { status: 500 }
        );
    }
}

// Also support GET for simple triggers
export async function GET(
    req: Request,
    { params }: { params: { id: string } }
) {
    const url = new URL(req.url);
    const input = Object.fromEntries(url.searchParams.entries());

    // Convert to POST request with query params as input
    const headers = new Headers(req.headers);
    headers.set("Content-Type", "application/json");

    const modifiedReq = new Request(req.url, {
        method: "POST",
        headers,
        body: JSON.stringify(input),
    });

    return POST(modifiedReq, { params });
}
