import mongoose from "mongoose";

// Partner/investor inquiries AND contact-page messages, told apart by `kind`
const InquirySchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ["partner", "contact"], required: true },
    type: { type: String, default: "" }, // partner: supply / distribution / investment / outgrower · contact: topic
    name: { type: String, required: true, trim: true },
    organisation: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true, lowercase: true },
    phone: { type: String, default: "", trim: true },
    budget: { type: String, default: "" }, // investment range, partner only
    message: { type: String, required: true, maxlength: 2000 },
    status: { type: String, enum: ["new", "in_progress", "closed"], default: "new" },
  },
  { timestamps: true }
);

export default mongoose.models.Inquiry || mongoose.model("Inquiry", InquirySchema);
