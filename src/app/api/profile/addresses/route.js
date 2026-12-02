import { getCurrentUser, jsonError } from "@/lib/auth";

function clean(body) {
  const lat = Number(body.lat);
  const lng = Number(body.lng);
  if (!body.address?.trim()) return { error: "Address is required" };
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return { error: "Pick the location on the map" };
  }
  return {
    value: {
      label: body.label?.trim() || "Home",
      address: body.address.trim(),
      landmark: body.landmark?.trim() || "",
      lat,
      lng,
    },
  };
}

// Add a saved address. The newest one becomes the default delivery address.
export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);
  if (user.addresses.length >= 10) return jsonError("You can save up to 10 addresses");

  const { value, error } = clean(await request.json().catch(() => ({})));
  if (error) return jsonError(error);

  user.addresses.forEach((a) => (a.isDefault = false));
  user.addresses.push({ ...value, isDefault: true });
  await user.save();
  return Response.json({ user: user.toPublic() }, { status: 201 });
}

// Set default: { id, isDefault: true }
export async function PATCH(request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);
  const { id } = await request.json().catch(() => ({}));
  const target = user.addresses.id(id);
  if (!target) return jsonError("Address not found", 404);
  user.addresses.forEach((a) => (a.isDefault = a._id.equals(target._id)));
  await user.save();
  return Response.json({ user: user.toPublic() });
}

// Delete: ?id=...
export async function DELETE(request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);
  const id = new URL(request.url).searchParams.get("id");
  const target = user.addresses.id(id);
  if (!target) return jsonError("Address not found", 404);
  const wasDefault = target.isDefault;
  target.deleteOne();
  if (wasDefault && user.addresses.length) user.addresses[user.addresses.length - 1].isDefault = true;
  await user.save();
  return Response.json({ user: user.toPublic() });
}
