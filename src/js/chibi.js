let uid = 0;
const nextId = (prefix) => `${prefix}${++uid}`;

export const SKINS = {
  peach: "#FFD2B8",
  honey: "#F2C094",
  tan: "#D99262",
  brown: "#A86B43",
  deep: "#6E4030",
};

export const TABS = [
  { id: "hair", label: "Hair" },
  { id: "hat", label: "Hats" },
  { id: "outfit", label: "Outfits" },
  { id: "accessory", label: "Accessories" },
  { id: "pet", label: "Pets" },
  { id: "background", label: "Backgrounds" },
];

export const ITEMS = [
  { id: "hair-wavy", slot: "hair", key: "wavy", name: "Wavy Brown", price: 0 },
  { id: "hair-twirls", slot: "hair", key: "twirls", name: "Bubblegum Twirls", price: 50 },
  { id: "hair-curls", slot: "hair", key: "curls", name: "Golden Curls", price: 50 },
  { id: "hair-midnight", slot: "hair", key: "midnight", name: "Midnight Waves", price: 120 },
  { id: "hair-braid", slot: "hair", key: "braid", name: "Cherry Braid", price: 80 },
  { id: "hair-bob", slot: "hair", key: "bob", name: "Sunny Bob", price: 50 },
  { id: "hat-none", slot: "hat", key: "none", name: "No Hat", price: 0 },
  { id: "hat-starlight", slot: "hat", key: "starlight", name: "Starlight Hat", price: 50, painted: true },
  { id: "hat-kitty", slot: "hat", key: "kitty", name: "Kitty Hood", price: 50, painted: true },
  { id: "hat-galaxy", slot: "hat", key: "galaxy", name: "Galaxy Wizard", price: 120, painted: true },
  { id: "hat-frog", slot: "hat", key: "frog", name: "Froggy Hood", price: 50, painted: true },
  { id: "hat-red", slot: "hat", key: "red", name: "Red Hat", price: 80, painted: true },
  { id: "hat-cap", slot: "hat", key: "cap", name: "Explorer Cap", price: 40, painted: true },
  { id: "outfit-explorer", slot: "outfit", key: "explorer", name: "Explorer Cape", price: 0 },
  { id: "outfit-star", slot: "outfit", key: "star", name: "Star Cape", price: 50, painted: true },
  { id: "outfit-knight", slot: "outfit", key: "knight", name: "Knight Tunic", price: 80 },
  { id: "outfit-forest", slot: "outfit", key: "forest", name: "Forest Wrap", price: 80 },
  { id: "outfit-rainbow", slot: "outfit", key: "rainbow", name: "Rainbow Robe", price: 120 },
  { id: "outfit-pink", slot: "outfit", key: "pink", name: "Pink Hero", price: 50 },
  { id: "acc-none", slot: "accessory", key: "none", name: "No Extra", price: 0 },
  { id: "acc-scarf", slot: "accessory", key: "scarf", name: "Rainbow Scarf", price: 50, painted: true },
  { id: "acc-crown", slot: "accessory", key: "crown", name: "Princess Crown", price: 120, painted: true },
  { id: "acc-flower", slot: "accessory", key: "flower", name: "Flower Power", price: 200, painted: true },
  { id: "acc-wand", slot: "accessory", key: "wand", name: "Star Wand", price: 80 },
  { id: "acc-glasses", slot: "accessory", key: "glasses", name: "Round Glasses", price: 40 },
  { id: "acc-bow", slot: "accessory", key: "bow", name: "Hair Bow", price: 50 },
  { id: "pet-none", slot: "pet", key: "none", name: "No Pet", price: 0 },
  { id: "pet-puppy", slot: "pet", key: "puppy", name: "Puppy Pal", price: 80, painted: true },
  { id: "pet-kitty", slot: "pet", key: "kitty", name: "Kitty Friend", price: 80, painted: true },
  { id: "pet-dragon", slot: "pet", key: "dragon", name: "Tiny Dragon", price: 150 },
  { id: "pet-bird", slot: "pet", key: "bird", name: "Blue Bird", price: 50 },
  { id: "bg-meadow", slot: "background", key: "meadow", name: "Candy Meadow", price: 0, card: "kingdom.jpg", painted: true },
  { id: "bg-castle", slot: "background", key: "castle", name: "Castle Sky", price: 50 },
  { id: "bg-forest", slot: "background", key: "forest", name: "Fraction Forest", price: 80, card: "forest.jpg", painted: true },
  { id: "bg-night", slot: "background", key: "night", name: "Night Sparkle", price: 120 },
  { id: "bg-beach", slot: "background", key: "beach", name: "Bubble Beach", price: 80 },
];

export const DEFAULT_AVATAR = {
  base: "girl",
  skin: "peach",
  hair: "wavy",
  hat: "none",
  outfit: "explorer",
  accessory: "none",
  pet: "none",
  background: "meadow",
};

export function spriteURL(file) {
  const map = typeof window !== "undefined" ? window.SPRITE_DATA : null;
  if (map && map[file]) return map[file];
  if (file.endsWith(".jpg")) return `art/${file}`;
  return `art/sprites/${file}`;
}

const CHAR = {
  girl: { w: 302, h: 520 },
  boy: { w: 272, h: 520 },
};

// Boxes are fractions of that character's sprite. Neckline is where the shirt
// starts, used only to tuck hair under a hood.
export const BODY = {
  girl: {
    head: { x: 0.06, y: 0.0, w: 0.88, h: 0.46 },
    face: { x: 0.28, y: 0.18, w: 0.44, h: 0.26 },
    neck: { x: 0.34, y: 0.42, w: 0.32, h: 0.08 },
    torso: { x: 0.18, y: 0.5, w: 0.64, h: 0.2 },
    hip: { x: 0.16, y: 0.68, w: 0.68, h: 0.12 },
    side: { x: 0.6, y: 0.58, w: 0.4, h: 0.38 },
    neckline: 0.6,
  },
  boy: {
    head: { x: 0.04, y: 0.0, w: 0.92, h: 0.42 },
    face: { x: 0.22, y: 0.16, w: 0.56, h: 0.27 },
    neck: { x: 0.34, y: 0.41, w: 0.32, h: 0.07 },
    torso: { x: 0.16, y: 0.47, w: 0.68, h: 0.24 },
    hip: { x: 0.18, y: 0.7, w: 0.64, h: 0.12 },
    side: { x: 0.56, y: 0.6, w: 0.44, h: 0.38 },
    neckline: 0.5,
  },
};

// One fit table for every painted wearable. x and y pin that point on the
// anchor box; seatX and seatY are the matching point on the sprite. scale is
// the sprite width divided by the anchor-box width, so it follows the
// character at every display size. z is the paint order over the body.
// Girl hats use the wide hair box. Boy hats keep the face box, which already sits well.
const GIRL_HAT = { anchor: "head", scale: 1.02, x: 0.5, y: 0.52, seatX: 0.5, seatY: 0.9 };
export const WEAR_ANCHORS = [
  { id: "hat-starlight", slot: "hat", anchor: "face", scale: 1.58, x: 0.5, y: 0.08, seatX: 0.5, seatY: 0.9, z: 5, aspect: 204 / 263, girl: GIRL_HAT },
  { id: "hat-galaxy", slot: "hat", anchor: "face", scale: 1.54, x: 0.5, y: 0.08, seatX: 0.48, seatY: 0.9, z: 5, aspect: 195 / 242, girl: { ...GIRL_HAT, seatX: 0.48 } },
  { id: "hat-red", slot: "hat", anchor: "face", scale: 1.5, x: 0.5, y: 0.1, seatX: 0.5, seatY: 0.9, z: 5, aspect: 187 / 241, girl: GIRL_HAT },
  { id: "hat-cap", slot: "hat", anchor: "face", scale: 1.15, x: 0.52, y: 0.02, seatX: 0.48, seatY: 0.78, z: 5, aspect: 157 / 227, girl: { anchor: "head", scale: 0.92, x: 0.5, y: 0.5, seatX: 0.48, seatY: 0.8 } },
  { id: "hat-kitty", slot: "hat", anchor: "head", scale: 1.02, x: 0.5, y: 0.7, seatX: 0.49, seatY: 0.7, z: 5, aspect: 192 / 219, hideHair: true },
  { id: "hat-frog", slot: "hat", anchor: "head", scale: 1.04, x: 0.5, y: 0.68, seatX: 0.5, seatY: 0.62, z: 5, aspect: 205 / 211, hideHair: true },
  { id: "acc-crown", slot: "accessory", anchor: "face", scale: 0.78, x: 0.5, y: -0.02, seatX: 0.5, seatY: 0.82, z: 6, aspect: 172 / 230 },
  { id: "acc-flower", slot: "accessory", anchor: "head", scale: 0.22, x: 0.78, y: 0.42, seatX: 0.45, seatY: 0.55, z: 6, aspect: 196 / 233 },
  { id: "acc-scarf", slot: "accessory", anchor: "neck", scale: 2.05, x: 0.5, y: 0.95, seatX: 0.5, seatY: 0.28, z: 4, aspect: 186 / 233 },
  {
    id: "outfit-star", slot: "outfit", anchor: "torso", scale: 1.45, x: 0.5, y: -0.08, seatX: 0.5, seatY: 0.04, z: 0, aspect: 213 / 252,
    clasp: { anchor: "neck", scale: 1.05, x: 0.5, y: 1.15, seatX: 0.5, seatY: 0.16, z: 4, clip: "inset(0% 24% 76% 24%)" },
  },
  { id: "pet-puppy", slot: "pet", anchor: "side", scale: 0.78, x: 0.42, y: 0.72, seatX: 0.5, seatY: 0.92, z: 3, aspect: 241 / 214 },
  { id: "pet-kitty", slot: "pet", anchor: "side", scale: 0.68, x: 0.4, y: 0.78, seatX: 0.48, seatY: 0.92, z: 3, aspect: 235 / 204 },
];

const WEAR_BY_ID = Object.fromEntries(WEAR_ANCHORS.map((item) => [item.id, item]));

export const DEFAULT_OWNED = ["hair-wavy", "hat-none", "outfit-explorer", "acc-none", "pet-none", "bg-meadow"];

export function itemById(id) {
  return ITEMS.find((item) => item.id === id) || null;
}

export function itemsIn(slot) {
  return ITEMS.filter((item) => item.slot === slot);
}

const INK = "#4a2d66";

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function hairBack(kind) {
  if (!kind || kind === "none") return "";
  if (kind === "midnight") return `<path d="M48 78c-8 30-4 78 18 92h68c22-14 26-62 18-92-8 18-22 28-52 28s-44-10-52-28z" fill="#24243f"/>`;
  if (kind === "twirls") return `<circle cx="58" cy="48" r="18" fill="#ff7eb6"/><circle cx="142" cy="48" r="18" fill="#ff7eb6"/><path d="M52 92c8 36 88 36 96 0" fill="#ff9ccb"/>`;
  if (kind === "curls") return `<g fill="#f2c14b">${[40, 58, 78, 122, 142, 160].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 96 : 108}" r="14"/>`).join("")}</g>`;
  if (kind === "braid") return `<path d="M46 84c6 40 20 70 34 78 4-20 8-48 2-78z" fill="#e24562"/>`;
  if (kind === "bob") return `<path d="M42 86c6 28 110 28 116 0 2 22-20 40-58 40s-60-18-58-40z" fill="#f0c14a"/>`;
  return `<path d="M46 80c-6 34 6 70 28 78 2-18 8-40 4-62 18 16 48 16 66 0-4 22 2 44 4 62 22-8 34-44 28-78-10 16-28 24-65 24s-55-8-65-24z" fill="#8d5a3c"/>`;
}

function hairFront(kind) {
  if (kind === "midnight") return `<path d="M54 68c8-22 84-22 92 2-10 8-24 12-46 12s-36-4-46-14z" fill="#2c2c52"/>`;
  if (kind === "twirls") return `<path d="M56 68c10-20 78-20 88 2-12 8-22 12-44 12s-32-4-44-14z" fill="#ff8abf"/>`;
  if (kind === "curls") return `<path d="M56 66c12-18 76-18 88 2-14 8-24 12-44 12s-30-4-44-14z" fill="#f6cf62"/>`;
  if (kind === "braid") return `<path d="M54 68c10-22 82-22 92 2-12 8-24 12-46 12s-34-4-46-14z" fill="#ef5b78"/><circle cx="62" cy="132" r="8" fill="#ef5b78"/><circle cx="70" cy="146" r="7" fill="#f27b90"/><circle cx="78" cy="158" r="6" fill="#ef5b78"/>`;
  if (kind === "bob") return `<path d="M52 70c8-22 88-22 96 2-8 8-22 12-48 12s-40-4-48-14z" fill="#ffd56a"/>`;
  return `<path d="M54 68c8-22 84-24 92 2-12 8-26 12-46 12S66 78 54 68z" fill="#a56b49"/>`;
}

function hatSVG(kind) {
  if (kind === "starlight") return `<path d="M100 8l28 62H72z" fill="#7c4dff" stroke="${INK}" stroke-width="3"/><ellipse cx="100" cy="72" rx="42" ry="10" fill="#6a3de0" stroke="${INK}" stroke-width="3"/><path d="M92 28l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffe66d"/>`;
  if (kind === "kitty") return `<path d="M58 78c0-28 18-42 42-42s42 14 42 42v8H58z" fill="#ff8fb8" stroke="${INK}" stroke-width="3"/><path d="M62 48l-16-22 24 8zM138 48l16-22-24 8z" fill="#ff8fb8" stroke="${INK}" stroke-width="3"/>`;
  if (kind === "galaxy") return `<path d="M100 6l30 66H70z" fill="#2d3e88" stroke="${INK}" stroke-width="3"/><ellipse cx="100" cy="74" rx="44" ry="10" fill="#24357a" stroke="${INK}" stroke-width="3"/>${[[88, 30], [108, 42], [96, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff"/>`).join("")}`;
  if (kind === "frog") return `<path d="M56 80c2-30 20-46 44-46s42 16 44 46v6H56z" fill="#67c45a" stroke="${INK}" stroke-width="3"/><circle cx="70" cy="42" r="12" fill="#8fe07a" stroke="${INK}" stroke-width="3"/><circle cx="130" cy="42" r="12" fill="#8fe07a" stroke="${INK}" stroke-width="3"/><circle cx="70" cy="42" r="5" fill="#223"/><circle cx="130" cy="42" r="5" fill="#223"/>`;
  if (kind === "red") return `<path d="M100 10l26 60H74z" fill="#ff4d5e" stroke="${INK}" stroke-width="3"/><ellipse cx="100" cy="72" rx="40" ry="10" fill="#e4374b" stroke="${INK}" stroke-width="3"/>`;
  if (kind === "cap") return `<path d="M62 70c6-28 70-32 84-4 2 8-18 16-46 16s-42-6-38-12z" fill="#3d7dff" stroke="${INK}" stroke-width="3"/><path d="M116 66c28 4 40 12 42 16H112z" fill="#2f63d6" stroke="${INK}" stroke-width="3"/>`;
  return "";
}

function outfitSVG(kind) {
  if (kind === "star") return `<path d="M78 118c-16 8-24 36-20 62h84c6-26-2-54-18-62-8 10-18 14-23 14s-15-4-23-14z" fill="#7a4de0" stroke="${INK}" stroke-width="3"/>${[[92, 136], [112, 150], [100, 164]].map(([x, y]) => `<path d="M${x} ${y}l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#ffe56a"/>`).join("")}`;
  if (kind === "knight") return `<path d="M80 120h40l8 58H72z" fill="#8ea4c8" stroke="${INK}" stroke-width="3"/><path d="M86 132h28v10H86z" fill="#f2c14b" stroke="${INK}" stroke-width="3"/><path d="M70 126l-14 20 16 6zM130 126l14 20-16 6z" fill="#6d84ad" stroke="${INK}" stroke-width="3"/>`;
  if (kind === "forest") return `<path d="M78 118c-14 10-20 40-16 62h76c6-22 0-52-16-62-8 12-20 16-22 16s-14-4-22-16z" fill="#3cae6a" stroke="${INK}" stroke-width="3"/><path d="M100 132c8 8 8 18 0 28-8-10-8-20 0-28z" fill="#d9f5c8"/>`;
  if (kind === "rainbow") return `<path d="M76 118c-16 8-22 40-18 62h84c6-22-2-54-18-62-8 10-16 14-24 14s-16-4-24-14z" fill="#fff" stroke="${INK}" stroke-width="3"/>${["#ff6b9a", "#ffb703", "#7bd86a", "#4dabf7", "#b388ff"].map((color, i) => `<path d="M${82 + i * 8} 128c-2 18-1 40 2 52h6c-2-16-2-36 0-52z" fill="${color}"/>`).join("")}`;
  if (kind === "pink") return `<path d="M76 120c-10 16-14 36-10 58h68c6-22-2-46-12-58-8 8-16 12-22 12s-14-4-24-12z" fill="#ff8fb8" stroke="${INK}" stroke-width="3"/><path d="M100 136c6 4 8 10 4 16-6-2-10-8-4-16z" fill="#fff"/>`;
  return `<path d="M60 132c-10 18-6 48 10 62h60c16-14 20-44 10-62-12 16-26 20-40 20s-28-4-40-20z" fill="#3d7dff" stroke="${INK}" stroke-width="3"/><path d="M84 128h32c2 18 2 32-2 46H86c-4-14-4-28-2-46z" fill="#9ec9ff" stroke="${INK}" stroke-width="3"/><path d="M92 150h16" stroke="#ffd45a" stroke-width="5" stroke-linecap="round"/>`;
}

function accessorySVG(kind) {
  if (kind === "scarf") return `<path d="M78 112c8 10 36 10 44 0l8 18-14 6-6-10-6 22-10-6 6-16-8 8-12-6z" fill="#ff6b9a" stroke="${INK}" stroke-width="3"/><path d="M90 124c10 4 20 4 28 0" stroke="#ffe66d" stroke-width="3" fill="none"/><path d="M92 132c8 3 16 3 24 0" stroke="#7bdff2" stroke-width="3" fill="none"/>`;
  if (kind === "crown") return `<path d="M62 62l10 16 14-18 14 18 14-18 14 18 10-16v16H62z" fill="#ffd45a" stroke="${INK}" stroke-width="3"/><circle cx="100" cy="70" r="4" fill="#ff6b9a"/>`;
  if (kind === "flower") return `<g transform="translate(138 78)"><circle r="8" fill="#ff6b9a"/><circle cx="10" cy="4" r="7" fill="#ff8fb8"/><circle cx="-8" cy="6" r="7" fill="#ffb3d1"/><circle cx="2" cy="12" r="7" fill="#ff8fb8"/><circle r="4" fill="#ffe66d"/></g>`;
  if (kind === "wand") return `<g transform="translate(150 120) rotate(20)"><rect x="-3" y="0" width="6" height="46" rx="3" fill="#e7c48a" stroke="${INK}" stroke-width="2"/><path d="M0 -16l4 10 10 2-8 6 3 10-9-6-9 6 3-10-8-6 10-2z" fill="#ffe56a" stroke="${INK}" stroke-width="2"/></g>`;
  if (kind === "glasses") return `<circle cx="78" cy="86" r="16" fill="none" stroke="#3d2a55" stroke-width="4"/><circle cx="122" cy="86" r="16" fill="none" stroke="#3d2a55" stroke-width="4"/><path d="M94 86h12" stroke="#3d2a55" stroke-width="4"/>`;
  if (kind === "bow") return `<path d="M78 58l-22-10 8 16-8 16 22-10 22 10-8-16 8-16z" fill="#ff6b9a" stroke="${INK}" stroke-width="3"/><circle cx="78" cy="64" r="5" fill="#ffe66d" stroke="${INK}" stroke-width="2"/>`;
  return "";
}

function petSVG(kind) {
  if (kind === "puppy") return `<g transform="translate(168 132)"><ellipse cx="28" cy="52" rx="26" ry="10" fill="rgba(90,56,116,.15)"/><path d="M10 28c-8 10-6 28 6 32h28c8-6 8-24 0-32-6 8-16 10-20 10s-10-2-14-10z" fill="#f4e2cf" stroke="${INK}" stroke-width="3"/><path d="M12 24l-8-14 16 6zM44 20l10-12-4 18z" fill="#d9a07a" stroke="${INK}" stroke-width="3"/><circle cx="20" cy="34" r="3" fill="#223"/><circle cx="34" cy="34" r="3" fill="#223"/><path d="M24 40c3 3 8 3 11 0" stroke="#223" stroke-width="2" fill="none"/><circle cx="40" cy="46" r="6" fill="#ffd45a" stroke="${INK}" stroke-width="2"/></g>`;
  if (kind === "kitty") return `<g transform="translate(172 136)"><ellipse cx="24" cy="50" rx="24" ry="9" fill="rgba(90,56,116,.15)"/><path d="M8 30c-4 16 2 28 14 28h16c10-2 14-16 8-28-6 6-12 8-16 8s-12-2-22-8z" fill="#ffd2a8" stroke="${INK}" stroke-width="3"/><path d="M12 24l-6-12 12 6zM40 22l8-12-2 16z" fill="#ffd2a8" stroke="${INK}" stroke-width="3"/><circle cx="18" cy="34" r="2.5" fill="#223"/><circle cx="32" cy="34" r="2.5" fill="#223"/><path d="M22 40h6" stroke="#ff8fb8" stroke-width="2"/></g>`;
  if (kind === "dragon") return `<g transform="translate(168 128)"><ellipse cx="30" cy="58" rx="24" ry="8" fill="rgba(90,56,116,.15)"/><path d="M12 36c-8 8-6 24 8 26h24c12-2 16-16 8-26-8 6-16 8-20 8s-12-2-20-8z" fill="#8ee0a2" stroke="${INK}" stroke-width="3"/><path d="M16 28l-4-12 10 8zM40 26l8-10-2 14z" fill="#8ee0a2" stroke="${INK}" stroke-width="3"/><circle cx="22" cy="38" r="3" fill="#223"/><circle cx="36" cy="38" r="3" fill="#223"/><path d="M8 24c10-16 2-20-2-8" fill="#c8f7d4" stroke="${INK}" stroke-width="3"/></g>`;
  if (kind === "bird") return `<g transform="translate(176 118)"><ellipse cx="24" cy="36" rx="16" ry="12" fill="#67c7ff" stroke="${INK}" stroke-width="3"/><circle cx="30" cy="20" r="9" fill="#8ad4ff" stroke="${INK}" stroke-width="3"/><circle cx="33" cy="18" r="2" fill="#223"/><path d="M36 22l10 2-10 3z" fill="#ffb703" stroke="${INK}" stroke-width="2"/><path d="M12 34c-12 2-12 12-2 10z" fill="#4dabf7" stroke="${INK}" stroke-width="2"/></g>`;
  return "";
}

function sceneSVG(kind, wide) {
  const w = wide ? 260 : 200;
  if (kind === "castle") return `<rect width="${w}" height="230" rx="28" fill="#c7e7ff"/><path d="M0 150h${w}v80H0z" fill="#b7e38a"/><path d="M18 150v-28h14v28h10v-40h14v40h16v-28h14v28h20v-46h16v46h14v-30h14v30h18v-24h14v24v0" fill="#c9b6f2" stroke="${INK}" stroke-width="2"/>`;
  if (kind === "forest") return `<rect width="${w}" height="230" rx="28" fill="#d9f6ff"/><circle cx="40" cy="120" r="28" fill="#7dce6a"/><circle cx="70" cy="108" r="24" fill="#67c45a"/><rect x="58" y="120" width="10" height="30" fill="#c48a5a"/><circle cx="${w - 50}" cy="112" r="30" fill="#8ed36a"/><rect x="${w - 58}" y="124" width="12" height="28" fill="#b97a49"/><ellipse cx="${w / 2}" cy="168" rx="70" ry="16" fill="#ef8bb5"/>`;
  if (kind === "night") return `<rect width="${w}" height="230" rx="28" fill="#2a2158"/>${[[30, 40], [80, 24], [140, 48], [180, 30], [210, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join("")}<circle cx="${w - 36}" cy="36" r="16" fill="#ffe9a8"/><path d="M0 160h${w}v70H0z" fill="#3c6b4e"/>`;
  if (kind === "beach") return `<rect width="${w}" height="230" rx="28" fill="#b7e6ff"/><path d="M0 150c40-20 80 10 120-8s80-10 ${w} 8v80H0z" fill="#ffe29a"/><path d="M0 168c30 10 50-8 90 0s70 12 ${w} 0v62H0z" fill="#7fd0f5"/>`;
  return `<rect width="${w}" height="230" rx="28" fill="#d7f3ff"/><path d="M0 156c30-24 70-10 100-28s70-8 ${w} 16v86H0z" fill="#9be07a"/><circle cx="36" cy="150" r="10" fill="#ff8fb8"/><circle cx="${w - 40}" cy="146" r="12" fill="#c9a6ff"/><circle cx="${w / 2}" cy="168" r="8" fill="#ffe66d"/>`;
}

function face(skinId) {
  return `<ellipse cx="78" cy="96" rx="9" ry="5.5" fill="#ff8fb4" opacity=".72"/>
    <ellipse cx="124" cy="96" rx="9" ry="5.5" fill="#ff8fb4" opacity=".72"/>
    <ellipse cx="80" cy="80" rx="16" ry="18" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
    <ellipse cx="122" cy="80" rx="16" ry="18" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
    <ellipse cx="82" cy="82" rx="9" ry="11" fill="#5b3d9a"/>
    <ellipse cx="124" cy="82" rx="9" ry="11" fill="#5b3d9a"/>
    <ellipse cx="83" cy="84" rx="5.2" ry="6.4" fill="#1c1030"/>
    <ellipse cx="125" cy="84" rx="5.2" ry="6.4" fill="#1c1030"/>
    <circle cx="77" cy="74" r="3.4" fill="#fff"/>
    <circle cx="119" cy="74" r="3.4" fill="#fff"/>
    <circle cx="87" cy="86" r="1.7" fill="#fff"/>
    <circle cx="129" cy="86" r="1.7" fill="#fff"/>
    <path d="M66 70c7-8 18-9 24-3" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M112 67c7-6 18-4 24 4" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M90 106c6 7 16 7 22 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M96 106c3 3 8 3 10 0" fill="#ff8aa8"/>`;
}

const BACKGROUNDS = { meadow: "kingdom.jpg", castle: "kingdom.jpg", forest: "forest.jpg", night: "kingdom.jpg", beach: "forest.jpg" };

function resolveWear(base, item) {
  return { ...item, ...(item[base] || {}) };
}

function wearBox(base, item) {
  const spec = resolveWear(base, item);
  const box = BODY[base][spec.anchor];
  const ratio = CHAR[base].w / CHAR[base].h;
  const itemW = spec.scale * box.w;
  const itemH = itemW * spec.aspect * ratio;
  const left = box.x + spec.x * box.w - spec.seatX * itemW;
  const top = box.y + spec.y * box.h - spec.seatY * itemH;
  return { left, top, itemW, z: spec.z, clip: spec.clip || "" };
}

function hairMask(base) {
  const face = BODY[base].face;
  const neck = BODY[base].neck;
  const neckline = BODY[base].neckline * 100;
  const cx = (face.x + face.w / 2) * 100;
  const cy = (face.y + face.h * 0.58) * 100;
  const rx = face.w * 120;
  const ry = face.h * 110;
  const ny = (face.y + face.h * 0.7) * 100;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><rect x="0" y="${neckline}" width="100" height="${100 - neckline}" fill="#fff"/><rect x="${neck.x * 100}" y="${ny}" width="${neck.w * 100}" height="${Math.max(0, neckline - ny)}" fill="#fff"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/></svg>`;
  return `url('data:image/svg+xml,${encodeURIComponent(svg)}')`;
}

export function chibiSVG(avatar = DEFAULT_AVATAR, size = 160, opts = {}) {
  const base = avatar.base === "boy" ? "boy" : "girl";
  const worn = ITEMS.filter((item) => WEAR_BY_ID[item.id] && avatar[item.slot] === item.key).map((item) => WEAR_BY_ID[item.id]);
  const hideHair = worn.some((item) => item.hideHair);
  const layers = worn.flatMap((item) => {
    const pieces = [item];
    if (item.clasp) pieces.push({ ...item, ...item.clasp, clasp: null });
    return pieces.map((piece) => {
      const box = wearBox(base, piece);
      const clip = box.clip ? `clip-path:${box.clip};` : "";
      const style = `left:${(box.left * 100).toFixed(2)}%;top:${(box.top * 100).toFixed(2)}%;width:${(box.itemW * 100).toFixed(2)}%;${clip}z-index:${box.z}`;
      return `<img class="toon-layer" src="${spriteURL(`${item.id}.png`)}" alt="" style="${style}">`;
    });
  }).join("");
  const mask = hideHair ? hairMask(base) : "";
  const maskStyle = mask ? ` style="-webkit-mask-image:${mask};mask-image:${mask}"` : "";
  const figure = `<span class="toon toon-${base}" style="width:${size}px"><img class="toon-base${hideHair ? " hide-hair" : ""}" src="${spriteURL(`chibi-${base}.png`)}" alt=""${maskStyle}>${layers}</span>`;
  if (!opts.scene) return figure;
  const bg = spriteURL(BACKGROUNDS[avatar.background] || "kingdom.jpg");
  return `<span class="toon-scene" style="background-image:url('${bg}')">${figure}</span>`;
}
