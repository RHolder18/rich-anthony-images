"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getStripeClient } from "@/lib/stripe";

function toNumber(value: FormDataEntryValue | null, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function toBoolean(value: FormDataEntryValue | null) {
  return value === "on" || value === "true" || value === "1";
}

function normalizePlacement(value: FormDataEntryValue | null): "gallery" | "prints" {
  return value === "gallery" ? "gallery" : "prints";
}

type SizeInput = {
  id?: string;
  label: string;
  width?: number | null;
  height?: number | null;
  price: number;
};

type SizeRow = {
  product_id: string;
  label: string;
  width: number | null;
  height: number | null;
  price: number;
  stripe_price_id: string;
  sort_order: number | null;
};

function parseSizes(raw: FormDataEntryValue | null): SizeInput[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(String(raw)) as Array<Record<string, unknown>>;
    return parsed
      .map((item) => ({
        id: typeof item.id === "string" ? item.id : undefined,
        label: String(item.label ?? "").trim(),
        width: item.width === null || item.width === undefined ? null : Number(item.width),
        height: item.height === null || item.height === undefined ? null : Number(item.height),
        price: Number(item.price),
      }))
      .filter((item) => item.label && Number.isFinite(item.price));
  } catch {
    return [];
  }
}

/** Validates a price in dollars and returns cents (integer) */
function validatePriceDollars(value: FormDataEntryValue | null, required = true): number {
  const raw = String(value ?? "").trim();
  if (!raw) {
    if (required) throw new Error("Price is required.");
    return 0;
  }
  const dollars = Number(raw);
  if (!Number.isFinite(dollars) || dollars < 0 || dollars > 999999.99) {
    throw new Error("Price must be between $0.00 and $999,999.99.");
  }
  const cents = Math.round(dollars * 100);
  if (!Number.isInteger(cents) || cents < 0 || cents > 99999999) {
    throw new Error("Price must have at most two decimal places.");
  }
  return cents;
}

/** Validates that an image path follows the expected storage format */
function validateImagePath(raw: string, required: boolean): string | null {
  const path = raw.trim();
  if (!path) {
    if (required) throw new Error("An uploaded image is required.");
    return null;
  }
  // Must match our Supabase storage pattern: uploads/<timestamp>-<filename>
  if (!/^[a-zA-Z0-9/_\-. ()]+$/.test(path) || path.includes("..")) {
    throw new Error("Invalid image path.");
  }
  return path;
}

export async function createProduct(formData: FormData) {
  await requireAdmin();
  const supabase = createSupabaseAdminClient();
  const stripe = getStripeClient();

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const placement = normalizePlacement(formData.get("placement"));
  const sizeInputs = parseSizes(formData.get("sizes"));
  const hasSizes = sizeInputs.length > 0;
  const price = validatePriceDollars(formData.get("price"), placement === "prints" && !hasSizes);
  const imagePath = validateImagePath(String(formData.get("image_path") ?? ""), false);
  const sortOrder = toNumber(formData.get("sort_order"), 0);
  const isActiveValue = formData.get("is_active");
  const isActive = isActiveValue === null ? true : toBoolean(isActiveValue);

  if (!title) {
    throw new Error("Title is required.");
  }

  let stripePriceId: string | null = null;
  const normalizedSizes = sizeInputs.map((size, index) => ({
    ...size,
    price: Math.round(size.price * 100),
    sort_order: index,
  }));

  if (placement === "prints" && !hasSizes) {
    try {
      const stripeProduct = await stripe.products.create({
        name: title,
      });

      const stripePrice = await stripe.prices.create({
        product: stripeProduct.id,
        unit_amount: price,
        currency: "usd",
      });

      console.log("Stripe product created:", stripeProduct);
      console.log("Stripe price created:", stripePrice);
      stripePriceId = stripePrice.id;
    } catch (error) {
      console.error("Stripe create failed:", error);
      throw new Error("Failed to create Stripe product and price.");
    }
  }

  const basePrice = hasSizes
    ? Math.min(...normalizedSizes.map((size) => size.price))
    : price;

  const { data: createdProduct, error } = await supabase
    .from("products")
    .insert({
      title,
      description: description || null,
      price: basePrice,
      stripe_price_id: stripePriceId,
      image_path: imagePath,
      sort_order: sortOrder,
      is_active: isActive,
      placement,
    })
    .select("id,title,price,stripe_price_id")
    .single();

  if (error || !createdProduct) {
    console.error("Create product failed:", error);
    throw new Error(`Failed to create product: ${error?.message ?? "Unknown error"}`);
  }

  if (placement === "prints" && hasSizes) {
    const sizeRows: SizeRow[] = [];

    for (const size of normalizedSizes) {
      const stripePrice = await stripe.prices.create({
        unit_amount: size.price,
        currency: "usd",
        product_data: {
          name: `${title} - ${size.label}`,
        },
      });

      sizeRows.push({
        product_id: createdProduct.id,
        label: size.label,
        width: size.width ?? null,
        height: size.height ?? null,
        price: size.price,
        stripe_price_id: stripePrice.id,
        sort_order: size.sort_order ?? null,
      });
    }

    if (sizeRows.length > 0) {
      await supabase.from("product_sizes").insert(sizeRows);
      await supabase
        .from("products")
        .update({ stripe_price_id: sizeRows[0]?.stripe_price_id ?? null })
        .eq("id", createdProduct.id);
    }
  }

  if (!createdProduct.stripe_price_id && placement === "prints" && !hasSizes) {
    console.log("Creating Stripe product for:", createdProduct.title);

    const stripeProduct = await stripe.products.create({
      name: createdProduct.title,
    });

    const stripePrice = await stripe.prices.create({
      unit_amount: createdProduct.price,
      currency: "usd",
      product: stripeProduct.id,
    });

    console.log("Stripe price created:", stripePrice.id);

    await supabase
      .from("products")
      .update({ stripe_price_id: stripePrice.id })
      .eq("id", createdProduct.id);

    createdProduct.stripe_price_id = stripePrice.id;
  }

  console.log("Final product:", createdProduct);

  revalidatePath("/");
  revalidatePath("/admin/products");
}

export async function updateProduct(formData: FormData) {
  await requireAdmin();
  const supabase = createSupabaseAdminClient();
  const stripe = getStripeClient();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Missing product id.");

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const placement = normalizePlacement(formData.get("placement"));
  const sizeInputs = parseSizes(formData.get("sizes"));
  const hasSizes = sizeInputs.length > 0;
  const price = validatePriceDollars(formData.get("price"), placement === "prints" && !hasSizes);
  const imagePath = validateImagePath(String(formData.get("image_path") ?? ""), false);
  const sortOrder = toNumber(formData.get("sort_order"), 0);
  const isActive = toBoolean(formData.get("is_active"));

  const normalizedSizes = sizeInputs.map((size, index) => ({
    ...size,
    price: Math.round(size.price * 100),
    sort_order: index,
  }));

  const basePrice = hasSizes
    ? Math.min(...normalizedSizes.map((size) => size.price))
    : price;

  const { data: updatedProduct, error } = await supabase
    .from("products")
    .update({
      title,
      description: description || null,
      price: basePrice,
      image_path: imagePath,
      sort_order: sortOrder,
      is_active: isActive,
      placement,
    })
    .eq("id", id)
    .select("id,title,price,stripe_price_id")
    .single();

  if (error || !updatedProduct) {
    throw new Error(`Failed to update product: ${error?.message ?? "Unknown error"}`);
  }

  if (placement === "prints" && hasSizes) {
    await supabase.from("product_sizes").delete().eq("product_id", updatedProduct.id);

    const sizeRows: SizeRow[] = [];
    for (const size of normalizedSizes) {
      const stripePrice = await stripe.prices.create({
        unit_amount: size.price,
        currency: "usd",
        product_data: {
          name: `${title} - ${size.label}`,
        },
      });

      sizeRows.push({
        product_id: updatedProduct.id,
        label: size.label,
        width: size.width ?? null,
        height: size.height ?? null,
        price: size.price,
        stripe_price_id: stripePrice.id,
        sort_order: size.sort_order ?? null,
      });
    }

    if (sizeRows.length > 0) {
      await supabase.from("product_sizes").insert(sizeRows);
      await supabase
        .from("products")
        .update({ stripe_price_id: sizeRows[0]?.stripe_price_id ?? null })
        .eq("id", updatedProduct.id);
    }
  }

  if (!updatedProduct.stripe_price_id && placement === "prints" && !hasSizes) {
    console.log("Creating Stripe product for:", updatedProduct.title);

    const stripeProduct = await stripe.products.create({
      name: updatedProduct.title,
    });

    const stripePrice = await stripe.prices.create({
      unit_amount: updatedProduct.price,
      currency: "usd",
      product: stripeProduct.id,
    });

    console.log("Stripe price created:", stripePrice.id);

    await supabase
      .from("products")
      .update({ stripe_price_id: stripePrice.id })
      .eq("id", updatedProduct.id);

    updatedProduct.stripe_price_id = stripePrice.id;
  }

  console.log("Final product:", updatedProduct);

  revalidatePath("/");
  revalidatePath("/admin/products");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const supabase = createSupabaseAdminClient();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Missing product id.");

  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    throw new Error(`Failed to delete product: ${error.message}`);
  }

  revalidatePath("/");
  revalidatePath("/admin/products");
}

export async function toggleProductActive(formData: FormData) {
  await requireAdmin();
  const supabase = createSupabaseAdminClient();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Missing product id.");

  const isActive = toBoolean(formData.get("is_active"));

  const { error } = await supabase
    .from("products")
    .update({ is_active: isActive })
    .eq("id", id);

  if (error) {
    throw new Error(`Failed to update product status: ${error.message}`);
  }

  revalidatePath("/");
  revalidatePath("/admin/products");
}

export async function createBackground(formData: FormData) {
  await requireAdmin();
  const supabase = createSupabaseAdminClient();

  const imagePath = validateImagePath(String(formData.get("image_path") ?? ""), true)!;
  const altText = String(formData.get("alt_text") ?? "").trim();
  const sortOrder = toNumber(formData.get("sort_order"), 0);
  const active = toBoolean(formData.get("active"));

  const { error } = await supabase.from("backgrounds").insert({
    image_path: imagePath,
    alt_text: altText || null,
    sort_order: sortOrder,
    active,
  });

  if (error) {
    console.error("Create background failed:", error);
    throw new Error(`Failed to create background: ${error.message}`);
  }

  console.log("Created background:", { imagePath, altText, active });

  revalidatePath("/");
  revalidatePath("/admin/backgrounds");
}

export async function updateBackground(formData: FormData) {
  await requireAdmin();
  const supabase = createSupabaseAdminClient();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Missing background id.");

  const imagePath = validateImagePath(String(formData.get("image_path") ?? ""), false);
  const altText = String(formData.get("alt_text") ?? "").trim();
  const sortOrder = toNumber(formData.get("sort_order"), 0);
  const active = toBoolean(formData.get("active"));

  const { error } = await supabase
    .from("backgrounds")
    .update({
      image_path: imagePath,
      alt_text: altText || null,
      sort_order: sortOrder,
      active,
    })
    .eq("id", id);

  if (error) {
    throw new Error(`Failed to update background: ${error.message}`);
  }

  revalidatePath("/");
  revalidatePath("/admin/backgrounds");
}

export async function deleteBackground(formData: FormData) {
  await requireAdmin();
  const supabase = createSupabaseAdminClient();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Missing background id.");

  const { error } = await supabase.from("backgrounds").delete().eq("id", id);

  if (error) {
    throw new Error(`Failed to delete background: ${error.message}`);
  }

  revalidatePath("/");
  revalidatePath("/admin/backgrounds");
}

export async function toggleBackgroundActive(formData: FormData) {
  await requireAdmin();
  const supabase = createSupabaseAdminClient();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Missing background id.");

  const active = toBoolean(formData.get("active"));

  const { error } = await supabase
    .from("backgrounds")
    .update({ active })
    .eq("id", id);

  if (error) {
    throw new Error(`Failed to update background status: ${error.message}`);
  }

  revalidatePath("/");
  revalidatePath("/admin/backgrounds");
}

export async function markInquiryContacted(formData: FormData) {
  await requireAdmin();
  const supabase = createSupabaseAdminClient();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Missing inquiry id.");

  const { error } = await supabase
    .from("inquiries")
    .update({ contacted_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    throw new Error(`Failed to update inquiry: ${error.message}`);
  }

  revalidatePath("/admin/inquiries");
}
