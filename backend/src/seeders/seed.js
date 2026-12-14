import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { Category } from "../models/category.model.js";
import { Product } from "../models/product.model.js";

dotenv.config({ path: "./.env" });

// [CUSTOMIZE-ZONE]: Naye client ke business ke mutabiq yahan apna preset add karein
const PRESETS = {
  building_materials: {
    categories: [
      { name: "Cement & Concrete", description: "High-grade OPC & SRC cement bags" },
      { name: "Steel & Rebar", description: "Deformed steel bars and structural iron" },
      { name: "Agro & Pesticides", description: "Crop protection sprays and fertilizers" },
    ],
    products: [
      {
        title: "Maple Leaf OPC Cement (50kg)",
        sku: "CEM-ML-50",
        description: "High early strength Ordinary Portland Cement for RCC slabs and foundations.",
        price: 1480,
        discountPrice: 1440,
        stock: 500,
        unit: "bag",
        categoryIndex: 0,
        images: ["https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600"],
        specifications: { Brand: "Maple Leaf", Weight: "50kg", Grade: "53 Grade" },
        isFeatured: true,
      },
      {
        title: "Grade 60 Deformed Steel Saria (12mm)",
        sku: "STL-60-12",
        description: "Earthquake-resistant Grade 60 deformed steel bars sold per ton.",
        price: 258000,
        discountPrice: null,
        stock: 40,
        unit: "ton",
        categoryIndex: 1,
        images: ["https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=600"],
        specifications: { Grade: "Grade 60", Diameter: "12mm (4 Sooter)", Standard: "ASTM A615" },
        isFeatured: true,
      },
      {
        title: "Lambda Cyhalothrin Crop Insecticide (1L)",
        sku: "AGR-LMB-1L",
        description: "Broad-spectrum agricultural insecticide for cotton, wheat, and vegetables.",
        price: 2200,
        discountPrice: 1950,
        stock: 120,
        unit: "bottle",
        categoryIndex: 2,
        images: ["https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600"],
        specifications: { Volume: "1 Liter", ActiveIngredient: "Lambda-Cyhalothrin 2.5% EC" },
        isFeatured: false,
      },
    ],
  },

  grocery: {
    categories: [
      { name: "Flour & Grains", description: "Chakki atta, basmati rice, and pulses" },
      { name: "Cooking Oil & Ghee", description: "Pure cooking oils and banaspati ghee" },
      { name: "Dairy & Breakfast", description: "Fresh milk, yogurt, eggs, and honey" },
    ],
    products: [
      {
        title: "Super Kernel Basmati Rice (5kg)",
        sku: "GRC-RCE-5K",
        description: "Extra-long grain aged aromatic basmati rice.",
        price: 1850,
        discountPrice: 1690,
        stock: 200,
        unit: "pack",
        categoryIndex: 0,
        images: ["https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600"],
        specifications: { Weight: "5kg", GrainType: "Extra Long Basmati", Origin: "Punjab" },
        isFeatured: true,
      },
      {
        title: "Pure Canola Cooking Oil (5 Liter Jar)",
        sku: "GRC-OIL-5L",
        description: "Cholesterol-free vitamin A & D fortified cooking oil.",
        price: 2650,
        discountPrice: 2520,
        stock: 150,
        unit: "jar",
        categoryIndex: 1,
        images: ["https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600"],
        specifications: { Volume: "5 Liters", Packaging: "Food-grade Jar" },
        isFeatured: true,
      },
    ],
  },
};

const seedDatabase = async () => {
  try {
    const presetName = process.argv[2] || "building_materials";
    const selectedPreset = PRESETS[presetName];

    if (!selectedPreset) {
      console.error(`❌ Invalid preset '${presetName}'. Available: ${Object.keys(PRESETS).join(", ")}`);
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ Connected to DB. Seeding preset: [${presetName}]...`);

    // 1. Purana catalog data saaf karein
    await Category.deleteMany({});
    await Product.deleteMany({});

    // 2. Default Admin User banayein (agar pehle se maujood na ho)
    let admin = await User.findOne({ email: "admin@store.com" });
    if (!admin) {
      admin = await User.create({
        fullName: "Super Admin",
        email: "admin@store.com",
        password: "Admin@123",
        phone: "03001234567",
        role: "admin",
      });
      console.log("👤 Admin Created -> Email: admin@store.com | Pass: Admin@123");
    } else {
      console.log("👤 Admin already exists -> Email: admin@store.com | Pass: Admin@123");
    }

    // 3. Categories insert karein
    const createdCategories = [];
    for (const cat of selectedPreset.categories) {
      const created = await Category.create(cat);
      createdCategories.push(created);
    }

    // 4. Products ko unki category IDs ke sath link karke insert karein
    for (const prod of selectedPreset.products) {
      const { categoryIndex, ...productData } = prod;
      await Product.create({
        ...productData,
        category: createdCategories[categoryIndex]._id,
      });
    }

    console.log(`🎉 Seeded ${createdCategories.length} categories & ${selectedPreset.products.length} products!`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error.message);
    process.exit(1);
  }
};

seedDatabase();
