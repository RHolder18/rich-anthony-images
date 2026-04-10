"use server";

import { Resend } from "resend";
import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function submitInquiry(formData: FormData) {
  try {
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    if (!name || !email || !message) {
      return { success: false, error: "Please fill in all required fields." };
    }

    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from("inquiries").insert({
      name,
      email,
      message,
    });

    if (error) {
      console.error("Inquiry insert failed:", error);
      return { success: false, error: "Failed to save inquiry." };
    }

    console.log("Inquiry saved:", { name, email });

  const resendApiKey = process.env.RESEND_API_KEY;
  const notifyEmail = process.env.INQUIRY_NOTIFY_EMAIL;
  const fromEmail = process.env.INQUIRY_FROM_EMAIL;

  if (resendApiKey && notifyEmail && fromEmail) {
    const resend = new Resend(resendApiKey);
    await resend.emails.send({
      from: fromEmail,
      to: notifyEmail,
      replyTo: email,
      subject: `New Inquiry - ${name}`,
      text: [
        "New inquiry received",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        "",
        "Message:",
        message,
      ].join("\n"),
    });
  }

    revalidatePath("/");
    revalidatePath("/admin/inquiries");

    return { success: true };
  } catch (error) {
    console.error("Inquiry submission failed:", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

export async function submitInquiryAction(
  _prevState: { status: "idle" | "success" | "error"; message: string },
  formData: FormData,
) {
  const result = await submitInquiry(formData);
  if (result.success) {
    return {
      status: "success" as const,
      message: "Inquiry sent successfully. You’ll receive a response within 48 hours.",
    };
  }
  return {
    status: "error" as const,
    message: result.error || "Something went wrong. Please try again.",
  };
}
