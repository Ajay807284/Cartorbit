import fs from "node:fs";
import path from "node:path";

const CATEGORIES: Array<{ slug: string; label: string; accent: string }> = [
  { slug: "beauty", label: "Beauty", accent: "#FFD84D" },
  { slug: "cameras", label: "Cameras", accent: "#8B5CF6" },
  { slug: "clothing", label: "Clothing", accent: "#FFD84D" },
  { slug: "earbuds", label: "Earbuds", accent: "#A78BFA" },
  { slug: "footwear", label: "Footwear", accent: "#FFD84D" },
  { slug: "furniture", label: "Furniture", accent: "#8B5CF6" },
  { slug: "grocery", label: "Grocery", accent: "#FFD84D" },
  { slug: "headphones", label: "Headphones", accent: "#8B5CF6" },
  { slug: "home-appliances", label: "Home Appliances", accent: "#FFD84D" },
  { slug: "laptops", label: "Laptops", accent: "#8B5CF6" },
  { slug: "smartphones", label: "Smartphones", accent: "#FFD84D" },
  { slug: "smartwatches", label: "Smartwatches", accent: "#8B5CF6" },
  { slug: "tablets", label: "Tablets", accent: "#FFD84D" },
  { slug: "televisions", label: "Televisions", accent: "#8B5CF6" },
];

const PRODUCT_SLUGS = [
  // Beauty
  "ordinary-niacinamide-serum-duo",
  "dyson-airwrap-complete-long",
  "cerave-hydrating-face-moisturizer",
  "minimalist-spf50-sunscreen",
  "cetaphil-gentle-face-cleanser",
  // Cameras
  "sony-alpha-a7-iv-mirrorless",
  "canon-eos-r10-dslr-kit",
  "gopro-hero13-black-action",
  "fujifilm-x100vi-compact",
  // Clothing
  "levis-511-slim-selvedge",
  "zara-structured-trench-coat",
  "uniqlo-supima-casual-tshirt",
  "van-heusen-formal-shirt",
  // Earbuds
  "apple-airpods-pro-2",
  "sony-wf-1000xm5-anc",
  "oneplus-buds-pro-3",
  "jbl-endurance-peak-3",
  // Footwear
  "nike-air-zoom-pegasus-41",
  "adidas-stan-smith-sneakers",
  "clarks-tilden-formal-shoes",
  "birkenstock-arizona-sandals",
  // Furniture
  "wakefit-ergonomic-mesh-chair",
  "ikea-bekant-study-table",
  "urban-ladder-solid-bookshelf",
  "pepperfry-lounge-3-seater-sofa",
  // Grocery
  "daawat-organic-basmati-rice",
  "happilo-premium-dry-fruits",
  "borges-extra-virgin-olive-oil",
  "kelloggs-granola-breakfast-cereal",
  // Headphones
  "sony-wh-1000xm5",
  "hyperx-cloud-iii-gaming",
  "audio-technica-m50x-studio",
  "bose-quietcomfort-ultra-over-ear",
  // Home Appliances
  "philips-air-fryer-xxl",
  "preethi-zodiac-mixer-grinder",
  "dyson-v12-detect-vacuum",
  "lg-charcoal-microwave-oven",
  // Laptops
  "macbook-air-m4-13",
  "asus-rog-zephyrus-g16",
  "lenovo-thinkpad-x1-business",
  "hp-pavilion-15-student",
  // Smartphones
  "iphone-16-pro-256gb",
  "samsung-galaxy-s25-ultra",
  "oneplus-13-5g",
  "redmi-note-14-budget",
  // Smartwatches
  "apple-watch-series-10",
  "garmin-forerunner-265-sports",
  "amazfit-gtr-4-amoled",
  "noise-colorfit-pro-5-calling",
  // Tablets
  "samsung-galaxy-tab-s10-android",
  "apple-ipad-air-m3-productivity",
  "wacom-one-drawing-tablet",
  "lenovo-tab-m11-student",
  // Televisions
  "lg-c4-55-oled-tv",
  "sony-bravia-x90l-4k-tv",
  "samsung-qn90d-qled-tv",
  "xiaomi-x-pro-android-tv",
];

function categorySvg(slug: string, accent: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" fill="none">
  <defs>
    <linearGradient id="bg-${slug}" x1="0" y1="0" x2="640" y2="400" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#32166D"/>
      <stop offset="55%" stop-color="#6C3BCE"/>
      <stop offset="100%" stop-color="#8B5CF6"/>
    </linearGradient>
    <radialGradient id="glow-${slug}" cx="65%" cy="35%" r="55%">
      <stop offset="0%" stop-color="#FFD84D" stop-opacity="0.52"/>
      <stop offset="60%" stop-color="${accent}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#32166D" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="640" height="400" rx="28" fill="url(#bg-${slug})"/>
  <rect width="640" height="400" rx="28" fill="url(#glow-${slug})"/>
  <ellipse cx="320" cy="200" rx="215" ry="92" transform="rotate(-14 320 200)" stroke="#FFD84D" stroke-opacity="0.48" stroke-width="2"/>
  <ellipse cx="320" cy="200" rx="170" ry="68" transform="rotate(18 320 200)" stroke="#FFF2B8" stroke-opacity="0.42" stroke-width="1.5" stroke-dasharray="8 6"/>
  <circle cx="320" cy="200" r="66" fill="#FFD84D" fill-opacity="0.16" stroke="#FFD84D" stroke-width="2"/>
  <circle cx="495" cy="145" r="10" fill="#FFD84D"/>
  <circle cx="155" cy="255" r="8" fill="#FFF2B8"/>
</svg>
`;
}

function productSvg(slug: string, variant: 1 | 2 | 3): string {
  const titleText = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
    .slice(0, 28);
  const angle = variant === 1 ? -14 : variant === 2 ? 12 : 24;
  const cx = variant === 1 ? 320 : variant === 2 ? 345 : 295;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" fill="none">
  <defs>
    <linearGradient id="pbg-${slug}-${variant}" x1="0" y1="0" x2="640" y2="480" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F0E9FF"/>
      <stop offset="52%" stop-color="#FFF9EB"/>
      <stop offset="100%" stop-color="#FFF2B8"/>
    </linearGradient>
    <radialGradient id="pglow-${slug}-${variant}" cx="50%" cy="44%" r="52%">
      <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.28"/>
      <stop offset="55%" stop-color="#FFD84D" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#FFF9EB" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="pcore-${slug}-${variant}" x1="200" y1="120" x2="440" y2="340" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#6C3BCE"/>
      <stop offset="100%" stop-color="#32166D"/>
    </linearGradient>
  </defs>
  <rect width="640" height="480" rx="28" fill="url(#pbg-${slug}-${variant})"/>
  <rect width="640" height="480" rx="28" fill="url(#pglow-${slug}-${variant})"/>
  <ellipse cx="${cx}" cy="220" rx="205" ry="84" transform="rotate(${angle} ${cx} 220)" stroke="#6C3BCE" stroke-opacity="0.3" stroke-width="2"/>
  <ellipse cx="${cx}" cy="220" rx="155" ry="58" transform="rotate(${-angle} ${cx} 220)" stroke="#FFD84D" stroke-opacity="0.7" stroke-width="2" stroke-dasharray="7 5"/>
  <rect x="${cx - 76}" y="144" width="152" height="152" rx="34" fill="url(#pcore-${slug}-${variant})" stroke="#FFD84D" stroke-width="2.5"/>
  <circle cx="${cx}" cy="220" r="36" fill="#FFD84D" fill-opacity="0.92"/>
  <circle cx="${cx}" cy="220" r="16" fill="#32166D"/>
  <rect x="140" y="388" width="360" height="40" rx="20" fill="#32166D" fill-opacity="0.9"/>
  <text x="320" y="413" text-anchor="middle" fill="#FFF9EB" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700">${titleText}</text>
</svg>
`;
}

const catDir = path.join(process.cwd(), "public", "images", "categories");
const prodDir = path.join(process.cwd(), "public", "images", "products");
fs.mkdirSync(catDir, { recursive: true });
fs.mkdirSync(prodDir, { recursive: true });

for (const c of CATEGORIES) {
  fs.writeFileSync(path.join(catDir, `${c.slug}.svg`), categorySvg(c.slug, c.accent), "utf8");
}

for (const slug of PRODUCT_SLUGS) {
  for (const variant of [1, 2, 3] as const) {
    fs.writeFileSync(
      path.join(prodDir, `${slug}-${variant}.svg`),
      productSvg(slug, variant),
      "utf8"
    );
  }
}

console.log(`Generated ${CATEGORIES.length} category SVGs and ${PRODUCT_SLUGS.length * 3} product SVGs.`);
