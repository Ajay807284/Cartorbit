import bcrypt from "bcryptjs";
import {
  AvailabilityStatus,
  DataSourceType,
  PrismaClient,
  StoreCategory,
  UserRole,
} from "@prisma/client";
import { extraProductSeeds } from "./seed-extra-products";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding CARTORBIT PostgreSQL database...");

  const isProd = process.env.NODE_ENV === "production";
  const allowDemoSeed = process.env.ALLOW_DEMO_SEED === "true";
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@cartorbit.dev";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || (isProd ? "" : "Admin@1234");

  if (isProd && !allowDemoSeed && !adminPassword) {
    throw new Error(
      "Refusing to seed default demo credentials in production. Set SEED_ADMIN_PASSWORD (or ALLOW_DEMO_SEED=true for staging)."
    );
  }

  const adminPasswordHash = await bcrypt.hash(adminPassword || "Admin@1234", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "Cartorbit Admin", role: UserRole.ADMIN },
    create: {
      name: "Cartorbit Admin",
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
      preferredTheme: "dark",
    },
  });

  let demoUser: { id: string } | null = null;
  if (!isProd || allowDemoSeed) {
    const demoUserPasswordHash = await bcrypt.hash(
      process.env.SEED_DEMO_PASSWORD || "Demo@1234",
      12
    );
    demoUser = await prisma.user.upsert({
      where: { email: process.env.SEED_DEMO_EMAIL || "demo@cartorbit.dev" },
      update: { name: "Aarav Sharma" },
      create: {
        name: "Aarav Sharma",
        email: process.env.SEED_DEMO_EMAIL || "demo@cartorbit.dev",
        passwordHash: demoUserPasswordHash,
        role: UserRole.USER,
        preferredTheme: "dark",
      },
    });
  }

  const storeSeeds: Array<{
    name: string;
    slug: string;
    category: StoreCategory;
    description: string;
    websiteUrl: string;
    accentColor: string;
    affiliateSupported: boolean;
    isFeatured: boolean;
    sortOrder: number;
  }> = [
    {
      name: "Amazon India",
      slug: "amazon-india",
      category: StoreCategory.GENERAL,
      description:
        "India's largest multi-category marketplace for electronics, books, fashion, and everyday essentials.",
      websiteUrl: "https://www.amazon.in",
      accentColor: "#FF9900",
      affiliateSupported: true,
      isFeatured: true,
      sortOrder: 1,
    },
    {
      name: "Flipkart",
      slug: "flipkart",
      category: StoreCategory.GENERAL,
      description:
        "Leading Indian e-commerce destination famous for smartphones, appliances, fashion, and Big Billion deals.",
      websiteUrl: "https://www.flipkart.com",
      accentColor: "#2874F0",
      affiliateSupported: true,
      isFeatured: true,
      sortOrder: 2,
    },
    {
      name: "Meesho",
      slug: "meesho",
      category: StoreCategory.GENERAL,
      description:
        "Value-focused social commerce platform offering affordable fashion, homeware, and lifestyle products.",
      websiteUrl: "https://www.meesho.com",
      accentColor: "#F43397",
      affiliateSupported: false,
      isFeatured: false,
      sortOrder: 3,
    },
    {
      name: "Snapdeal",
      slug: "snapdeal",
      category: StoreCategory.GENERAL,
      description:
        "Value merchandise marketplace curated for budget-friendly fashion, kitchenware, and daily accessories.",
      websiteUrl: "https://www.snapdeal.com",
      accentColor: "#E40046",
      affiliateSupported: false,
      isFeatured: false,
      sortOrder: 4,
    },
    {
      name: "Tata CLiQ",
      slug: "tata-cliq",
      category: StoreCategory.GENERAL,
      description:
        "Omni-channel Tata Group marketplace featuring authentic luxury, electronics, watches, and apparel brands.",
      websiteUrl: "https://www.tatacliq.com",
      accentColor: "#DA1C5C",
      affiliateSupported: true,
      isFeatured: true,
      sortOrder: 5,
    },
    {
      name: "Myntra",
      slug: "myntra",
      category: StoreCategory.FASHION,
      description:
        "India's premier fashion & lifestyle storefront for apparel, sneakers, accessories, and designer edits.",
      websiteUrl: "https://www.myntra.com",
      accentColor: "#FF3F6C",
      affiliateSupported: true,
      isFeatured: true,
      sortOrder: 6,
    },
    {
      name: "AJIO",
      slug: "ajio",
      category: StoreCategory.FASHION,
      description:
        "Curated contemporary fashion, streetwear, indie labels, and international brands powered by Reliance.",
      websiteUrl: "https://www.ajio.com",
      accentColor: "#00B4D8",
      affiliateSupported: true,
      isFeatured: true,
      sortOrder: 7,
    },
    {
      name: "Nykaa Fashion",
      slug: "nykaa-fashion",
      category: StoreCategory.FASHION,
      description:
        "Multi-brand fashion discovery platform spanning Indian ethnic wear, western silhouettes, and luxury accessories.",
      websiteUrl: "https://www.nykaafashion.com",
      accentColor: "#FC2779",
      affiliateSupported: true,
      isFeatured: false,
      sortOrder: 8,
    },
    {
      name: "Lifestyle",
      slug: "lifestyle",
      category: StoreCategory.FASHION,
      description:
        "Trusted department store destination for menswear, womenswear, footwear, handbags, and kids fashion.",
      websiteUrl: "https://www.lifestylestores.com",
      accentColor: "#0EA5E9",
      affiliateSupported: false,
      isFeatured: false,
      sortOrder: 9,
    },
    {
      name: "Croma",
      slug: "croma",
      category: StoreCategory.ELECTRONICS,
      description:
        "Tata's omni-channel electronics specialist offering smartphones, laptops, OLED TVs, and home appliances.",
      websiteUrl: "https://www.croma.com",
      accentColor: "#00E9BF",
      affiliateSupported: true,
      isFeatured: true,
      sortOrder: 10,
    },
    {
      name: "Reliance Digital",
      slug: "reliance-digital",
      category: StoreCategory.ELECTRONICS,
      description:
        "Nationwide consumer electronics retailer with authorized brand warranties and express store pickup.",
      websiteUrl: "https://www.reliancedigital.in",
      accentColor: "#E42529",
      affiliateSupported: true,
      isFeatured: true,
      sortOrder: 11,
    },
    {
      name: "Vijay Sales",
      slug: "vijay-sales",
      category: StoreCategory.ELECTRONICS,
      description:
        "Established electronics retail chain known for competitive pricing on TVs, laptops, and audio gear.",
      websiteUrl: "https://www.vijaysales.com",
      accentColor: "#EF4444",
      affiliateSupported: false,
      isFeatured: false,
      sortOrder: 12,
    },
    {
      name: "Nykaa",
      slug: "nykaa",
      category: StoreCategory.BEAUTY,
      description:
        "India's leading omnichannel beauty & personal care platform with authentic skincare, haircare, and cosmetics.",
      websiteUrl: "https://www.nykaa.com",
      accentColor: "#FC2779",
      affiliateSupported: true,
      isFeatured: true,
      sortOrder: 13,
    },
    {
      name: "Purplle",
      slug: "purplle",
      category: StoreCategory.BEAUTY,
      description:
        "Fast-growing beauty destination offering curated serums, grooming essentials, and indie cosmetics.",
      websiteUrl: "https://www.purplle.com",
      accentColor: "#7C3AED",
      affiliateSupported: false,
      isFeatured: false,
      sortOrder: 14,
    },
  ];

  const storeMap = new Map<string, string>();
  for (const s of storeSeeds) {
    const record = await prisma.shoppingStore.upsert({
      where: { slug: s.slug },
      update: {
        name: s.name,
        category: s.category,
        description: s.description,
        logoUrl: `/images/stores/${s.slug}.svg`,
        websiteUrl: s.websiteUrl,
        accentColor: s.accentColor,
        affiliateSupported: s.affiliateSupported,
        isFeatured: s.isFeatured,
        sortOrder: s.sortOrder,
        isActive: true,
      },
      create: {
        name: s.name,
        slug: s.slug,
        category: s.category,
        description: s.description,
        logoUrl: `/images/stores/${s.slug}.svg`,
        websiteUrl: s.websiteUrl,
        accentColor: s.accentColor,
        affiliateSupported: s.affiliateSupported,
        isFeatured: s.isFeatured,
        sortOrder: s.sortOrder,
        isActive: true,
      },
    });
    storeMap.set(s.slug, record.id);
  }

  const categorySeeds = [
    { name: "Beauty", slug: "beauty", iconName: "Sparkles", accentColor: "#FFD84D", description: "Clinical skincare, hair styling tech, sunscreens, and personal care." },
    { name: "Cameras", slug: "cameras", iconName: "Camera", accentColor: "#8B5CF6", description: "Mirrorless cameras, DSLR kits, action cams, and compact digitals." },
    { name: "Clothing", slug: "clothing", iconName: "Shirt", accentColor: "#FFD84D", description: "Casual tees, tailored formal shirts, selvedge denim, and outerwear." },
    { name: "Earbuds", slug: "earbuds", iconName: "AudioLines", accentColor: "#8B5CF6", description: "True wireless ANC earbuds, Bluetooth audio, and sports earphones." },
    { name: "Footwear", slug: "footwear", iconName: "Footprints", accentColor: "#FFD84D", description: "Running shoes, lifestyle sneakers, leather formals, and sandals." },
    { name: "Furniture", slug: "furniture", iconName: "Armchair", accentColor: "#8B5CF6", description: "Ergonomic office chairs, study tables, bookshelves, and sofas." },
    { name: "Grocery", slug: "grocery", iconName: "ShoppingBasket", accentColor: "#FFD84D", description: "Organic rice, dry fruits, cooking oils, and breakfast essentials." },
    { name: "Headphones", slug: "headphones", iconName: "Headphones", accentColor: "#8B5CF6", description: "Wireless ANC over-ear headphones, gaming headsets, and studio monitors." },
    { name: "Home Appliances", slug: "home-appliances", iconName: "ChefHat", accentColor: "#FFD84D", description: "Air fryers, mixer grinders, cordless vacuums, and microwave ovens." },
    { name: "Laptops", slug: "laptops", iconName: "Laptop", accentColor: "#8B5CF6", description: "Gaming laptops, business ultrabooks, and everyday student notebooks." },
    { name: "Smartphones", slug: "smartphones", iconName: "Smartphone", accentColor: "#FFD84D", description: "Flagship 5G smartphones, Android powerhouses, and budget picks." },
    { name: "Smartwatches", slug: "smartwatches", iconName: "Watch", accentColor: "#8B5CF6", description: "Fitness trackers, AMOLED smartwatches, and Bluetooth calling watches." },
    { name: "Tablets", slug: "tablets", iconName: "Tablet", accentColor: "#FFD84D", description: "Android tablets, productivity slates, drawing pads, and student tabs." },
    { name: "Televisions", slug: "televisions", iconName: "Tv", accentColor: "#8B5CF6", description: "4K Smart TVs, OLED evo panels, QLED displays, and Android TVs." },
  ];

  // Deactivate any legacy categories outside the 14 canonical Phase 4 categories
  await prisma.category.updateMany({
    where: { slug: { notIn: categorySeeds.map((c) => c.slug) } },
    data: { isActive: false },
  });

  const categoryMap = new Map<string, string>();
  for (let i = 0; i < categorySeeds.length; i++) {
    const c = categorySeeds[i];
    const record = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {
        name: c.name,
        description: c.description,
        iconName: c.iconName,
        imageUrl: `/images/categories/${c.slug}.svg`,
        accentColor: c.accentColor,
        sortOrder: i + 1,
        isActive: true,
      },
      create: {
        name: c.name,
        slug: c.slug,
        description: c.description,
        iconName: c.iconName,
        imageUrl: `/images/categories/${c.slug}.svg`,
        accentColor: c.accentColor,
        sortOrder: i + 1,
        isActive: true,
      },
    });
    categoryMap.set(c.slug, record.id);
  }

  const productSeeds: Array<{
    title: string;
    slug: string;
    brand: string;
    categorySlug: string;
    description: string;
    specifications: Record<string, string>;
    popularityScore: number;
    averageRating: number;
    reviewCount: number;
    isFeatured: boolean;
    isTrending: boolean;
    listings: Array<{
      storeSlug: string;
      externalUrl: string;
      currentPrice: number;
      originalPrice?: number;
      availability: AvailabilityStatus;
      rating?: number;
      reviewCount?: number;
    }>;
  }> = [
    {
      title: "Apple iPhone 16 Pro (256 GB, Desert Titanium)",
      slug: "iphone-16-pro-256gb",
      brand: "Apple",
      categorySlug: "smartphones",
      description:
        "Grade 5 titanium design powered by the A18 Pro chip, 4K 120fps Dolby Vision video, and a 48MP Fusion camera system with Camera Control.",
      specifications: {
        Display: "6.3-inch Super Retina XDR ProMotion (120Hz)",
        Processor: "Apple A18 Pro 6-core GPU",
        Storage: "256 GB NVMe",
        Camera: "48MP Fusion + 48MP Ultra Wide + 12MP 5x Telephoto",
        Connectivity: "5G, Wi-Fi 7, USB-C 3",
      },
      popularityScore: 980,
      averageRating: 4.8,
      reviewCount: 2450,
      isFeatured: true,
      isTrending: true,
      listings: [
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=iPhone+16+Pro+256GB", currentPrice: 119900, originalPrice: 129900, availability: "IN_STOCK", rating: 4.8, reviewCount: 1120 },
        { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=iPhone+16+Pro+256GB", currentPrice: 121900, originalPrice: 129900, availability: "IN_STOCK", rating: 4.8, reviewCount: 840 },
        { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=iPhone%2016%20Pro", currentPrice: 122900, originalPrice: 129900, availability: "IN_STOCK", rating: 4.7, reviewCount: 310 },
        { storeSlug: "reliance-digital", externalUrl: "https://www.reliancedigital.in/search?q=iPhone%2016%20Pro", currentPrice: 123490, originalPrice: 129900, availability: "LIMITED_STOCK", rating: 4.7, reviewCount: 180 },
      ],
    },
    {
      title: "Samsung Galaxy S25 Ultra 5G (512 GB, Titanium Gray)",
      slug: "samsung-galaxy-s25-ultra",
      brand: "Samsung",
      categorySlug: "smartphones",
      description:
        "Built-in S Pen flagship with Galaxy AI productivity suite, 200MP quad-telephoto optics, and anti-reflective Gorilla Armor 2 display.",
      specifications: {
        Display: "6.9-inch Dynamic AMOLED 2X QHD+ 120Hz",
        Processor: "Snapdragon 8 Elite for Galaxy",
        Storage: "512 GB / 12 GB RAM",
        Battery: "5000 mAh with 45W Fast Charge",
      },
      popularityScore: 920,
      averageRating: 4.7,
      reviewCount: 1810,
      isFeatured: true,
      isTrending: true,
      listings: [
        { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Galaxy+S25+Ultra", currentPrice: 129999, originalPrice: 141999, availability: "IN_STOCK", rating: 4.7, reviewCount: 910 },
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Samsung+Galaxy+S25+Ultra", currentPrice: 131999, originalPrice: 141999, availability: "IN_STOCK", rating: 4.7, reviewCount: 620 },
        { storeSlug: "vijay-sales", externalUrl: "https://www.vijaysales.com/search/galaxy-s25-ultra", currentPrice: 134990, originalPrice: 141999, availability: "LIMITED_STOCK", rating: 4.6, reviewCount: 280 },
      ],
    },
    {
      title: "OnePlus 13 5G (256 GB, Midnight Ocean)",
      slug: "oneplus-13-5g",
      brand: "OnePlus",
      categorySlug: "smartphones",
      description:
        "5th-Gen Hasselblad Camera for Mobile, 6000mAh Silicon-Carbon battery with 100W SUPERVOOC charging, and IP68/IP69 durability.",
      specifications: {
        Display: "6.82-inch 2K ProXDR LTPO AMOLED",
        Processor: "Snapdragon 8 Elite",
        Charging: "100W Wired / 50W Wireless",
        Protection: "IP68 + IP69",
      },
      popularityScore: 840,
      averageRating: 4.6,
      reviewCount: 1290,
      isFeatured: false,
      isTrending: true,
      listings: [
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=OnePlus+13+5G", currentPrice: 66999, originalPrice: 72999, availability: "IN_STOCK", rating: 4.6, reviewCount: 890 },
        { storeSlug: "reliance-digital", externalUrl: "https://www.reliancedigital.in/search?q=OnePlus%2013", currentPrice: 68499, originalPrice: 72999, availability: "IN_STOCK", rating: 4.6, reviewCount: 240 },
        { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=OnePlus%2013", currentPrice: 69999, originalPrice: 72999, availability: "IN_STOCK", rating: 4.5, reviewCount: 160 },
      ],
    },
    {
      title: "Apple MacBook Air 13-inch (M4 Chip, 16 GB RAM, 512 GB SSD)",
      slug: "macbook-air-m4-13",
      brand: "Apple",
      categorySlug: "laptops",
      description:
        "Fanless aerospace-grade aluminum ultrabook with Apple M4 Neural Engine, 18-hour battery life, MagSafe 3, and dual Thunderbolt 4 ports.",
      specifications: {
        Chip: "Apple M4 (10-core CPU, 10-core GPU)",
        Memory: "16 GB Unified Memory",
        Storage: "512 GB SSD",
        Display: "13.6-inch Liquid Retina (500 nits)",
        Weight: "1.24 kg",
      },
      popularityScore: 950,
      averageRating: 4.9,
      reviewCount: 1640,
      isFeatured: true,
      isTrending: true,
      listings: [
        { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=MacBook%20Air%20M4", currentPrice: 109900, originalPrice: 119900, availability: "IN_STOCK", rating: 4.9, reviewCount: 410 },
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=MacBook+Air+M4", currentPrice: 111900, originalPrice: 119900, availability: "IN_STOCK", rating: 4.9, reviewCount: 780 },
        { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=MacBook+Air+M4", currentPrice: 112990, originalPrice: 119900, availability: "IN_STOCK", rating: 4.8, reviewCount: 310 },
        { storeSlug: "reliance-digital", externalUrl: "https://www.reliancedigital.in/search?q=MacBook%20Air%20M4", currentPrice: 114900, originalPrice: 119900, availability: "LIMITED_STOCK", rating: 4.8, reviewCount: 140 },
      ],
    },
    {
      title: "ASUS ROG Zephyrus G16 OLED (Core Ultra 9, RTX 4070, 32 GB)",
      slug: "asus-rog-zephyrus-g16",
      brand: "ASUS",
      categorySlug: "laptops",
      description:
        "CNC-machined aluminum creator and gaming powerhouse featuring a 240Hz ROG Nebula OLED display and vapor-chamber cooling.",
      specifications: {
        Processor: "Intel Core Ultra 9 185H",
        Graphics: "NVIDIA GeForce RTX 4070 8GB",
        Display: "16-inch 2.5K 240Hz OLED G-SYNC",
        RAM: "32 GB LPDDR5X",
      },
      popularityScore: 790,
      averageRating: 4.7,
      reviewCount: 540,
      isFeatured: true,
      isTrending: false,
      listings: [
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=ASUS+ROG+Zephyrus+G16", currentPrice: 184990, originalPrice: 214990, availability: "IN_STOCK", rating: 4.7, reviewCount: 320 },
        { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=ROG+Zephyrus+G16", currentPrice: 189990, originalPrice: 214990, availability: "IN_STOCK", rating: 4.7, reviewCount: 150 },
        { storeSlug: "vijay-sales", externalUrl: "https://www.vijaysales.com/search/rog-zephyrus", currentPrice: 192990, originalPrice: 214990, availability: "LIMITED_STOCK", rating: 4.6, reviewCount: 70 },
      ],
    },
    {
      title: "Sony WH-1000XM5 Wireless Noise Cancelling Headphones",
      slug: "sony-wh-1000xm5",
      brand: "Sony",
      categorySlug: "headphones",
      description:
        "Industry-leading multi-microphone active noise cancellation powered by Integrated Processor V1, 30-hour battery, and multipoint Bluetooth.",
      specifications: {
        Drivers: "30mm Precision Carbon Fiber",
        ANC: "8 Microphones + Auto NC Optimizer",
        Battery: "Up to 30 Hours (ANC On)",
        Connectivity: "Bluetooth 5.2, LDAC, Multipoint",
      },
      popularityScore: 935,
      averageRating: 4.8,
      reviewCount: 4120,
      isFeatured: true,
      isTrending: true,
      listings: [
        { storeSlug: "tata-cliq", externalUrl: "https://www.tatacliq.com/search/?searchCategory=all&text=Sony+WH-1000XM5", currentPrice: 24990, originalPrice: 34990, availability: "IN_STOCK", rating: 4.8, reviewCount: 680 },
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Sony+WH-1000XM5", currentPrice: 26490, originalPrice: 34990, availability: "IN_STOCK", rating: 4.8, reviewCount: 2340 },
        { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=Sony%20WH-1000XM5", currentPrice: 26990, originalPrice: 34990, availability: "IN_STOCK", rating: 4.8, reviewCount: 590 },
        { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Sony+WH-1000XM5", currentPrice: 27990, originalPrice: 34990, availability: "IN_STOCK", rating: 4.7, reviewCount: 510 },
      ],
    },
    {
      title: "LG C4 55-inch 4K Smart OLED evo TV (α9 AI Processor Gen7)",
      slug: "lg-c4-55-oled-tv",
      brand: "LG",
      categorySlug: "televisions",
      description:
        "Self-lit OLED evo 4K panel with Dolby Vision, 144Hz VRR gaming support, 4x HDMI 2.1 ports, and ultra-slim gallery profile.",
      specifications: {
        Panel: "55-inch 4K OLED evo (144Hz)",
        Processor: "α9 AI Processor 4K Gen7",
        HDR: "Dolby Vision, HDR10, HLG",
        Audio: "40W 2.2ch Dolby Atmos",
      },
      popularityScore: 810,
      averageRating: 4.8,
      reviewCount: 690,
      isFeatured: true,
      isTrending: false,
      listings: [
        { storeSlug: "reliance-digital", externalUrl: "https://www.reliancedigital.in/search?q=LG%20C4%20OLED", currentPrice: 129990, originalPrice: 179990, availability: "IN_STOCK", rating: 4.8, reviewCount: 230 },
        { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=LG%20C4%2055%20OLED", currentPrice: 132990, originalPrice: 179990, availability: "IN_STOCK", rating: 4.8, reviewCount: 280 },
        { storeSlug: "vijay-sales", externalUrl: "https://www.vijaysales.com/search/lg-c4-oled", currentPrice: 134990, originalPrice: 179990, availability: "LIMITED_STOCK", rating: 4.7, reviewCount: 180 },
      ],
    },
    {
      title: "Apple Watch Series 10 GPS 46mm (Jet Black Aluminum)",
      slug: "apple-watch-series-10",
      brand: "Apple",
      categorySlug: "smartwatches",
      description:
        "Thinnest Apple Watch ever with wide-angle OLED display, sleep apnea notifications, fast 30-minute 80% charge, and depth gauge.",
      specifications: {
        Case: "46mm Jet Black Aluminum",
        Display: "Wide-Angle Always-On Retina OLED",
        WaterResistance: "50m + Depth & Water Temp Sensor",
      },
      popularityScore: 860,
      averageRating: 4.7,
      reviewCount: 980,
      isFeatured: false,
      isTrending: true,
      listings: [
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Apple+Watch+Series+10+46mm", currentPrice: 46900, originalPrice: 49900, availability: "IN_STOCK", rating: 4.7, reviewCount: 540 },
        { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=Apple%20Watch%20Series%2010", currentPrice: 47900, originalPrice: 49900, availability: "IN_STOCK", rating: 4.7, reviewCount: 250 },
        { storeSlug: "tata-cliq", externalUrl: "https://www.tatacliq.com/search/?text=Apple+Watch+Series+10", currentPrice: 48400, originalPrice: 49900, availability: "IN_STOCK", rating: 4.6, reviewCount: 190 },
      ],
    },
    {
      title: "Nike Air Zoom Pegasus 41 Road Running Shoes",
      slug: "nike-air-zoom-pegasus-41",
      brand: "Nike",
      categorySlug: "footwear",
      description:
        "Responsive cushioning with dual Air Zoom units and ReactX foam midsole for energized daily road miles and breathable engineered mesh.",
      specifications: {
        Midsole: "ReactX Foam + Dual Air Zoom Units",
        Upper: "Engineered Breathable Mesh",
        Weight: "Approx. 297g (Men's UK 9)",
        Drop: "10mm Heel-to-Toe",
      },
      popularityScore: 895,
      averageRating: 4.6,
      reviewCount: 1520,
      isFeatured: true,
      isTrending: true,
      listings: [
        { storeSlug: "myntra", externalUrl: "https://www.myntra.com/nike-pegasus-41", currentPrice: 9995, originalPrice: 11895, availability: "IN_STOCK", rating: 4.7, reviewCount: 740 },
        { storeSlug: "ajio", externalUrl: "https://www.ajio.com/search/?text=Nike%20Pegasus%2041", currentPrice: 10295, originalPrice: 11895, availability: "IN_STOCK", rating: 4.6, reviewCount: 410 },
        { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Nike+Pegasus+41", currentPrice: 10499, originalPrice: 11895, availability: "LIMITED_STOCK", rating: 4.5, reviewCount: 220 },
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Nike+Air+Zoom+Pegasus+41", currentPrice: 10895, originalPrice: 11895, availability: "IN_STOCK", rating: 4.6, reviewCount: 150 },
      ],
    },
    {
      title: "Levi's 511 Slim Fit Stretch Indigo Selvedge Jeans",
      slug: "levis-511-slim-selvedge",
      brand: "Levi's",
      categorySlug: "clothing",
      description:
        "Modern slim cut sitting below the waist with subtle elastane comfort stretch and Water<Less heritage finishing.",
      specifications: {
        Fit: "511 Slim Fit",
        Fabric: "98% Cotton, 2% Elastane",
        Wash: "Deep Indigo Rinse",
      },
      popularityScore: 760,
      averageRating: 4.5,
      reviewCount: 2180,
      isFeatured: false,
      isTrending: false,
      listings: [
        { storeSlug: "ajio", externalUrl: "https://www.ajio.com/search/?text=Levis%20511%20Slim", currentPrice: 2599, originalPrice: 4299, availability: "IN_STOCK", rating: 4.5, reviewCount: 820 },
        { storeSlug: "myntra", externalUrl: "https://www.myntra.com/levis-511", currentPrice: 2799, originalPrice: 4299, availability: "IN_STOCK", rating: 4.5, reviewCount: 950 },
        { storeSlug: "lifestyle", externalUrl: "https://www.lifestylestores.com/in/en/search?q=Levis%20511", currentPrice: 2999, originalPrice: 4299, availability: "IN_STOCK", rating: 4.4, reviewCount: 210 },
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Levis+511+Slim+Jeans", currentPrice: 2899, originalPrice: 4299, availability: "IN_STOCK", rating: 4.5, reviewCount: 200 },
      ],
    },
    {
      title: "Mango Structured Double-Breasted Wool Blend Trench Coat",
      slug: "zara-structured-trench-coat",
      brand: "Mango",
      categorySlug: "clothing",
      description:
        "Tailored longline trench coat with storm flaps, horn-effect buttons, belted waist, and breathable satin lining.",
      specifications: {
        Silhouette: "Relaxed Double-Breasted Longline",
        Material: "Recycled Wool & Twill Blend",
        Care: "Dry Clean Recommended",
      },
      popularityScore: 740,
      averageRating: 4.6,
      reviewCount: 430,
      isFeatured: true,
      isTrending: false,
      listings: [
        { storeSlug: "nykaa-fashion", externalUrl: "https://www.nykaafashion.com/catalogsearch/result/?q=Mango+Trench+Coat", currentPrice: 6490, originalPrice: 8990, availability: "IN_STOCK", rating: 4.6, reviewCount: 190 },
        { storeSlug: "myntra", externalUrl: "https://www.myntra.com/mango-trench-coat", currentPrice: 6790, originalPrice: 8990, availability: "IN_STOCK", rating: 4.6, reviewCount: 160 },
        { storeSlug: "tata-cliq", externalUrl: "https://www.tatacliq.com/search/?text=Mango+Trench+Coat", currentPrice: 6990, originalPrice: 8990, availability: "LIMITED_STOCK", rating: 4.5, reviewCount: 80 },
      ],
    },
    {
      title: "Ray-Ban Aviator Classic Gold Polarized Sunglasses (58mm)",
      slug: "rayban-aviator-classic-gold",
      brand: "Ray-Ban",
      categorySlug: "fashion",
      description:
        "Iconic pilot metal frame with crystal green G-15 polarized lenses blocking 100% UV glare for crisp everyday clarity.",
      specifications: {
        Frame: "Polished Gold Metal (58mm)",
        Lens: "Crystal Green G-15 Polarized",
        Protection: "100% UV400",
      },
      popularityScore: 775,
      averageRating: 4.7,
      reviewCount: 1180,
      isFeatured: true,
      isTrending: false,
      listings: [
        { storeSlug: "tata-cliq", externalUrl: "https://www.tatacliq.com/search/?text=Ray-Ban+Aviator+Classic", currentPrice: 9290, originalPrice: 11590, availability: "IN_STOCK", rating: 4.7, reviewCount: 420 },
        { storeSlug: "myntra", externalUrl: "https://www.myntra.com/ray-ban-aviator", currentPrice: 9490, originalPrice: 11590, availability: "IN_STOCK", rating: 4.7, reviewCount: 510 },
        { storeSlug: "ajio", externalUrl: "https://www.ajio.com/search/?text=Ray-Ban%20Aviator", currentPrice: 9790, originalPrice: 11590, availability: "IN_STOCK", rating: 4.6, reviewCount: 250 },
      ],
    },
    {
      title: "Dyson Airwrap i.d. Multi-Styler & Dryer (Ceramic Patina)",
      slug: "dyson-airwrap-complete-long",
      brand: "Dyson",
      categorySlug: "beauty",
      description:
        "Intelligent Coanda airflow styling without extreme heat damage, complete with conical barrel, smoothing brushes, and Bluetooth curl sequencing.",
      specifications: {
        Motor: "Dyson Digital Motor V9 (110,000 rpm)",
        HeatControl: "Intelligent monitoring 40x/sec",
        Attachments: "6 Styling Attachments + Presentation Case",
      },
      popularityScore: 910,
      averageRating: 4.8,
      reviewCount: 1340,
      isFeatured: true,
      isTrending: true,
      listings: [
        { storeSlug: "nykaa", externalUrl: "https://www.nykaa.com/search/result/?q=Dyson+Airwrap", currentPrice: 45900, originalPrice: 49900, availability: "IN_STOCK", rating: 4.8, reviewCount: 680 },
        { storeSlug: "tata-cliq", externalUrl: "https://www.tatacliq.com/search/?text=Dyson+Airwrap", currentPrice: 46500, originalPrice: 49900, availability: "IN_STOCK", rating: 4.8, reviewCount: 290 },
        { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=Dyson%20Airwrap", currentPrice: 47900, originalPrice: 49900, availability: "LIMITED_STOCK", rating: 4.7, reviewCount: 190 },
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Dyson+Airwrap", currentPrice: 47900, originalPrice: 49900, availability: "IN_STOCK", rating: 4.8, reviewCount: 180 },
      ],
    },
    {
      title: "The Ordinary Niacinamide 10% + Zinc 1% Value Duo (2 x 30ml)",
      slug: "ordinary-niacinamide-serum-duo",
      brand: "The Ordinary",
      categorySlug: "beauty",
      description:
        "High-strength vitamin and mineral blemish formula that visibly regulates sebum, refines pores, and brightens skin tone.",
      specifications: {
        KeyActives: "10% Niacinamide + 1% Zinc PCA",
        SkinType: "Oily, Combination & Blemish-Prone",
        Volume: "60 ml Total (2 x 30 ml)",
      },
      popularityScore: 870,
      averageRating: 4.6,
      reviewCount: 5400,
      isFeatured: false,
      isTrending: true,
      listings: [
        { storeSlug: "nykaa", externalUrl: "https://www.nykaa.com/search/result/?q=The+Ordinary+Niacinamide", currentPrice: 1050, originalPrice: 1200, availability: "IN_STOCK", rating: 4.7, reviewCount: 3800 },
        { storeSlug: "purplle", externalUrl: "https://www.purplle.com/search?q=Niacinamide+10", currentPrice: 1099, originalPrice: 1200, availability: "IN_STOCK", rating: 4.5, reviewCount: 920 },
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=The+Ordinary+Niacinamide", currentPrice: 1150, originalPrice: 1200, availability: "IN_STOCK", rating: 4.5, reviewCount: 680 },
      ],
    },
    {
      title: "Philips Connected Airfryer XXL 6.2L (RapidAir Technology)",
      slug: "philips-air-fryer-xxl",
      brand: "Philips",
      categorySlug: "home-appliances",
      description:
        "Starfish-design RapidAir circulation crisps food with up to 90% less fat, 16-in-1 cooking presets, and NutriU app guidance.",
      specifications: {
        Capacity: "6.2 Litres (1.2 kg Basket)",
        Power: "2000W Rapid Heating",
        Presets: "16-in-1 Digital Touch Interface",
      },
      popularityScore: 780,
      averageRating: 4.6,
      reviewCount: 2110,
      isFeatured: false,
      isTrending: false,
      listings: [
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Philips+Airfryer+XXL", currentPrice: 11499, originalPrice: 15995, availability: "IN_STOCK", rating: 4.6, reviewCount: 1240 },
        { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Philips+Airfryer+XXL", currentPrice: 11799, originalPrice: 15995, availability: "IN_STOCK", rating: 4.6, reviewCount: 620 },
        { storeSlug: "snapdeal", externalUrl: "https://www.snapdeal.com/search?keyword=Philips+Airfryer", currentPrice: 12299, originalPrice: 15995, availability: "LIMITED_STOCK", rating: 4.4, reviewCount: 250 },
      ],
    },
    {
      title: "Wakefit Gravitate Pro Ergonomic Mesh Office Chair",
      slug: "wakefit-ergonomic-mesh-chair",
      brand: "Wakefit",
      categorySlug: "furniture",
      description:
        "Dynamic lumbar support, breathable Korean mesh backrest, 3D adjustable armrests, and synchro-tilt lock for 10-hour desk comfort.",
      specifications: {
        Mechanism: "Multi-Lock Synchro Tilt",
        Armrests: "3D Adjustable PU Padded",
        Warranty: "3 Years Manufacturer Warranty",
      },
      popularityScore: 690,
      averageRating: 4.4,
      reviewCount: 1420,
      isFeatured: false,
      isTrending: false,
      listings: [
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Wakefit+Ergonomic+Chair", currentPrice: 9499, originalPrice: 14999, availability: "IN_STOCK", rating: 4.4, reviewCount: 890 },
        { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Wakefit+Ergonomic+Chair", currentPrice: 9799, originalPrice: 14999, availability: "IN_STOCK", rating: 4.4, reviewCount: 530 },
      ],
    },
    {
      title: "Atomic Habits — Special Hardcover Collector's Edition",
      slug: "atomic-habits-hardcover",
      brand: "Penguin Random House",
      categorySlug: "books",
      description:
        "James Clear's #1 global bestseller on building good habits and breaking bad ones, presented in a foil-stamped collector's hardcover.",
      specifications: {
        Author: "James Clear",
        Binding: "Hardcover Collector's Edition",
        Pages: "320 Pages",
      },
      popularityScore: 830,
      averageRating: 4.9,
      reviewCount: 14200,
      isFeatured: false,
      isTrending: true,
      listings: [
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Atomic+Habits+Hardcover", currentPrice: 549, originalPrice: 899, availability: "IN_STOCK", rating: 4.9, reviewCount: 11200 },
        { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Atomic+Habits+Hardcover", currentPrice: 579, originalPrice: 899, availability: "IN_STOCK", rating: 4.8, reviewCount: 2400 },
        { storeSlug: "meesho", externalUrl: "https://www.meesho.com/search?q=Atomic%20Habits", currentPrice: 599, originalPrice: 899, availability: "LIMITED_STOCK", rating: 4.5, reviewCount: 600 },
      ],
    },
    {
      title: "Yonex Astrox 99 Pro Badminton Racquet (Cherry Sunburst)",
      slug: "yonex-astrox-99-pro",
      brand: "Yonex",
      categorySlug: "sports",
      description:
        "Tournament-grade head-heavy power racquet engineered with Volume Cut Resin and Namd graphite for steep, devastating smashes.",
      specifications: {
        Weight: "4U (Avg. 83g) / G5 Grip",
        Flex: "Stiff",
        Material: "HM Graphite + Namd + Tungsten",
      },
      popularityScore: 710,
      averageRating: 4.8,
      reviewCount: 410,
      isFeatured: false,
      isTrending: false,
      listings: [
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Yonex+Astrox+99+Pro", currentPrice: 13490, originalPrice: 18490, availability: "IN_STOCK", rating: 4.8, reviewCount: 280 },
        { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Yonex+Astrox+99+Pro", currentPrice: 13890, originalPrice: 18490, availability: "IN_STOCK", rating: 4.7, reviewCount: 130 },
      ],
    },
    {
      title: "Samsung T9 Portable SSD 2 TB (USB 3.2 Gen 2x2, 2000 MB/s)",
      slug: "samsung-t9-2tb-ssd",
      brand: "Samsung",
      categorySlug: "accessories",
      description:
        "Ultra-fast external NVMe storage sustaining 2,000 MB/s transfers for 4K/8K ProRes video workflows with 3m drop resistance.",
      specifications: {
        Capacity: "2 TB",
        Speed: "Up to 2,000 MB/s Read/Write",
        Interface: "USB 3.2 Gen 2x2 Type-C",
      },
      popularityScore: 825,
      averageRating: 4.8,
      reviewCount: 930,
      isFeatured: true,
      isTrending: false,
      listings: [
        { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Samsung+T9+2TB+SSD", currentPrice: 17499, originalPrice: 24999, availability: "IN_STOCK", rating: 4.8, reviewCount: 640 },
        { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=Samsung%20T9%202TB", currentPrice: 18299, originalPrice: 24999, availability: "IN_STOCK", rating: 4.7, reviewCount: 160 },
        { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Samsung+T9+2TB+SSD", currentPrice: 18499, originalPrice: 24999, availability: "IN_STOCK", rating: 4.8, reviewCount: 130 },
      ],
    },
    ...extraProductSeeds,
  ];

  const createdProductIds: string[] = [];

  for (const p of productSeeds) {
    const categoryId = categoryMap.get(p.categorySlug);
    if (!categoryId) continue;

    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    const baseImageUrl = `/images/products/${p.slug}-1.svg`;

    const product = existing
      ? await prisma.product.update({
          where: { id: existing.id },
          data: {
            title: p.title,
            brand: p.brand,
            description: p.description,
            specifications: p.specifications,
            categoryId,
            baseImageUrl,
            popularityScore: p.popularityScore,
            averageRating: p.averageRating,
            reviewCount: p.reviewCount,
            isFeatured: p.isFeatured,
            isTrending: p.isTrending,
            isVisible: true,
            isDemoData: true,
          },
        })
      : await prisma.product.create({
          data: {
            title: p.title,
            slug: p.slug,
            brand: p.brand,
            description: p.description,
            specifications: p.specifications,
            categoryId,
            baseImageUrl,
            popularityScore: p.popularityScore,
            averageRating: p.averageRating,
            reviewCount: p.reviewCount,
            isFeatured: p.isFeatured,
            isTrending: p.isTrending,
            isVisible: true,
            isDemoData: true,
          },
        });

    createdProductIds.push(product.id);

    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productImage.createMany({
      data: [1, 2, 3].map((idx) => ({
        productId: product.id,
        url: `/images/products/${p.slug}-${idx}.svg`,
        altText: `${p.title} — View ${idx}`,
        sortOrder: idx - 1,
      })),
    });

    for (const l of p.listings) {
      const storeId = storeMap.get(l.storeSlug);
      if (!storeId) continue;
      const discountPercent =
        l.originalPrice && l.originalPrice > l.currentPrice
          ? Math.round(((l.originalPrice - l.currentPrice) / l.originalPrice) * 100)
          : null;

      const listing = await prisma.productStoreListing.upsert({
        where: { productId_storeId: { productId: product.id, storeId } },
        update: {
          externalUrl: l.externalUrl,
          currentPrice: l.currentPrice,
          originalPrice: l.originalPrice ?? null,
          discountPercent,
          availability: l.availability,
          rating: l.rating ?? null,
          reviewCount: l.reviewCount ?? null,
          dataSource: DataSourceType.DEMO,
          lastUpdated: new Date(),
          isActive: true,
        },
        create: {
          productId: product.id,
          storeId,
          externalUrl: l.externalUrl,
          currentPrice: l.currentPrice,
          originalPrice: l.originalPrice ?? null,
          discountPercent,
          availability: l.availability,
          rating: l.rating ?? null,
          reviewCount: l.reviewCount ?? null,
          dataSource: DataSourceType.DEMO,
          lastUpdated: new Date(),
          isActive: true,
        },
      });

      const historyCount = await prisma.priceHistory.count({
        where: { listingId: listing.id },
      });
      if (historyCount === 0) {
        const now = Date.now();
        await prisma.priceHistory.createMany({
          data: [
            {
              listingId: listing.id,
              price: Math.round(l.currentPrice * 1.05),
              originalPrice: l.originalPrice ?? null,
              dataSource: DataSourceType.DEMO,
              recordedAt: new Date(now - 21 * 86_400_000),
            },
            {
              listingId: listing.id,
              price: Math.round(l.currentPrice * 1.02),
              originalPrice: l.originalPrice ?? null,
              dataSource: DataSourceType.DEMO,
              recordedAt: new Date(now - 10 * 86_400_000),
            },
            {
              listingId: listing.id,
              price: l.currentPrice,
              originalPrice: l.originalPrice ?? null,
              dataSource: DataSourceType.DEMO,
              recordedAt: new Date(now),
            },
          ],
        });
      }
    }
  }

  // Seed sample wishlist & recently viewed for demoUser (non-production or ALLOW_DEMO_SEED=true)
  if (demoUser && createdProductIds.length >= 4) {
    for (const pid of createdProductIds.slice(0, 3)) {
      await prisma.wishlist.upsert({
        where: { userId_productId: { userId: demoUser.id, productId: pid } },
        update: {},
        create: { userId: demoUser.id, productId: pid },
      });
    }
    for (const pid of createdProductIds.slice(1, 5)) {
      await prisma.recentlyViewed.upsert({
        where: { userId_productId: { userId: demoUser.id, productId: pid } },
        update: {},
        create: { userId: demoUser.id, productId: pid },
      });
    }
  }

  await prisma.adminActivity.create({
    data: {
      adminId: adminUser.id,
      action: "SEED_CATALOG",
      entityType: "System",
      entityId: "seed-v1",
      summary: `Seeded ${storeSeeds.length} stores, ${categorySeeds.length} categories, and ${productSeeds.length} demo products.`,
    },
  });

  console.log("CARTORBIT database seeded successfully.");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
