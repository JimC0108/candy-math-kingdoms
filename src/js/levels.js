export const WORLDS = [
  {
    id: 1,
    name: "Sugarnova",
    title: "Planet 1: Sugarnova",
    term: 1,
    tagline: "Term 1 · the candy planet",
    art: "planet-1-sugarnova.jpg",
    unlockStars: 0,
  },
  {
    id: 2,
    name: "Fructara",
    title: "Planet 2: Fructara",
    term: 2,
    tagline: "Term 2 · the fruit-forest planet",
    art: "planet-2-fructara.jpg",
    unlockStars: 8,
  },
  {
    id: 3,
    name: "Crystallis",
    title: "Planet 3: Crystallis",
    term: 3,
    tagline: "Term 3 · coming soon",
    art: "planet-3-crystallis.jpg",
    locked: true,
  },
];

function score(target, moves) {
  return { type: "score", target, label: `Score ${target.toLocaleString("en-US")}` , moves };
}

function clear(candy, target, moves) {
  return { type: "clear", candy, target, label: `Clear ${target} ${candyName(candy)}`, moves };
}

export function candyName(type) {
  return ["hearts", "suns", "blue stars", "clovers", "grapes", "drops"][type];
}

export const CANDY_LABEL = ["Heart", "Sun", "Blue star", "Clover", "Grape", "Drop"];

const NK = [
  ["nk-1", "Angles", "Spot acute, right, and obtuse angles.", ["angles"], ["easy"], 22, 700],
  ["nk-2", "Triangles", "Name triangles by their sides and angles.", ["triangles"], ["easy", "medium"], 22, 1000],
  ["nk-3", "Quadrilaterals", "Tell squares, rectangles, and other quads apart.", ["quads"], ["easy", "medium"], 20, 1200],
  ["nk-4", "Perimeter", "Walk all the way around each shape.", ["perimeter"], ["easy", "medium"], 20, 1400],
  ["nk-5", "Big Numbers", "Read big numbers and place value.", ["words", "place"], ["easy", "medium"], 20, 1600],
  ["nk-6", "Compare & Round", "Compare and round huge numbers.", ["compare", "round"], ["medium"], 20, 1800],
  ["nk-7", "Add & Subtract", "Add and subtract up to a million.", ["addition", "subtraction"], ["medium"], 20, 2000],
  ["nk-8", "Multiply", "Multiply, then estimate to check.", ["multiplication", "estimate"], ["medium", "hard"], 18, 2100],
  ["nk-9", "Divide", "Divide bigger numbers.", ["division"], ["medium", "hard"], 20, 2000],
  ["nk-10", "Word Problems", "Multi-step stories from the whole planet.", ["word-problems", "addition", "multiplication", "division"], ["medium", "hard"], 22, 2300],
];

const FF = [
  ["ff-1", "MDAS", "Multiply and divide before you add or subtract.", ["mdas", "sentences"], ["easy", "medium"], 22, 900],
  ["ff-2", "Measures", "Convert length, mass, and capacity.", ["convert"], ["easy", "medium"], 20, 1200],
  ["ff-3", "Time", "Change time units and find elapsed time.", ["time"], ["easy", "medium"], 20, 1400],
  ["ff-4", "Fraction Basics", "Proper, improper, mixed, and the number line.", ["frac-types", "mixed", "numline"], ["easy", "medium"], 20, 1600],
  ["ff-5", "Like Fractions", "Add and subtract fractions with the same denominator.", ["similar"], ["easy", "medium", "hard"], 18, 1800],
  ["ff-6", "Unlike Fractions", "Compare and order unlike fractions.", ["dissimilar"], ["medium", "hard"], 18, 1900],
  ["ff-7", "Equivalents", "Find equivalent fractions and simplest form.", ["equivalent"], ["easy", "medium"], 18, 2000],
  ["ff-8", "Factors & Multiples", "Factors and multiples up to 100.", ["factors", "multiples"], ["easy", "medium"], 18, 2100],
  ["ff-9", "Forest Mix", "A little of everything on Fructara.", ["mdas", "convert", "similar", "equivalent"], ["medium"], 20, 2100],
  ["ff-10", "Fructara Trial", "The hardest questions on Fructara.", ["mdas", "time", "similar", "dissimilar", "factors"], ["hard", "medium"], 22, 2300],
];

function pack(world, rows) {
  return rows.map((row, index) => {
    const [id, name, blurb, skills, difficulties, moves, target] = row;
    const goal = index === 3 && world === 1 ? clear(3, 12, moves) : index === 4 && world === 2 ? clear(0, 14, moves) : score(target, moves);
    return {
      id,
      world,
      n: index + 1,
      name,
      blurb,
      skills,
      difficulties,
      moves: goal.moves,
      goal: { type: goal.type, target: goal.target, candy: goal.candy, label: goal.label },
    };
  });
}

export const LEVELS = [...pack(1, NK), ...pack(2, FF)];

export function levelsIn(world) {
  return LEVELS.filter((level) => level.world === world);
}

export function worldById(id) {
  return WORLDS.find((world) => world.id === id);
}

export function starsFor(level, state) {
  if (state.status !== "won") return 0;
  const ratio = state.movesLeft / level.moves;
  if (ratio >= 0.34) return 3;
  if (ratio >= 0.15) return 2;
  return 1;
}
