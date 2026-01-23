"use client";

import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { Mail, Globe, MessageSquare, Database, FileText } from "lucide-react";

const icons: Record<string, React.ComponentType<{ className?: string }>> = {
    email: Mail,
    "send-email": Mail,
    http: Globe,
    "http-request": Globe,
    slack: MessageSquare,
    "slack-message": MessageSquare,
    database: Database,
    file: FileText,
};

function ActionNodeComponent({ data, selected }: NodeProps) {
    const Icon = icons[data.type] || Globe;

    return (
        <div
            className={`min-w-[180px] rounded-lg border-2 bg-white shadow-md transition-all dark:bg-slate-800 ${selected
                    ? "border-blue-500 shadow-blue-200 dark:shadow-blue-500/20"
                    : "border-blue-400"
                }`}
        >
            {/* Input handle */}
            <Handle
                type="target"
                position={Position.Top}
                className="!h-3 !w-3 !border-2 !border-white !bg-blue-500"
            />
            <div className="flex items-center gap-2 rounded-t-md bg-blue-500 px-3 py-2 text-white">
                <Icon className="h-4 w-4" />
                <span className="text-sm font-medium">Action</span>
            </div>
            <div className="p-3">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {data.label || "Action"}
                </p>
                {data.config?.url && (
                    <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                        {data.config.url}
                    </p>
                )}
                {data.config?.to && (
                    <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                        To: {data.config.to}
                    </p>
                )}
            </div>
            {/* Output handle */}
            <Handle
                type="source"
                position={Position.Bottom}
                className="!h-3 !w-3 !border-2 !border-white !bg-blue-500"
            />
        </div>
    );
}

export const ActionNode = memo(ActionNodeComponent);
