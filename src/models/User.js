import mongoose from "mongoose";

const AddressSchema = new mongoose.Schema(
  {
    label: { type: String, default: "Home", trim: true, maxlength: 30 }, // Home, Work, Mum's place…
    address: { type: String, required: true, trim: true, maxlength: 300 },
    landmark: { type: String, default: "", trim: true, maxlength: 150 },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: "", trim: true, maxlength: 20 },
    passwordHash: { type: String, required: true, select: false },
    // Avatar is resized in the browser to 320px JPEG (~20–40 KB) and stored right here,
    // so no extra image service or API key is needed.
    avatar: {
      data: { type: Buffer, select: false },
      contentType: { type: String, default: "image/jpeg" },
      updatedAt: Date,
    },
    addresses: [AddressSchema],
    // Password reset: only a hash of the emailed token is stored, and it expires
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

// Admins are listed in .env.local: ADMIN_EMAILS=you@example.com,manager@example.com
export function isAdminEmail(email) {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(String(email || "").toLowerCase());
}

// Safe shape to send to the browser
UserSchema.methods.toPublic = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    phone: this.phone,
    isAdmin: isAdminEmail(this.email),
    avatarUrl: this.avatar?.updatedAt
      ? `/api/avatar/${this._id}?v=${new Date(this.avatar.updatedAt).getTime()}`
      : null,
    addresses: (this.addresses || []).map((a) => ({
      id: a._id.toString(),
      label: a.label,
      address: a.address,
      landmark: a.landmark,
      lat: a.lat,
      lng: a.lng,
      isDefault: a.isDefault,
    })),
  };
};

export default mongoose.models.User || mongoose.model("User", UserSchema);
