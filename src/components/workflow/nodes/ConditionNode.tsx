"use client";

import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { GitBranch } from "lucide-react";

function ConditionNodeComponent({ data, selected }: NodeProps) {
    return (
        <div
            className={`min-w-[200px] rounded-lg border-2 bg-white shadow-md transition-all dark:bg-slate-800 ${selected
                    ? "border-yellow-500 shadow-yellow-200 dark:shadow-yellow-500/20"
                    : "border-yellow-400"
                }`}
        >
            {/* Input handle */}
            <Handle
                type="target"
                position={Position.Top}
                className="!h-3 !w-3 !border-2 !border-white !bg-yellow-500"
            />
            <div className="flex items-center gap-2 rounded-t-md bg-yellow-500 px-3 py-2 text-white">
                <GitBranch className="h-4 w-4" />
                <span className="text-sm font-medium">Condition</span>
            </div>
            <div className="p-3">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {data.label || "IF/ELSE"}
                </p>
                {data.config?.field && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {data.config.field} {data.config.operator} {data.config.value}
                    </p>
                )}
                <div className="mt-2 flex justify-between text-xs">
                    <span className="text-green-600">✓ True</span>
                    <span className="text-red-600">✗ False</span>
                </div>
            </div>
            {/* True output handle */}
            <Handle
                type="source"
                position={Position.Bottom}
                id="true"
                style={{ left: "25%" }}
                className="!h-3 !w-3 !border-2 !border-white !bg-green-500"
            />
            {/* False output handle */}
            <Handle
                type="source"
                position={Position.Bottom}
                id="false"
                style={{ left: "75%" }}
                className="!h-3 !w-3 !border-2 !border-white !bg-red-500"
            />
        </div>
    );
}

export const ConditionNode = memo(ConditionNodeComponent);
