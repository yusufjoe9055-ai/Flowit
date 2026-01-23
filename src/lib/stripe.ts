import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is not defined");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2025-02-24.acacia",
    typescript: true,
});

// Create a checkout session for Pro subscription
export async function createCheckoutSession(userId: string, email: string) {
    const session = await stripe.checkout.sessions.create({
        customer_email: email,
        mode: "subscription",
        payment_method_types: ["card"],
        line_items: [
            {
                price: process.env.STRIPE_PRO_PRICE_ID!,
                quantity: 1,
            },
        ],
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?canceled=true`,
        metadata: {
            userId,
        },
        subscription_data: {
            metadata: {
                userId,
            },
        },
    });

    return session;
}

// Create a billing portal session for managing subscription
export async function createPortalSession(stripeCustomerId: string) {
    const session = await stripe.billingPortal.sessions.create({
        customer: stripeCustomerId,
        return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
    });

    return session;
}

// Subscription tier limits
export const SUBSCRIPTION_LIMITS = {
    FREE: {
        maxWorkflows: 3,
        maxExecutionsPerMonth: 50,
        maxAISuggestionsPerDay: 5,
    },
    PRO: {
        maxWorkflows: -1, // Unlimited
        maxExecutionsPerMonth: 1000,
        maxAISuggestionsPerDay: 50,
    },
} as const;

export type SubscriptionTier = keyof typeof SUBSCRIPTION_LIMITS;
