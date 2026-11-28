/* =============================================================
   The Final Detail — shared data used by several pages
   (event types & prices, décor options, gallery photos)
   ============================================================= */
"use strict";

const EVENTS = {
  "bridal-shower":     { name: "Bridal Showers",       base: 1500, icon: "💐", img: "bridal-poolside",          blurb: "Celebrate the bride-to-be with beautiful and personalised arrangements.",        includes: ["Bridal backdrops", "Floral centrepieces", "Elegant table styling", "Personalised signs"] },
  "themed-party":      { name: "Themed Parties",       base: 1200, icon: "🎭", img: "themed-gatsby",            blurb: "Bring your imagination to life with customised themes and creative decorations.", includes: ["Themed backdrops", "Matching decorations", "Personalised boards", "Custom centrepieces"] },
  "birthday":          { name: "Birthdays",            base: 1000, icon: "🎂", img: "birthday-lemon-cake",      blurb: "Make birthdays special with beautiful and memorable event setups.",               includes: ["Birthday backdrops", "Personalised signs", "Cake tables", "Decorative accessories"] },
  "engagement":        { name: "Engagement Parties",   base: 2000, icon: "💍", img: "engagement-sofa-backdrop", blurb: "Celebrate a special beginning with elegant and personalised decorations.",        includes: ["Engagement backdrops", "Floral arrangements", "Dining table styling", "Personalised signs"] },
  "henna-night":       { name: "Henna Nights",         base: 1800, icon: "🌿", img: "henna-night-sofa",       blurb: "Beautiful traditional-inspired arrangements for a memorable celebration.",       includes: ["Traditional backdrops", "Decorative seating", "Floral arrangements", "Elegant table styling"] },
  "baby-shower":       { name: "Baby Showers",         base: 1300, icon: "🍼", img: "babyshower-butterflies", blurb: "Welcome a new arrival with sweet and personalised celebrations.",                includes: ["Baby shower backdrops", "Pastel decorations", "Personalised signs", "Dessert tables"] },
  "classy-event":      { name: "Classy Events",        base: 2500, icon: "🕯️", img: "classy-table-candles",     blurb: "Sophisticated and timeless event styling for those who appreciate elegance.",    includes: ["Elegant table styling", "Minimalist backdrops", "Floral decorations", "Luxury accessories"] },
  "ramadan-gathering": { name: "Ramadan Gatherings",   base: 1600, icon: "🌙", img: "ramadan-ghabga-sign",      blurb: "Beautiful and welcoming arrangements for special Ramadan gatherings.",           includes: ["Ramadan decorations", "Dining table arrangements", "Decorative lanterns", "Floral centrepieces"] },
  "winter-outdoor":    { name: "Winter Outdoor Events", base: 2200, icon: "✨", img: "outdoor-flower-doorway",  blurb: "Enjoy the winter season with cosy and beautiful outdoor celebrations.",          includes: ["Outdoor decorations", "Cosy seating arrangements", "Decorative lighting", "Outdoor table styling"] }
};

const PRICE_PER_GUEST = 25;

/* Dates we are already booked (YYYY-MM-DD) */
const BOOKED_DATES = ["2026-11-27", "2026-12-04", "2026-12-05", "2026-12-18", "2026-12-25", "2026-12-31",
                      "2027-01-08", "2027-01-15", "2027-01-29", "2027-02-12", "2027-02-14", "2027-03-05"];
const EXTRAS_PRICES = { "Cake": 300, "Photography": 500, "Extra-decorations": 400 };

const DECOR = {
  "backdrops-draping": { name: "Backdrops & Draping",  img: "engagement-flower-wall", tag: "Statement piece", desc: "Frame your space with a statement backdrop, fabric draping, or both." },
  "dining-table":      { name: "Dining Table Styling", img: "classy-dark-table",      tag: "Most loved",      desc: "Style your guest tables with place settings, candles, centrepieces, and table cards." },
  "candy-station":     { name: "Candy Station",        img: "candy-jars",             tag: "Sweet treat",     desc: "Create a sweet display with candy jars, trays, and signs that match your theme." },
  "food-table":        { name: "Food Table",           img: "food-burger-tower",      tag: "Crowd pleaser",   desc: "Style your food display with linens, serving stands, and decorative accents." },
  "drinks-table":      { name: "Drinks Table",         img: "drinks-tower",           tag: "Show-stopper",    desc: "Set up a dedicated drinks area with glassware and décor that matches your event." }
};

/* Gallery photos: [file, category, caption] */
const GALLERY_CATS = {
  classy: "Classy Events", engagement: "Engagements", bridal: "Bridal Showers", birthday: "Birthdays",
  themed: "Themed Parties", henna: "Henna Nights", baby: "Baby Showers", ramadan: "Ramadan", candy: "Candy Stations", food: "Food & Drinks", outdoor: "Outdoor"
};
const PHOTOS = [
  ["entrance-curtains", "classy", "The Final Detail entrance"],
  ["classy-table-candles", "classy", "Candlelit dinner table"],
  ["classy-candelabra", "classy", "Silver candelabra centrepiece"],
  ["classy-place-card", "classy", "“Where Every Detail Matters” place card"],
  ["classy-card-velvet", "classy", "Place card with tulle bow"],
  ["classy-dark-table", "classy", "Velvet backdrop & florals"],
  ["classy-flowers-card", "classy", "Dahlia centrepiece"],
  ["classy-candy-shop-table", "classy", "Dinner with candy shop"],
  ["engagement-sofa-backdrop", "engagement", "White & gold draped backdrop"],
  ["engagement-gold-table", "engagement", "Gold table with roses"],
  ["engagement-gold-table-2", "engagement", "Gold table, side view"],
  ["engagement-mirror-wings", "engagement", "Mirror sign with light-up wings"],
  ["engagement-welcome-mirror", "engagement", "Welcome mirror arch"],
  ["engagement-mirror-names", "engagement", "Personalised mirror lettering"],
  ["engagement-mirror-welcome", "engagement", "“Welcome” mirror detail"],
  ["engagement-flower-wall", "engagement", "“Happily ever after” flower wall"],
  ["bridal-poolside", "bridal", "Poolside bridal shower"],
  ["bridal-poolside-2", "bridal", "Tropical moss & florals"],
  ["bridal-bride-to-be", "bridal", "“Bride to be” mirror sign"],
  ["bridal-two-souls", "bridal", "“Two souls, one story”"],
  ["birthday-lemon-cake", "birthday", "Lemon-themed birthday cake"],
  ["birthday-lemonade-bar", "birthday", "Build-your-own lemonade bar"],
  ["birthday-cherry-cake", "birthday", "Cherry cake by candlelight"],
  ["birthday-cake-table", "birthday", "White cake & dessert tower"],
  ["themed-gatsby", "themed", "Great Gatsby welcome table"],
  ["themed-halloween", "themed", "Halloween dinner, floating hats"],
  ["themed-halloween-2", "themed", "Halloween candelabras"],
  ["henna-night-sofa", "henna", "“Henna Night” neon & red roses"],
  ["henna-welcome-sign", "henna", "Embroidered welcome sign with lanterns"],
  ["babyshower-butterflies", "baby", "Pink butterfly dessert table"],
  ["babyshower-dessert-towers", "baby", "Macaron & dessert towers"],
  ["ramadan-ghabga-sign", "ramadan", "Hand-painted ghabga sign"],
  ["candy-jars", "candy", "Candy jars on velvet"],
  ["candy-popcorn", "candy", "Popcorn & chocolate corner"],
  ["food-burger-tower", "food", "Burger & fries tower"],
  ["food-burger-tower-candles", "food", "Food tower by candlelight"],
  ["drinks-tower", "food", "Mocktail glass tower"],
  ["drinks-shaker-cherries", "food", "Drinks corner with cherries"],
  ["outdoor-flower-doorway", "outdoor", "Floral entrance arch"]
];
