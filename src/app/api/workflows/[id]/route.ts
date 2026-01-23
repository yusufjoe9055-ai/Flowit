import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const updateWorkflowSchema = z.object({
    name: z.string().min(1).max(100).optional(),
    description: z.string().max(500).optional(),
    nodes: z.array(z.any()).optional(),
    edges: z.array(z.any()).optional(),
    isActive: z.boolean().optional(),
});

export async function GET(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const workflow = await db.workflow.findFirst({
            where: {
                id: params.id,
                userId: session.user.id,
            },
            include: {
                executions: {
                    take: 10,
                    orderBy: { startedAt: "desc" },
                },
            },
        });

        if (!workflow) {
            return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
        }

        return NextResponse.json(workflow);
    } catch (error) {
        console.error("Error fetching workflow:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const data = updateWorkflowSchema.parse(body);

        // Verify ownership
        const existing = await db.workflow.findFirst({
            where: {
                id: params.id,
                userId: session.user.id,
            },
        });

        if (!existing) {
            return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
        }

        const workflow = await db.workflow.update({
            where: { id: params.id },
            data: {
                ...(data.name && { name: data.name }),
                ...(data.description !== undefined && { description: data.description }),
                ...(data.nodes && { nodes: data.nodes }),
                ...(data.edges && { edges: data.edges }),
                ...(data.isActive !== undefined && { isActive: data.isActive }),
                updatedAt: new Date(),
            },
        });

        return NextResponse.json(workflow);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: error.errors[0].message },
                { status: 400 }
            );
        }

        console.error("Error updating workflow:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Verify ownership
        const existing = await db.workflow.findFirst({
            where: {
                id: params.id,
                userId: session.user.id,
            },
        });

        if (!existing) {
            return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
        }

        await db.workflow.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting workflow:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
