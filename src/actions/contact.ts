"use server";

import { createClient } from "@/lib/supabase/server";

export type ContactFormState = { success: boolean; error?: string };

export async function submitContactForm(
  _prev: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string;
  const name = `${firstName} ${lastName}`.trim();
  const email = formData.get("email") as string;
  const company = formData.get("company") as string;
  const phone = formData.get("phone") as string;
  const message = formData.get("message") as string;

  // Append phone to message since contact_submissions table has no phone column
  const fullMessage = phone ? `${message}\n\nPhone: ${phone}` : message;

  if (!name || !email || !message) {
    return { success: false, error: "Please fill in all required fields." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("contact_submissions")
    .insert({ name, email, company: company || null, message: fullMessage });

  if (error) {
    console.error("Contact form error:", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }

  return { success: true };
}
