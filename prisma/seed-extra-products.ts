import { AvailabilityStatus } from "@prisma/client";

export interface SeedProductEntry {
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
}

export const extraProductSeeds: SeedProductEntry[] = [
  // Beauty (3 new + 2 existing = 5)
  {
    title: "CeraVe Daily Hydrating Face Moisturizer (236ml)",
    slug: "cerave-hydrating-face-moisturizer",
    brand: "CeraVe",
    categorySlug: "beauty",
    description:
      "Lightweight non-comedogenic daily face moisturizer formulated with 3 essential ceramides and hyaluronic acid for 24-hour barrier hydration.",
    specifications: {
      "Key Ingredients": "Ceramides 1, 3, 6-II & Hyaluronic Acid",
      "Skin Type": "Normal to Dry, Sensitive",
      Volume: "236 ml",
      "Fragrance Free": "Yes",
    },
    popularityScore: 865,
    averageRating: 4.7,
    reviewCount: 1940,
    isFeatured: false,
    isTrending: true,
    listings: [
      { storeSlug: "nykaa", externalUrl: "https://www.nykaa.com/search/result/?q=CeraVe+Moisturizer", currentPrice: 1299, originalPrice: 1550, availability: "IN_STOCK", rating: 4.7, reviewCount: 1120 },
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=CeraVe+Daily+Moisturizing+Lotion", currentPrice: 1249, originalPrice: 1550, availability: "IN_STOCK", rating: 4.7, reviewCount: 640 },
      { storeSlug: "purplle", externalUrl: "https://www.purplle.com/search?q=CeraVe+Moisturizer", currentPrice: 1349, originalPrice: 1550, availability: "IN_STOCK", rating: 4.6, reviewCount: 180 },
    ],
  },
  {
    title: "Minimalist Multi-Vitamin SPF 50 PA++++ Sunscreen",
    slug: "minimalist-spf50-sunscreen",
    brand: "Minimalist",
    categorySlug: "beauty",
    description:
      "Broad-spectrum zero-white-cast daily sunscreen enriched with Vitamins A, B3, B5, E, and F to protect and nourish skin.",
    specifications: {
      "Sun Protection": "SPF 50 PA++++",
      Finish: "Lightweight Matte, No White Cast",
      Volume: "50 g",
      "Active Vitamins": "A, B3, B5, E, F",
    },
    popularityScore: 840,
    averageRating: 4.6,
    reviewCount: 3120,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "nykaa", externalUrl: "https://www.nykaa.com/search/result/?q=Minimalist+SPF+50", currentPrice: 379, originalPrice: 399, availability: "IN_STOCK", rating: 4.6, reviewCount: 1780 },
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Minimalist+SPF+50+Sunscreen", currentPrice: 369, originalPrice: 399, availability: "IN_STOCK", rating: 4.6, reviewCount: 980 },
      { storeSlug: "purplle", externalUrl: "https://www.purplle.com/search?q=Minimalist+SPF+50", currentPrice: 385, originalPrice: 399, availability: "IN_STOCK", rating: 4.5, reviewCount: 360 },
    ],
  },
  {
    title: "Cetaphil Gentle Skin Face Cleanser (250ml)",
    slug: "cetaphil-gentle-face-cleanser",
    brand: "Cetaphil",
    categorySlug: "beauty",
    description:
      "Soap-free, pH-balanced hydrating face cleanser backed by niacinamide and panthenol for sensitive skin types.",
    specifications: {
      Formula: "Soap-free & Paraben-free",
      "Key Actives": "Niacinamide (B3) + Panthenol (B5)",
      Volume: "250 ml",
      "Dermatologist Tested": "Yes",
    },
    popularityScore: 820,
    averageRating: 4.7,
    reviewCount: 2890,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "nykaa", externalUrl: "https://www.nykaa.com/search/result/?q=Cetaphil+Gentle+Skin+Cleanser", currentPrice: 549, originalPrice: 625, availability: "IN_STOCK", rating: 4.7, reviewCount: 1500 },
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Cetaphil+Gentle+Skin+Cleanser", currentPrice: 529, originalPrice: 625, availability: "IN_STOCK", rating: 4.7, reviewCount: 1090 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Cetaphil+Gentle+Cleanser", currentPrice: 559, originalPrice: 625, availability: "IN_STOCK", rating: 4.6, reviewCount: 300 },
    ],
  },

  // Cameras (4 new)
  {
    title: "Sony Alpha a7 IV Full-Frame Mirrorless Camera (28-70mm Kit)",
    slug: "sony-alpha-a7-iv-mirrorless",
    brand: "Sony",
    categorySlug: "cameras",
    description:
      "33MP full-frame Exmor R CMOS mirrorless camera with BIONZ XR processor, 4K 60p 10-bit video, and real-time Eye AF.",
    specifications: {
      Sensor: "33MP Full-Frame Exmor R CMOS",
      Video: "4K 60p 10-bit 4:2:2",
      Autofocus: "759-point Hybrid AF",
      Mount: "Sony E-mount",
    },
    popularityScore: 910,
    averageRating: 4.9,
    reviewCount: 620,
    isFeatured: true,
    isTrending: true,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Sony+Alpha+a7+IV", currentPrice: 214990, originalPrice: 242990, availability: "IN_STOCK", rating: 4.9, reviewCount: 310 },
      { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=Sony+a7+IV", currentPrice: 219990, originalPrice: 242990, availability: "IN_STOCK", rating: 4.8, reviewCount: 190 },
      { storeSlug: "reliance-digital", externalUrl: "https://www.reliancedigital.in/search?q=Sony+a7+IV", currentPrice: 218490, originalPrice: 242990, availability: "LIMITED_STOCK", rating: 4.8, reviewCount: 120 },
    ],
  },
  {
    title: "Canon EOS R10 24.2MP DSLR-Style Mirrorless Camera Kit",
    slug: "canon-eos-r10-dslr-kit",
    brand: "Canon",
    categorySlug: "cameras",
    description:
      "Fast 24.2MP APS-C hybrid camera with 15fps mechanical shutter, Dual Pixel CMOS AF II, and RF-S 18-45mm IS STM lens.",
    specifications: {
      Sensor: "24.2MP APS-C CMOS",
      Burst: "Up to 23 fps Electronic",
      Lens: "RF-S 18-45mm f/4.5-6.3 IS STM",
      Weight: "429 g",
    },
    popularityScore: 830,
    averageRating: 4.7,
    reviewCount: 480,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Canon+EOS+R10", currentPrice: 78990, originalPrice: 89995, availability: "IN_STOCK", rating: 4.7, reviewCount: 250 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Canon+EOS+R10", currentPrice: 77990, originalPrice: 89995, availability: "IN_STOCK", rating: 4.7, reviewCount: 150 },
      { storeSlug: "vijay-sales", externalUrl: "https://www.vijaysales.com/search/Canon%20EOS%20R10", currentPrice: 79990, originalPrice: 89995, availability: "IN_STOCK", rating: 4.6, reviewCount: 80 },
    ],
  },
  {
    title: "GoPro HERO13 Black 5.3K Waterproof Action Camera",
    slug: "gopro-hero13-black-action",
    brand: "GoPro",
    categorySlug: "cameras",
    description:
      "Rugged action camera featuring 5.3K60 video, HyperSmooth 6.0 stabilization, HB-Series lens compatibility, and Enduro battery.",
    specifications: {
      Resolution: "5.3K60 / 4K120 / 27MP Photos",
      Stabilization: "HyperSmooth 6.0 + Horizon Lock",
      Waterproof: "10m without housing",
      Battery: "1900mAh Enduro",
    },
    popularityScore: 845,
    averageRating: 4.6,
    reviewCount: 730,
    isFeatured: false,
    isTrending: true,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=GoPro+HERO13+Black", currentPrice: 41990, originalPrice: 44990, availability: "IN_STOCK", rating: 4.6, reviewCount: 410 },
      { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=GoPro+HERO13", currentPrice: 42490, originalPrice: 44990, availability: "IN_STOCK", rating: 4.6, reviewCount: 190 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=GoPro+HERO13", currentPrice: 41490, originalPrice: 44990, availability: "IN_STOCK", rating: 4.5, reviewCount: 130 },
    ],
  },
  {
    title: "Fujifilm X100VI 40.2MP Compact Digital Camera",
    slug: "fujifilm-x100vi-compact",
    brand: "Fujifilm",
    categorySlug: "cameras",
    description:
      "Iconic rangefinder-inspired compact digital camera with 40.2MP X-Trans CMOS 5 HR sensor, 20 film simulations, and 6-stop IBIS.",
    specifications: {
      Sensor: "40.2MP X-Trans CMOS 5 HR",
      Lens: "23mm f/2 Fixed Prime",
      Stabilization: "5-axis In-Body (up to 6 stops)",
      Viewfinder: "Hybrid OVF / 3.69M-dot EVF",
    },
    popularityScore: 805,
    averageRating: 4.8,
    reviewCount: 290,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Fujifilm+X100VI", currentPrice: 159999, originalPrice: 164999, availability: "LIMITED_STOCK", rating: 4.8, reviewCount: 170 },
      { storeSlug: "tata-cliq", externalUrl: "https://www.tatacliq.com/search/?searchCategory=all&text=Fujifilm%20X100VI", currentPrice: 162999, originalPrice: 164999, availability: "LIMITED_STOCK", rating: 4.8, reviewCount: 120 },
    ],
  },

  // Clothing (2 new + 2 existing = 4)
  {
    title: "Uniqlo Supima Cotton Crew Neck Casual T-Shirt",
    slug: "uniqlo-supima-casual-tshirt",
    brand: "Uniqlo",
    categorySlug: "clothing",
    description:
      "100% extra-long staple Supima cotton casual t-shirt engineered for breathable drape, soft hand-feel, and durable rib collar.",
    specifications: {
      Material: "100% Supima Cotton",
      Fit: "Regular Crew Neck",
      Care: "Machine Washable",
      Season: "All-Season Essential",
    },
    popularityScore: 795,
    averageRating: 4.6,
    reviewCount: 1420,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "myntra", externalUrl: "https://www.myntra.com/tshirts", currentPrice: 1290, originalPrice: 1490, availability: "IN_STOCK", rating: 4.6, reviewCount: 690 },
      { storeSlug: "ajio", externalUrl: "https://www.ajio.com/search/?text=Supima%20T-Shirt", currentPrice: 1249, originalPrice: 1490, availability: "IN_STOCK", rating: 4.6, reviewCount: 420 },
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Supima+Cotton+T-Shirt", currentPrice: 1320, originalPrice: 1490, availability: "IN_STOCK", rating: 4.5, reviewCount: 310 },
    ],
  },
  {
    title: "Van Heusen Slim Fit Wrinkle-Free Formal Shirt",
    slug: "van-heusen-formal-shirt",
    brand: "Van Heusen",
    categorySlug: "clothing",
    description:
      "Crisp 100% long-staple cotton formal dress shirt with spread collar and wrinkle-resistant finish for all-day office polish.",
    specifications: {
      Fabric: "100% Twill Cotton",
      Fit: "Tailored Slim Fit",
      Collar: "Semi-Spread Collar",
      Cuff: "Convertible Barrel Cuff",
    },
    popularityScore: 760,
    averageRating: 4.5,
    reviewCount: 980,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "myntra", externalUrl: "https://www.myntra.com/van-heusen-shirts", currentPrice: 1699, originalPrice: 2599, availability: "IN_STOCK", rating: 4.5, reviewCount: 510 },
      { storeSlug: "lifestyle", externalUrl: "https://www.lifestylestores.com/in/en/search?q=Van%20Heusen%20Shirt", currentPrice: 1799, originalPrice: 2599, availability: "IN_STOCK", rating: 4.5, reviewCount: 280 },
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Van+Heusen+Formal+Shirt", currentPrice: 1649, originalPrice: 2599, availability: "IN_STOCK", rating: 4.4, reviewCount: 190 },
    ],
  },

  // Earbuds (4 new)
  {
    title: "Apple AirPods Pro (2nd Gen, USB-C) Wireless Earbuds",
    slug: "apple-airpods-pro-2",
    brand: "Apple",
    categorySlug: "earbuds",
    description:
      "H2-powered active noise cancelling wireless earbuds with Adaptive Audio, Conversation Awareness, and MagSafe USB-C charging case.",
    specifications: {
      Chip: "Apple H2 Headphone Chip",
      ANC: "Up to 2x Active Noise Cancellation",
      Battery: "Up to 30 hrs with Case",
      Rating: "IP54 Dust, Sweat & Water Resistant",
    },
    popularityScore: 950,
    averageRating: 4.8,
    reviewCount: 4120,
    isFeatured: true,
    isTrending: true,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=AirPods+Pro+2+USB-C", currentPrice: 21900, originalPrice: 24900, availability: "IN_STOCK", rating: 4.8, reviewCount: 2100 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=AirPods+Pro+2", currentPrice: 21490, originalPrice: 24900, availability: "IN_STOCK", rating: 4.8, reviewCount: 1320 },
      { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=AirPods+Pro+2", currentPrice: 22490, originalPrice: 24900, availability: "IN_STOCK", rating: 4.8, reviewCount: 700 },
    ],
  },
  {
    title: "Sony WF-1000XM5 Noise Cancelling Wireless Earbuds",
    slug: "sony-wf-1000xm5-anc",
    brand: "Sony",
    categorySlug: "earbuds",
    description:
      "Flagship noise cancelling earbuds featuring Dynamic Driver X, LDAC hi-res audio, and AI-assisted clear call quality.",
    specifications: {
      Driver: "8.4mm Dynamic Driver X",
      Codecs: "LDAC, AAC, SBC, LC3",
      Battery: "8 hrs buds + 16 hrs case",
      Weight: "5.9 g per earbud",
    },
    popularityScore: 875,
    averageRating: 4.6,
    reviewCount: 1180,
    isFeatured: false,
    isTrending: true,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Sony+WF-1000XM5", currentPrice: 21990, originalPrice: 24990, availability: "IN_STOCK", rating: 4.6, reviewCount: 680 },
      { storeSlug: "reliance-digital", externalUrl: "https://www.reliancedigital.in/search?q=Sony+WF-1000XM5", currentPrice: 22490, originalPrice: 24990, availability: "IN_STOCK", rating: 4.6, reviewCount: 290 },
      { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=Sony+WF-1000XM5", currentPrice: 22990, originalPrice: 24990, availability: "IN_STOCK", rating: 4.5, reviewCount: 210 },
    ],
  },
  {
    title: "OnePlus Buds Pro 3 Dual-Driver Bluetooth Earbuds",
    slug: "oneplus-buds-pro-3",
    brand: "OnePlus",
    categorySlug: "earbuds",
    description:
      "Dynaudio-tuned dual DAC wireless earbuds with up to 50dB adaptive noise cancellation and wireless charging leatherette case.",
    specifications: {
      Drivers: "11mm Woofer + 6mm Tweeter",
      ANC: "Up to 50 dB Adaptive",
      Battery: "Up to 43 hrs Total",
      Bluetooth: "5.4 with Dual Connection",
    },
    popularityScore: 855,
    averageRating: 4.5,
    reviewCount: 1590,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=OnePlus+Buds+Pro+3", currentPrice: 10999, originalPrice: 13999, availability: "IN_STOCK", rating: 4.5, reviewCount: 920 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=OnePlus+Buds+Pro+3", currentPrice: 10999, originalPrice: 13999, availability: "IN_STOCK", rating: 4.5, reviewCount: 470 },
      { storeSlug: "myntra", externalUrl: "https://www.myntra.com/oneplus-earbuds", currentPrice: 11499, originalPrice: 13999, availability: "IN_STOCK", rating: 4.4, reviewCount: 200 },
    ],
  },
  {
    title: "JBL Endurance Peak 3 Sports Waterproof Earbuds",
    slug: "jbl-endurance-peak-3",
    brand: "JBL",
    categorySlug: "earbuds",
    description:
      "Secure-fit Powerhook sports earbuds with IP68 dustproof and waterproof protection, Ambient Aware, and 50 hours combined playback.",
    specifications: {
      Protection: "IP68 Dust & Waterproof",
      Battery: "10 hrs + 40 hrs Case",
      Driver: "10mm Dynamic Driver",
      Fit: "TwistLock Powerhook",
    },
    popularityScore: 775,
    averageRating: 4.4,
    reviewCount: 840,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=JBL+Endurance+Peak+3", currentPrice: 7499, originalPrice: 9999, availability: "IN_STOCK", rating: 4.4, reviewCount: 510 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=JBL+Endurance+Peak+3", currentPrice: 7299, originalPrice: 9999, availability: "IN_STOCK", rating: 4.4, reviewCount: 330 },
    ],
  },

  // Footwear (3 new + 1 existing = 4)
  {
    title: "Adidas Originals Stan Smith Casual Sneakers",
    slug: "adidas-stan-smith-sneakers",
    brand: "Adidas",
    categorySlug: "footwear",
    description:
      "Timeless court-inspired low-top casual sneakers crafted with recycled synthetic upper and perforated 3-Stripes.",
    specifications: {
      Upper: "50% Recycled Synthetic Leather",
      Outsole: "Cupsole Rubber",
      Closure: "Lace-Up",
      Category: "Lifestyle Casual Sneakers",
    },
    popularityScore: 845,
    averageRating: 4.6,
    reviewCount: 1620,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "myntra", externalUrl: "https://www.myntra.com/adidas-stan-smith", currentPrice: 7499, originalPrice: 8999, availability: "IN_STOCK", rating: 4.6, reviewCount: 890 },
      { storeSlug: "ajio", externalUrl: "https://www.ajio.com/search/?text=Adidas%20Stan%20Smith", currentPrice: 7199, originalPrice: 8999, availability: "IN_STOCK", rating: 4.6, reviewCount: 470 },
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Adidas+Stan+Smith", currentPrice: 7699, originalPrice: 8999, availability: "IN_STOCK", rating: 4.5, reviewCount: 260 },
    ],
  },
  {
    title: "Clarks Tilden Cap Leather Formal Oxford Shoes",
    slug: "clarks-tilden-formal-shoes",
    brand: "Clarks",
    categorySlug: "footwear",
    description:
      "Full-grain leather cap-toe formal shoes featuring Ortholite cushioned footbed and flexible TPR outsole for boardroom comfort.",
    specifications: {
      Upper: "100% Full-Grain Leather",
      Insole: "OrthoLite Cushioning",
      Style: "Cap-Toe Oxford",
      Occasion: "Business & Formal",
    },
    popularityScore: 765,
    averageRating: 4.5,
    reviewCount: 640,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Clarks+Tilden+Cap+Oxford", currentPrice: 4499, originalPrice: 6999, availability: "IN_STOCK", rating: 4.5, reviewCount: 380 },
      { storeSlug: "tata-cliq", externalUrl: "https://www.tatacliq.com/search/?searchCategory=all&text=Clarks%20Formal", currentPrice: 4699, originalPrice: 6999, availability: "IN_STOCK", rating: 4.5, reviewCount: 260 },
    ],
  },
  {
    title: "Birkenstock Arizona Birko-Flor Comfort Sandals",
    slug: "birkenstock-arizona-sandals",
    brand: "Birkenstock",
    categorySlug: "footwear",
    description:
      "Iconic two-strap contoured cork-latex footbed sandals engineered to mold to your foot arch for ergonomic all-day support.",
    specifications: {
      Footbed: "Anatomically Shaped Cork-Latex",
      Upper: "Skin-Friendly Birko-Flor",
      Sole: "Lightweight EVA",
      Straps: "Dual Adjustable Metal Pin Buckles",
    },
    popularityScore: 810,
    averageRating: 4.7,
    reviewCount: 1120,
    isFeatured: false,
    isTrending: true,
    listings: [
      { storeSlug: "nykaa-fashion", externalUrl: "https://www.nykaafashion.com/catalogsearch/result/?q=Birkenstock+Arizona", currentPrice: 6990, originalPrice: 7990, availability: "IN_STOCK", rating: 4.7, reviewCount: 540 },
      { storeSlug: "myntra", externalUrl: "https://www.myntra.com/birkenstock-arizona", currentPrice: 7190, originalPrice: 7990, availability: "IN_STOCK", rating: 4.7, reviewCount: 390 },
      { storeSlug: "tata-cliq", externalUrl: "https://www.tatacliq.com/search/?searchCategory=all&text=Birkenstock%20Arizona", currentPrice: 6990, originalPrice: 7990, availability: "IN_STOCK", rating: 4.6, reviewCount: 190 },
    ],
  },

  // Furniture (3 new + 1 existing = 4)
  {
    title: "IKEA BEKANT Ergonomic Study & Work Table (160x80 cm)",
    slug: "ikea-bekant-study-table",
    brand: "IKEA",
    categorySlug: "furniture",
    description:
      "Spacious matte-finish work and study desk with integrated under-desk cable management net and height-adjustable steel legs.",
    specifications: {
      Dimensions: "160 x 80 cm",
      Height: "65 - 85 cm Adjustable",
      Frame: "Powder-Coated Steel",
      "Cable Tray": "Integrated Under-Top Net",
    },
    popularityScore: 785,
    averageRating: 4.6,
    reviewCount: 540,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Ergonomic+Study+Table+160cm", currentPrice: 17990, originalPrice: 21990, availability: "IN_STOCK", rating: 4.6, reviewCount: 310 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Study+Table+160cm", currentPrice: 17490, originalPrice: 21990, availability: "IN_STOCK", rating: 4.5, reviewCount: 230 },
    ],
  },
  {
    title: "Urban Ladder 5-Tier Engineered Wood Modern Bookshelf",
    slug: "urban-ladder-solid-bookshelf",
    brand: "Urban Ladder",
    categorySlug: "furniture",
    description:
      "Tall walnut-finish 5-tier open bookshelf with concealed lower cabinet storage for books, decor, and home office organization.",
    specifications: {
      Material: "Engineered Wood (Walnut Finish)",
      Tiers: "5 Open Shelves + Bottom Cabinet",
      Dimensions: "180 x 75 x 32 cm",
      Load: "Up to 15 kg per shelf",
    },
    popularityScore: 730,
    averageRating: 4.4,
    reviewCount: 410,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=5+Tier+Modern+Bookshelf", currentPrice: 8999, originalPrice: 12999, availability: "IN_STOCK", rating: 4.4, reviewCount: 240 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=5+Tier+Bookshelf", currentPrice: 8499, originalPrice: 12999, availability: "IN_STOCK", rating: 4.4, reviewCount: 170 },
    ],
  },
  {
    title: "CasaCraft Velvet 3-Seater Modern Living Room Sofa",
    slug: "pepperfry-lounge-3-seater-sofa",
    brand: "CasaCraft",
    categorySlug: "furniture",
    description:
      "Plush 3-seater living room sofa built on kiln-dried pinewood frame with high-resilience pocket spring seating and velvet upholstery.",
    specifications: {
      Capacity: "3 Seater",
      Frame: "Kiln-Dried Solid Pinewood",
      Upholstery: "Premium Stain-Resistant Velvet",
      Warranty: "36 Months Structural",
    },
    popularityScore: 760,
    averageRating: 4.5,
    reviewCount: 380,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=3+Seater+Velvet+Sofa", currentPrice: 28999, originalPrice: 39999, availability: "IN_STOCK", rating: 4.5, reviewCount: 210 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=3+Seater+Modern+Sofa", currentPrice: 27499, originalPrice: 39999, availability: "IN_STOCK", rating: 4.5, reviewCount: 170 },
    ],
  },

  // Grocery (4 new)
  {
    title: "Daawat Organic Traditional Aged Basmati Rice (5 kg)",
    slug: "daawat-organic-basmati-rice",
    brand: "Daawat",
    categorySlug: "grocery",
    description:
      "Certified organic extra-long grain basmati rice aged for 12+ months for aromatic, fluffy, non-sticky everyday meals and biryani.",
    specifications: {
      Weight: "5 kg",
      Type: "Aged Extra-Long Grain Basmati",
      Certification: "India Organic / USDA Organic",
      "Shelf Life": "24 Months",
    },
    popularityScore: 810,
    averageRating: 4.6,
    reviewCount: 2450,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Daawat+Organic+Basmati+Rice+5kg", currentPrice: 899, originalPrice: 1095, availability: "IN_STOCK", rating: 4.6, reviewCount: 1490 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Daawat+Organic+Basmati+Rice", currentPrice: 879, originalPrice: 1095, availability: "IN_STOCK", rating: 4.6, reviewCount: 960 },
    ],
  },
  {
    title: "Happilo 100% Natural Premium Dry Fruits Combo (1 kg)",
    slug: "happilo-premium-dry-fruits",
    brand: "Happilo",
    categorySlug: "grocery",
    description:
      "Assorted resealable pack of Californian almonds, whole cashews, pistachios, and raisins packed fresh for daily nutrition.",
    specifications: {
      Contents: "Almonds, Cashews, Pistachios, Raisins",
      "Net Weight": "1 kg (4 x 250g)",
      Additives: "Zero Preservatives, Non-GMO",
      Packaging: "Nitrogen-Flushed Resealable Pouches",
    },
    popularityScore: 830,
    averageRating: 4.5,
    reviewCount: 3180,
    isFeatured: false,
    isTrending: true,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Happilo+Premium+Dry+Fruits+Combo", currentPrice: 949, originalPrice: 1299, availability: "IN_STOCK", rating: 4.5, reviewCount: 1920 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Happilo+Dry+Fruits+Combo", currentPrice: 929, originalPrice: 1299, availability: "IN_STOCK", rating: 4.5, reviewCount: 840 },
      { storeSlug: "snapdeal", externalUrl: "https://www.snapdeal.com/search?keyword=Happilo%20Dry%20Fruits", currentPrice: 969, originalPrice: 1299, availability: "IN_STOCK", rating: 4.4, reviewCount: 420 },
    ],
  },
  {
    title: "Borges Extra Virgin Olive Oil Cooking Essentials (1 L)",
    slug: "borges-extra-virgin-olive-oil",
    brand: "Borges",
    categorySlug: "grocery",
    description:
      "First cold-pressed Spanish extra virgin olive oil rich in natural antioxidants for salads, roasting, and heart-healthy Mediterranean cooking.",
    specifications: {
      Origin: "Spain (First Cold Pressed)",
      Volume: "1 Litre",
      Acidity: "< 0.8%",
      Container: "Dark UV-Protected Bottle",
    },
    popularityScore: 790,
    averageRating: 4.7,
    reviewCount: 4120,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Borges+Extra+Virgin+Olive+Oil+1L", currentPrice: 1199, originalPrice: 1650, availability: "IN_STOCK", rating: 4.7, reviewCount: 2800 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Borges+Extra+Virgin+Olive+Oil+1L", currentPrice: 1179, originalPrice: 1650, availability: "IN_STOCK", rating: 4.6, reviewCount: 1320 },
    ],
  },
  {
    title: "Kellogg's Crunchy Oat & Honey Breakfast Cereals (750 g)",
    slug: "kelloggs-granola-breakfast-cereal",
    brand: "Kellogg's",
    categorySlug: "grocery",
    description:
      "Oven-baked wholegrain oat clusters with toasted almonds, honey, and raisins for high-fiber, energizing morning breakfasts.",
    specifications: {
      "Net Weight": "750 g",
      "Main Grains": "Wholegrain Rolled Oats & Wheat",
      "Dietary Fiber": "High Fiber, Zero Trans Fat",
      Serving: "18+ Bowls",
    },
    popularityScore: 745,
    averageRating: 4.5,
    reviewCount: 1840,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Kelloggs+Granola+Breakfast+Cereal", currentPrice: 449, originalPrice: 540, availability: "IN_STOCK", rating: 4.5, reviewCount: 1120 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Kelloggs+Granola", currentPrice: 439, originalPrice: 540, availability: "IN_STOCK", rating: 4.5, reviewCount: 720 },
    ],
  },

  // Headphones (3 new + 1 existing = 4)
  {
    title: "HyperX Cloud III Wireless DTS Gaming Headset",
    slug: "hyperx-cloud-iii-gaming",
    brand: "HyperX",
    categorySlug: "headphones",
    description:
      "Ultra-long 120-hour battery wireless gaming headset with angled 53mm drivers, memory foam ear cushions, and detachable noise-cancelling mic.",
    specifications: {
      Drivers: "53mm Angled Neodymium",
      Battery: "Up to 120 Hours (2.4 GHz)",
      Audio: "DTS Headphone:X Spatial Audio",
      Compatibility: "PC, PS5, Nintendo Switch",
    },
    popularityScore: 830,
    averageRating: 4.6,
    reviewCount: 760,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=HyperX+Cloud+III+Wireless", currentPrice: 12990, originalPrice: 16490, availability: "IN_STOCK", rating: 4.6, reviewCount: 470 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=HyperX+Cloud+III+Wireless", currentPrice: 13290, originalPrice: 16490, availability: "IN_STOCK", rating: 4.6, reviewCount: 290 },
    ],
  },
  {
    title: "Audio-Technica ATH-M50x Professional Studio Headphones",
    slug: "audio-technica-m50x-studio",
    brand: "Audio-Technica",
    categorySlug: "headphones",
    description:
      "Critically acclaimed closed-back studio monitor headphones with 45mm large-aperture drivers and 90-degree swiveling earcups.",
    specifications: {
      Drivers: "45mm Rare-Earth Magnet",
      "Frequency Response": "15 - 28,000 Hz",
      Impedance: "38 Ohms",
      Cables: "3 Detachable Coiled & Straight Cables",
    },
    popularityScore: 840,
    averageRating: 4.8,
    reviewCount: 1920,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Audio-Technica+ATH-M50x", currentPrice: 12499, originalPrice: 15999, availability: "IN_STOCK", rating: 4.8, reviewCount: 1340 },
      { storeSlug: "tata-cliq", externalUrl: "https://www.tatacliq.com/search/?searchCategory=all&text=Audio-Technica%20ATH-M50x", currentPrice: 12990, originalPrice: 15999, availability: "IN_STOCK", rating: 4.8, reviewCount: 580 },
    ],
  },
  {
    title: "Bose QuietComfort Ultra Over-Ear Spatial Headphones",
    slug: "bose-quietcomfort-ultra-over-ear",
    brand: "Bose",
    categorySlug: "headphones",
    description:
      "World-class acoustic noise cancellation combined with Bose Immersive Audio and plush protein-leather earcups for long flights.",
    specifications: {
      Audio: "Bose Immersive Spatial Audio",
      ANC: "CustomTune Acoustic Calibration",
      Battery: "Up to 24 Hours",
      Bluetooth: "5.3 with Multipoint",
    },
    popularityScore: 870,
    averageRating: 4.7,
    reviewCount: 890,
    isFeatured: true,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Bose+QuietComfort+Ultra", currentPrice: 29900, originalPrice: 35900, availability: "IN_STOCK", rating: 4.7, reviewCount: 490 },
      { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=Bose+QuietComfort+Ultra", currentPrice: 30900, originalPrice: 35900, availability: "IN_STOCK", rating: 4.7, reviewCount: 230 },
      { storeSlug: "reliance-digital", externalUrl: "https://www.reliancedigital.in/search?q=Bose+QuietComfort+Ultra", currentPrice: 30490, originalPrice: 35900, availability: "IN_STOCK", rating: 4.6, reviewCount: 170 },
    ],
  },

  // Home Appliances (3 new + 1 existing = 4)
  {
    title: "Preethi Zodiac Cosmo 750W 5-Jar Mixer Grinder",
    slug: "preethi-zodiac-mixer-grinder",
    brand: "Preethi",
    categorySlug: "home-appliances",
    description:
      "Heavy-duty 750W Vega W5 motor mixer grinder with Master Chef food processor jar, juicer, and 3-in-1 atta kneading capability.",
    specifications: {
      Motor: "750W Vega W5 Motor",
      Jars: "5 Jars (incl. Food Processor)",
      Safety: "Overload Protector & Safety Lock",
      Warranty: "2 Years Product, 5 Years Motor",
    },
    popularityScore: 815,
    averageRating: 4.5,
    reviewCount: 3420,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Preethi+Zodiac+Mixer+Grinder", currentPrice: 8299, originalPrice: 11950, availability: "IN_STOCK", rating: 4.5, reviewCount: 2100 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Preethi+Zodiac+Mixer+Grinder", currentPrice: 8199, originalPrice: 11950, availability: "IN_STOCK", rating: 4.5, reviewCount: 980 },
      { storeSlug: "vijay-sales", externalUrl: "https://www.vijaysales.com/search/Preethi%20Zodiac", currentPrice: 8499, originalPrice: 11950, availability: "IN_STOCK", rating: 4.4, reviewCount: 340 },
    ],
  },
  {
    title: "Dyson V12 Detect Slim Cordless Vacuum Cleaner",
    slug: "dyson-v12-detect-vacuum",
    brand: "Dyson",
    categorySlug: "home-appliances",
    description:
      "Lightweight cordless vacuum with Fluffy Optic illuminated cleaner head that reveals invisible dust and piezo particle sensor.",
    specifications: {
      Suction: "150 Air Watts",
      Runtime: "Up to 60 Minutes",
      Filtration: "99.99% Whole-Machine HEPA",
      Weight: "2.2 kg",
    },
    popularityScore: 845,
    averageRating: 4.7,
    reviewCount: 680,
    isFeatured: true,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Dyson+V12+Detect+Slim", currentPrice: 49900, originalPrice: 58900, availability: "IN_STOCK", rating: 4.7, reviewCount: 370 },
      { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=Dyson+V12+Detect+Slim", currentPrice: 51900, originalPrice: 58900, availability: "IN_STOCK", rating: 4.7, reviewCount: 190 },
      { storeSlug: "reliance-digital", externalUrl: "https://www.reliancedigital.in/search?q=Dyson+V12", currentPrice: 50900, originalPrice: 58900, availability: "IN_STOCK", rating: 4.6, reviewCount: 120 },
    ],
  },
  {
    title: "LG 32L Charcoal Healthy Convection Microwave Oven",
    slug: "lg-charcoal-microwave-oven",
    brand: "LG",
    categorySlug: "home-appliances",
    description:
      "32-litre charcoal convection microwave oven with 360° motorized rotisserie, Pasteurize milk mode, and Indian auto-cook menu.",
    specifications: {
      Capacity: "32 Litres",
      Heater: "Charcoal Lighting Heater",
      Modes: "Convection, Grill, Solo, Rotisserie",
      Cavity: "Stainless Steel",
    },
    popularityScore: 790,
    averageRating: 4.5,
    reviewCount: 1450,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=LG+32L+Charcoal+Microwave", currentPrice: 20490, originalPrice: 27990, availability: "IN_STOCK", rating: 4.5, reviewCount: 810 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=LG+32L+Charcoal+Microwave", currentPrice: 19990, originalPrice: 27990, availability: "IN_STOCK", rating: 4.5, reviewCount: 410 },
      { storeSlug: "vijay-sales", externalUrl: "https://www.vijaysales.com/search/LG%2032L%20Microwave", currentPrice: 20990, originalPrice: 27990, availability: "IN_STOCK", rating: 4.4, reviewCount: 230 },
    ],
  },

  // Laptops (2 new + 2 existing = 4)
  {
    title: "Lenovo ThinkPad X1 Carbon Gen 12 Business Laptop",
    slug: "lenovo-thinkpad-x1-business",
    brand: "Lenovo",
    categorySlug: "laptops",
    description:
      "Ultralight 1.09 kg carbon-fiber enterprise laptop powered by Intel Core Ultra 7, 32GB LPDDR5x, and a 2.8K OLED anti-glare display.",
    specifications: {
      Processor: "Intel Core Ultra 7 155H",
      Display: "14-inch 2.8K OLED 120Hz",
      Memory: "32 GB LPDDR5x / 1 TB Gen4 SSD",
      Weight: "1.09 kg",
    },
    popularityScore: 835,
    averageRating: 4.8,
    reviewCount: 420,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=ThinkPad+X1+Carbon+Gen+12", currentPrice: 164990, originalPrice: 194990, availability: "IN_STOCK", rating: 4.8, reviewCount: 230 },
      { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=ThinkPad+X1+Carbon", currentPrice: 168990, originalPrice: 194990, availability: "IN_STOCK", rating: 4.7, reviewCount: 190 },
    ],
  },
  {
    title: "HP Pavilion 15 Ryzen 5 16GB/512GB Student Laptop",
    slug: "hp-pavilion-15-student",
    brand: "HP",
    categorySlug: "laptops",
    description:
      "Reliable everyday student and productivity notebook featuring AMD Ryzen 5 7530U, 16GB RAM, backlit keyboard, and B&O dual speakers.",
    specifications: {
      Processor: "AMD Ryzen 5 7530U",
      Display: "15.6-inch FHD IPS Anti-Glare",
      Memory: "16 GB DDR4 / 512 GB NVMe SSD",
      Battery: "Fast Charge 50% in 45 mins",
    },
    popularityScore: 810,
    averageRating: 4.4,
    reviewCount: 1560,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=HP+Pavilion+15+Ryzen+5+16GB", currentPrice: 51990, originalPrice: 64990, availability: "IN_STOCK", rating: 4.4, reviewCount: 920 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=HP+Pavilion+15+Ryzen+5", currentPrice: 50990, originalPrice: 64990, availability: "IN_STOCK", rating: 4.4, reviewCount: 640 },
    ],
  },

  // Smartphones (1 new + 3 existing = 4)
  {
    title: "Redmi Note 14 5G (8GB/128GB) Budget Smartphone",
    slug: "redmi-note-14-budget",
    brand: "Xiaomi",
    categorySlug: "smartphones",
    description:
      "Value-packed 5G smartphone featuring a 120Hz AMOLED display, 50MP OIS Sony sensor camera, and 5110mAh fast-charging battery.",
    specifications: {
      Display: "6.67-inch 120Hz AMOLED",
      Processor: "MediaTek Dimensity 7025 Ultra",
      Camera: "50MP Sony LYT-600 OIS",
      Battery: "5110mAh with 45W Fast Charge",
    },
    popularityScore: 840,
    averageRating: 4.4,
    reviewCount: 2840,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Redmi+Note+14+5G", currentPrice: 17999, originalPrice: 21999, availability: "IN_STOCK", rating: 4.4, reviewCount: 1740 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Redmi+Note+14+5G", currentPrice: 17999, originalPrice: 21999, availability: "IN_STOCK", rating: 4.4, reviewCount: 1100 },
    ],
  },

  // Smartwatches (3 new + 1 existing = 4)
  {
    title: "Garmin Forerunner 265 AMOLED GPS Sports Watch",
    slug: "garmin-forerunner-265-sports",
    brand: "Garmin",
    categorySlug: "smartwatches",
    description:
      "Dedicated triathlon and running smartwatch with bright 1.3-inch AMOLED display, multi-band GNSS, Training Readiness, and HRV metrics.",
    specifications: {
      Display: "1.3-inch AMOLED Touchscreen",
      GPS: "Multi-Band GNSS with SatIQ",
      Battery: "Up to 13 Days Smartwatch Mode",
      Sensors: "Pulse Ox, HRV, Training Readiness",
    },
    popularityScore: 815,
    averageRating: 4.8,
    reviewCount: 540,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Garmin+Forerunner+265", currentPrice: 44990, originalPrice: 50490, availability: "IN_STOCK", rating: 4.8, reviewCount: 340 },
      { storeSlug: "tata-cliq", externalUrl: "https://www.tatacliq.com/search/?searchCategory=all&text=Garmin%20Forerunner%20265", currentPrice: 45990, originalPrice: 50490, availability: "IN_STOCK", rating: 4.7, reviewCount: 200 },
    ],
  },
  {
    title: "Amazfit GTR 4 AMOLED Fitness Smartwatch",
    slug: "amazfit-gtr-4-amoled",
    brand: "Amazfit",
    categorySlug: "smartwatches",
    description:
      "Classic metallic round fitness smartwatch featuring dual-band GPS, 150+ sports modes, BioTracker 4.0 sensor, and 14-day battery life.",
    specifications: {
      Display: "1.43-inch HD AMOLED",
      Battery: "Up to 14 Days Typical Use",
      "Sports Modes": "150+ with Smart Recognition",
      Calling: "Bluetooth Phone Calls & Alexa",
    },
    popularityScore: 785,
    averageRating: 4.5,
    reviewCount: 1290,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Amazfit+GTR+4", currentPrice: 14999, originalPrice: 19999, availability: "IN_STOCK", rating: 4.5, reviewCount: 820 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Amazfit+GTR+4", currentPrice: 14499, originalPrice: 19999, availability: "IN_STOCK", rating: 4.5, reviewCount: 470 },
    ],
  },
  {
    title: "Noise ColorFit Pro 5 Bluetooth Calling Watch",
    slug: "noise-colorfit-pro-5-calling",
    brand: "Noise",
    categorySlug: "smartwatches",
    description:
      "Everyday Bluetooth calling smartwatch with 1.85-inch AMOLED display, Tru Sync single-chip calling, SOS alerts, and 100+ watch faces.",
    specifications: {
      Display: "1.85-inch AMOLED (390x450)",
      Calling: "Tru Sync Bluetooth 5.3 Calling",
      Waterproof: "IP68 Water Resistant",
      Battery: "Up to 7 Days",
    },
    popularityScore: 770,
    averageRating: 4.3,
    reviewCount: 4520,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Noise+ColorFit+Pro+5", currentPrice: 3499, originalPrice: 6999, availability: "IN_STOCK", rating: 4.3, reviewCount: 2710 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Noise+ColorFit+Pro+5", currentPrice: 3299, originalPrice: 6999, availability: "IN_STOCK", rating: 4.3, reviewCount: 1810 },
    ],
  },

  // Tablets (4 new)
  {
    title: "Samsung Galaxy Tab S10+ 12.4-inch Android Tablet",
    slug: "samsung-galaxy-tab-s10-android",
    brand: "Samsung",
    categorySlug: "tablets",
    description:
      "Flagship Dynamic AMOLED 2X Android tablet bundled with low-latency S Pen, Galaxy AI Note Assist, and IP68 water resistance.",
    specifications: {
      Display: "12.4-inch Dynamic AMOLED 2X (120Hz)",
      Memory: "12 GB RAM / 256 GB Storage",
      "Included Stylus": "IP68 S Pen in Box",
      Battery: "10,090 mAh with 45W Charging",
    },
    popularityScore: 865,
    averageRating: 4.8,
    reviewCount: 490,
    isFeatured: true,
    isTrending: true,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Samsung+Galaxy+Tab+S10+Plus", currentPrice: 84999, originalPrice: 94999, availability: "IN_STOCK", rating: 4.8, reviewCount: 280 },
      { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=Galaxy+Tab+S10+Plus", currentPrice: 85999, originalPrice: 94999, availability: "IN_STOCK", rating: 4.8, reviewCount: 120 },
      { storeSlug: "reliance-digital", externalUrl: "https://www.reliancedigital.in/search?q=Galaxy+Tab+S10+Plus", currentPrice: 85499, originalPrice: 94999, availability: "IN_STOCK", rating: 4.7, reviewCount: 90 },
    ],
  },
  {
    title: "Apple iPad Air 11-inch M3 Productivity Tablet (128GB)",
    slug: "apple-ipad-air-m3-productivity",
    brand: "Apple",
    categorySlug: "tablets",
    description:
      "M3-powered Liquid Retina productivity tablet supporting Apple Pencil Pro, Magic Keyboard, and Wi-Fi 6E for creative workflows.",
    specifications: {
      Chip: "Apple M3 8-Core CPU / 9-Core GPU",
      Display: "11-inch Liquid Retina P3",
      Storage: "128 GB",
      Connectivity: "Wi-Fi 6E, USB-C",
    },
    popularityScore: 910,
    averageRating: 4.9,
    reviewCount: 980,
    isFeatured: true,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=iPad+Air+M3+11+inch", currentPrice: 57900, originalPrice: 59900, availability: "IN_STOCK", rating: 4.9, reviewCount: 540 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=iPad+Air+11+inch", currentPrice: 57490, originalPrice: 59900, availability: "IN_STOCK", rating: 4.8, reviewCount: 290 },
      { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=iPad+Air+11", currentPrice: 58900, originalPrice: 59900, availability: "IN_STOCK", rating: 4.8, reviewCount: 150 },
    ],
  },
  {
    title: "Wacom One 13 Touch Pen Display Drawing Tablet",
    slug: "wacom-one-drawing-tablet",
    brand: "Wacom",
    categorySlug: "tablets",
    description:
      "13.3-inch Full HD laminated creative pen display with battery-free 4096-pressure stylus and multi-touch support for digital artists.",
    specifications: {
      Display: "13.3-inch FHD (99% sRGB)",
      Pen: "Wacom One Standard Battery-Free Pen",
      "Pressure Levels": "4,096 + Tilt Recognition",
      Compatibility: "Windows, macOS, Android, ChromeOS",
    },
    popularityScore: 760,
    averageRating: 4.6,
    reviewCount: 310,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Wacom+One+13+Touch", currentPrice: 46990, originalPrice: 54990, availability: "IN_STOCK", rating: 4.6, reviewCount: 220 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Wacom+One+13", currentPrice: 47990, originalPrice: 54990, availability: "IN_STOCK", rating: 4.5, reviewCount: 90 },
    ],
  },
  {
    title: "Lenovo Tab M11 11-inch FHD Student Tablet with Pen",
    slug: "lenovo-tab-m11-student",
    brand: "Lenovo",
    categorySlug: "tablets",
    description:
      "11-inch 90Hz quad-speaker student tablet bundled with Lenovo Tab Pen for note-taking, PDF annotation, and streaming.",
    specifications: {
      Display: "11-inch WUXGA 90Hz IPS",
      Memory: "8 GB RAM / 128 GB (Expandable)",
      Audio: "Quad Speakers with Dolby Atmos",
      Bundle: "Lenovo Tab Pen Included",
    },
    popularityScore: 790,
    averageRating: 4.4,
    reviewCount: 1120,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Lenovo+Tab+M11+with+Pen", currentPrice: 15999, originalPrice: 21999, availability: "IN_STOCK", rating: 4.4, reviewCount: 680 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Lenovo+Tab+M11", currentPrice: 15499, originalPrice: 21999, availability: "IN_STOCK", rating: 4.4, reviewCount: 440 },
    ],
  },

  // Televisions (3 new + 1 existing = 4)
  {
    title: "Sony Bravia X90L 55-inch 4K Ultra HD Google Smart TV",
    slug: "sony-bravia-x90l-4k-tv",
    brand: "Sony",
    categorySlug: "televisions",
    description:
      "Full Array LED 4K HDR Google TV powered by Cognitive Processor XR with XR Triluminos Pro and HDMI 2.1 for PS5 gaming.",
    specifications: {
      Panel: "55-inch Full Array LED 4K 120Hz",
      Processor: "Cognitive Processor XR",
      "Smart OS": "Google TV with Hands-Free Voice",
      Gaming: "HDMI 2.1 VRR & ALLM",
    },
    popularityScore: 860,
    averageRating: 4.8,
    reviewCount: 620,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Sony+Bravia+X90L+55", currentPrice: 114990, originalPrice: 159900, availability: "IN_STOCK", rating: 4.8, reviewCount: 340 },
      { storeSlug: "croma", externalUrl: "https://www.croma.com/searchB?q=Sony+Bravia+X90L+55", currentPrice: 116990, originalPrice: 159900, availability: "IN_STOCK", rating: 4.8, reviewCount: 170 },
      { storeSlug: "vijay-sales", externalUrl: "https://www.vijaysales.com/search/Sony%20X90L%2055", currentPrice: 115990, originalPrice: 159900, availability: "IN_STOCK", rating: 4.7, reviewCount: 110 },
    ],
  },
  {
    title: "Samsung QN90D 55-inch Neo QLED 4K Smart TV",
    slug: "samsung-qn90d-qled-tv",
    brand: "Samsung",
    categorySlug: "televisions",
    description:
      "Quantum Matrix Mini-LED Neo QLED 4K TV featuring NQ4 AI Gen2 Processor, Anti-Glare screen, and 60W 4.2.2ch Dolby Atmos speakers.",
    specifications: {
      Panel: "55-inch Neo QLED 4K (Mini-LED)",
      "Refresh Rate": "Motion Xcelerator 144Hz",
      Audio: "60W 4.2.2ch Object Tracking Sound+",
      "Smart OS": "Tizen OS with SolarCell Remote",
    },
    popularityScore: 840,
    averageRating: 4.7,
    reviewCount: 410,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Samsung+QN90D+55", currentPrice: 124990, originalPrice: 169900, availability: "IN_STOCK", rating: 4.7, reviewCount: 230 },
      { storeSlug: "reliance-digital", externalUrl: "https://www.reliancedigital.in/search?q=Samsung+QN90D+55", currentPrice: 126990, originalPrice: 169900, availability: "IN_STOCK", rating: 4.7, reviewCount: 180 },
    ],
  },
  {
    title: "Xiaomi X Pro 50-inch 4K Dolby Vision Android Smart TV",
    slug: "xiaomi-x-pro-android-tv",
    brand: "Xiaomi",
    categorySlug: "televisions",
    description:
      "Bezel-less metallic 50-inch 4K Android/Google Smart TV with Dolby Vision IQ, Vivid Picture Engine 2, and 30W Dolby Atmos audio.",
    specifications: {
      Panel: "50-inch 4K UHD (DCI-P3 94%)",
      HDR: "Dolby Vision IQ & HDR10+",
      Audio: "30W Stereo with Dolby Atmos",
      "Smart OS": "Google TV / PatchWall",
    },
    popularityScore: 815,
    averageRating: 4.4,
    reviewCount: 2150,
    isFeatured: false,
    isTrending: false,
    listings: [
      { storeSlug: "amazon-india", externalUrl: "https://www.amazon.in/s?k=Xiaomi+X+Pro+50+4K+TV", currentPrice: 36999, originalPrice: 49999, availability: "IN_STOCK", rating: 4.4, reviewCount: 1320 },
      { storeSlug: "flipkart", externalUrl: "https://www.flipkart.com/search?q=Xiaomi+X+Pro+50+TV", currentPrice: 35999, originalPrice: 49999, availability: "IN_STOCK", rating: 4.4, reviewCount: 830 },
    ],
  },
];
