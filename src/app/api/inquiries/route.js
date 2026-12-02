import { connectDB } from "@/lib/db";
import Inquiry from "@/models/Inquiry";
import { jsonError } from "@/lib/auth";
import { clip, isEmail, isPhone } from "@/lib/validate";

const PARTNER_TYPES = ["supply", "distribution", "investment", "outgrower", "other"];
const CONTACT_TOPICS = ["order", "visit", "bulk", "general"];

// Partner/investor inquiries and contact messages
export async function POST(request) {
  const b = await request.json().catch(() => ({}));
  const kind = b.kind === "partner" ? "partner" : "contact";

  if (b.website) return Response.json({ ok: true }); // bots fill the hidden "website" field

  const name = clip(b.name, 80);
  const message = clip(b.message, 2000);
  if (!name) return jsonError("Enter your name");
  if (!isEmail(b.email) && !isPhone(b.phone)) return jsonError("Add an email or phone number so we can reply");
  if (b.email && !isEmail(b.email)) return jsonError("Enter a valid email address");
  if (message.length < 10) return jsonError("Tell us a little more (at least 10 characters)");

  const allowed = kind === "partner" ? PARTNER_TYPES : CONTACT_TOPICS;
  const type = allowed.includes(b.type) ? b.type : allowed[allowed.length - 1];

  await connectDB();
  await Inquiry.create({
    kind,
    type,
    name,
    organisation: clip(b.organisation, 120),
    email: clip(b.email, 120),
    phone: clip(b.phone, 20),
    budget: kind === "partner" ? clip(b.budget, 40) : "",
    message,
  });
  return Response.json({ ok: true }, { status: 201 });
}
