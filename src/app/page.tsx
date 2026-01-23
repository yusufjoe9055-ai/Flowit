import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
    Zap,
    ArrowRight,
    Workflow,
    Sparkles,
    BarChart3,
    Users,
    Check,
} from "lucide-react";

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-slate-900/80 backdrop-blur-md">
                <div className="container mx-auto flex h-16 items-center justify-between px-4">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                            <Zap className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-xl font-bold text-white">FlowIt</span>
                    </Link>
                    <div className="flex items-center gap-4">
                        <Link href="/login">
                            <Button variant="ghost" className="text-white hover:text-white hover:bg-white/10">
                                Sign In
                            </Button>
                        </Link>
                        <Link href="/register">
                            <Button variant="gradient" size="lg">
                                Get Started Free
                            </Button>
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-1/2 left-1/2 h-[800px] w-[800px] -translate-x-1/2 rounded-full bg-purple-500/20 blur-3xl" />
                    <div className="absolute top-1/4 left-1/4 h-[400px] w-[400px] rounded-full bg-indigo-500/20 blur-3xl" />
                </div>
                <div className="container relative mx-auto px-4 text-center">
                    <div className="mx-auto max-w-4xl">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white/80 backdrop-blur-sm">
                            <Sparkles className="h-4 w-4 text-yellow-400" />
                            AI-Powered Workflow Optimization
                        </div>
                        <h1 className="mb-6 text-5xl font-bold leading-tight text-white md:text-7xl">
                            Automate Your
                            <span className="block bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                                Team&apos;s Workflows
                            </span>
                        </h1>
                        <p className="mx-auto mb-10 max-w-2xl text-lg text-white/70 md:text-xl">
                            Build, optimize, and run automated workflows with drag-and-drop
                            simplicity. Let AI suggest improvements and save hours every week.
                        </p>
                        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                            <Link href="/register">
                                <Button variant="gradient" size="xl" className="gap-2">
                                    Start Free Trial
                                    <ArrowRight className="h-5 w-5" />
                                </Button>
                            </Link>
                            <Link href="#features">
                                <Button
                                    variant="outline"
                                    size="xl"
                                    className="border-white/20 text-white hover:bg-white/10"
                                >
                                    See How It Works
                                </Button>
                            </Link>
                        </div>
                        <p className="mt-4 text-sm text-white/50">
                            No credit card required • 3 free workflows forever
                        </p>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="relative py-20">
                <div className="container mx-auto px-4">
                    <div className="mb-16 text-center">
                        <h2 className="mb-4 text-3xl font-bold text-white md:text-4xl">
                            Everything You Need to Automate
                        </h2>
                        <p className="mx-auto max-w-2xl text-white/60">
                            Powerful features designed for small teams who want to save time
                            without the complexity.
                        </p>
                    </div>
                    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {/* Feature 1 */}
                        <div className="group rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm transition-all hover:border-purple-500/50 hover:bg-white/10">
                            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                                <Workflow className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 text-xl font-semibold text-white">
                                Visual Workflow Builder
                            </h3>
                            <p className="text-white/60">
                                Drag-and-drop interface to create complex workflows without
                                writing code. Connect triggers, actions, and conditions.
                            </p>
                        </div>
                        {/* Feature 2 */}
                        <div className="group rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm transition-all hover:border-purple-500/50 hover:bg-white/10">
                            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                                <Sparkles className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 text-xl font-semibold text-white">
                                AI Optimization
                            </h3>
                            <p className="text-white/60">
                                Let AI analyze your workflows and suggest improvements.
                                One-click optimizations to save hours every week.
                            </p>
                        </div>
                        {/* Feature 3 */}
                        <div className="group rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm transition-all hover:border-purple-500/50 hover:bg-white/10">
                            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white">
                                <BarChart3 className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 text-xl font-semibold text-white">
                                Analytics Dashboard
                            </h3>
                            <p className="text-white/60">
                                Track time saved, workflow performance, and efficiency scores.
                                Identify bottlenecks before they become problems.
                            </p>
                        </div>
                        {/* Feature 4 */}
                        <div className="group rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm transition-all hover:border-purple-500/50 hover:bg-white/10">
                            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 text-white">
                                <Zap className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 text-xl font-semibold text-white">
                                Webhook Triggers
                            </h3>
                            <p className="text-white/60">
                                Start workflows from any external event. Connect to forms, APIs,
                                or schedule recurring automations.
                            </p>
                        </div>
                        {/* Feature 5 */}
                        <div className="group rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm transition-all hover:border-purple-500/50 hover:bg-white/10">
                            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-500 text-white">
                                <Users className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 text-xl font-semibold text-white">
                                Integrations
                            </h3>
                            <p className="text-white/60">
                                Connect with Gmail, Slack, Trello, Notion, Google Sheets, and
                                more. Build custom API integrations easily.
                            </p>
                        </div>
                        {/* Feature 6 */}
                        <div className="group rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm transition-all hover:border-purple-500/50 hover:bg-white/10">
                            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 text-white">
                                <Check className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 text-xl font-semibold text-white">
                                Execution Logs
                            </h3>
                            <p className="text-white/60">
                                Detailed logs for every workflow run. Debug issues quickly and
                                ensure reliability.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section className="relative py-20">
                <div className="container mx-auto px-4">
                    <div className="mb-16 text-center">
                        <h2 className="mb-4 text-3xl font-bold text-white md:text-4xl">
                            Simple, Transparent Pricing
                        </h2>
                        <p className="mx-auto max-w-2xl text-white/60">
                            Start free, upgrade when you need more power.
                        </p>
                    </div>
                    <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
                        {/* Free Tier */}
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
                            <h3 className="mb-2 text-2xl font-bold text-white">Free</h3>
                            <p className="mb-6 text-white/60">Perfect for getting started</p>
                            <div className="mb-6">
                                <span className="text-4xl font-bold text-white">$0</span>
                                <span className="text-white/60">/month</span>
                            </div>
                            <ul className="mb-8 space-y-3">
                                <li className="flex items-center gap-2 text-white/80">
                                    <Check className="h-5 w-5 text-green-400" />3 workflows
                                </li>
                                <li className="flex items-center gap-2 text-white/80">
                                    <Check className="h-5 w-5 text-green-400" />
                                    50 executions/month
                                </li>
                                <li className="flex items-center gap-2 text-white/80">
                                    <Check className="h-5 w-5 text-green-400" />5 AI
                                    suggestions/day
                                </li>
                                <li className="flex items-center gap-2 text-white/80">
                                    <Check className="h-5 w-5 text-green-400" />
                                    Webhook triggers
                                </li>
                            </ul>
                            <Link href="/register" className="block">
                                <Button variant="outline" size="lg" className="w-full border-white/20 text-white hover:bg-white/10">
                                    Get Started
                                </Button>
                            </Link>
                        </div>
                        {/* Pro Tier */}
                        <div className="relative rounded-2xl border-2 border-purple-500 bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-8 backdrop-blur-sm">
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-4 py-1 text-sm font-medium text-white">
                                Most Popular
                            </div>
                            <h3 className="mb-2 text-2xl font-bold text-white">Pro</h3>
                            <p className="mb-6 text-white/60">For growing teams</p>
                            <div className="mb-6">
                                <span className="text-4xl font-bold text-white">$19</span>
                                <span className="text-white/60">/month</span>
                            </div>
                            <ul className="mb-8 space-y-3">
                                <li className="flex items-center gap-2 text-white/80">
                                    <Check className="h-5 w-5 text-green-400" />
                                    Unlimited workflows
                                </li>
                                <li className="flex items-center gap-2 text-white/80">
                                    <Check className="h-5 w-5 text-green-400" />
                                    1,000 executions/month
                                </li>
                                <li className="flex items-center gap-2 text-white/80">
                                    <Check className="h-5 w-5 text-green-400" />
                                    50 AI suggestions/day
                                </li>
                                <li className="flex items-center gap-2 text-white/80">
                                    <Check className="h-5 w-5 text-green-400" />
                                    Priority support
                                </li>
                                <li className="flex items-center gap-2 text-white/80">
                                    <Check className="h-5 w-5 text-green-400" />
                                    Advanced analytics
                                </li>
                            </ul>
                            <Link href="/register" className="block">
                                <Button variant="gradient" size="lg" className="w-full">
                                    Start Pro Trial
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/10 py-12">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                                <Zap className="h-5 w-5 text-white" />
                            </div>
                            <span className="text-lg font-bold text-white">FlowIt</span>
                        </div>
                        <p className="text-sm text-white/50">
                            © 2024 FlowIt. All rights reserved.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
