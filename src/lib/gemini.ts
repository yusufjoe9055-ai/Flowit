import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from "@/lib/db";
import { SUBSCRIPTION_LIMITS, SubscriptionTier } from "@/lib/stripe";

if (!process.env.GEMINI_API_KEY) {
    console.warn("GEMINI_API_KEY is not defined - AI features will be disabled");
}

const genAI = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;

// Rate limiting for AI requests (in-memory for simplicity)
const aiRequestCounts = new Map<string, { count: number; resetAt: Date }>();

function checkRateLimit(userId: string, tier: SubscriptionTier): boolean {
    const now = new Date();
    const limit = SUBSCRIPTION_LIMITS[tier].maxAISuggestionsPerDay;

    const userLimit = aiRequestCounts.get(userId);

    if (!userLimit || now > userLimit.resetAt) {
        // Reset at midnight
        const resetAt = new Date();
        resetAt.setHours(24, 0, 0, 0);
        aiRequestCounts.set(userId, { count: 1, resetAt });
        return true;
    }

    if (userLimit.count >= limit) {
        return false;
    }

    userLimit.count++;
    return true;
}

export interface WorkflowSuggestion {
    title: string;
    description: string;
    estimatedTimeSaved: number; // minutes
    suggestedNodes?: object[];
    suggestedEdges?: object[];
    confidenceScore: number;
}

export async function analyzeWorkflowsForSuggestions(
    userId: string,
    tier: SubscriptionTier
): Promise<WorkflowSuggestion[]> {
    if (!genAI) {
        return [];
    }

    if (!checkRateLimit(userId, tier)) {
        throw new Error("Daily AI suggestion limit reached");
    }

    // Get user's workflows and execution data
    const workflows = await db.workflow.findMany({
        where: { userId },
        include: {
            executions: {
                take: 100,
                orderBy: { startedAt: "desc" },
            },
        },
    });

    if (workflows.length === 0) {
        return [];
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Analyze the following workflow data and suggest optimizations.
  
Workflows:
${JSON.stringify(
        workflows.map((w) => ({
            name: w.name,
            description: w.description,
            nodes: w.nodes,
            edges: w.edges,
            totalRuns: w.totalRuns,
            successRate: w.totalRuns > 0 ? (w.successRuns / w.totalRuns) * 100 : 0,
            averageDuration:
                w.executions.length > 0
                    ? w.executions.reduce((acc, e) => acc + (e.durationMs || 0), 0) /
                    w.executions.length
                    : 0,
        })),
        null,
        2
    )}

Provide 1-3 specific suggestions for workflow improvements. For each suggestion:
1. Give a clear, actionable title
2. Explain the improvement and its benefits
3. Estimate time saved per month (in minutes)
4. Provide a confidence score (0-1)

Respond in JSON format:
{
  "suggestions": [
    {
      "title": "string",
      "description": "string",
      "estimatedTimeSaved": number,
      "confidenceScore": number
    }
  ]
}`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Extract JSON from response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            return [];
        }

        const parsed = JSON.parse(jsonMatch[0]);
        return parsed.suggestions || [];
    } catch (error) {
        console.error("Error generating AI suggestions:", error);
        return [];
    }
}

export async function optimizeWorkflow(
    userId: string,
    workflowId: string,
    tier: SubscriptionTier
): Promise<{ nodes: object[]; edges: object[] } | null> {
    if (!genAI) {
        return null;
    }

    if (!checkRateLimit(userId, tier)) {
        throw new Error("Daily AI suggestion limit reached");
    }

    const workflow = await db.workflow.findFirst({
        where: { id: workflowId, userId },
    });

    if (!workflow) {
        throw new Error("Workflow not found");
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const isPro = tier !== "FREE";

    const prompt = `You are an expert workflow automation architect. Your task is to analyze and optimize the following workflow for a ${tier} plan user.

Current Workflow:
Name: ${workflow.name}
Description: ${workflow.description || "No description"}
Nodes: ${JSON.stringify(workflow.nodes, null, 2)}
Edges: ${JSON.stringify(workflow.edges, null, 2)}

Requirements:
1. RETURN ONLY VALID JSON. Do not include markdown formatting (like \`\`\`json), comments, or explanations.
2. The output must strictly follow the React Flow schema for "nodes" and "edges".
3. Use the following node types: "trigger-webhook", "trigger-schedule", "action-email", "action-http", "action-slack", "logic-condition".
4. For "condition" nodes, ensure the "config" object has "field", "operator", and "value".

Optimization Goals:
1. Fix any broken connections or logical errors.
2. ${isPro ? "Implement robust error handling and conditional retry logic where appropriate." : "Ensure the workflow is functional and efficient."}
3. ${isPro ? "Use advanced logic like parallel branching if beneficial." : "Keep the workflow path linear and simple."}
4. Ensure all node configurations are complete placeholders if values are missing.

Response Format:
{
  "nodes": [
    { "id": "string", "type": "string", "position": { "x": number, "y": number }, "data": { "label": "string", "type": "string", "config": {} } }
  ],
  "edges": [
    { "id": "string", "source": "string", "target": "string", "sourceHandle": "string | null" }
  ]
}`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            return null;
        }

        return JSON.parse(jsonMatch[0]);
    } catch (error) {
        console.error("Error optimizing workflow:", error);
        return null;
    }
}
