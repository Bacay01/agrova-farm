import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    price: { type: Number, required: true, min: 0 }, // ₦
    unit: { type: String, default: "", trim: true }, // "per bird", "per kg"…
    image: { type: String, default: "" }, // path in /public, e.g. /images/products/live-goat.jpg
    trackStock: { type: Boolean, default: true }, // false = never runs out (e.g. made to order)
    stock: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true }, // hidden from the shop when false
    popular: { type: Boolean, default: false }, // shows in "Best sellers"
    bulk: { type: Boolean, default: false }, // shows the "Bulk / pre-order" tag
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ProductSchema.methods.toPublic = function () {
  return {
    id: this._id.toString(),
    slug: this.slug,
    name: this.name,
    category: this.category,
    price: this.price,
    unit: this.unit,
    image: this.image || `/images/products/${this.slug}.jpg`,
    trackStock: this.trackStock,
    stock: this.stock,
    active: this.active,
    popular: this.popular,
    bulk: this.bulk,
    sortOrder: this.sortOrder,
  };
};

export default mongoose.models.Product || mongoose.model("Product", ProductSchema);
