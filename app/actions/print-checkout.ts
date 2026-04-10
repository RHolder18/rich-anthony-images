"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getStripeClient } from "@/lib/stripe";

export interface CheckoutInput {
  slug: string;
  sizeLabel: string;
  priceUsd: number; // cents
  stripePriceId: string;
  title: string;
}

export async function createPrintCheckout(input: CheckoutInput): Promise<void> {
  const stripe = getStripeClient();
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host");
  const proto = hdrs.get("x-forwarded-proto") ?? "https";
  const fallbackOrigin = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  const origin = host ? `${proto}://${host}` : fallbackOrigin;

  const hasPriceId = Boolean(input.stripePriceId?.trim());
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    automatic_tax: { enabled: true },
    billing_address_collection: "required",
    line_items: hasPriceId
      ? [{ price: input.stripePriceId, quantity: 1 }]
      : [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              product_data: {
                name: `${input.title} - ${input.sizeLabel}`,
              },
              unit_amount: input.priceUsd,
            },
          },
        ],
    success_url: `${origin}/prints/${input.slug}?status=paid`,
    cancel_url: `${origin}/prints/${input.slug}?status=cancelled`,
    metadata: {
      slug: input.slug,
      size: input.sizeLabel,
      amountCents: String(input.priceUsd),
    },
  });

  if (!session.url) {
    throw new Error("Stripe did not return a checkout URL.");
  }

  redirect(session.url);
}
