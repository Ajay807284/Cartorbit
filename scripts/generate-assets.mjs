import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const storesDir = path.join(root, "public", "images", "stores");
const categoriesDir = path.join(root, "public", "images", "categories");
const productsDir = path.join(root, "public", "images", "products");

for (const dir of [storesDir, categoriesDir, productsDir]) {
  fs.mkdirSync(dir, { recursive: true });
}

const stores = [
  { slug: "amazon-india", initials: "AZ", name: "Amazon India", c1: "#FF9900", c2: "#146EB4" },
  { slug: "flipkart", initials: "FK", name: "Flipkart", c1: "#2874F0", c2: "#FFE500" },
  { slug: "meesho", initials: "MS", name: "Meesho", c1: "#F43397", c2: "#9F2089" },
  { slug: "snapdeal", initials: "SD", name: "Snapdeal", c1: "#E40046", c2: "#FF527B" },
  { slug: "tata-cliq", initials: "TC", name: "Tata CLiQ", c1: "#DA1C5C", c2: "#7B1FA2" },
  { slug: "myntra", initials: "MY", name: "Myntra", c1: "#FF3F6C", c2: "#FF905A" },
  { slug: "ajio", initials: "AJ", name: "AJIO", c1: "#2C4152", c2: "#00B4D8" },
  { slug: "nykaa-fashion", initials: "NF", name: "Nykaa Fashion", c1: "#FC2779", c2: "#8B5CF6" },
  { slug: "lifestyle", initials: "LS", name: "Lifestyle", c1: "#0EA5E9", c2: "#6366F1" },
  { slug: "croma", initials: "CR", name: "Croma", c1: "#00E9BF", c2: "#06B6D4" },
  { slug: "reliance-digital", initials: "RD", name: "Reliance Digital", c1: "#E42529", c2: "#003380" },
  { slug: "vijay-sales", initials: "VS", name: "Vijay Sales", c1: "#EF4444", c2: "#F97316" },
  { slug: "nykaa", initials: "NY", name: "Nykaa", c1: "#FC2779", c2: "#EC4899" },
  { slug: "purplle", initials: "PP", name: "Purplle", c1: "#7C3AED", c2: "#D946EF" },
];

for (const s of stores) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
  <defs>
    <linearGradient id="g-${s.slug}" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${s.c1}"/>
      <stop offset="100%" stop-color="${s.c2}"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" rx="28" fill="#0B1120"/>
  <rect x="2" y="2" width="116" height="116" rx="26" stroke="url(#g-${s.slug})" stroke-width="3" fill="url(#g-${s.slug})" fill-opacity="0.14"/>
  <circle cx="60" cy="60" r="42" stroke="url(#g-${s.slug})" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="6 5"/>
  <text x="60" y="71" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="36" fill="#FFFFFF" letter-spacing="-1">${s.initials}</text>
</svg>`;
  fs.writeFileSync(path.join(storesDir, `${s.slug}.svg`), svg);
}

const categories = [
  { slug: "mobiles", title: "Mobiles", c1: "#3B82F6", c2: "#06B6D4" },
  { slug: "laptops", title: "Laptops", c1: "#6366F1", c2: "#3B82F6" },
  { slug: "electronics", title: "Electronics", c1: "#06B6D4", c2: "#8B5CF6" },
  { slug: "fashion", title: "Fashion", c1: "#EC4899", c2: "#8B5CF6" },
  { slug: "mens-fashion", title: "Men's Fashion", c1: "#2563EB", c2: "#4F46E5" },
  { slug: "womens-fashion", title: "Women's Fashion", c1: "#F43F5E", c2: "#D946EF" },
  { slug: "footwear", title: "Footwear", c1: "#F97316", c2: "#EF4444" },
  { slug: "beauty", title: "Beauty", c1: "#EC4899", c2: "#F472B6" },
  { slug: "home-kitchen", title: "Home & Kitchen", c1: "#14B8A6", c2: "#06B6D4" },
  { slug: "furniture", title: "Furniture", c1: "#D97706", c2: "#F59E0B" },
  { slug: "books", title: "Books", c1: "#8B5CF6", c2: "#6366F1" },
  { slug: "sports", title: "Sports", c1: "#10B981", c2: "#06B6D4" },
  { slug: "accessories", title: "Accessories", c1: "#3B82F6", c2: "#A855F7" },
  { slug: "grocery", title: "Grocery", c1: "#22C55E", c2: "#14B8A6" },
];

for (const c of categories) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" fill="none">
  <defs>
    <linearGradient id="bg-${c.slug}" x1="0" y1="0" x2="640" y2="400" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0B1120"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
    <radialGradient id="glow-${c.slug}" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="${c.c1}" stop-opacity="0.48"/>
      <stop offset="60%" stop-color="${c.c2}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#0B1120" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="640" height="400" rx="24" fill="url(#bg-${c.slug})"/>
  <rect width="640" height="400" rx="24" fill="url(#glow-${c.slug})"/>
  <ellipse cx="320" cy="200" rx="210" ry="90" transform="rotate(-14 320 200)" stroke="${c.c1}" stroke-opacity="0.45" stroke-width="2"/>
  <ellipse cx="320" cy="200" rx="165" ry="65" transform="rotate(18 320 200)" stroke="${c.c2}" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="8 6"/>
  <circle cx="320" cy="200" r="64" fill="${c.c1}" fill-opacity="0.16" stroke="${c.c2}" stroke-width="2"/>
  <circle cx="495" cy="145" r="10" fill="${c.c2}"/>
  <circle cx="155" cy="255" r="8" fill="${c.c1}"/>
</svg>`;
  fs.writeFileSync(path.join(categoriesDir, `${c.slug}.svg`), svg);
}

const products = [
  { slug: "iphone-16-pro-256gb", label: "iPhone 16 Pro", sub: "Titanium Flagship", shape: "phone", c1: "#3B82F6", c2: "#06B6D4" },
  { slug: "samsung-galaxy-s25-ultra", label: "Galaxy S25 Ultra", sub: "AI Camera Suite", shape: "phone", c1: "#6366F1", c2: "#38BDF8" },
  { slug: "oneplus-13-5g", label: "OnePlus 13 5G", sub: "Snapdragon Elite", shape: "phone", c1: "#06B6D4", c2: "#10B981" },
  { slug: "macbook-air-m4-13", label: "MacBook Air M4", sub: "13-inch Liquid Retina", shape: "laptop", c1: "#60A5FA", c2: "#A855F7" },
  { slug: "asus-rog-zephyrus-g16", label: "ROG Zephyrus G16", sub: "OLED Gaming Studio", shape: "laptop", c1: "#EC4899", c2: "#8B5CF6" },
  { slug: "sony-wh-1000xm5", label: "Sony WH-1000XM5", sub: "Spatial ANC Audio", shape: "audio", c1: "#3B82F6", c2: "#8B5CF6" },
  { slug: "lg-c4-55-oled-tv", label: "LG C4 55\" OLED", sub: "4K 144Hz evo", shape: "screen", c1: "#0EA5E9", c2: "#6366F1" },
  { slug: "apple-watch-series-10", label: "Watch Series 10", sub: "Jet Black Aluminum", shape: "watch", c1: "#06B6D4", c2: "#3B82F6" },
  { slug: "nike-air-zoom-pegasus-41", label: "Air Zoom Pegasus", sub: "ReactX Running", shape: "shoe", c1: "#F97316", c2: "#EC4899" },
  { slug: "levis-511-slim-selvedge", label: "Levi's 511 Slim", sub: "Heritage Stretch", shape: "apparel", c1: "#2563EB", c2: "#06B6D4" },
  { slug: "zara-structured-trench-coat", label: "Structured Trench", sub: "Tailored Outerwear", shape: "apparel", c1: "#EC4899", c2: "#A855F7" },
  { slug: "rayban-aviator-classic-gold", label: "Ray-Ban Aviator", sub: "G-15 Polarized", shape: "accessory", c1: "#F59E0B", c2: "#EC4899" },
  { slug: "dyson-airwrap-complete-long", label: "Dyson Airwrap", sub: "Multi-Styler Pro", shape: "beauty", c1: "#F43F5E", c2: "#8B5CF6" },
  { slug: "ordinary-niacinamide-serum-duo", label: "Niacinamide 10%", sub: "Clinical Skincare", shape: "beauty", c1: "#D946EF", c2: "#EC4899" },
  { slug: "philips-air-fryer-xxl", label: "Philips Airfryer", sub: "RapidAir 6.2L", shape: "home", c1: "#14B8A6", c2: "#3B82F6" },
  { slug: "wakefit-ergonomic-mesh-chair", label: "Ergonomic Chair", sub: "Lumbar Pro Mesh", shape: "home", c1: "#F59E0B", c2: "#EF4444" },
  { slug: "atomic-habits-hardcover", label: "Atomic Habits", sub: "Collector's Edition", shape: "book", c1: "#8B5CF6", c2: "#06B6D4" },
  { slug: "yonex-astrox-99-pro", label: "Astrox 99 Pro", sub: "Tour Carbon Racket", shape: "sport", c1: "#10B981", c2: "#3B82F6" },
  { slug: "samsung-t9-2tb-ssd", label: "Samsung T9 2TB", sub: "USB 3.2 Gen 2x2", shape: "accessory", c1: "#06B6D4", c2: "#6366F1" },
];

function renderSilhouette(shape, c1, c2, view) {
  const rotate = view === 2 ? "rotate(-8 400 300)" : view === 3 ? "rotate(8 400 300)" : "rotate(0 400 300)";
  switch (shape) {
    case "phone":
      return `<g transform="${rotate}">
        <rect x="315" y="105" width="170" height="340" rx="30" fill="#0F172A" stroke="${c1}" stroke-width="3"/>
        <rect x="328" y="120" width="144" height="310" rx="20" fill="url(#cardGrad)" stroke="${c2}" stroke-opacity="0.4" stroke-width="1.5"/>
        <rect x="372" y="132" width="56" height="12" rx="6" fill="#020617"/>
        <circle cx="370" cy="230" r="24" fill="${c1}" fill-opacity="0.25" stroke="${c2}" stroke-width="2"/>
        <circle cx="430" cy="280" r="18" fill="${c2}" fill-opacity="0.25" stroke="${c1}" stroke-width="2"/>
      </g>`;
    case "laptop":
      return `<g transform="${rotate}">
        <rect x="220" y="140" width="360" height="225" rx="18" fill="#0F172A" stroke="${c1}" stroke-width="3"/>
        <rect x="236" y="156" width="328" height="193" rx="10" fill="url(#cardGrad)"/>
        <path d="M180 375 H620 L600 402 H200 Z" fill="#1E293B" stroke="${c2}" stroke-width="2"/>
        <circle cx="400" cy="252" r="46" stroke="${c2}" stroke-opacity="0.7" stroke-width="2"/>
      </g>`;
    case "audio":
      return `<g transform="${rotate}">
        <path d="M285 280 C285 165 515 165 515 280" stroke="${c1}" stroke-width="16" stroke-linecap="round" fill="none"/>
        <rect x="255" y="255" width="54" height="105" rx="26" fill="#0F172A" stroke="${c2}" stroke-width="3"/>
        <rect x="491" y="255" width="54" height="105" rx="26" fill="#0F172A" stroke="${c2}" stroke-width="3"/>
        <circle cx="400" cy="270" r="55" stroke="${c1}" stroke-opacity="0.35" stroke-dasharray="6 6" stroke-width="2"/>
      </g>`;
    case "screen":
      return `<g transform="${rotate}">
        <rect x="190" y="140" width="420" height="240" rx="14" fill="#0F172A" stroke="${c1}" stroke-width="3"/>
        <rect x="204" y="154" width="392" height="212" rx="8" fill="url(#cardGrad)"/>
        <path d="M360 380 L340 420 H460 L440 380 Z" fill="#1E293B" stroke="${c2}" stroke-width="2"/>
      </g>`;
    case "watch":
      return `<g transform="${rotate}">
        <rect x="358" y="95" width="84" height="90" rx="16" fill="#1E293B" stroke="${c1}" stroke-width="2"/>
        <rect x="358" y="365" width="84" height="90" rx="16" fill="#1E293B" stroke="${c1}" stroke-width="2"/>
        <rect x="325" y="170" width="150" height="210" rx="38" fill="#0F172A" stroke="${c2}" stroke-width="3.5"/>
        <circle cx="400" cy="275" r="48" stroke="${c1}" stroke-width="3" stroke-dasharray="220 60"/>
      </g>`;
    case "shoe":
      return `<g transform="${rotate}">
        <path d="M225 320 C255 260 320 215 380 220 C425 224 460 275 555 290 C585 295 585 340 550 350 H235 C210 350 210 335 225 320 Z" fill="url(#cardGrad)" stroke="${c1}" stroke-width="3"/>
        <path d="M240 355 H555" stroke="${c2}" stroke-width="6" stroke-linecap="round"/>
      </g>`;
    case "apparel":
      return `<g transform="${rotate}">
        <path d="M310 135 L235 190 L265 245 L300 225 V415 H500 V225 L535 245 L565 190 L490 135 C460 165 340 165 310 135 Z" fill="url(#cardGrad)" stroke="${c1}" stroke-width="3"/>
      </g>`;
    case "beauty":
      return `<g transform="${rotate}">
        <rect x="345" y="185" width="110" height="225" rx="24" fill="url(#cardGrad)" stroke="${c1}" stroke-width="3"/>
        <rect x="372" y="125" width="56" height="60" rx="10" fill="#1E293B" stroke="${c2}" stroke-width="2.5"/>
        <circle cx="400" cy="295" r="28" stroke="${c2}" stroke-width="2" fill="${c1}" fill-opacity="0.2"/>
      </g>`;
    case "book":
      return `<g transform="${rotate}">
        <rect x="285" y="130" width="230" height="310" rx="16" fill="url(#cardGrad)" stroke="${c1}" stroke-width="3"/>
        <line x1="322" y1="130" x2="322" y2="440" stroke="${c2}" stroke-width="3"/>
        <circle cx="415" cy="265" r="44" stroke="${c2}" stroke-width="2.5"/>
      </g>`;
    default:
      return `<g transform="${rotate}">
        <polygon points="400,130 535,205 535,355 400,430 265,355 265,205" fill="url(#cardGrad)" stroke="${c1}" stroke-width="3"/>
        <circle cx="400" cy="280" r="56" stroke="${c2}" stroke-width="2.5" stroke-dasharray="10 6"/>
      </g>`;
  }
}

for (const p of products) {
  for (const view of [1, 2, 3]) {
    const viewBadge =
      view === 1 ? "STUDIO VIEW" : view === 2 ? "ANGLE &amp; SPECS" : "ORBITAL SHOWCASE";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="800" y2="600" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#070B14"/>
      <stop offset="50%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
    <radialGradient id="orb" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="${p.c1}" stop-opacity="0.38"/>
      <stop offset="65%" stop-color="${p.c2}" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#070B14" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cardGrad" x1="220" y1="120" x2="580" y2="450" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${p.c1}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${p.c2}" stop-opacity="0.16"/>
    </linearGradient>
  </defs>
  <rect width="800" height="600" rx="28" fill="url(#bg)"/>
  <rect width="800" height="600" rx="28" fill="url(#orb)"/>
  <ellipse cx="400" cy="300" rx="290" ry="120" transform="rotate(${view * 14 - 22} 400 300)" stroke="${p.c1}" stroke-opacity="0.3" stroke-width="1.5"/>
  <ellipse cx="400" cy="300" rx="240" ry="95" transform="rotate(${-view * 11 + 18} 400 300)" stroke="${p.c2}" stroke-opacity="0.28" stroke-width="1.5" stroke-dasharray="8 7"/>
  ${renderSilhouette(p.shape, p.c1, p.c2, view)}
  <rect x="44" y="40" width="152" height="32" rx="16" fill="#0B1120" fill-opacity="0.8" stroke="${p.c2}" stroke-opacity="0.5"/>
  <text x="120" y="61" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="#E2E8F0" letter-spacing="1.4">${viewBadge}</text>
  <text x="400" y="518" text-anchor="middle" font-family="system-ui, sans-serif" font-size="24" font-weight="700" fill="#F8FAFC">${p.label}</text>
  <text x="400" y="548" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="500" fill="#94A3B8">${p.sub} • Demo Catalog Visual</text>
</svg>`;
    fs.writeFileSync(path.join(productsDir, `${p.slug}-${view}.svg`), svg);
  }
}

console.log(
  `Generated ${stores.length} store logos, ${categories.length} category artworks, and ${products.length * 3} product gallery SVGs.`
);
