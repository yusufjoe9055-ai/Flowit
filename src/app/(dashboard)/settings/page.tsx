"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
    User,
    Crown,
    CreditCard,
    Check,
    Loader2,
    ExternalLink,
} from "lucide-react";
import { toast } from "@/components/ui/use-toast";

export default function SettingsPage() {
    const { data: session, update } = useSession();
    const router = useRouter();
    const [name, setName] = useState(session?.user?.name || "");
    const [isSaving, setIsSaving] = useState(false);
    const [isUpgrading, setIsUpgrading] = useState(false);
    const [isManaging, setIsManaging] = useState(false);

    const isPro = session?.user?.subscriptionStatus === "PRO";

    const handleSaveProfile = async () => {
        setIsSaving(true);
        try {
            await fetch("/api/user/profile", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name }),
            });
            await update({ name });
        } catch (error) {
            console.error("Error saving profile:", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleUpgrade = async () => {
        setIsUpgrading(true);
        try {
            const res = await fetch("/api/stripe/checkout", {
                method: "POST",
            });
            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            }
        } catch (error) {
            console.error("Error creating checkout:", error);
            toast({
                title: "Error",
                description: "Failed to start upgrade process. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsUpgrading(false);
        }
    };

    const handleManageSubscription = async () => {
        setIsManaging(true);
        try {
            const res = await fetch("/api/stripe/portal", {
                method: "POST",
            });
            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            }
        } catch (error) {
            console.error("Error accessing portal:", error);
        } finally {
            setIsManaging(false);
        }
    };

    return (
        <div className="mx-auto max-w-4xl space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground">
                    Manage your account and subscription
                </p>
            </div>

            {/* Profile Section */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <User className="h-5 w-5" />
                        <CardTitle>Profile</CardTitle>
                    </div>
                    <CardDescription>Update your personal information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            value={session?.user?.email || ""}
                            disabled
                            className="max-w-md bg-muted"
                        />
                        <p className="text-xs text-muted-foreground">
                            Email cannot be changed
                        </p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your name"
                            className="max-w-md"
                        />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleSaveProfile} disabled={isSaving}>
                        {isSaving ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            "Save Changes"
                        )}
                    </Button>
                </CardFooter>
            </Card>

            {/* Subscription Section */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Crown className="h-5 w-5 text-yellow-500" />
                        <CardTitle>Subscription</CardTitle>
                    </div>
                    <CardDescription>Manage your subscription plan</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="font-semibold">
                                    {isPro ? "Pro Plan" : "Free Plan"}
                                </h3>
                                <Badge variant={isPro ? "default" : "secondary"}>
                                    {isPro ? "Active" : "Current"}
                                </Badge>
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {isPro
                                    ? "Unlimited workflows and 1,000 executions/month"
                                    : "3 workflows and 50 executions/month"}
                            </p>
                            {isPro && session?.user?.subscriptionEndsAt && (
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Renews on{" "}
                                    {new Date(session.user.subscriptionEndsAt).toLocaleDateString()}
                                </p>
                            )}
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold">{isPro ? "$19" : "$0"}</p>
                            <p className="text-sm text-muted-foreground">/month</p>
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                    {isPro ? (
                        <Button variant="outline" onClick={handleManageSubscription} disabled={isManaging}>
                            {isManaging ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Loading...
                                </>
                            ) : (
                                <>
                                    <CreditCard className="mr-2 h-4 w-4" />
                                    Manage Subscription
                                    <ExternalLink className="ml-2 h-4 w-4" />
                                </>
                            )}
                        </Button>
                    ) : (
                        <Button variant="gradient" onClick={handleUpgrade} disabled={isUpgrading}>
                            {isUpgrading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Redirecting...
                                </>
                            ) : (
                                <>
                                    <Crown className="mr-2 h-4 w-4" />
                                    Upgrade to Pro
                                </>
                            )}
                        </Button>
                    )}
                </CardFooter>
            </Card>

            {/* Plan Comparison */}
            {!isPro && (
                <Card>
                    <CardHeader>
                        <CardTitle>Compare Plans</CardTitle>
                        <CardDescription>See what you get with Pro</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-6 md:grid-cols-2">
                            {/* Free Plan */}
                            <div className="rounded-lg border p-6">
                                <h3 className="text-lg font-semibold">Free</h3>
                                <p className="text-2xl font-bold">
                                    $0<span className="text-sm font-normal text-muted-foreground">/month</span>
                                </p>
                                <Separator className="my-4" />
                                <ul className="space-y-2">
                                    <li className="flex items-center gap-2 text-sm">
                                        <Check className="h-4 w-4 text-green-500" />3 workflows
                                    </li>
                                    <li className="flex items-center gap-2 text-sm">
                                        <Check className="h-4 w-4 text-green-500" />
                                        50 executions/month
                                    </li>
                                    <li className="flex items-center gap-2 text-sm">
                                        <Check className="h-4 w-4 text-green-500" />5 AI
                                        suggestions/day
                                    </li>
                                    <li className="flex items-center gap-2 text-sm">
                                        <Check className="h-4 w-4 text-green-500" />
                                        Webhook triggers
                                    </li>
                                </ul>
                            </div>

                            {/* Pro Plan */}
                            <div className="rounded-lg border-2 border-indigo-500 bg-indigo-50/50 p-6 dark:bg-indigo-500/5">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-semibold">Pro</h3>
                                    <Badge>Recommended</Badge>
                                </div>
                                <p className="text-2xl font-bold">
                                    $19<span className="text-sm font-normal text-muted-foreground">/month</span>
                                </p>
                                <Separator className="my-4" />
                                <ul className="space-y-2">
                                    <li className="flex items-center gap-2 text-sm">
                                        <Check className="h-4 w-4 text-green-500" />
                                        <strong>Unlimited</strong> workflows
                                    </li>
                                    <li className="flex items-center gap-2 text-sm">
                                        <Check className="h-4 w-4 text-green-500" />
                                        <strong>1,000</strong> executions/month
                                    </li>
                                    <li className="flex items-center gap-2 text-sm">
                                        <Check className="h-4 w-4 text-green-500" />
                                        <strong>50</strong> AI suggestions/day
                                    </li>
                                    <li className="flex items-center gap-2 text-sm">
                                        <Check className="h-4 w-4 text-green-500" />
                                        Priority support
                                    </li>
                                    <li className="flex items-center gap-2 text-sm">
                                        <Check className="h-4 w-4 text-green-500" />
                                        Advanced analytics
                                    </li>
                                </ul>
                                <Button
                                    variant="gradient"
                                    className="mt-4 w-full"
                                    onClick={handleUpgrade}
                                    disabled={isUpgrading}
                                >
                                    {isUpgrading ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <Crown className="mr-2 h-4 w-4" />
                                    )}
                                    Upgrade Now
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
