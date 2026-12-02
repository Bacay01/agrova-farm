import mongoose from "mongoose";

const ItemSchema = new mongoose.Schema(
  {
    slug: String,
    name: String,
    unit: String,
    price: Number, // ₦ at the time of ordering
    qty: { type: Number, min: 1 },
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true }, // e.g. AGR-7K2M9Q — shown to the customer
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    items: [ItemSchema],
    subtotal: Number,
    deliveryFee: Number,
    total: Number,
    distanceKm: Number,
    rideMinutes: Number, // farm → door
    etaMinutes: Number, // packing + ride, from when the order was placed
    address: {
      label: String,
      address: String,
      landmark: String,
      lat: Number,
      lng: Number,
    },
    contact: { name: String, phone: String },
    note: { type: String, default: "" },
    payment: {
      method: { type: String, enum: ["cash", "transfer"], default: "cash" }, // paid on delivery
      status: { type: String, enum: ["unpaid", "paid"], default: "unpaid" },
    },
    status: {
      type: String,
      enum: ["placed", "confirmed", "packed", "on_the_way", "delivered", "cancelled"],
      default: "placed",
    },
    history: [{ status: String, at: Date, _id: false }],
  },
  { timestamps: true }
);

OrderSchema.methods.toPublic = function () {
  return {
    code: this.code,
    items: this.items.map((i) => ({ slug: i.slug, name: i.name, unit: i.unit, price: i.price, qty: i.qty })),
    subtotal: this.subtotal,
    deliveryFee: this.deliveryFee,
    total: this.total,
    distanceKm: this.distanceKm,
    rideMinutes: this.rideMinutes,
    etaMinutes: this.etaMinutes,
    address: this.address,
    contact: this.contact,
    note: this.note,
    payment: this.payment,
    status: this.status,
    history: this.history.map((h) => ({ status: h.status, at: h.at })),
    createdAt: this.createdAt,
  };
};

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);
