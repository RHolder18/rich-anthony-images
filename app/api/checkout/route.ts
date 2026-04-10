import { NextResponse } from "next/server";
import { getStripeClient } from "@/lib/stripe";

interface CartItemInput {
  title: string;
  quantity: number;
  price: number;
  stripePriceId?: string | null;
}

/** Returns a validation error string, or null if valid. */
function validateCartItems(items: unknown[]): string | null {
  if (items.length > 20) return "Too many items in cart.";
  for (const item of items) {
    const i = item as Partial<CartItemInput>;
    if (!i.title?.trim()) return "Each cart item must have a title.";
    const qty = Number(i.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return "Quantity must be between 1 and 99.";
    }
    // If no Stripe Price ID, validate the client-provided price.
    if (!i.stripePriceId) {
      const price = Number(i.price);
      if (!Number.isInteger(price) || price < 100 || price > 99999999) {
        return "Item price must be between $1.00 and $999,999.";
      }
    }
  }
  return null;
}

export async function POST(request: Request) {
  try {
    console.log("Checkout request received");
    const body = (await request.json()) as { items?: CartItemInput[] };
    const items = body.items ?? [];

    console.log("Checkout request:", body);
    console.log("Items:", items);

    if (!items.length) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    const validationError = validateCartItems(items);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const missingPriceId = items.find(
      (item) => item.stripePriceId !== undefined && !item.stripePriceId?.trim(),
    );
    if (missingPriceId) {
      return NextResponse.json({ error: "Missing Stripe price ID" }, { status: 400 });
    }

    console.log("Cart items:", items);
    console.log(
      "Using price IDs:",
      items.map((item) => item.stripePriceId ?? null),
    );

    const stripe = getStripeClient();
    const fallbackOrigin = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
    const origin = new URL(request.url).origin || fallbackOrigin;

    const lineItems = items.map((item) => {
      if (item.stripePriceId) {
        return {
          price: item.stripePriceId,
          quantity: Math.max(1, item.quantity),
        };
      }

      return {
        quantity: Math.max(1, item.quantity),
        price_data: {
          currency: "usd",
          product_data: {
            name: item.title,
          },
          unit_amount: item.price,
        },
      };
    });

    let session;

    try {
      session = await stripe.checkout.sessions.create({
        mode: "payment",
        payment_method_types: ["card"],
        line_items: lineItems,
        success_url: `${origin}/?checkout=success`,
        cancel_url: `${origin}/?checkout=cancelled`,
        metadata: {
          itemCount: String(items.length),
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Stripe session failed";
      console.error("STRIPE ERROR:", error);
      return NextResponse.json({ error: message }, { status: 500 });
    }

    if (!session.url) {
      return NextResponse.json({ error: "Stripe did not return a checkout URL." }, { status: 500 });
    }

    return NextResponse.json({ url: session.url }, { status: 200 });
  } catch (error) {
    console.error("Checkout route failed", error);
    return NextResponse.json({ error: "Unable to create checkout session." }, { status: 500 });
  }
}
