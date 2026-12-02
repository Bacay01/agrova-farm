// Site content: categories, banners, stats and the starting product list.
// PRICES ARE PLACEHOLDERS — confirm every price and unit with the client.
// Images: drop real photos at the paths below (public/...). Missing photos show a labelled placeholder.

export const wallPhotos = Array.from({ length: 15 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  return `/images/wall/${n}.jpg`;
});

export const categories = [
  { slug: "poultry", name: "Poultry", blurb: "Broilers, layers & turkey" },
  { slug: "cattle", name: "Cattle", blurb: "Live cows & fresh beef" },
  { slug: "goats", name: "Goats & rams", blurb: "Live goats, rams & goat meat" },
  { slug: "fish", name: "Fish", blurb: "Live, fresh & smoked fish" },
  { slug: "eggs", name: "Eggs", blurb: "Fresh crates daily" },
  { slug: "crops", name: "Fresh crops", blurb: "Yam, plantain, peppers & more" },
  { slug: "processed", name: "Processed", blurb: "Dressed, smoked & packaged" },
].map((c) => ({ ...c, image: `/images/categories/${c.slug}.jpg` }));

const raw = [
  // Poultry
  { slug: "live-broiler", name: "Live broiler chicken", category: "poultry", price: 9500, unit: "per bird", popular: true },
  { slug: "old-layer", name: "Live old layer", category: "poultry", price: 6500, unit: "per bird" },
  { slug: "live-turkey", name: "Live turkey", category: "poultry", price: 45000, unit: "per bird" },
  { slug: "chicken-wings", name: "Chicken wings", category: "poultry", price: 6000, unit: "per kg" },

  // Cattle
  { slug: "live-cow", name: "Live cow (medium)", category: "cattle", price: 650000, unit: "per head", bulk: true },
  { slug: "fresh-beef", name: "Fresh beef", category: "cattle", price: 7500, unit: "per kg", popular: true },
  { slug: "ponmo", name: "Ponmo (cow skin)", category: "cattle", price: 4000, unit: "per kg" },

  // Goats & rams
  { slug: "live-goat", name: "Live goat", category: "goats", price: 85000, unit: "per head", popular: true },
  { slug: "live-ram", name: "Live ram", category: "goats", price: 180000, unit: "per head", bulk: true },
  { slug: "goat-meat", name: "Fresh goat meat", category: "goats", price: 9000, unit: "per kg" },

  // Fish
  { slug: "live-catfish", name: "Live catfish", category: "fish", price: 4500, unit: "per kg", popular: true },
  { slug: "fresh-tilapia", name: "Fresh tilapia", category: "fish", price: 4000, unit: "per kg" },
  { slug: "smoked-catfish", name: "Smoked catfish", category: "fish", price: 8000, unit: "per kg" },

  // Eggs
  { slug: "crate-eggs", name: "Crate of eggs (30)", category: "eggs", price: 5800, unit: "per crate", popular: true },
  { slug: "jumbo-eggs", name: "Jumbo eggs (30)", category: "eggs", price: 6500, unit: "per crate" },
  { slug: "half-crate", name: "Half crate (15)", category: "eggs", price: 3000, unit: "per half crate" },

  // Crops
  { slug: "yam-tuber", name: "Yam tuber (big)", category: "crops", price: 4000, unit: "per tuber", popular: true },
  { slug: "plantain-bunch", name: "Plantain bunch", category: "crops", price: 8000, unit: "per bunch" },
  { slug: "tomatoes", name: "Fresh tomatoes", category: "crops", price: 3500, unit: "per paint bucket" },
  { slug: "peppers", name: "Tatashe & rodo mix", category: "crops", price: 3000, unit: "per paint bucket" },
  { slug: "fresh-maize", name: "Fresh maize", category: "crops", price: 2500, unit: "per 10 cobs" },

  // Processed
  { slug: "dressed-chicken", name: "Dressed whole chicken", category: "processed", price: 11000, unit: "per bird", popular: true },
  { slug: "garri", name: "Garri (white)", category: "processed", price: 5000, unit: "per paint bucket" },
  { slug: "palm-oil", name: "Palm oil", category: "processed", price: 12000, unit: "per 5 litres" },
];

// Starting product list. On first run these are copied into MongoDB (see src/lib/products.js);
// after that, prices and stock are managed from the admin dashboard, not here.
export const seedProducts = raw.map((p, i) => ({
  ...p,
  image: `/images/products/${p.slug}.jpg`,
  stock: 50,
  trackStock: true,
  active: true,
  sortOrder: i,
}));

export const banners = [
  {
    tag: "Fresh this week",
    title: "Farm-fresh eggs, collected every morning",
    cta: "Order eggs",
    href: "/shop#eggs",
    image: "/images/banners/eggs.jpg",
    tone: "cream",
  },
  {
    tag: "Festive season",
    title: "Healthy rams & goats for your celebrations",
    cta: "See livestock",
    href: "/shop#goats",
    image: "/images/banners/livestock.jpg",
    tone: "forest",
  },
  {
    tag: "Grow with us",
    title: "Partner or invest in Agrova Farms",
    cta: "Learn more",
    href: "/investors",
    image: "/images/banners/partner.jpg",
    tone: "harvest",
  },
];

export const farmStats = [
  // Placeholder numbers — get the real ones from the client.
  { value: "5,000+", label: "Birds raised yearly" },
  { value: "120+", label: "Goats, rams & cattle" },
  { value: "40", label: "Acres of farmland" },
  { value: "7", label: "Product categories" },
];
