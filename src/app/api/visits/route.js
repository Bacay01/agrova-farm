import { connectDB } from "@/lib/db";
import VisitBooking from "@/models/VisitBooking";
import { getCurrentUser, jsonError } from "@/lib/auth";
import { visitConfig } from "@/config/visits";
import { newCode } from "@/lib/orders";
import { clip, isEmail, isPhone, lagosDate } from "@/lib/validate";

// Book a farm visit (signed in or not)
export async function POST(request) {
  const b = await request.json().catch(() => ({}));

  const tour = visitConfig.tours.find((t) => t.key === b.tour);
  if (!tour) return jsonError("Choose a type of visit");

  const date = String(b.date || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return jsonError("Choose a date");
  if (date < lagosDate(visitConfig.bookAheadDays) || date > lagosDate(visitConfig.maxAheadDays)) {
    return jsonError(`Pick a date between tomorrow and ${visitConfig.maxAheadDays} days from now`);
  }
  if (visitConfig.closedDays.includes(new Date(`${date}T12:00:00Z`).getUTCDay())) {
    return jsonError("The farm is closed for visits on that day — pick another date");
  }
  if (!visitConfig.slots.includes(b.slot)) return jsonError("Choose a time");

  const groupSize = Math.floor(Number(b.groupSize));
  if (!(groupSize >= 1 && groupSize <= tour.maxGroup)) return jsonError(`Group size for this visit is 1–${tour.maxGroup}`);

  if (!clip(b.name, 80)) return jsonError("Enter your name");
  if (!isPhone(b.phone)) return jsonError("Enter a valid phone number");
  if (b.email && !isEmail(b.email)) return jsonError("Enter a valid email address");

  const user = await getCurrentUser();
  await connectDB();
  const booking = await VisitBooking.create({
    code: newCode("VIS", 6),
    user: user?._id,
    tour: tour.key,
    date,
    slot: b.slot,
    groupSize,
    name: clip(b.name, 80),
    phone: clip(b.phone, 20),
    email: clip(b.email, 120),
    organisation: clip(b.organisation, 120),
    note: clip(b.note, 500),
  });

  return Response.json({ booking: { code: booking.code, tour: tour.name, date, slot: booking.slot } }, { status: 201 });
}
