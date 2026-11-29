export const WORLDS = [
  {
    id: 1,
    name: "Number Kingdom",
    title: "World 1: Number Kingdom",
    term: 1,
    tagline: "Angles, shapes, and giant numbers",
    unlockStars: 0,
  },
  {
    id: 2,
    name: "Fraction Forest",
    title: "World 2: Fraction Forest",
    term: 2,
    tagline: "MDAS, measures, and fractions",
    unlockStars: 8,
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
  ["nk-1", "Angle Garden", "Spot acute, right, and obtuse angles.", ["angles"], ["easy"], 22, 700],
  ["nk-2", "Triangle Trail", "Name triangles by their sides and angles.", ["triangles"], ["easy", "medium"], 22, 1000],
  ["nk-3", "Quad Castle", "Tell squares, rectangles, and other quads apart.", ["quads"], ["easy", "medium"], 20, 1200],
  ["nk-4", "Perimeter Park", "Walk all the way around each shape.", ["perimeter"], ["easy", "medium"], 20, 1400],
  ["nk-5", "Digit Palace", "Read big numbers and place value.", ["words", "place"], ["easy", "medium"], 20, 1600],
  ["nk-6", "Compare River", "Compare and round huge numbers.", ["compare", "round"], ["medium"], 20, 1800],
  ["nk-7", "Sum Bridge", "Add and subtract up to a million.", ["addition", "subtraction"], ["medium"], 20, 2000],
  ["nk-8", "Times Market", "Multiply, then estimate to check.", ["multiplication", "estimate"], ["medium", "hard"], 18, 2100],
  ["nk-9", "Share Harbor", "Divide bigger numbers.", ["division"], ["medium", "hard"], 20, 2000],
  ["nk-10", "Kingdom Quest", "Multi-step stories from the whole kingdom.", ["word-problems", "addition", "multiplication", "division"], ["medium", "hard"], 22, 2300],
];

const FF = [
  ["ff-1", "MDAS Meadow", "Multiply and divide before you add or subtract.", ["mdas", "sentences"], ["easy", "medium"], 22, 900],
  ["ff-2", "Measure Mill", "Convert length, mass, and capacity.", ["convert"], ["easy", "medium"], 20, 1200],
  ["ff-3", "Clock Canopy", "Change time units and find elapsed time.", ["time"], ["easy", "medium"], 20, 1400],
  ["ff-4", "Fraction Clearing", "Proper, improper, mixed, and the number line.", ["frac-types", "mixed", "numline"], ["easy", "medium"], 20, 1600],
  ["ff-5", "Similar Brook", "Add and subtract fractions with the same denominator.", ["similar"], ["easy", "medium", "hard"], 18, 1800],
  ["ff-6", "Different Den", "Compare and order unlike fractions.", ["dissimilar"], ["medium", "hard"], 18, 1900],
  ["ff-7", "Twin Trees", "Find equivalent fractions and simplest form.", ["equivalent"], ["easy", "medium"], 18, 2000],
  ["ff-8", "Factor Fort", "Factors and multiples up to 100.", ["factors", "multiples"], ["easy", "medium"], 18, 2100],
  ["ff-9", "Forest Mix", "A little of everything in the forest.", ["mdas", "convert", "similar", "equivalent"], ["medium"], 20, 2100],
  ["ff-10", "Champion Grove", "The hardest questions in Fraction Forest.", ["mdas", "time", "similar", "dissimilar", "factors"], ["hard", "medium"], 22, 2300],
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
