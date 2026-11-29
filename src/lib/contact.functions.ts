import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email address").max(255),
  subject: z.string().trim().max(150).optional().default(""),
  message: z.string().trim().min(5, "Message is too short").max(2000),
  website: z.string().max(200).optional().default(""), // honeypot
});

const OWNER_EMAIL = "ahmadkaimkhani40@gmail.com";
const OWNER_EMAIL_ALT = "kaim953@gmail.com";
const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const RATE_LIMIT = 3; // max messages per email
const RATE_WINDOW_MIN = 60;

// Lightweight in-memory rate limit (per server instance; best-effort spam guard).
// The old Supabase-backed count is gone with Supabase.
const recentSends = new Map<string, number[]>();

function esc(v: string) {
  return v.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );
}

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => contactSchema.parse(data))
  .handler(async ({ data }) => {
    // Honeypot filled → bot. Pretend success, send nothing.
    if (data.website) return { ok: true, emailed: false };

    const brevoKey = process.env["BREVO_API_KEY"];
    if (!brevoKey) {
      console.error("BREVO_API_KEY is not set — contact form cannot send email.");
      throw new Error(
        "The contact form is not set up yet. Please email Ahmed directly at ahmadkaimkhani40@gmail.com."
      );
    }

    const now = Date.now();
    const windowStart = now - RATE_WINDOW_MIN * 60_000;
    const stamps = (recentSends.get(data.email) ?? []).filter((t) => t > windowStart);
    if (stamps.length >= RATE_LIMIT) {
      throw new Error("Too many messages sent. Please try again in an hour.");
    }

    let res: Response;
    try {
      res = await fetch(BREVO_URL, {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": brevoKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: { name: "Portfolio Contact Form", email: OWNER_EMAIL },
          to: [
            { email: OWNER_EMAIL, name: "Muhammad Ahmed" },
            { email: OWNER_EMAIL_ALT, name: "Muhammad Ahmed" },
          ],
          replyTo: { email: data.email, name: data.name },
          subject: data.subject
            ? `Portfolio: ${data.subject}`
            : `New message from ${data.name}`,
          htmlContent: `
            <div style="font-family:Arial,sans-serif;color:#111">
              <h2>New portfolio message</h2>
              <p><strong>Name:</strong> ${esc(data.name)}</p>
              <p><strong>Email:</strong> ${esc(data.email)}</p>
              ${data.subject ? `<p><strong>Subject:</strong> ${esc(data.subject)}</p>` : ""}
              <p><strong>Message:</strong></p>
              <p style="white-space:pre-wrap">${esc(data.message)}</p>
            </div>`,
        }),
      });
    } catch (err) {
      console.error("Brevo request error:", err);
      throw new Error("Could not send your message. Please try again.");
    }

    if (!res.ok) {
      const body = await res.text();
      console.error(`Brevo send failed [${res.status}]: ${body}`);
      throw new Error("Could not send your message. Please try again.");
    }

    stamps.push(now);
    recentSends.set(data.email, stamps);
    return { ok: true, emailed: true };
  });
