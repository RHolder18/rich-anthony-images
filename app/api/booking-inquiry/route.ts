import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getStripeClient } from "@/lib/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface BookingPayload {
  name: string;
  email: string;
  eventType: string;
  date?: string;
  message?: string;
}

function validatePayload(payload: Partial<BookingPayload>): { valid: boolean; error?: string } {
  if (!payload.name?.trim()) return { valid: false, error: "Name is required." };
  if (!payload.email?.trim()) return { valid: false, error: "Email is required." };
  if (!payload.message?.trim()) return { valid: false, error: "Message is required." };
  if (!payload.eventType?.trim()) return { valid: false, error: "Service type is required." };

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRe.test(payload.email)) return { valid: false, error: "Please enter a valid email." };

  return { valid: true };
}

function formatBookingEmail(payload: BookingPayload): string {
  return [
    "New booking inquiry",
    "",
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Service: ${payload.eventType}`,
    `Date: ${payload.date || "Not provided"}`,
    "",
    "Message:",
    payload.message?.trim() || "No message provided.",
  ].join("\n");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<BookingPayload>;
    const validation = validatePayload(body);

    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const payload: BookingPayload = {
      name: body.name!.trim(),
      email: body.email!.trim(),
      eventType: body.eventType!.trim(),
      date: body.date?.trim() || "",
      message: body.message?.trim() || "",
    };

    const supabase = createSupabaseAdminClient();
    const { error: insertError } = await supabase.from("inquiries").insert({
      name: payload.name,
      email: payload.email,
      message: payload.message,
    });

    if (insertError) {
      console.error("BOOKING ERROR: Supabase insert failed", insertError);
      return NextResponse.json(
        { error: "Failed to process booking request" },
        { status: 500 },
      );
    }

    const origin = new URL(request.url).origin;
    const stripe = getStripeClient();
    const depositCents = Number(process.env.BOOKING_DEPOSIT_CENTS ?? "25000");

    if (!Number.isFinite(depositCents) || depositCents <= 0) {
      return NextResponse.json({ error: "Invalid BOOKING_DEPOSIT_CENTS configuration." }, { status: 500 });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: payload.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            product_data: {
              name: `${payload.eventType} Booking Deposit`,
              description: `Client: ${payload.name}`,
            },
            unit_amount: Math.round(depositCents),
          },
        },
      ],
      success_url: `${origin}/book?status=paid`,
      cancel_url: `${origin}/book?status=cancelled`,
      metadata: {
        bookingName: payload.name,
        bookingEmail: payload.email,
        bookingType: payload.eventType,
        bookingDate: payload.date || "not-provided",
      },
    });

    if (!session.url) {
      return NextResponse.json({ error: "Unable to create checkout session." }, { status: 500 });
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const notifyEmail = process.env.BOOKING_NOTIFY_EMAIL;
    const fromEmail = process.env.BOOKING_FROM_EMAIL;

    if (resendApiKey && notifyEmail && fromEmail) {
      const resend = new Resend(resendApiKey);
      const emailResult = await resend.emails.send({
        from: fromEmail,
        to: notifyEmail,
        replyTo: payload.email,
        subject: `New Booking Inquiry - ${payload.eventType}`,
        text: formatBookingEmail(payload),
      });

      if (emailResult.error) {
        console.error("BOOKING ERROR: Email send failed", emailResult.error);
      }
    } else {
      console.warn("BOOKING WARNING: Email not configured; skipping notification.");
    }

    return NextResponse.json({ success: true, checkoutUrl: session.url }, { status: 200 });
  } catch (error) {
    console.error("BOOKING ERROR:", error);
    return NextResponse.json(
      { error: "Failed to process booking request" },
      { status: 500 },
    );
  }
}
