"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getStripeClient } from "@/lib/stripe";

export async function markOrderShipped(formData: FormData) {
  await requireAdmin();
  const supabase = createSupabaseAdminClient() as any;

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Missing order id.");

  const { error } = await supabase
    .from("orders")
    .update({ shipped_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    console.error("Mark shipped failed:", error);
    throw new Error("Failed to mark order as shipped.");
  }

  revalidatePath("/admin/orders");
}

export async function refundOrder(formData: FormData) {
  await requireAdmin();
  const supabase = createSupabaseAdminClient() as any;
  const stripe = getStripeClient();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Missing order id.");

  const { data: order, error: fetchError } = await supabase
    .from("orders")
    .select("stripe_payment_intent_id,status")
    .eq("id", id)
    .single();

  if (fetchError || !order) {
    console.error("Refund lookup failed:", fetchError);
    throw new Error("Failed to load order for refund.");
  }

  if (order.status === "refunded") {
    return;
  }

  if (!order.stripe_payment_intent_id) {
    throw new Error("Missing Stripe payment intent on order.");
  }

  try {
    const refund = await stripe.refunds.create({
      payment_intent: order.stripe_payment_intent_id,
    });
    console.log("Stripe refund created:", refund);
  } catch (error) {
    console.error("Stripe refund failed:", error);
    throw new Error("Failed to issue Stripe refund.");
  }

  const { error: updateError } = await supabase
    .from("orders")
    .update({ status: "refunded" })
    .eq("id", id);

  if (updateError) {
    console.error("Refund status update failed:", updateError);
    throw new Error("Failed to update order refund status.");
  }

  revalidatePath("/admin/orders");
  revalidatePath("/admin/analytics");
}
