import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { SUBSCRIPTION_LIMITS } from "@/lib/stripe";

const createWorkflowSchema = z.object({
    name: z.string().min(1, "Name is required").max(100),
    description: z.string().max(500).optional(),
    template: z.string().optional(),
});

// Template definitions
const templates: Record<string, { nodes: object[]; edges: object[] }> = {
    blank: { nodes: [], edges: [] },
    "email-notification": {
        nodes: [
            {
                id: "trigger-1",
                type: "trigger",
                position: { x: 250, y: 50 },
                data: {
                    label: "Webhook Trigger",
                    type: "webhook",
                    config: {},
                },
            },
            {
                id: "action-1",
                type: "action",
                position: { x: 250, y: 200 },
                data: {
                    label: "Send Email",
                    type: "email",
                    config: {
                        to: "",
                        subject: "",
                        body: "",
                    },
                },
            },
        ],
        edges: [
            {
                id: "edge-1",
                source: "trigger-1",
                target: "action-1",
                animated: true,
            },
        ],
    },
    "scheduled-task": {
        nodes: [
            {
                id: "trigger-1",
                type: "trigger",
                position: { x: 250, y: 50 },
                data: {
                    label: "Schedule",
                    type: "schedule",
                    config: { cron: "0 9 * * 1" }, // Every Monday at 9am
                },
            },
            {
                id: "action-1",
                type: "action",
                position: { x: 250, y: 200 },
                data: {
                    label: "HTTP Request",
                    type: "http",
                    config: {
                        method: "GET",
                        url: "",
                    },
                },
            },
        ],
        edges: [
            {
                id: "edge-1",
                source: "trigger-1",
                target: "action-1",
                animated: true,
            },
        ],
    },
    "webhook-handler": {
        nodes: [
            {
                id: "trigger-1",
                type: "trigger",
                position: { x: 250, y: 50 },
                data: {
                    label: "Webhook",
                    type: "webhook",
                    config: {},
                },
            },
            {
                id: "condition-1",
                type: "condition",
                position: { x: 250, y: 200 },
                data: {
                    label: "Check Data",
                    type: "condition",
                    config: {
                        field: "data.status",
                        operator: "equals",
                        value: "success",
                    },
                },
            },
            {
                id: "action-1",
                type: "action",
                position: { x: 100, y: 350 },
                data: {
                    label: "On Success",
                    type: "http",
                    config: {},
                },
            },
            {
                id: "action-2",
                type: "action",
                position: { x: 400, y: 350 },
                data: {
                    label: "On Failure",
                    type: "http",
                    config: {},
                },
            },
        ],
        edges: [
            { id: "edge-1", source: "trigger-1", target: "condition-1", animated: true },
            { id: "edge-2", source: "condition-1", target: "action-1", sourceHandle: "true" },
            { id: "edge-3", source: "condition-1", target: "action-2", sourceHandle: "false" },
        ],
    },
};

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const workflows = await db.workflow.findMany({
            where: { userId: session.user.id },
            orderBy: { updatedAt: "desc" },
            select: {
                id: true,
                name: true,
                description: true,
                isActive: true,
                totalRuns: true,
                successRuns: true,
                lastRunAt: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        return NextResponse.json(workflows);
    } catch (error) {
        console.error("Error fetching workflows:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { name, description, template } = createWorkflowSchema.parse(body);

        // Check workflow limit
        const user = await db.user.findUnique({
            where: { id: session.user.id },
            select: { subscriptionStatus: true },
        });

        const tier = (user?.subscriptionStatus || "FREE") as keyof typeof SUBSCRIPTION_LIMITS;
        const limit = SUBSCRIPTION_LIMITS[tier].maxWorkflows;

        if (limit > 0) {
            const currentCount = await db.workflow.count({
                where: { userId: session.user.id },
            });

            if (currentCount >= limit) {
                return NextResponse.json(
                    { error: "Workflow limit reached. Upgrade to Pro for unlimited workflows." },
                    { status: 403 }
                );
            }
        }

        // Get template data
        const templateData = templates[template || "blank"] || templates.blank;

        // Create workflow
        const workflow = await db.workflow.create({
            data: {
                userId: session.user.id,
                name,
                description: description || null,
                nodes: templateData.nodes,
                edges: templateData.edges,
                webhookId: uuidv4(),
                webhookSecret: uuidv4(),
            },
        });

        return NextResponse.json({ id: workflow.id, webhookId: workflow.webhookId });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: error.errors[0].message },
                { status: 400 }
            );
        }

        console.error("Error creating workflow:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
