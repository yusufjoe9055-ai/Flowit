"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    AreaChart,
    Area,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from "recharts";
import { TrendingUp, Clock, CheckCircle2, XCircle, Zap, Activity } from "lucide-react";

// Sample data - in production, this would come from the API
const executionData = [
    { date: "Mon", success: 24, failed: 2 },
    { date: "Tue", success: 18, failed: 1 },
    { date: "Wed", success: 32, failed: 3 },
    { date: "Thu", success: 28, failed: 0 },
    { date: "Fri", success: 35, failed: 2 },
    { date: "Sat", success: 15, failed: 1 },
    { date: "Sun", success: 12, failed: 0 },
];

const timeSavedData = [
    { week: "Week 1", minutes: 45 },
    { week: "Week 2", minutes: 72 },
    { week: "Week 3", minutes: 89 },
    { week: "Week 4", minutes: 120 },
];

const workflowPerformance = [
    { name: "Email Notifications", runs: 156, successRate: 98 },
    { name: "Data Sync", runs: 89, successRate: 95 },
    { name: "Report Generator", runs: 45, successRate: 100 },
    { name: "Slack Alerts", runs: 234, successRate: 97 },
];

const pieData = [
    { name: "Success", value: 89, color: "#22c55e" },
    { name: "Failed", value: 8, color: "#ef4444" },
    { name: "Pending", value: 3, color: "#eab308" },
];

export default function AnalyticsPage() {
    const totalExecutions = 524;
    const successRate = 96;
    const timeSaved = 326; // minutes
    const avgDuration = 1.2; // seconds

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
                <p className="text-muted-foreground">
                    Track your workflow performance and efficiency gains
                </p>
            </div>

            {/* Stats Overview */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Executions
                        </CardTitle>
                        <Activity className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{totalExecutions}</div>
                        <div className="flex items-center gap-1 text-sm text-green-600">
                            <TrendingUp className="h-4 w-4" />
                            +12% from last month
                        </div>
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
                        <div className="text-3xl font-bold text-green-600">{successRate}%</div>
                        <p className="text-sm text-muted-foreground">
                            {Math.round(totalExecutions * (successRate / 100))} successful runs
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Time Saved
                        </CardTitle>
                        <Clock className="h-5 w-5 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-blue-600">
                            {Math.floor(timeSaved / 60)}h {timeSaved % 60}m
                        </div>
                        <p className="text-sm text-muted-foreground">This month</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Avg. Duration
                        </CardTitle>
                        <Zap className="h-5 w-5 text-yellow-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{avgDuration}s</div>
                        <p className="text-sm text-muted-foreground">Per execution</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Row */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Executions Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Executions This Week</CardTitle>
                        <CardDescription>Daily workflow execution breakdown</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={executionData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                    <XAxis dataKey="date" stroke="#6b7280" />
                                    <YAxis stroke="#6b7280" />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "#fff",
                                            border: "1px solid #e5e7eb",
                                            borderRadius: "8px",
                                        }}
                                    />
                                    <Bar dataKey="success" fill="#22c55e" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="failed" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Time Saved Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Time Saved Trend</CardTitle>
                        <CardDescription>Total minutes saved per week</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={timeSavedData}>
                                    <defs>
                                        <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                    <XAxis dataKey="week" stroke="#6b7280" />
                                    <YAxis stroke="#6b7280" />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "#fff",
                                            border: "1px solid #e5e7eb",
                                            borderRadius: "8px",
                                        }}
                                        formatter={(value) => [`${value} mins`, "Time Saved"]}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="minutes"
                                        stroke="#6366f1"
                                        strokeWidth={2}
                                        fill="url(#colorMinutes)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Bottom Row */}
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Status Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle>Status Distribution</CardTitle>
                        <CardDescription>Overall execution outcomes</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[200px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-4 flex justify-center gap-4">
                            {pieData.map((entry) => (
                                <div key={entry.name} className="flex items-center gap-2">
                                    <div
                                        className="h-3 w-3 rounded-full"
                                        style={{ backgroundColor: entry.color }}
                                    />
                                    <span className="text-sm text-muted-foreground">
                                        {entry.name}: {entry.value}%
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Top Workflows */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Top Performing Workflows</CardTitle>
                        <CardDescription>Most executed workflows this month</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {workflowPerformance.map((workflow, index) => (
                                <div
                                    key={workflow.name}
                                    className="flex items-center justify-between rounded-lg border p-4"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-sm font-bold text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                                            #{index + 1}
                                        </div>
                                        <div>
                                            <p className="font-medium">{workflow.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {workflow.runs} runs this month
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <div className="flex items-center gap-1">
                                                {workflow.successRate === 100 ? (
                                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                                ) : workflow.successRate >= 95 ? (
                                                    <CheckCircle2 className="h-4 w-4 text-green-400" />
                                                ) : (
                                                    <XCircle className="h-4 w-4 text-yellow-500" />
                                                )}
                                                <span className="font-medium">{workflow.successRate}%</span>
                                            </div>
                                            <p className="text-xs text-muted-foreground">Success rate</p>
                                        </div>
                                        <Badge variant={workflow.successRate === 100 ? "success" : "secondary"}>
                                            {workflow.successRate === 100 ? "Perfect" : "Good"}
                                        </Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
