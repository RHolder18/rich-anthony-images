import Stripe from "stripe";
import { getStripeClient } from "@/lib/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function extractStripeId(value: string | { id: string } | null | undefined): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

export async function POST(request: Request) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("Missing STRIPE_WEBHOOK_SECRET.");
    return new Response("Webhook secret not configured", { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return new Response("Missing stripe-signature header", { status: 400 });
  }

  const rawBody = await request.text();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error);
    return new Response("Invalid signature", { status: 400 });
  }

  console.log("Stripe webhook verified successfully");

  const supabase = createSupabaseAdminClient() as any;

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const sessionId = session.id;
    const { data: existing } = await supabase
      .from("orders")
      .select("id")
      .eq("stripe_session_id", sessionId)
      .maybeSingle();

    if (existing?.id) {
      return Response.json({ received: true });
    }

    const customerEmail = session.customer_details?.email ?? session.customer_email ?? null;
    const customerName = session.customer_details?.name ?? null;
    const customerAddress = session.customer_details?.address ?? null;
    const amount = session.amount_total ?? 0;
    const paymentIntentId = extractStripeId(session.payment_intent);

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        stripe_session_id: sessionId,
        stripe_payment_intent_id: paymentIntentId,
        customer_name: customerName,
        customer_email: customerEmail,
        shipping_address: customerAddress,
        amount,
        status: "paid",
      })
      .select("id")
      .single();

    if (orderError || !order) {
      console.error("Order insert failed:", orderError);
      return new Response("Order insert failed", { status: 500 });
    }

    try {
      const lineItems = await stripe.checkout.sessions.listLineItems(sessionId, {
        limit: 100,
        expand: ["data.price.product"],
      });

      const items = lineItems.data.map((item) => {
        const price = item.price ?? null;
        const productName =
          typeof price?.product === "object" && price.product && "name" in price.product
            ? price.product.name
            : null;
        const productTitle = item.description ?? productName;

        return {
          order_id: order.id,
          stripe_line_item_id: item.id,
          stripe_price_id: price?.id ?? null,
          product_title: productTitle,
          quantity: item.quantity ?? 1,
          price: item.amount_total ?? item.amount_subtotal ?? 0,
        };
      });

      if (items.length > 0) {
        const { error: itemsError } = await supabase.from("order_items").insert(items);
        if (itemsError) {
          console.error("Order items insert failed:", itemsError);
          await supabase.from("orders").delete().eq("id", order.id);
          return new Response("Order items insert failed", { status: 500 });
        }
      }
    } catch (error) {
      console.error("Line item fetch failed:", error);
      await supabase.from("orders").delete().eq("id", order.id);
      return new Response("Line item fetch failed", { status: 500 });
    }

    console.log("Order saved from Stripe:", {
      amount: amount / 100,
      email: customerEmail,
    });
    console.log("Stripe checkout completed:", {
      sessionId,
      paymentIntentId,
      amount,
      customerEmail,
    });
  }

  if (event.type === "charge.refunded") {
    const charge = event.data.object as Stripe.Charge;
    const paymentIntentId = extractStripeId(charge.payment_intent);
    const refundAmount = charge.amount_refunded ?? 0;

    console.log("Refund received:", {
      paymentIntent: paymentIntentId,
      refundAmount: refundAmount / 100,
    });

    if (paymentIntentId) {
      await supabase
        .from("orders")
        .update({
          refund_amount: refundAmount,
          status: "refunded",
        })
        .eq("stripe_payment_intent_id", paymentIntentId);
    }
  }

  return Response.json({ received: true });
}
