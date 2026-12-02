import mongoose from "mongoose";

const VisitBookingSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true }, // e.g. VIS-8K3MQ2
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    tour: { type: String, required: true },
    date: { type: String, required: true }, // "2026-12-14" (farm's local date)
    slot: { type: String, required: true },
    groupSize: { type: Number, min: 1 },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true, lowercase: true },
    organisation: { type: String, default: "", trim: true }, // school / company name
    note: { type: String, default: "", maxlength: 500 },
    status: { type: String, enum: ["pending", "confirmed", "completed", "cancelled"], default: "pending" },
  },
  { timestamps: true }
);

export default mongoose.models.VisitBooking || mongoose.model("VisitBooking", VisitBookingSchema);
