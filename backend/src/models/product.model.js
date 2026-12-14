import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Product title is required"],
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    sku: {
      type: String,
      unique: true,
      sparse: true, // Optional SKU, lekin agar diya jaye to unique hoga
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    discountPrice: {
      type: Number,
      min: [0, "Discount price cannot be negative"],
      default: null,
    },
    stock: {
      type: Number,
      required: [true, "Stock quantity is required"],
      min: [0, "Stock cannot be negative"],
      default: 0,
    },
    // [CUSTOMIZE-ZONE]: Har business ka selling unit alag hota hai (piece, kg, bag, liter, box, meter)
    unit: {
      type: String,
      default: "piece",
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Product category is required"],
      index: true,
    },
    images: [
      {
        type: String,
      },
    ],
    // [CUSTOMIZE-ZONE]: UNIVERSAL KEY-VALUE SPECS!
    // Clothing: { "Size": "XL", "Color": "Black", "Fabric": "Cotton" }
    // Building Materials: { "Weight": "50kg", "Grade": "53", "Brand": "Maple Leaf" }
    // Grocery: { "Expiry": "2027-01-15", "Origin": "Pakistan" }
    specifications: {
      type: Map,
      of: String,
      default: {},
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Compound Index: Fast filtering & sorting ke liye (Category + Price)
productSchema.index({ category: 1, price: 1 });

// Auto-generate unique slug before saving
productSchema.pre("save", function (next) {
  if (this.isModified("title")) {
    const baseSlug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    // Random 4-digit suffix taake same naam ke 2 products mein slug conflict na ho
    this.slug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;
  }
  next();
});

export const Product = mongoose.models.Product || mongoose.model("Product", productSchema);


