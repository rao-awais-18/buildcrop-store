import "dotenv/config";
import connectDB from "../config/db.js";
import { User } from "../models/User.model.js";
import { Category } from "../models/Category.model.js";
import { Product } from "../models/Product.model.js";
import { Coupon } from "../models/Coupon.model.js";

// =========================================================================
// YAHAN APNI MARZI KA ADMIN EMAIL AUR PASSWORD SET KAREIN:
// =========================================================================
const ADMIN_NAME = "BuildCrop Admin";
const ADMIN_EMAIL = "admin@buildcrop.pk";
const ADMIN_PASSWORD = "Admin@12345";
// =========================================================================

const seedBuildCrop = async () => {
  await connectDB();

  await Promise.all([
    Category.deleteMany({}),
    Product.deleteMany({}),
    Coupon.deleteMany({}),
  ]);

  let admin = await User.findOne({ email: ADMIN_EMAIL });
  if (!admin) {
    admin = await User.create({
      fullName: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      phone: "0300-8459210",
      role: "admin",
      isVerified: true,
      isActive: true,
    });
  } else {
    admin.role = "admin";
    admin.isVerified = true;
    admin.isActive = true;
    admin.password = ADMIN_PASSWORD;
    await admin.save();
  }

  const categories = await Category.insertMany([
    {
      name: "Cement & Concrete",
      slug: "cement-concrete",
      description: "OPC Grade-53, SRC, White Cement & Ready-Mix Concrete",
    },
    {
      name: "Steel & Rebar",
      slug: "steel-rebar",
      description: "Grade-60 Deformed Steel Bars, Binding Wire & Structural Mesh",
    },
    {
      name: "Bricks, Sand & Crush",
      slug: "bricks-sand-crush",
      description: "First-class Awwal Bricks, Tuff Tiles, Sargodha Crush & River Sand",
    },
    {
      name: "Insecticides & Pest Control",
      slug: "insecticides-pest-control",
      description: "Broad-spectrum & systemic insecticides for Cotton, Rice, Maize & Vegetables",
    },
    {
      name: "Fungicides & Herbicides",
      slug: "fungicides-herbicides",
      description: "Systemic fungicides and pre/post-emergence weed control solutions",
    },
    {
      name: "Fertilizers & Micronutrients",
      slug: "fertilizers-micronutrients",
      description: "Urea, DAP, SOP, Zinc, Boron & Foliar Growth Boosters",
    },
  ]);

  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  const buildingItems = [
    ["Maple Leaf OPC Grade-53 Cement (50kg)", "cement-concrete", "Maple Leaf", "OPC Grade-53", 1420, 1380, "bag", "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800"],
    ["DG Khan OPC Structural Cement (50kg)", "cement-concrete", "DG Khan", "OPC Grade-53", 1410, 1375, "bag", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800"],
    ["Bestway Pakcem OPC Cement (50kg)", "cement-concrete", "Bestway", "OPC Grade-53", 1405, null, "bag", "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800"],
    ["Lucky Cement Sulphate Resistant SRC (50kg)", "cement-concrete", "Lucky Cement", "SRC Low-Alkali", 1480, 1440, "bag", "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800"],
    ["Fauji Cement Ordinary Portland (50kg)", "cement-concrete", "Fauji Cement", "OPC PS-232", 1400, 1365, "bag", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800"],
    ["Maple Leaf White Architectural Cement (40kg)", "cement-concrete", "Maple Leaf", "Super White", 2150, 2050, "bag", "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800"],
    ["Pioneer OPC Heavy Duty Cement (50kg)", "cement-concrete", "Pioneer", "Grade-53", 1395, null, "bag", "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800"],
    ["Cherat High-Strength Foundation Cement (50kg)", "cement-concrete", "Cherat", "OPC 53", 1415, 1385, "bag", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800"],
    ["Sika Grout-214 Non-Shrink Structural Grout (25kg)", "cement-concrete", "Sika Pakistan", "Industrial Grout", 3400, 3200, "bag", "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800"],
    ["SikaLatex SBR Waterproofing Bonding Agent (5L)", "cement-concrete", "Sika", "SBR Polymer", 4800, 4500, "can", "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800"],
    ["UltraTech Tile Adhesive Grey Bond (20kg)", "cement-concrete", "UltraTech", "C1T Polymer", 1150, 1050, "bag", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800"],
    ["Dr. Fixit Pidiproof LW+ Concrete Waterproofer (5L)", "cement-concrete", "Dr. Fixit", "Integral Liquid", 2650, 2490, "can", "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800"],
    ["Ready-Mix M25 Grade Concrete (Per Cubic Meter)", "cement-concrete", "BuildCrop RMC", "M25 / 3500 PSI", 18500, 17800, "m3", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800"],

    ["Amreli Grade-60 Deformed Steel Rebar 10mm (3 Sooter)", "steel-rebar", "Amreli Steels", "ASTM A615 G-60", 269000, 263000, "ton", "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800"],
    ["Amreli Grade-60 Deformed Steel Rebar 12mm (4 Sooter)", "steel-rebar", "Amreli Steels", "ASTM A615 G-60", 268000, 262000, "ton", "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800"],
    ["Amreli Grade-60 Deformed Steel Rebar 16mm (5 Sooter)", "steel-rebar", "Amreli Steels", "ASTM A615 G-60", 268000, 262000, "ton", "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800"],
    ["Mughal Supreme Grade-60 Steel Rebar 12mm (4 Sooter)", "steel-rebar", "Mughal Steel", "Grade-60", 265000, 259500, "ton", "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800"],
    ["Mughal Supreme Grade-60 Steel Rebar 20mm (6 Sooter)", "steel-rebar", "Mughal Steel", "Grade-60", 266000, null, "ton", "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800"],
    ["Ittefaq Grade-60 Earthquake Resistant Saria 12mm", "steel-rebar", "Ittefaq Steel", "Grade-60", 262000, 257000, "ton", "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800"],
    ["Agha Steel Thermex Grade-60 Rebar 16mm", "steel-rebar", "Agha Steel", "Thermex G-60", 267000, 261000, "ton", "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800"],
    ["Kamran Grade-40 Structural Steel Rebar 10mm", "steel-rebar", "Kamran Steel", "Grade-40", 248000, 243000, "ton", "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800"],
    ["Annealed Soft Black Steel Binding Wire (20kg Bundle)", "steel-rebar", "Punjab Wire", "18 Gauge", 5400, 5100, "bundle", "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800"],
    ["Galvanized Welded Wire Mesh Roll (4ft x 50ft)", "steel-rebar", "PakMesh", "14 Gauge GI", 8900, 8400, "roll", "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800"],
    ["Heavy-Duty MS Structural I-Beam Girder (Per Foot)", "steel-rebar", "Ittefaq Foundries", "6x3 Inch MS", 1650, 1580, "ft", "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800"],
    ["Pre-Fabricated RCC Roof T-Girder Beam (14ft)", "steel-rebar", "BuildCrop Precast", "Prestressed", 4200, 3950, "piece", "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800"],
    ["GI Corrugated Roofing Sheet (12ft x 3ft, 24 Gauge)", "steel-rebar", "ISL Pakistan", "Zinc Coated", 4950, 4700, "sheet", "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800"],

    ["Awwal First-Class Kiln Clay Bricks (1000 Bricks)", "bricks-sand-crush", "Punjab Kilns", "Awwal Class-A", 17500, 16800, "1000 bricks", "https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800"],
    ["Doem Second-Class Partition Clay Bricks (1000 Bricks)", "bricks-sand-crush", "Punjab Kilns", "Doem Class-B", 14500, 13900, "1000 bricks", "https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800"],
    ["Machine-Made Solid Concrete Blocks (8x8x16 inch)", "bricks-sand-crush", "BuildCrop Precast", "1500 PSI", 115, 108, "block", "https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800"],
    ["Hollow Thermal Insulation Concrete Blocks (6x8x16)", "bricks-sand-crush", "BuildCrop Precast", "Lightweight", 105, 98, "block", "https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800"],
    ["Interlocking Paver Tuff Tiles 60mm Grey (100 Sq.Ft)", "bricks-sand-crush", "Lahore Pavers", "5000 PSI", 9800, 9200, "100 sqft", "https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800"],
    ["Interlocking Paver Tuff Tiles 60mm Red/Yellow (100 Sq.Ft)", "bricks-sand-crush", "Lahore Pavers", "5000 PSI", 10800, 10200, "100 sqft", "https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800"],
    ["Sargodha Margalla Crush 1/2 - 3/4 Inch (100 CFT)", "bricks-sand-crush", "Sargodha Quarries", "Graded Limestone", 14500, 13900, "100 cft", "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800"],
    ["Sargodha Zero-Size Plaster & Flooring Crush (100 CFT)", "bricks-sand-crush", "Sargodha Quarries", "Fine Aggregate", 13200, 12600, "100 cft", "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800"],
    ["Chenab Coarse Concrete River Sand (100 CFT)", "bricks-sand-crush", "Chenab Dredging", "Washed Coarse", 7800, 7400, "100 cft", "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800"],
    ["Ravi Fine Plastering River Sand (100 CFT)", "bricks-sand-crush", "Ravi Sand Supply", "Screened Fine", 6500, 6100, "100 cft", "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800"],
    ["Ghassi Earth Filling Soil Trolley (100 CFT)", "bricks-sand-crush", "Local Earthworks", "Compaction Soil", 3800, 3500, "100 cft", "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800"],
    ["Red Brick Rora Soling Aggregate (100 CFT)", "bricks-sand-crush", "Punjab Kilns", "Sub-Base Rora", 7200, 6800, "100 cft", "https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800"],
    ["Precast RCC Concrete Roof Slab Tile (24x12x2 inch)", "bricks-sand-crush", "BuildCrop Precast", "Reinforced", 340, 315, "tile", "https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800"],
    ["Precast Concrete Boundary Wall Kerb Stone (3ft)", "bricks-sand-crush", "BuildCrop Precast", "Heavy Duty", 850, 790, "piece", "https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800"],
  ];

  const agroItems = [
    ["Syngenta Karate 2.5 EC Insecticide (1 Liter)", "insecticides-pest-control", "Syngenta", "Lambda-Cyhalothrin 2.5%", 2450, 2290, "bottle", "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800"],
    ["Bayer Confidor 200 SL Systemic Insecticide (500ml)", "insecticides-pest-control", "Bayer", "Imidacloprid 200g/L", 3150, 2980, "bottle", "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=800"],
    ["FMC Coragen 20 SC Caterpillar Control (120ml)", "insecticides-pest-control", "FMC", "Chlorantraniliprole 20%", 3600, 3450, "pack", "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800"],
    ["Syngenta Polo 500 SC Whitefly Specialist (500ml)", "insecticides-pest-control", "Syngenta", "Diafenthiuron 50%", 3850, 3650, "bottle", "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800"],
    ["Syngenta Proclaim 19 EC Emamectin Benzoate (400ml)", "insecticides-pest-control", "Syngenta", "Emamectin 1.9%", 2150, 1990, "bottle", "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=800"],
    ["Bayer Belt 480 SC Bollworm Insecticide (100ml)", "insecticides-pest-control", "Bayer", "Flubendiamide 48%", 3300, 3120, "bottle", "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800"],
    ["Corteva Radiant 120 SC Thrips & Borer Control (100ml)", "insecticides-pest-control", "Corteva", "Spinetoram 12%", 3950, 3750, "bottle", "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800"],
    ["Syngenta Actara 25 WG Sucking Pest Granules (240g)", "insecticides-pest-control", "Syngenta", "Thiamethoxam 25%", 2650, 2490, "pack", "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=800"],
    ["FMC Bifenthrin 10 EC Termite & Mite Control (1L)", "insecticides-pest-control", "FMC", "Bifenthrin 10%", 2350, 2200, "bottle", "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800"],
    ["Bayer Movento 240 SC Two-Way Systemic (250ml)", "insecticides-pest-control", "Bayer", "Spirotetramat 24%", 4100, 3890, "bottle", "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800"],
    ["Syngenta Virtako 40 WG Rice Stem Borer Control (100g)", "insecticides-pest-control", "Syngenta", "Chlorantraniliprole+Thiamethoxam", 2950, 2790, "pack", "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=800"],
    ["Chlorpyrifos 40 EC Soil & Termite Insecticide (1L)", "insecticides-pest-control", "Engro Eximp", "Chlorpyrifos 40%", 1850, 1720, "bottle", "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800"],
    ["Acetamiprid 20 SP Whitefly & Aphid Powder (250g)", "insecticides-pest-control", "Swat Agro", "Acetamiprid 20%", 1450, 1350, "pack", "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800"],
    ["Lufenuron 5 EC Insect Growth Regulator (500ml)", "insecticides-pest-control", "Target Agro", "Lufenuron 5%", 1750, 1650, "bottle", "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=800"],

    ["Syngenta Amistar Top Systemic Fungicide (500ml)", "fungicides-herbicides", "Syngenta", "Azoxystrobin + Difenoconazole", 4200, 3990, "bottle", "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800"],
    ["Bayer Nativo 75 WG Rice & Wheat Fungicide (300g)", "fungicides-herbicides", "Bayer", "Tebuconazole + Trifloxystrobin", 3750, 3550, "pack", "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800"],
    ["Syngenta Ridomil Gold MZ Blight Fungicide (500g)", "fungicides-herbicides", "Syngenta", "Metalaxyl-M + Mancozeb", 2850, 2690, "pack", "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800"],
    ["Bayer Antracol 70 WP Contact Fungicide (1kg)", "fungicides-herbicides", "Bayer", "Propineb 70%", 2550, 2400, "pack", "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800"],
    ["Syngenta Score 250 EC Orchard & Rust Fungicide (250ml)", "fungicides-herbicides", "Syngenta", "Difenoconazole 25%", 2150, 2020, "bottle", "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800"],
    ["Topsin-M 70 WP Thiophanate Methyl Fungicide (400g)", "fungicides-herbicides", "Nippon Soda", "Thiophanate Methyl", 1650, 1550, "pack", "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800"],
    ["Roundup Glyphosate 48% SL Weed Killer (1 Liter)", "fungicides-herbicides", "Bayer", "Glyphosate 48%", 1950, 1850, "bottle", "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800"],
    ["Syngenta Dual Gold 960 EC Pre-Emergence Herbicide (1L)", "fungicides-herbicides", "Syngenta", "S-Metolachlor 96%", 3450, 3290, "bottle", "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800"],
    ["Bayer Atlantis Super Wheat Weed Control (160g)", "fungicides-herbicides", "Bayer", "Mesosulfuron + Iodosulfuron", 2450, 2320, "pack", "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800"],
    ["FMC Aim 40 DF Broadleaf Herbicide (50g)", "fungicides-herbicides", "FMC", "Carfentrazone-Ethyl", 1350, 1250, "pack", "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800"],
    ["Syngenta Axial 050 EC Wheat Grass Herbicide (330ml)", "fungicides-herbicides", "Syngenta", "Pinoxaden 5%", 2750, 2590, "bottle", "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800"],
    ["Pendimethalin 33 EC Cotton & Maize Pre-Emergence (1L)", "fungicides-herbicides", "Kanzo Ag", "Pendimethalin 33%", 2250, 2100, "bottle", "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800"],
    ["Paraquat Dichloride 20 SL Fast Contact Herbicide (1L)", "fungicides-herbicides", "Jaffer Agro", "Paraquat 20%", 1750, 1650, "bottle", "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800"],

    ["Engro Zabardast Urea Bio-Zinc Coated (50kg Bag)", "fertilizers-micronutrients", "Engro Fertilizers", "46% N + 1% Bio-Zinc", 4650, 4550, "bag", "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800"],
    ["FFC Sona Urea Prilled Nitrogen Fertilizer (50kg Bag)", "fertilizers-micronutrients", "Fauji Fertilizer", "46% Nitrogen", 4550, 4480, "bag", "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800"],
    ["FFC Sona DAP Di-Ammonium Phosphate (50kg Bag)", "fertilizers-micronutrients", "Fauji Fertilizer", "18% N + 46% P2O5", 11850, 11650, "bag", "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800"],
    ["Engro Zorawar DAP Phosphate Fertilizer (50kg Bag)", "fertilizers-micronutrients", "Engro Fertilizers", "18-46-0 Granular", 11800, 11600, "bag", "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800"],
    ["Engro Zarkhez Plus NPK 8-23-18 Complex (50kg Bag)", "fertilizers-micronutrients", "Engro Fertilizers", "NPK 8:23:18", 8950, 8750, "bag", "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800"],
    ["FFC Sona SOP Sulphate of Potash (50kg Bag)", "fertilizers-micronutrients", "Fauji Fertilizer", "50% K2O + 18% S", 13400, 13100, "bag", "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800"],
    ["Fatima Sarsabz Calcium Ammonium Nitrate CAN (50kg)", "fertilizers-micronutrients", "Fatima Fertilizer", "26% N + Calcium", 4250, 4150, "bag", "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800"],
    ["Fatima Sarsabz Nitrophos NP 22-20 Fertilizer (50kg)", "fertilizers-micronutrients", "Fatima Fertilizer", "22% N + 20% P", 7450, 7250, "bag", "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800"],
    ["Engro Zingro Chelated Zinc Sulphate 33% (3kg Pack)", "fertilizers-micronutrients", "Engro Fertilizers", "Zinc 33% Monohydrate", 1650, 1550, "pack", "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=800"],
    ["FFC Sona Boron 10.5% Micronutrient (3kg Pack)", "fertilizers-micronutrients", "Fauji Fertilizer", "Boron 10.5%", 1550, 1450, "pack", "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=800"],
    ["Syngenta Isabion Amino Acid Biostimulant (1 Liter)", "fertilizers-micronutrients", "Syngenta", "62.5% Amino Acids", 2850, 2690, "bottle", "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800"],
    ["Liquid Humic Acid 12% + Fulvic Soil Conditioner (5L)", "fertilizers-micronutrients", "Jaffer Agro", "Potassium Humate", 2450, 2290, "can", "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800"],
    ["Water-Soluble NPK 20-20-20 + TE Foliar Feed (1kg)", "fertilizers-micronutrients", "ICL / Imported", "Balanced Foliar NPK", 1250, 1150, "pack", "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=800"],
  ];

  const allRaw = [...buildingItems, ...agroItems];
  const productsPayload = allRaw.map((item, idx) => {
    const [title, catSlug, brand, grade, price, discountPrice, unit, img] = item;
    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      `-${idx + 1}`;

    return {
      title,
      slug,
      sku: `BC-${String(idx + 101).padStart(4, "0")}`,
      description: `Genuine ${title} by ${brand}. Quality-certified ${grade} grade supplied directly by BuildCrop Enterprises for wholesale and retail orders across Punjab.`,
      price,
      discountPrice,
      stock: 40 + ((idx * 17) % 260),
      unit,
      category: catMap[catSlug],
      images: [img],
      specifications: {
        "Brand / Manufacturer": brand,
        "Grade / Active Ingredient": grade,
        "Pack Size / Weight": `Standard ${unit.toUpperCase()}`,
        Origin: "Pakistan / Certified Import",
      },
    };
  });

  await Product.insertMany(productsPayload);

  await Coupon.insertMany([
    {
      code: "BUILDCROP10",
      discountType: "percentage",
      discountValue: 10,
      minOrderAmount: 5000,
      maxDiscountAmount: 3000,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      usageLimit: 500,
      isActive: true,
    },
    {
      code: "WHOLESALE500",
      discountType: "flat",
      discountValue: 500,
      minOrderAmount: 3000,
      maxDiscountAmount: 500,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      usageLimit: 500,
      isActive: true,
    },
  ]);

  console.log(`✅ BuildCrop Seeded Successfully: ${productsPayload.length} Mixed Products (40 Building Materials + 40 Pesticides/Crop Care)!`);
  console.log(`🔑 Admin Login: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  process.exit(0);
};

seedBuildCrop();

