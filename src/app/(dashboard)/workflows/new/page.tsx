"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Loader2, Zap, Mail, Clock, Webhook, FileText, MessageSquare } from "lucide-react";
import Link from "next/link";

const templates = [
    {
        id: "blank",
        name: "Blank Workflow",
        description: "Start from scratch",
        icon: Zap,
        color: "from-gray-500 to-gray-600",
    },
    {
        id: "email-notification",
        name: "Email Notification",
        description: "Send emails on trigger events",
        icon: Mail,
        color: "from-blue-500 to-cyan-500",
    },
    {
        id: "scheduled-task",
        name: "Scheduled Task",
        description: "Run tasks on a schedule",
        icon: Clock,
        color: "from-orange-500 to-red-500",
    },
    {
        id: "webhook-handler",
        name: "Webhook Handler",
        description: "Process incoming webhook data",
        icon: Webhook,
        color: "from-green-500 to-emerald-500",
    },
    {
        id: "form-processor",
        name: "Form Processor",
        description: "Handle form submissions",
        icon: FileText,
        color: "from-purple-500 to-pink-500",
    },
    {
        id: "slack-notification",
        name: "Slack Notification",
        description: "Send messages to Slack",
        icon: MessageSquare,
        color: "from-indigo-500 to-blue-500",
    },
];

export default function NewWorkflowPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [selectedTemplate, setSelectedTemplate] = useState("blank");
    const [isCreating, setIsCreating] = useState(false);
    const [error, setError] = useState("");

    const handleCreate = async () => {
        if (!name.trim()) {
            setError("Please enter a workflow name");
            return;
        }

        setIsCreating(true);
        setError("");

        try {
            const res = await fetch("/api/workflows", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: name.trim(),
                    description: description.trim(),
                    template: selectedTemplate,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Failed to create workflow");
                return;
            }

            router.push(`/builder/${data.id}`);
        } catch {
            setError("An error occurred. Please try again.");
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <div className="mx-auto max-w-4xl space-y-8">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href="/workflows">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Create Workflow</h1>
                    <p className="text-muted-foreground">
                        Set up a new automated workflow
                    </p>
                </div>
            </div>

            {/* Form */}
            <Card>
                <CardHeader>
                    <CardTitle>Workflow Details</CardTitle>
                    <CardDescription>
                        Give your workflow a name and optional description
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {error && (
                        <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-600 dark:bg-red-500/10 dark:border-red-500/50 dark:text-red-400">
                            {error}
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="name">Name *</Label>
                        <Input
                            id="name"
                            placeholder="My Awesome Workflow"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="max-w-md"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Input
                            id="description"
                            placeholder="What does this workflow do?"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="max-w-xl"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Templates */}
            <Card>
                <CardHeader>
                    <CardTitle>Choose a Template</CardTitle>
                    <CardDescription>
                        Start with a template or build from scratch
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {templates.map((template) => (
                            <button
                                key={template.id}
                                onClick={() => setSelectedTemplate(template.id)}
                                className={`flex items-start gap-3 rounded-lg border-2 p-4 text-left transition-all ${selectedTemplate === template.id
                                        ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                                        : "border-gray-200 hover:border-gray-300 dark:border-slate-700 dark:hover:border-slate-600"
                                    }`}
                            >
                                <div
                                    className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${template.color}`}
                                >
                                    <template.icon className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <h4 className="font-medium">{template.name}</h4>
                                    <p className="text-sm text-muted-foreground">
                                        {template.description}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-end gap-4">
                <Link href="/workflows">
                    <Button variant="outline">Cancel</Button>
                </Link>
                <Button
                    variant="gradient"
                    onClick={handleCreate}
                    disabled={isCreating || !name.trim()}
                >
                    {isCreating ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating...
                        </>
                    ) : (
                        "Create Workflow"
                    )}
                </Button>
            </div>
        </div>
    );
}
