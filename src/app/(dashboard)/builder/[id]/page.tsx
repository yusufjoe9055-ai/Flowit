"use client";

import { useCallback, useState, useEffect } from "react";
import ReactFlow, {
    Node,
    Edge,
    Controls,
    Background,
    MiniMap,
    useNodesState,
    useEdgesState,
    addEdge,
    Connection,
    BackgroundVariant,
    Panel,
} from "reactflow";
import "reactflow/dist/style.css";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
    ArrowLeft,
    Save,
    Play,
    Loader2,
    CheckCircle2,
    Settings,
    Zap,
    GitBranch,
    Mail,
    Webhook,
    Clock,
    Globe,
    MessageSquare,
} from "lucide-react";
import Link from "next/link";
import { TriggerNode } from "@/components/workflow/nodes/TriggerNode";
import { ActionNode } from "@/components/workflow/nodes/ActionNode";
import { ConditionNode } from "@/components/workflow/nodes/ConditionNode";
import { NodeConfigPanel } from "@/components/workflow/NodeConfigPanel";

const nodeTypes = {
    trigger: TriggerNode,
    action: ActionNode,
    condition: ConditionNode,
};

const nodeTemplates = [
    { type: "trigger-webhook", icon: Webhook, label: "Webhook", color: "bg-green-500" },
    { type: "trigger-schedule", icon: Clock, label: "Schedule", color: "bg-orange-500" },
    { type: "action-email", icon: Mail, label: "Send Email", color: "bg-blue-500" },
    { type: "action-http", icon: Globe, label: "HTTP Request", color: "bg-cyan-500" },
    { type: "action-slack", icon: MessageSquare, label: "Slack Message", color: "bg-purple-500" },
    { type: "logic-condition", icon: GitBranch, label: "Condition", color: "bg-yellow-500" },
];

export default function BuilderPage() {
    const params = useParams();
    const router = useRouter();
    const workflowId = params.id as string;

    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [workflowName, setWorkflowName] = useState("Untitled Workflow");
    const [isActive, setIsActive] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isExecuting, setIsExecuting] = useState(false);
    const [webhookUrl, setWebhookUrl] = useState("");
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
    const [isConfigOpen, setIsConfigOpen] = useState(false);

    // Load workflow
    useEffect(() => {
        const loadWorkflow = async () => {
            try {
                const res = await fetch(`/api/workflows/${workflowId}`);
                if (!res.ok) {
                    router.push("/workflows");
                    return;
                }
                const data = await res.json();
                setWorkflowName(data.name);
                setIsActive(data.isActive);
                setNodes(data.nodes || []);
                setEdges(data.edges || []);
                setWebhookUrl(`${window.location.origin}/api/webhooks/${data.webhookId}`);
            } catch (error) {
                console.error("Error loading workflow:", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadWorkflow();
    }, [workflowId, router, setNodes, setEdges]);

    // Auto-save debounced
    useEffect(() => {
        if (isLoading) return;
        setIsSaved(false);
    }, [nodes, edges, isLoading]);

    const onConnect = useCallback(
        (params: Connection) => {
            setEdges((eds) => addEdge({ ...params, animated: true }, eds));
        },
        [setEdges]
    );

    const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
        setSelectedNodeId(node.id);
        setIsConfigOpen(true);
    }, []);

    const onNodeUpdate = useCallback((nodeId: string, newData: any) => {
        setNodes((nds) =>
            nds.map((node) => {
                if (node.id === nodeId) {
                    return { ...node, data: newData };
                }
                return node;
            })
        );
    }, [setNodes]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await fetch(`/api/workflows/${workflowId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: workflowName,
                    nodes,
                    edges,
                    isActive,
                }),
            });
            setIsSaved(true);
            setTimeout(() => setIsSaved(false), 2000);
        } catch (error) {
            console.error("Error saving workflow:", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleExecute = async () => {
        setIsExecuting(true);
        try {
            await fetch(`/api/workflows/${workflowId}/execute`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ input: {} }),
            });
        } catch (error) {
            console.error("Error executing workflow:", error);
        } finally {
            setIsExecuting(false);
        }
    };

    const onDragStart = (event: React.DragEvent, nodeTemplate: typeof nodeTemplates[0]) => {
        event.dataTransfer.setData("application/reactflow", JSON.stringify(nodeTemplate));
        event.dataTransfer.effectAllowed = "move";
    };

    const onDrop = useCallback(
        (event: React.DragEvent) => {
            event.preventDefault();

            const data = event.dataTransfer.getData("application/reactflow");
            if (!data) return;

            const template = JSON.parse(data);
            const position = {
                x: event.clientX - 250,
                y: event.clientY - 100,
            };

            const newNode: Node = {
                id: `${template.type}-${Date.now()}`,
                type: template.type,
                position,
                data: {
                    label: template.label,
                    type: template.type,
                    config: {},
                },
            };

            setNodes((nds) => [...nds, newNode]);
        },
        [setNodes]
    );

    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
    }, []);

    if (isLoading) {
        return (
            <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="flex h-[calc(100vh-4rem)] flex-col -m-8">
            {/* Header */}
            <div className="flex items-center justify-between border-b bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
                <div className="flex items-center gap-4">
                    <Link href="/workflows">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                            <Zap className="h-4 w-4 text-white" />
                        </div>
                        <Input
                            value={workflowName}
                            onChange={(e) => setWorkflowName(e.target.value)}
                            className="h-8 w-64 border-0 bg-transparent text-lg font-semibold focus-visible:ring-0"
                        />
                    </div>
                    <Badge variant={isActive ? "success" : "secondary"}>
                        {isActive ? "Active" : "Inactive"}
                    </Badge>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleExecute} disabled={isExecuting}>
                        {isExecuting ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Play className="mr-2 h-4 w-4" />
                        )}
                        Test Run
                    </Button>
                    <Button variant="outline" size="sm">
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                    </Button>
                    <Button onClick={handleSave} disabled={isSaving} size="sm">
                        {isSaving ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : isSaved ? (
                            <CheckCircle2 className="mr-2 h-4 w-4 text-green-500" />
                        ) : (
                            <Save className="mr-2 h-4 w-4" />
                        )}
                        {isSaved ? "Saved!" : "Save"}
                    </Button>
                </div>
            </div>

            {/* Canvas */}
            <div className="flex flex-1">
                {/* Node Panel */}
                <div className="w-64 border-r bg-gray-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                    <h3 className="mb-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Drag nodes to canvas
                    </h3>
                    <div className="space-y-2">
                        {nodeTemplates.map((template, index) => (
                            <div
                                key={index}
                                draggable
                                onDragStart={(e) => onDragStart(e, template)}
                                className="flex cursor-grab items-center gap-3 rounded-lg border bg-white p-3 transition-all hover:border-indigo-300 hover:shadow-md active:cursor-grabbing dark:border-slate-600 dark:bg-slate-700"
                            >
                                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${template.color}`}>
                                    <template.icon className="h-4 w-4 text-white" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium">{template.label}</p>
                                    <p className="text-xs capitalize text-muted-foreground">{template.type}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {webhookUrl && (
                        <div className="mt-6 rounded-lg border bg-white p-3 dark:border-slate-600 dark:bg-slate-700">
                            <p className="mb-2 text-xs font-medium text-gray-600 dark:text-gray-400">
                                Webhook URL
                            </p>
                            <code className="block break-all rounded bg-gray-100 p-2 text-xs dark:bg-slate-800">
                                {webhookUrl}
                            </code>
                        </div>
                    )}
                </div>

                {/* React Flow Canvas */}
                <div className="flex-1" onDrop={onDrop} onDragOver={onDragOver}>
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onNodeClick={onNodeClick}
                        nodeTypes={nodeTypes}
                        fitView
                        snapToGrid
                        snapGrid={[15, 15]}
                        className="bg-gray-50 dark:bg-slate-900"
                    >
                        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
                        <Controls />
                        <MiniMap
                            nodeStrokeColor="#6366f1"
                            nodeColor="#e0e7ff"
                            nodeBorderRadius={8}
                        />
                        <Panel position="bottom-center" className="mb-4">
                            <div className="rounded-lg bg-white/90 px-4 py-2 text-sm text-gray-600 shadow-md backdrop-blur-sm dark:bg-slate-800/90 dark:text-gray-400">
                                Drag nodes from the left panel • Connect nodes by clicking handles • Double-click nodes to configure
                            </div>
                        </Panel>
                    </ReactFlow>
                </div>
            </div>

            <NodeConfigPanel
                node={nodes.find((n) => n.id === selectedNodeId) || null}
                isOpen={isConfigOpen}
                onClose={() => setIsConfigOpen(false)}
                onUpdate={onNodeUpdate}
                webhookUrlPrefix={webhookUrl}
            />
        </div>
    );
}
