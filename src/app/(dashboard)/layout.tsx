"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
    Zap,
    LayoutDashboard,
    Workflow,
    BarChart3,
    Settings,
    LogOut,
    Crown,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { useState } from "react";

const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Workflows", href: "/workflows", icon: Workflow },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Settings", href: "/settings", icon: Settings },
];

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const { data: session } = useSession();
    const [collapsed, setCollapsed] = useState(false);

    const isPro = session?.user?.subscriptionStatus === "PRO";

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed left-0 top-0 z-40 h-screen border-r border-gray-200 bg-white transition-all duration-300 dark:border-slate-700 dark:bg-slate-800",
                    collapsed ? "w-16" : "w-64"
                )}
            >
                <div className="flex h-full flex-col">
                    {/* Logo */}
                    <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4 dark:border-slate-700">
                        <Link href="/dashboard" className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                                <Zap className="h-5 w-5 text-white" />
                            </div>
                            {!collapsed && (
                                <span className="text-lg font-bold text-gray-900 dark:text-white">
                                    FlowIt
                                </span>
                            )}
                        </Link>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setCollapsed(!collapsed)}
                            className="h-8 w-8"
                        >
                            {collapsed ? (
                                <ChevronRight className="h-4 w-4" />
                            ) : (
                                <ChevronLeft className="h-4 w-4" />
                            )}
                        </Button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 space-y-1 p-2">
                        {navigation.map((item) => {
                            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={cn(
                                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                                        isActive
                                            ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400"
                                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
                                    )}
                                >
                                    <item.icon className="h-5 w-5 flex-shrink-0" />
                                    {!collapsed && <span>{item.name}</span>}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Upgrade Banner (for Free users) */}
                    {!isPro && !collapsed && (
                        <div className="m-4 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 p-4 text-white">
                            <div className="mb-2 flex items-center gap-2">
                                <Crown className="h-5 w-5" />
                                <span className="font-semibold">Upgrade to Pro</span>
                            </div>
                            <p className="mb-3 text-sm opacity-90">
                                Unlimited workflows & AI suggestions
                            </p>
                            <Link href="/settings">
                                <Button size="sm" variant="secondary" className="w-full">
                                    Upgrade Now
                                </Button>
                            </Link>
                        </div>
                    )}

                    {/* User menu */}
                    <div className="border-t border-gray-200 p-4 dark:border-slate-700">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className={cn(
                                        "w-full justify-start gap-3 px-2",
                                        collapsed && "justify-center px-0"
                                    )}
                                >
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={session?.user?.image || undefined} />
                                        <AvatarFallback className="bg-indigo-100 text-indigo-700">
                                            {session?.user?.name?.[0]?.toUpperCase() || "U"}
                                        </AvatarFallback>
                                    </Avatar>
                                    {!collapsed && (
                                        <div className="flex flex-col items-start text-left">
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                {session?.user?.name || "User"}
                                            </span>
                                            <Badge
                                                variant={isPro ? "default" : "secondary"}
                                                className="mt-0.5 text-xs"
                                            >
                                                {isPro ? "Pro" : "Free"}
                                            </Badge>
                                        </div>
                                    )}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                    <Link href="/settings">
                                        <Settings className="mr-2 h-4 w-4" />
                                        Settings
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={() => signOut({ callbackUrl: "/" })}
                                    className="text-red-600 focus:text-red-600"
                                >
                                    <LogOut className="mr-2 h-4 w-4" />
                                    Sign out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <main
                className={cn(
                    "min-h-screen transition-all duration-300",
                    collapsed ? "ml-16" : "ml-64"
                )}
            >
                <div className="p-8">{children}</div>
            </main>
        </div>
    );
}
