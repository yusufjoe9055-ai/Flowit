"use client";

import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { Webhook, Clock, FileText } from "lucide-react";

const icons: Record<string, React.ComponentType<{ className?: string }>> = {
    webhook: Webhook,
    schedule: Clock,
    form: FileText,
};

function TriggerNodeComponent({ data, selected }: NodeProps) {
    const Icon = icons[data.type] || Webhook;

    return (
        <div
            className={`min-w-[180px] rounded-lg border-2 bg-white shadow-md transition-all dark:bg-slate-800 ${selected
                    ? "border-green-500 shadow-green-200 dark:shadow-green-500/20"
                    : "border-green-400"
                }`}
        >
            <div className="flex items-center gap-2 rounded-t-md bg-green-500 px-3 py-2 text-white">
                <Icon className="h-4 w-4" />
                <span className="text-sm font-medium">Trigger</span>
            </div>
            <div className="p-3">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {data.label || "Trigger"}
                </p>
                {data.config?.description && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {data.config.description}
                    </p>
                )}
            </div>
            {/* Output handle only - triggers have no input */}
            <Handle
                type="source"
                position={Position.Bottom}
                className="!h-3 !w-3 !border-2 !border-white !bg-green-500"
            />
        </div>
    );
}

export const TriggerNode = memo(TriggerNodeComponent);
