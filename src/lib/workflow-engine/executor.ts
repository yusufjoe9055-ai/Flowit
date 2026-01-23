import { db } from "@/lib/db";
// import * as cronParser from "cron-parser";

interface NodeData {
    id: string;
    type: string;
    data: {
        label: string;
        type: string;
        config: Record<string, unknown>;
    };
}

interface EdgeData {
    id: string;
    source: string;
    target: string;
    sourceHandle?: string;
}

interface ExecutionContext {
    input: Record<string, unknown>;
    variables: Record<string, unknown>;
    nodeResults: Record<string, { status: string; output: unknown; error?: string }>;
}

// Helper to replace variables in string
function replaceVariables(text: string, context: ExecutionContext): string {
    return text.replace(/\{\{(.*?)\}\}/g, (_, path) => {
        const value = getValue(path.trim(), { ...context.input, ...context.variables });
        return value !== undefined ? String(value) : "";
    });
}

// Get value from context (supports dot notation)
const getValue = (path: string, obj: Record<string, unknown>): unknown => {
    return path.split(".").reduce((acc: unknown, key) => {
        if (acc && typeof acc === "object") {
            return (acc as Record<string, unknown>)[key];
        }
        return undefined;
    }, obj);
};

// Node executor functions
const nodeExecutors: Record<string, (node: NodeData, ctx: ExecutionContext) => Promise<unknown>> = {
    // Triggers just pass through input
    webhook: async (node, ctx) => ctx.input,
    "trigger-webhook": async (node, ctx) => ctx.input,

    schedule: async (node, ctx) => {
        const config = node.data.config;
        if (config.cron) {
            try {
                // eslint-disable-next-line @typescript-eslint/no-var-requires
                const cronParser = require("cron-parser");
                const interval = cronParser.parseExpression(config.cron as string);
                const next = interval.next().toDate();

                return {
                    executionTime: new Date().toISOString(),
                    nextRun: next.toISOString(),
                    triggered: true
                };
            } catch (e) {
                console.warn("Invalid cron expression", e);
                return { error: "Invalid cron expression" };
            }
        }
        return { executionTime: new Date().toISOString() };
    },
    "trigger-schedule": async (node, ctx) => {
        // Reuse schedule logic
        return nodeExecutors.schedule(node, ctx);
    },

    form: async (node, ctx) => ctx.input,

    // Actions
    email: async (node, ctx) => {
        const config = node.data.config;
        const body = replaceVariables((config.body as string) || "", ctx);
        const subject = replaceVariables((config.subject as string) || "", ctx);

        // In production, this would use an email service
        console.log("Sending email:", {
            to: config.to,
            subject: subject,
            body: body,
        });
        return { sent: true, to: config.to, subject, body };
    },

    "send-email": async (node, ctx) => {
        return nodeExecutors.email(node, ctx);
    },
    "action-email": async (node, ctx) => {
        return nodeExecutors.email(node, ctx);
    },

    http: async (node, ctx) => {
        const config = node.data.config;
        const url = config.url as string;
        const method = (config.method as string) || "GET";

        if (!url) {
            throw new Error("HTTP URL is required");
        }

        try {
            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    ...(config.headers as Record<string, string> || {}),
                },
                ...(method !== "GET" && config.body
                    ? { body: JSON.stringify(config.body) }
                    : {}),
            });

            const data = await response.json().catch(() => null);
            return {
                status: response.status,
                ok: response.ok,
                data,
            };
        } catch (error) {
            throw new Error(`HTTP request failed: ${(error as Error).message}`);
        }
    },

    "http-request": async (node, ctx) => {
        return nodeExecutors.http(node, ctx);
    },
    "action-http": async (node, ctx) => {
        return nodeExecutors.http(node, ctx);
    },

    slack: async (node, ctx) => {
        const config = node.data.config;
        const webhookUrl = config.webhookUrl as string;
        const message = replaceVariables((config.message as string) || "", ctx);

        if (!webhookUrl) {
            throw new Error("Slack webhook URL is required");
        }

        try {
            const response = await fetch(webhookUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: message || "Workflow notification" }),
            });

            return { sent: response.ok };
        } catch (error) {
            throw new Error(`Slack message failed: ${(error as Error).message}`);
        }
    },

    "slack-message": async (node, ctx) => {
        return nodeExecutors.slack(node, ctx);
    },
    "action-slack": async (node, ctx) => {
        return nodeExecutors.slack(node, ctx);
    },

    // Conditions
    condition: async (node, ctx) => {
        const config = node.data.config;
        const field = config.field as string;
        const operator = config.operator as string;
        const compareValue = config.value;



        const fieldValue = getValue(field, { ...ctx.input, ...ctx.variables });

        let result = false;
        switch (operator) {
            case "equals":
            case "==":
                result = fieldValue == compareValue;
                break;
            case "not_equals":
            case "!=":
                result = fieldValue != compareValue;
                break;
            case "contains":
                result = String(fieldValue).includes(String(compareValue));
                break;
            case "greater_than":
            case ">":
                result = Number(fieldValue) > Number(compareValue);
                break;
            case "less_than":
            case "<":
                result = Number(fieldValue) < Number(compareValue);
                break;
            case "exists":
                result = fieldValue !== undefined && fieldValue !== null;
                break;
            default:
                result = !!fieldValue;
        }

        return { condition: result };
    },
    "logic-condition": async (node, ctx) => {
        return nodeExecutors.condition(node, ctx);
    },
};

export async function executeWorkflow(
    workflowId: string,
    userId: string,
    input: Record<string, unknown> = {}
): Promise<{ success: boolean; output: unknown; executionId: string }> {
    // Get workflow
    const workflow = await db.workflow.findFirst({
        where: { id: workflowId, userId },
    });

    if (!workflow) {
        throw new Error("Workflow not found");
    }

    // Create execution log
    const execution = await db.executionLog.create({
        data: {
            workflowId,
            userId,
            status: "RUNNING",
            input: input as object,
            startedAt: new Date(),
        },
    });

    const nodes = workflow.nodes as unknown as NodeData[];
    const edges = workflow.edges as unknown as EdgeData[];

    const ctx: ExecutionContext = {
        input,
        variables: {},
        nodeResults: {},
    };

    try {
        // Find trigger nodes (nodes with no incoming edges)
        const targetNodeIds = new Set(edges.map((e) => e.target));
        const triggerNodes = nodes.filter((n) => !targetNodeIds.has(n.id));

        // Build adjacency list
        const adjacencyList = new Map<string, { nodeId: string; handle?: string }[]>();
        for (const edge of edges) {
            if (!adjacencyList.has(edge.source)) {
                adjacencyList.set(edge.source, []);
            }
            adjacencyList.get(edge.source)!.push({
                nodeId: edge.target,
                handle: edge.sourceHandle,
            });
        }

        // Execute nodes in order using BFS
        const queue = triggerNodes.map((n) => n.id);
        const visited = new Set<string>();

        while (queue.length > 0) {
            const currentId = queue.shift()!;
            if (visited.has(currentId)) continue;
            visited.add(currentId);

            const node = nodes.find((n) => n.id === currentId);
            if (!node) continue;

            const nodeType = node.data.type.toLowerCase();
            const executor = nodeExecutors[nodeType];

            if (!executor) {
                console.warn(`No executor for node type: ${nodeType}`);
                ctx.nodeResults[currentId] = {
                    status: "skipped",
                    output: null,
                };
            } else {
                try {
                    const output = await executor(node, ctx);
                    ctx.nodeResults[currentId] = {
                        status: "success",
                        output,
                    };
                    ctx.variables[currentId] = output;

                    // Handle condition branching
                    if (nodeType === "condition" && output && typeof output === "object") {
                        const conditionResult = (output as { condition: boolean }).condition;
                        const nextNodes = adjacencyList.get(currentId) || [];
                        for (const next of nextNodes) {
                            if (
                                (conditionResult && next.handle === "true") ||
                                (!conditionResult && next.handle === "false") ||
                                !next.handle
                            ) {
                                queue.push(next.nodeId);
                            }
                        }
                        continue;
                    }
                } catch (error) {
                    ctx.nodeResults[currentId] = {
                        status: "error",
                        output: null,
                        error: (error as Error).message,
                    };
                    throw error;
                }
            }

            // Add next nodes to queue
            const nextNodes = adjacencyList.get(currentId) || [];
            for (const next of nextNodes) {
                queue.push(next.nodeId);
            }
        }

        // Update execution log - success
        const endTime = new Date();
        const duration = endTime.getTime() - execution.startedAt.getTime();

        await db.executionLog.update({
            where: { id: execution.id },
            data: {
                status: "SUCCESS",
                output: ctx.nodeResults as object,
                nodeResults: ctx.nodeResults as object,
                durationMs: duration,
                completedAt: endTime,
            },
        });

        // Update workflow stats
        await db.workflow.update({
            where: { id: workflowId },
            data: {
                totalRuns: { increment: 1 },
                successRuns: { increment: 1 },
                lastRunAt: endTime,
            },
        });

        return {
            success: true,
            output: ctx.nodeResults,
            executionId: execution.id,
        };
    } catch (error) {
        // Update execution log - failure
        const endTime = new Date();
        const duration = endTime.getTime() - execution.startedAt.getTime();

        await db.executionLog.update({
            where: { id: execution.id },
            data: {
                status: "FAILED",
                output: ctx.nodeResults as object,
                nodeResults: ctx.nodeResults as object,
                error: (error as Error).message,
                durationMs: duration,
                completedAt: endTime,
            },
        });

        // Update workflow stats
        await db.workflow.update({
            where: { id: workflowId },
            data: {
                totalRuns: { increment: 1 },
                failedRuns: { increment: 1 },
                lastRunAt: endTime,
            },
        });

        return {
            success: false,
            output: {
                error: (error as Error).message,
                nodeResults: ctx.nodeResults,
            },
            executionId: execution.id,
        };
    }
}
