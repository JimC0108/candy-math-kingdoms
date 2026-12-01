import { QUESTIONS, SKILLS, questionsFor } from "../src/js/questions.js";
import { LEVELS, levelsInKingdom, starsFor } from "../src/js/levels.js";
import {
  createState, groupsOf, specialFromGroups, trySwap, sparkleStep, icingLeft,
  SPECIAL_RIBBON_H, SPECIAL_RIBBON_V, SPECIAL_FIZZ, SPECIAL_BURST,
  isSpecialKind, comboName, normalizeSpecial, hint, cloneState,
} from "../src/js/match3.js";
import { ITEMS, TABS, chibiSVG, defaultHairStyle, mapHairStyle, isCustomHair, DEFAULT_AVATAR, wearField } from "../src/js/chibi.js";
import { createProfile, migrateProfile, applyItem, buyItem } from "../src/js/storage.js";
import fs from "node:fs";
import path from "node:path";

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${name}: ${error.message}`);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || "assertion failed");
}

function cell(id, type, extra = {}) {
  return { id, type, special: null, hole: false, icing: 0, treat: false, ...extra };
}

function boardFrom(rows) {
  return {
    rows: rows.length,
    cols: rows[0].length,
    mask: null,
    grid: rows,
    score: 0,
    bonus: 0,
    movesLeft: 20,
    goal: { type: "score", target: 99999, candy: 0, have: 0 },
    status: "playing",
    nextId: 1000,
    sparkleDone: false,
    rng: { next() { return 0.3; }, int(n) { return 0; }, clone() { return this; }, s: 1 },
  };
}

test("specialFromGroups makes Ribbon, Fizz, and Rainbow Burst", () => {
  const ribbon = specialFromGroups([{ dir: "h", cells: [cell(1, 0), cell(2, 0), cell(3, 0), cell(4, 0)] }], 3);
  assert(ribbon && ribbon.kind === SPECIAL_RIBBON_H, `ribbon ${ribbon?.kind}`);
  const vertical = specialFromGroups([{ dir: "v", cells: [cell(1, 1), cell(2, 1), cell(3, 1), cell(4, 1)] }], 1);
  assert(vertical && vertical.kind === SPECIAL_RIBBON_V, `v ribbon ${vertical?.kind}`);
  const burst = specialFromGroups([{ dir: "h", cells: [cell(1, 2), cell(2, 2), cell(3, 2), cell(4, 2), cell(5, 2)] }], 3);
  assert(burst && burst.kind === SPECIAL_BURST, `burst ${burst?.kind}`);
  const fizz = specialFromGroups([
    { dir: "h", cells: [cell(5, 3), cell(6, 3), cell(7, 3)] },
    { dir: "v", cells: [cell(7, 3), cell(8, 3), cell(9, 3)] },
  ], 7);
  assert(fizz && fizz.kind === SPECIAL_FIZZ, `fizz ${fizz?.kind}`);
});

test("Ribbon plus Fizz combo has a name and Burst+Burst clears", () => {
  assert(comboName("ribbon-h", "fizz") === "Ribbon Fizz", comboName("ribbon-h", "fizz"));
  assert(comboName("burst", "burst") === "Double Rainbow Burst", comboName("burst", "burst"));
  const grid = Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => cell(r * 5 + c + 1, (r + c) % 6)));
  grid[2][2].special = SPECIAL_BURST;
  grid[2][3].special = SPECIAL_BURST;
  const state = boardFrom(grid);
  const result = trySwap(state, 2, 2, 2, 3);
  assert(result.ok, "double burst should swap");
  const leftover = result.state.grid.flat().filter((item) => !item.hole).length;
  // After a full clear, new candies fall in, so the board is full again, but a phase should have cleared everyone.
  const first = result.phases[0];
  assert(first && first.clearIds.length >= 20, `cleared ${first?.clearIds.length}`);
});

test("createState honors size, holes, and icing goals", () => {
  const level = {
    rows: 7, cols: 7, moves: 10,
    mask: ["##...##", "#.....#", ".......", ".......", ".......", "#.....#", "##...##"],
    icing: "light",
    goal: { type: "icing", target: 8 },
  };
  const state = createState(level, 42);
  assert(state.rows === 7 && state.cols === 7, "7x7");
  const holes = state.grid.flat().filter((cell) => cell.hole).length;
  assert(holes >= 8, `holes ${holes}`);
  assert(state.grid[0][0].hole && !state.grid[3][3].hole, "corners are holes");
  assert(icingLeft(state) > 0, "icing was placed");
  assert(state.goal.type === "icing" && state.goal.target === icingLeft(state), "target matches layers");
  assert(hint(state), "starting board has a move");
});

test("matching a candy on icing peels a layer and keeps leftover icing on the slot", () => {
  const grid = Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => cell(r * 5 + c + 1, 5)));
  // make a horizontal match on row 2 by setting types, with icing 2 on the middle
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) grid[r][c].type = (r + c) % 4;
  grid[2][1].type = 0;
  grid[2][2].type = 0;
  grid[2][2].icing = 2;
  grid[2][3].type = 1;
  grid[2][4].type = 0;
  const state = boardFrom(grid);
  const result = trySwap(state, 2, 3, 2, 4);
  assert(result.ok, result.reason);
  const slot = result.state.grid[2][2];
  assert(slot.icing === 1, `leftover icing ${slot.icing}`);
});

test("Sparkle Finish spends leftover moves then wins", () => {
  const level = LEVELS.find((item) => item.id === "k-angles-1");
  const state = createState(level, 7);
  state.goal.have = state.goal.target;
  state.movesLeft = 3;
  state.status = "playing";
  const mid = trySwap(cloneState(state), 0, 0, 0, 1);
  // Force sparkle from a reached goal via a dummy finish by setting score/icing and zeroing through sparkleStep
  state.status = "sparkle";
  state.goalMoves = 3;
  let current = state;
  let steps = 0;
  while (current.status === "sparkle" && steps++ < 10) {
    current = sparkleStep(current).state;
  }
  assert(current.status === "won", `status ${current.status}`);
  assert(steps >= 1, "at least one sparkle step");
  assert(starsFor(level, current) >= 1, "stars still awarded from goalMoves");
});

test("every kingdom uses at least two goal types", () => {
  for (const kingdom of new Set(LEVELS.map((level) => level.kingdom))) {
    const types = new Set(levelsInKingdom(kingdom).map((level) => level.goal.type));
    assert(types.size >= 2, `${kingdom} types ${[...types]}`);
  }
});

test("hair and a gendered outfit equip on girl and boy without a missing layer", () => {
  const girl = { ...DEFAULT_AVATAR, base: "girl", hairStyle: "pigtails", hairColor: "pink", outfit: "plaid-picnic" };
  const boy = { ...DEFAULT_AVATAR, base: "boy", hairStyle: "pigtails", hairColor: "pink", outfit: "plaid-picnic" };
  boy.hairStyle = mapHairStyle(boy.hairStyle, "boy");
  assert(boy.hairStyle === "short", "girl-only style maps to boy default");
  const g = chibiSVG(girl, 80);
  const b = chibiSVG({ ...boy, hairStyle: "short", hairColor: "mint", outfit: "cloud-hoodie" }, 80);
  assert(g.includes("girl_hairstyle_pigtails.webp"), g.slice(0, 200));
  assert(g.includes("girl_body_outfit-plaid-picnic.webp"), "girl plaid body");
  assert(g.includes("girl_head_base.webp"), "split head for custom hair");
  assert(b.includes("boy_hairstyle_short.webp"), "boy hair");
  assert(b.includes("boy_body_outfit-cloud-hoodie.webp"), "boy shared hoodie body");
  assert(b.includes("boy_head_base.webp"), "boy split head");
  assert(!g.includes("boy_body_outfit-plaid-picnic.webp"));
  const mapped = chibiSVG({ ...DEFAULT_AVATAR, base: "boy", outfit: "rose" }, 80);
  assert(mapped.includes("boy_body_outfit-cloud-hoodie.webp"), "girl-only outfit falls back on boy");
  assert(isCustomHair(girl), "pink pigtails are custom");
  assert(!isCustomHair({ ...DEFAULT_AVATAR, base: "girl" }), "default girl is not custom");
});

test("migrateProfile keeps owned clothes and fills hair defaults", () => {
  const profile = createProfile("Nia", "1234", "boy");
  assert(profile.avatar.hairStyle === "short", profile.avatar.hairStyle);
  profile.owned.push("outfit-pink", "hat-cap", "shoes-boots", "acc-pip-pack");
  profile.avatar.outfit = "pink";
  profile.avatar.hat = "cap";
  profile.avatar.shoes = "boots";
  profile.avatar.back = "pip-pack";
  const raw = JSON.parse(JSON.stringify(profile));
  delete raw.avatar.hairStyle;
  migrateProfile(raw);
  assert(raw.owned.includes("outfit-rose") || raw.owned.includes("outfit-cloud-hoodie"), "pink maps to a new outfit");
  assert(!raw.owned.includes("outfit-pink"), "old pink id dropped");
  assert(raw.owned.includes("hat-newsboy"), "cap maps to newsboy");
  assert(raw.owned.includes("shoes-hikers"), "boots map to hikers");
  assert(!raw.owned.includes("acc-pip-pack"), "pip pack dropped from closet");
  assert(raw.avatar.outfit === "cloud-hoodie", "boy does not keep girl-only rose");
  assert(raw.avatar.hat === "newsboy", "cap remapped");
  assert(raw.avatar.shoes === "hikers", "boots remapped");
  assert(raw.avatar.back === "none", "pip pack unequips");
  assert(raw.avatar.hairStyle === "short", "boy default hair");
  assert(raw.owned.includes("color-brown"), "default hair color owned");
});

test("acc-none clears the new accessory slots", () => {
  const profile = createProfile("Aya", "1234");
  profile.avatar.back = "pip-pack";
  profile.avatar.waist = "chain-belt";
  applyItem(profile, ITEMS.find((item) => item.id === "acc-none"));
  assert(profile.avatar.back === "none" && profile.avatar.waist === "none");
});

test("Hair tab exists and candy colors need 12 stars", () => {
  assert(TABS.some((tab) => tab.id === "hairstyle"));
  const pink = ITEMS.find((item) => item.id === "color-pink");
  assert(pink.needStars === 12 && pink.price === 80);
  const profile = createProfile("Bo", "1234");
  profile.gems = 200;
  const result = buyItem(profile, pink);
  assert(!result.ok && result.reason === "stars", JSON.stringify(result));
});


test("new accessory layers exist for girl and boy, and old accessories migrate", () => {
  const accessories = ITEMS.filter((item) => item.slot === "accessory" && item.painted && !item.retired);
  const ids = accessories.map((item) => item.id);
  const expectIds = [
    "acc-star-glasses", "acc-heart-glasses", "acc-bow-tie", "acc-sailor-tie",
    "acc-choker", "acc-pendant", "acc-chain-belt",
    "acc-lollipop", "acc-wand", "acc-mini-bow", "acc-clip",
    "acc-headband", "acc-muffs", "acc-wristband", "acc-explorer-badge",
  ];
  for (const id of expectIds) assert(ids.includes(id), `missing ${id}`);
  const wand = ITEMS.find((item) => item.id === "acc-wand");
  assert(wand.name === "Sparkle Wand", wand.name);
  for (const id of ["acc-scarf", "acc-crown", "acc-flower", "acc-glasses", "acc-bow", "acc-pip-pack"]) {
    const item = ITEMS.find((entry) => entry.id === id);
    assert(item && item.retired, `${id} should be retired`);
    assert(!ids.includes(id), `${id} still in shop list`);
  }
  const outfits = ITEMS.filter((item) => item.slot === "outfit" && !item.retired).map((item) => item.id);
  for (const id of ["outfit-explorer", "outfit-cloud-hoodie", "outfit-plaid-picnic", "outfit-stripe-denim", "outfit-overalls", "outfit-frog-garden", "outfit-rose", "outfit-checker", "outfit-sailor", "outfit-midnight"]) {
    assert(outfits.includes(id), `missing outfit ${id}`);
  }
  for (const id of ["outfit-star", "outfit-knight", "outfit-forest", "outfit-rainbow", "outfit-pink"]) {
    const item = ITEMS.find((entry) => entry.id === id);
    assert(item && item.retired, `${id} should be retired`);
  }
  const shoes = ITEMS.filter((item) => item.slot === "shoes" && !item.retired).map((item) => item.id);
  for (const id of ["shoes-sneakers", "shoes-velcro", "shoes-bow", "shoes-hikers", "shoes-star-slipper", "shoes-clogs", "shoes-heart-slipper", "shoes-rainbow-velcro"]) {
    assert(shoes.includes(id), `missing shoes ${id}`);
  }
  const hats = ITEMS.filter((item) => item.slot === "hat" && !item.retired).map((item) => item.id);
  for (const id of ["hat-none", "hat-bunny", "hat-panda", "hat-fox", "hat-tiger", "hat-owl", "hat-pompom", "hat-trapper", "hat-newsboy", "hat-snowflake"]) {
    assert(hats.includes(id), `missing hat ${id}`);
  }
  const layers = fs.readdirSync(path.join("src", "art", "layers"));
  for (const item of accessories) {
    const slot = item.wear === "body-pin" ? "body" : item.wear;
    for (const base of ["girl", "boy"]) {
      const file = `${base}_${slot}_${item.id}.webp`;
      assert(layers.includes(file), `missing layer ${file}`);
    }
  }
  const raw = {
    name: "Mia",
    pin: "1234",
    avatar: { base: "girl", accessory: "bow", hat: "none", outfit: "explorer" },
    owned: ["acc-bow", "acc-scarf", "acc-wand", "acc-glasses", "acc-crown"],
    gems: 10,
    levels: {},
    skills: {},
    stats: {},
  };
  migrateProfile(raw);
  assert(raw.avatar.hair === "mini-bow", `hair=${raw.avatar.hair}`);
  assert(raw.avatar.neck === "none", `neck=${raw.avatar.neck}`);
  assert(raw.avatar.face === "none", `face=${raw.avatar.face}`);
  assert(raw.owned.includes("acc-mini-bow"), "bow maps to mini-bow in owned");
  assert(!raw.owned.includes("acc-bow"), "old bow id dropped");
  assert(!raw.owned.includes("acc-scarf"), "retired scarf dropped");
  assert(!raw.owned.includes("acc-glasses"), "retired glasses dropped");
  assert(raw.owned.includes("acc-wand"), "wand kept");
  const split = {
    name: "Leo",
    pin: "2222",
    avatar: { base: "boy", neck: "scarf", face: "glasses", hair: "crown", hand: "wand", outfit: "explorer" },
    owned: ["acc-scarf", "acc-glasses", "acc-crown", "acc-wand"],
    gems: 10,
    levels: {},
    skills: {},
    stats: {},
  };
  migrateProfile(split);
  assert(split.avatar.neck === "none" && split.avatar.face === "none" && split.avatar.hair === "none");
  assert(split.avatar.hand === "wand");
  const svg = chibiSVG({ ...DEFAULT_AVATAR, face: "star-glasses", back: "pip-pack" }, 120);
  assert(svg.includes("girl_face_acc-star-glasses.webp"), svg);
  assert(!svg.includes("girl_back_acc-pip-pack.webp"), "hidden pip pack must not render");
  assert(!svg.includes("girl_straps_acc-pip-pack.webp"), "hidden pip straps must not render");
});

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
