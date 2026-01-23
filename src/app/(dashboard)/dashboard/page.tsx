import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Plus,
    Workflow,
    Play,
    CheckCircle2,
    XCircle,
    Clock,
    Sparkles,
    TrendingUp,
    Zap,
} from "lucide-react";
import { formatDateTime, formatDuration } from "@/lib/utils";

async function getStats(userId: string) {
    const [workflows, executions, recentExecutions] = await Promise.all([
        db.workflow.count({ where: { userId } }),
        db.executionLog.count({ where: { userId } }),
        db.executionLog.findMany({
            where: { userId },
            orderBy: { startedAt: "desc" },
            take: 5,
            include: { workflow: { select: { name: true } } },
        }),
    ]);

    const successfulExecutions = await db.executionLog.count({
        where: { userId, status: "SUCCESS" },
    });

    return {
        totalWorkflows: workflows,
        totalExecutions: executions,
        successRate: executions > 0 ? Math.round((successfulExecutions / executions) * 100) : 0,
        recentExecutions,
    };
}

async function getWorkflows(userId: string) {
    return db.workflow.findMany({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: {
            id: true,
            name: true,
            description: true,
            isActive: true,
            totalRuns: true,
            successRuns: true,
            lastRunAt: true,
            updatedAt: true,
        },
    });
}

function StatsCards({ stats }: { stats: Awaited<ReturnType<typeof getStats>> }) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium opacity-90">
                        Total Workflows
                    </CardTitle>
                    <Workflow className="h-5 w-5 opacity-70" />
                </CardHeader>
                <CardContent>
                    <div className="text-3xl font-bold">{stats.totalWorkflows}</div>
                    <p className="text-sm opacity-70">Active automations</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                        Total Executions
                    </CardTitle>
                    <Play className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-3xl font-bold">{stats.totalExecutions}</div>
                    <p className="text-sm text-muted-foreground">All time runs</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                        Success Rate
                    </CardTitle>
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-3xl font-bold text-green-600">{stats.successRate}%</div>
                    <p className="text-sm text-muted-foreground">Execution success</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                        Time Saved
                    </CardTitle>
                    <TrendingUp className="h-5 w-5 text-blue-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-3xl font-bold text-blue-600">
                        {Math.round(stats.totalExecutions * 2.5)}m
                    </div>
                    <p className="text-sm text-muted-foreground">Estimated savings</p>
                </CardContent>
            </Card>
        </div>
    );
}

function WorkflowsList({ workflows }: { workflows: Awaited<ReturnType<typeof getWorkflows>> }) {
    if (workflows.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 rounded-full bg-indigo-100 p-4 dark:bg-indigo-500/10">
                    <Workflow className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="mb-2 text-lg font-medium">No workflows yet</h3>
                <p className="mb-4 text-muted-foreground">
                    Create your first workflow to start automating tasks
                </p>
                <Link href="/workflows/new">
                    <Button variant="gradient">
                        <Plus className="mr-2 h-4 w-4" />
                        Create Workflow
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {workflows.map((workflow) => (
                <Link
                    key={workflow.id}
                    href={`/builder/${workflow.id}`}
                    className="block rounded-lg border bg-card p-4 transition-all hover:border-indigo-200 hover:shadow-md dark:hover:border-indigo-500/50"
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/10">
                                <Zap className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div>
                                <h4 className="font-medium">{workflow.name}</h4>
                                <p className="text-sm text-muted-foreground">
                                    {workflow.description || "No description"}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right text-sm">
                                <div className="text-muted-foreground">
                                    {workflow.totalRuns} runs
                                </div>
                                {workflow.lastRunAt && (
                                    <div className="text-xs text-muted-foreground">
                                        Last: {formatDateTime(workflow.lastRunAt)}
                                    </div>
                                )}
                            </div>
                            <Badge variant={workflow.isActive ? "success" : "secondary"}>
                                {workflow.isActive ? "Active" : "Inactive"}
                            </Badge>
                        </div>
                    </div>
                </Link>
            ))}
            <Link href="/workflows" className="block text-center">
                <Button variant="ghost" className="w-full">
                    View All Workflows
                </Button>
            </Link>
        </div>
    );
}

function RecentExecutions({ executions }: { executions: Awaited<ReturnType<typeof getStats>>["recentExecutions"] }) {
    const statusIcons = {
        PENDING: <Clock className="h-4 w-4 text-yellow-500" />,
        RUNNING: <Play className="h-4 w-4 text-blue-500 animate-pulse" />,
        SUCCESS: <CheckCircle2 className="h-4 w-4 text-green-500" />,
        FAILED: <XCircle className="h-4 w-4 text-red-500" />,
        CANCELLED: <XCircle className="h-4 w-4 text-gray-500" />,
    };

    if (executions.length === 0) {
        return (
            <p className="py-8 text-center text-muted-foreground">
                No executions yet. Run a workflow to see results here.
            </p>
        );
    }

    return (
        <div className="space-y-3">
            {executions.map((execution) => (
                <div
                    key={execution.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                >
                    <div className="flex items-center gap-3">
                        {statusIcons[execution.status]}
                        <div>
                            <p className="text-sm font-medium">{execution.workflow.name}</p>
                            <p className="text-xs text-muted-foreground">
                                {formatDateTime(execution.startedAt)}
                            </p>
                        </div>
                    </div>
                    <div className="text-right text-sm">
                        {execution.durationMs && (
                            <span className="text-muted-foreground">
                                {formatDuration(execution.durationMs)}
                            </span>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

function AISuggestions() {
    const suggestions = [
        {
            title: "Automate report generation",
            description: "Create a workflow to auto-generate weekly reports",
            timeSaved: "2 hrs/week",
        },
        {
            title: "Email notification workflow",
            description: "Set up alerts for important events",
            timeSaved: "30 min/day",
        },
    ];

    return (
        <div className="space-y-3">
            {suggestions.map((suggestion, index) => (
                <div
                    key={index}
                    className="flex items-start gap-3 rounded-lg border border-purple-200 bg-purple-50 p-4 dark:border-purple-500/30 dark:bg-purple-500/10"
                >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-500/20">
                        <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-medium text-purple-900 dark:text-purple-100">
                            {suggestion.title}
                        </h4>
                        <p className="text-sm text-purple-700 dark:text-purple-300">
                            {suggestion.description}
                        </p>
                        <p className="mt-1 text-xs text-purple-600 dark:text-purple-400">
                            Est. savings: {suggestion.timeSaved}
                        </p>
                    </div>
                    <Button size="sm" variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-100 dark:border-purple-500 dark:text-purple-300">
                        Apply
                    </Button>
                </div>
            ))}
        </div>
    );
}

export default async function DashboardPage() {
    const session = await auth();
    if (!session?.user?.id) return null;

    const [stats, workflows] = await Promise.all([
        getStats(session.user.id),
        getWorkflows(session.user.id),
    ]);

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Welcome back, {session.user.name?.split(" ")[0] || "there"}!
                    </h1>
                    <p className="text-muted-foreground">
                        Here&apos;s what&apos;s happening with your workflows
                    </p>
                </div>
                <Link href="/workflows/new">
                    <Button variant="gradient" size="lg">
                        <Plus className="mr-2 h-5 w-5" />
                        New Workflow
                    </Button>
                </Link>
            </div>

            {/* Stats */}
            <Suspense fallback={<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                    <Card key={i}>
                        <CardHeader className="pb-2">
                            <Skeleton className="h-4 w-24" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-8 w-16" />
                            <Skeleton className="mt-1 h-3 w-20" />
                        </CardContent>
                    </Card>
                ))}
            </div>}>
                <StatsCards stats={stats} />
            </Suspense>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* Recent Workflows */}
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Recent Workflows</CardTitle>
                                    <CardDescription>Your latest workflow configurations</CardDescription>
                                </div>
                                <Link href="/workflows">
                                    <Button variant="ghost" size="sm">View all</Button>
                                </Link>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <WorkflowsList workflows={workflows} />
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* AI Suggestions */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Sparkles className="h-5 w-5 text-purple-500" />
                                <CardTitle className="text-lg">AI Suggestions</CardTitle>
                            </div>
                            <CardDescription>Recommended optimizations</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <AISuggestions />
                        </CardContent>
                    </Card>

                    {/* Recent Executions */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Recent Executions</CardTitle>
                            <CardDescription>Latest workflow runs</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <RecentExecutions executions={stats.recentExecutions} />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
