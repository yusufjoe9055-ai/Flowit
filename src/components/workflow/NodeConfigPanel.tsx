"use client";

import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Node } from "reactflow";

interface NodeConfigPanelProps {
    node: Node | null;
    isOpen: boolean;
    onClose: () => void;
    onUpdate: (nodeId: string, data: any) => void;
    webhookUrlPrefix?: string;
}

export function NodeConfigPanel({ node, isOpen, onClose, onUpdate, webhookUrlPrefix }: NodeConfigPanelProps) {
    const [config, setConfig] = useState<any>({});

    useEffect(() => {
        if (node) {
            setConfig(node.data.config || {});
        }
    }, [node]);

    const handleChange = (key: string, value: any) => {
        const newConfig = { ...config, [key]: value };
        setConfig(newConfig);
        if (node) {
            onUpdate(node.id, {
                ...node.data,
                config: newConfig,
            });
        }
    };

    if (!node) return null;

    const renderForm = () => {
        // Handle both old "webhook" and new "trigger-webhook" types
        const type = node.data.type || node.type;

        switch (type) {
            case "webhook":
            case "trigger-webhook":
                return (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Webhook URL</Label>
                            <div className="flex items-center gap-2">
                                <code className="flex-1 rounded bg-slate-100 p-2 text-xs font-mono break-all dark:bg-slate-800">
                                    {webhookUrlPrefix}
                                </code>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        navigator.clipboard.writeText(webhookUrlPrefix || "");
                                    }}
                                >
                                    Copy
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Make a POST request to this URL to trigger the workflow.
                            </p>
                        </div>
                    </div>
                );

            case "schedule":
            case "trigger-schedule":
                return (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="cron">Cron Expression</Label>
                            <Input
                                id="cron"
                                value={config.cron || ""}
                                onChange={(e) => handleChange("cron", e.target.value)}
                                placeholder="* * * * *"
                            />
                            <p className="text-xs text-muted-foreground">
                                Standard unix cron expression (e.g., "0 10 * * *" for 10am daily).
                            </p>
                        </div>
                    </div>
                );

            case "email":
            case "action-email":
            case "send-email":
                return (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="to">To</Label>
                            <Input
                                id="to"
                                value={config.to || ""}
                                onChange={(e) => handleChange("to", e.target.value)}
                                placeholder="recipient@example.com"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="subject">Subject</Label>
                            <Input
                                id="subject"
                                value={config.subject || ""}
                                onChange={(e) => handleChange("subject", e.target.value)}
                                placeholder="Notification Subject"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="body">Message Body</Label>
                            <Input
                                id="body"
                                value={config.body || ""}
                                onChange={(e) => handleChange("body", e.target.value)}
                                placeholder="Hello world!"
                            />
                            <p className="text-xs text-muted-foreground">
                                You can use {'{{variable}}'} syntax.
                            </p>
                        </div>
                    </div>
                );
            case "http":
            case "action-http":
            case "http-request":
                return (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="method">Method</Label>
                            <Select
                                value={config.method || "GET"}
                                onValueChange={(val: string) => handleChange("method", val)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="GET">GET</SelectItem>
                                    <SelectItem value="POST">POST</SelectItem>
                                    <SelectItem value="PUT">PUT</SelectItem>
                                    <SelectItem value="DELETE">DELETE</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="url">URL</Label>
                            <Input
                                id="url"
                                value={config.url || ""}
                                onChange={(e) => handleChange("url", e.target.value)}
                                placeholder="https://api.example.com/data"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="headers">Headers (JSON)</Label>
                            <Input
                                id="headers"
                                value={typeof config.headers === 'string' ? config.headers : JSON.stringify(config.headers || {})}
                                onChange={(e) => {
                                    try {
                                        // Allow typing freely, but save valid JSON when possible or string
                                        handleChange("headers", e.target.value);
                                    } catch { }
                                }}
                                placeholder='{"Content-Type": "application/json"}'
                            />
                        </div>
                        {config.method !== 'GET' && (
                            <div className="space-y-2">
                                <Label htmlFor="body">Body (JSON)</Label>
                                <Input
                                    id="body"
                                    value={typeof config.body === 'string' ? config.body : JSON.stringify(config.body || {})}
                                    onChange={(e) => handleChange("body", e.target.value)}
                                    placeholder='{"key": "value"}'
                                />
                            </div>
                        )}
                    </div>
                );

            case "slack":
            case "action-slack":
            case "slack-message":
                return (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="webhookUrl">Slack Webhook URL</Label>
                            <Input
                                id="webhookUrl"
                                value={config.webhookUrl || ""}
                                onChange={(e) => handleChange("webhookUrl", e.target.value)}
                                placeholder="https://hooks.slack.com/services/..."
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="message">Message</Label>
                            <Input
                                id="message"
                                value={config.message || ""}
                                onChange={(e) => handleChange("message", e.target.value)}
                                placeholder="Hello from FlowIt!"
                            />
                        </div>
                    </div>
                );

            case "condition":
            case "logic-condition":
                return (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="field">Field</Label>
                            <Input
                                id="field"
                                value={config.field || ""}
                                onChange={(e) => handleChange("field", e.target.value)}
                                placeholder="e.g. data.status or 200"
                            />
                            <p className="text-xs text-muted-foreground">
                                Variable path (e.g. <code>step_1.output.status</code>)
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="operator">Operator</Label>
                            <Select
                                value={config.operator || "equals"}
                                onValueChange={(val: string) => handleChange("operator", val)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="equals">Equals (==)</SelectItem>
                                    <SelectItem value="not_equals">Not Equals (!=)</SelectItem>
                                    <SelectItem value="greater_than">Greater Than (&gt;)</SelectItem>
                                    <SelectItem value="less_than">Less Than (&lt;)</SelectItem>
                                    <SelectItem value="contains">Contains</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="value">Value</Label>
                            <Input
                                id="value"
                                value={config.value || ""}
                                onChange={(e) => handleChange("value", e.target.value)}
                                placeholder="Value to compare against"
                            />
                        </div>
                    </div>
                );

            default:
                return <div className="text-sm text-muted-foreground">No configuration available for this node type.</div>;
        }
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Configure Node</SheetTitle>
                    <SheetDescription>
                        Edit the settings for <Badge variant="outline">{node.data.label}</Badge>
                    </SheetDescription>
                </SheetHeader>
                <Separator className="my-6" />
                {renderForm()}
            </SheetContent>
        </Sheet>
    );
}
