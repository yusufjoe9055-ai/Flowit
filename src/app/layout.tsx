import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
    title: "FlowIt | Automate Your Team's Tasks",
    description:
        "AI-powered workflow automation for small teams. Build, optimize, and run automated workflows with drag-and-drop simplicity.",
    keywords: [
        "workflow automation",
        "AI optimization",
        "team productivity",
        "task automation",
        "no-code automation",
    ],
    authors: [{ name: "FlowIt" }],
    openGraph: {
        title: "FlowIt",
        description: "AI-powered workflow automation for small teams",
        type: "website",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${inter.variable} font-sans antialiased`}>
                <Providers>{children}</Providers>
                <Toaster />
            </body>
        </html>
    );
}
