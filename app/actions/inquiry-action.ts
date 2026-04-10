"use server";

import { submitInquiry } from "@/app/actions/inquiries";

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
