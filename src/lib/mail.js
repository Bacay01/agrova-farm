// Sends email through Resend (https://resend.com) — no extra package needed.
// Needs RESEND_API_KEY and MAIL_FROM in .env.local.
// Without them (e.g. while developing), the email is printed in your terminal instead.
export async function sendMail({ to, subject, html, text }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;

  if (!key || !from) {
    console.log(`\n[mail] (not sent — RESEND_API_KEY / MAIL_FROM not set)\nTo: ${to}\nSubject: ${subject}\n\n${text}\n`);
    return { sent: false };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, html, text }),
  });
  if (!res.ok) {
    console.error("[mail] Resend error:", res.status, await res.text().catch(() => ""));
    return { sent: false };
  }
  return { sent: true };
}
