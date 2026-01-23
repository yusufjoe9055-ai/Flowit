import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Workflow, MoreVertical, Play, Pause, Trash2, Copy, Pencil } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WorkflowActions } from "@/components/workflow-actions";

async function getWorkflows(userId: string) {
    return db.workflow.findMany({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        select: {
            id: true,
            name: true,
            description: true,
            isActive: true,
            totalRuns: true,
            successRuns: true,
            failedRuns: true,
            lastRunAt: true,
            createdAt: true,
            updatedAt: true,
            webhookId: true,
        },
    });
}

async function getWorkflowCount(userId: string) {
    return db.workflow.count({ where: { userId } });
}

export default async function WorkflowsPage() {
    const session = await auth();
    if (!session?.user?.id) return null;

    const [workflows, count] = await Promise.all([
        getWorkflows(session.user.id),
        getWorkflowCount(session.user.id),
    ]);

    const isPro = session.user.subscriptionStatus === "PRO";
    const maxWorkflows = isPro ? Infinity : 3;
    const canCreate = count < maxWorkflows;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Workflows</h1>
                    <p className="text-muted-foreground">
                        Create and manage your automated workflows
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    {!isPro && (
                        <span className="text-sm text-muted-foreground">
                            {count}/{maxWorkflows} workflows used
                        </span>
                    )}
                    <Link href={canCreate ? "/workflows/new" : "/settings"}>
                        <Button variant="gradient" disabled={!canCreate}>
                            <Plus className="mr-2 h-5 w-5" />
                            {canCreate ? "New Workflow" : "Upgrade to Pro"}
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Workflows Grid */}
            {workflows.length === 0 ? (
                <Card className="py-16">
                    <div className="flex flex-col items-center justify-center text-center">
                        <div className="mb-4 rounded-full bg-indigo-100 p-6 dark:bg-indigo-500/10">
                            <Workflow className="h-12 w-12 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <h3 className="mb-2 text-xl font-semibold">No workflows yet</h3>
                        <p className="mb-6 max-w-sm text-muted-foreground">
                            Workflows automate repetitive tasks. Create your first one to start
                            saving time.
                        </p>
                        <Link href="/workflows/new">
                            <Button variant="gradient" size="lg">
                                <Plus className="mr-2 h-5 w-5" />
                                Create Your First Workflow
                            </Button>
                        </Link>
                    </div>
                </Card>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {workflows.map((workflow) => (
                        <Card
                            key={workflow.id}
                            className="group relative overflow-hidden transition-all hover:shadow-lg"
                        >
                            <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
                                <WorkflowActions workflowId={workflow.id} />
                            </div>

                            <Link href={`/builder/${workflow.id}`}>
                                <CardHeader className="pb-3">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                                            <Workflow className="h-5 w-5 text-white" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <CardTitle className="truncate text-lg">
                                                {workflow.name}
                                            </CardTitle>
                                            <CardDescription className="line-clamp-2">
                                                {workflow.description || "No description"}
                                            </CardDescription>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1 text-sm">
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Play className="h-4 w-4" />
                                                <span>{workflow.totalRuns} runs</span>
                                                {workflow.totalRuns > 0 && (
                                                    <span className="text-green-600">
                                                        ({Math.round((workflow.successRuns / workflow.totalRuns) * 100)}% success)
                                                    </span>
                                                )}
                                            </div>
                                            {workflow.lastRunAt && (
                                                <div className="text-xs text-muted-foreground">
                                                    Last run: {formatDateTime(workflow.lastRunAt)}
                                                </div>
                                            )}
                                        </div>
                                        <Badge variant={workflow.isActive ? "success" : "secondary"}>
                                            {workflow.isActive ? (
                                                <>
                                                    <Play className="mr-1 h-3 w-3" /> Active
                                                </>
                                            ) : (
                                                <>
                                                    <Pause className="mr-1 h-3 w-3" /> Inactive
                                                </>
                                            )}
                                        </Badge>
                                    </div>
                                </CardContent>
                            </Link>
                        </Card>
                    ))}

                    {/* Create new card */}
                    {canCreate && (
                        <Link href="/workflows/new">
                            <Card className="flex h-full min-h-[200px] cursor-pointer items-center justify-center border-2 border-dashed transition-all hover:border-indigo-400 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/5">
                                <div className="text-center">
                                    <div className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-500/10">
                                        <Plus className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                                    </div>
                                    <p className="font-medium text-indigo-600 dark:text-indigo-400">
                                        Create New Workflow
                                    </p>
                                </div>
                            </Card>
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
}
