import crypto from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { sendMail } from "@/lib/mail";
import { siteConfig } from "@/config/site";

const MINUTES = 30;

// Step 1: email a reset link. Always answers the same way, so nobody can
// use this form to find out which emails have accounts.
export async function POST(request) {
  const { email } = await request.json().catch(() => ({}));
  const ok = Response.json({ ok: true });
  if (!email || typeof email !== "string") return ok;

  await connectDB();
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) return ok;

  const token = crypto.randomBytes(32).toString("hex");
  user.resetTokenHash = crypto.createHash("sha256").update(token).digest("hex");
  user.resetTokenExpires = new Date(Date.now() + MINUTES * 60000);
  await user.save();

  const base = process.env.APP_URL || new URL(request.url).origin;
  const link = `${base}/reset-password?token=${token}`;
  const first = user.name.split(" ")[0];

  await sendMail({
    to: user.email,
    subject: `Reset your ${siteConfig.fullName} password`,
    text: `Hi ${first},\n\nUse this link to choose a new password (valid for ${MINUTES} minutes):\n${link}\n\nIf you didn't ask for this, you can ignore this email.\n\n${siteConfig.fullName}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#1a1a1a">
      <h2 style="color:#0f4d3a">Reset your password</h2>
      <p>Hi ${first},</p>
      <p>Tap the button below to choose a new password. The link works for ${MINUTES} minutes.</p>
      <p><a href="${link}" style="display:inline-block;background:#f26b1d;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Choose a new password</a></p>
      <p style="color:#6b6b6b;font-size:13px">If you didn't ask for this, you can ignore this email — your password won't change.</p>
      <p style="color:#6b6b6b;font-size:13px">${siteConfig.fullName}</p>
    </div>`,
  });

  return ok;
}
