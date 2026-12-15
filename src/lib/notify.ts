import "server-only";

/**
 * Email notifications. Sends through Resend when RESEND_API_KEY and
 * NOTIFY_FROM_EMAIL are configured; otherwise the notification is logged and
 * still visible in the seller/admin dashboards.
 */
export async function sendEmail(to: string | null | undefined, subject: string, text: string) {
  if (!to) return;
  const key = process.env.RESEND_API_KEY;
  const from = process.env.NOTIFY_FROM_EMAIL;
  if (!key || !from) {
    console.info(`[notify] email not configured; would send "${subject}" to a user`);
    return;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text }),
    });
    if (!res.ok) console.error("[notify] email failed", res.status);
  } catch (e) {
    console.error("[notify] email error", e);
  }
}
