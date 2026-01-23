import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import Stripe from "stripe";

export async function POST(req: Request) {
    const body = await req.text();
    const headersList = headers();
    const signature = headersList.get("stripe-signature");

    if (!signature) {
        return NextResponse.json(
            { error: "Missing stripe-signature header" },
            { status: 400 }
        );
    }

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
    } catch (err) {
        console.error("Stripe webhook signature verification failed:", err);
        return NextResponse.json(
            { error: "Invalid signature" },
            { status: 400 }
        );
    }

    // Handle specific events
    switch (event.type) {
        case "checkout.session.completed": {
            const session = event.data.object as Stripe.Checkout.Session;
            const userId = session.metadata?.userId;

            if (!userId) {
                console.error("No userId in checkout session metadata");
                break;
            }

            // Get subscription details
            const subscription = session.subscription
                ? await stripe.subscriptions.retrieve(session.subscription as string)
                : null;

            // Update user to Pro
            await db.user.update({
                where: { id: userId },
                data: {
                    subscriptionStatus: "PRO",
                    stripeCustomerId: session.customer as string,
                    subscriptionEndsAt: subscription
                        ? new Date(subscription.current_period_end * 1000)
                        : null,
                },
            });

            console.log(`User ${userId} upgraded to Pro`);
            break;
        }

        case "customer.subscription.updated": {
            const subscription = event.data.object as Stripe.Subscription;
            const userId = subscription.metadata?.userId;

            if (!userId) {
                // Try to find user by stripe customer ID
                const user = await db.user.findFirst({
                    where: { stripeCustomerId: subscription.customer as string },
                });
                if (user) {
                    await db.user.update({
                        where: { id: user.id },
                        data: {
                            subscriptionEndsAt: new Date(subscription.current_period_end * 1000),
                            subscriptionStatus:
                                subscription.status === "active" ? "PRO" : "CANCELLED",
                        },
                    });
                }
                break;
            }

            await db.user.update({
                where: { id: userId },
                data: {
                    subscriptionEndsAt: new Date(subscription.current_period_end * 1000),
                    subscriptionStatus:
                        subscription.status === "active" ? "PRO" : "CANCELLED",
                },
            });
            break;
        }

        case "customer.subscription.deleted": {
            const subscription = event.data.object as Stripe.Subscription;

            // Find user by stripe customer ID
            const user = await db.user.findFirst({
                where: { stripeCustomerId: subscription.customer as string },
            });

            if (user) {
                await db.user.update({
                    where: { id: user.id },
                    data: {
                        subscriptionStatus: "FREE",
                        subscriptionEndsAt: null,
                    },
                });
                console.log(`User ${user.id} subscription cancelled`);
            }
            break;
        }

        default:
            console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
}
