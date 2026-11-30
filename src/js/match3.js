export const ROWS = 9;
export const COLS = 9;
export const CANDY_TYPES = 6;

export const SPECIAL_RIBBON_H = "ribbon-h";
export const SPECIAL_RIBBON_V = "ribbon-v";
export const SPECIAL_FIZZ = "fizz";
export const SPECIAL_BURST = "burst";

const SPECIAL_ALIASES = {
  h: SPECIAL_RIBBON_H,
  v: SPECIAL_RIBBON_V,
  bomb: SPECIAL_FIZZ,
  color: SPECIAL_BURST,
};

export function normalizeSpecial(kind) {
  if (!kind) return null;
  return SPECIAL_ALIASES[kind] || kind;
}

export function isRibbon(kind) {
  const value = normalizeSpecial(kind);
  return value === SPECIAL_RIBBON_H || value === SPECIAL_RIBBON_V;
}

export function isFizz(kind) {
  return normalizeSpecial(kind) === SPECIAL_FIZZ;
}

export function isBurst(kind) {
  return normalizeSpecial(kind) === SPECIAL_BURST;
}

export function isSpecialKind(kind) {
  return Boolean(normalizeSpecial(kind));
}

export function Rng(seed) {
  this.s = (seed >>> 0) || 123456789;
}

Rng.prototype.next = function next() {
  this.s = (Math.imul(this.s, 1664525) + 1013904223) >>> 0;
  return this.s / 4294967296;
};

Rng.prototype.int = function int(n) {
  return Math.floor(this.next() * n);
};

Rng.prototype.clone = function clone() {
  const copy = new Rng(1);
  copy.s = this.s;
  return copy;
};

function cloneCell(cell) {
  return { ...cell };
}

function cloneGrid(grid) {
  return grid.map((row) => row.map((cell) => cloneCell(cell)));
}

export function cloneState(state) {
  return {
    rows: state.rows,
    cols: state.cols,
    mask: state.mask,
    grid: cloneGrid(state.grid),
    score: state.score,
    bonus: state.bonus,
    movesLeft: state.movesLeft,
    goal: { ...state.goal },
    status: state.status,
    nextId: state.nextId,
    sparkleDone: state.sparkleDone,
    goalMoves: state.goalMoves,
    rng: state.rng.clone(),
  };
}

export function isHoleAt(mask, r, c) {
  if (!mask || !mask[r]) return false;
  return mask[r][c] === "#";
}

export function isPlayable(state, r, c) {
  if (r < 0 || c < 0 || r >= state.rows || c >= state.cols) return false;
  const cell = state.grid[r]?.[c];
  if (!cell) return false;
  return !cell.hole;
}

function findPos(grid, id) {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c].id === id) return { r, c };
    }
  }
  return null;
}

function sameType(cell, type) {
  return Boolean(cell && !cell.hole && !cell.treat && cell.type === type && type != null);
}

function avoids(grid, r, c, type) {
  const left = c >= 2 && sameType(grid[r][c - 1], type) && sameType(grid[r][c - 2], type);
  const up = r >= 2 && sameType(grid[r - 1]?.[c], type) && sameType(grid[r - 2]?.[c], type);
  const down = r + 2 < grid.length && sameType(grid[r + 1]?.[c], type) && sameType(grid[r + 2]?.[c], type);
  return !left && !up && !down;
}

export function emptyHole(state, r, c) {
  return { id: state.nextId++, type: null, special: null, hole: true, icing: 0, treat: false };
}

export function makeCell(state, r, c, extras = {}) {
  if (isHoleAt(state.mask, r, c)) return emptyHole(state, r, c);
  let type = state.rng.int(CANDY_TYPES);
  for (let attempt = 0; attempt < 8; attempt++) {
    if (avoids(state.grid, r, c, type)) break;
    type = state.rng.int(CANDY_TYPES);
  }
  return {
    id: state.nextId++,
    type,
    special: null,
    hole: false,
    icing: 0,
    treat: false,
    ...extras,
  };
}

export function groupsOf(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const groups = [];
  for (let r = 0; r < rows; r++) {
    let run = [];
    for (let c = 0; c <= cols; c++) {
      const cell = c < cols ? grid[r][c] : null;
      const playable = cell && !cell.hole && !cell.treat && cell.type != null;
      if (playable && run.length && cell.type === run[0].type) run.push(cell);
      else {
        if (run.length >= 3) groups.push({ dir: "h", cells: run });
        run = playable ? [cell] : [];
      }
    }
  }
  for (let c = 0; c < cols; c++) {
    let run = [];
    for (let r = 0; r <= rows; r++) {
      const cell = r < rows ? grid[r][c] : null;
      const playable = cell && !cell.hole && !cell.treat && cell.type != null;
      if (playable && run.length && cell.type === run[0].type) run.push(cell);
      else {
        if (run.length >= 3) groups.push({ dir: "v", cells: run });
        run = playable ? [cell] : [];
      }
    }
  }
  return groups;
}

export function specialFromGroups(groups, preferId, blocked) {
  const byId = new Map();
  for (const group of groups) {
    for (const cell of group.cells) {
      if (blocked && blocked.has(cell.id)) continue;
      const info = byId.get(cell.id) || { cell, groups: [] };
      info.groups.push(group);
      byId.set(cell.id, info);
    }
  }
  let best = null;
  for (const info of byId.values()) {
    const straight5 = info.groups.some((g) => g.cells.length >= 5);
    const twoDirs = new Set(info.groups.map((g) => g.dir)).size >= 2;
    const straight4 = info.groups.find((g) => g.cells.length === 4);
    let kind = null;
    if (straight5) kind = SPECIAL_BURST;
    else if (twoDirs && info.groups.reduce((n, g) => n + g.cells.length, 0) >= 5) kind = SPECIAL_FIZZ;
    else if (straight4) kind = straight4.dir === "h" ? SPECIAL_RIBBON_H : SPECIAL_RIBBON_V;
    if (!kind) continue;
    const rank = kind === SPECIAL_BURST ? 3 : kind === SPECIAL_FIZZ ? 2 : 1;
    const prefer = info.cell.id === preferId ? 1 : 0;
    if (!best || rank > best.rank || (rank === best.rank && prefer > best.prefer)) {
      best = { cell: info.cell, kind, rank, prefer };
    }
  }
  return best;
}

export function specialName(kind) {
  const value = normalizeSpecial(kind);
  if (isRibbon(value)) return "Ribbon Candy";
  if (isFizz(value)) return "Fizz Pop";
  if (isBurst(value)) return "Rainbow Burst";
  return "special";
}

export function comboName(a, b) {
  const kinds = [normalizeSpecial(a), normalizeSpecial(b)];
  const ribbons = kinds.filter(isRibbon).length;
  const fizzes = kinds.filter(isFizz).length;
  const bursts = kinds.filter(isBurst).length;
  if (bursts === 2) return "Double Rainbow Burst";
  if (bursts && ribbons) return "Burst Ribbon";
  if (bursts && fizzes) return "Burst Fizz";
  if (fizzes === 2) return "Double Fizz Pop";
  if (ribbons && fizzes) return "Ribbon Fizz";
  if (ribbons === 2) return "Double Ribbon";
  return "Special combo";
}

function ring3(grid, r, c) {
  const out = [];
  const rows = grid.length;
  const cols = grid[0].length;
  for (let rr = r - 1; rr <= r + 1; rr++) {
    for (let cc = c - 1; cc <= c + 1; cc++) {
      if (rr >= 0 && cc >= 0 && rr < rows && cc < cols && !grid[rr][cc].hole) out.push(grid[rr][cc]);
    }
  }
  return out;
}

function rowCells(grid, r) {
  return grid[r].filter((cell) => !cell.hole);
}

function colCells(grid, c) {
  return grid.map((row) => row[c]).filter((cell) => !cell.hole);
}

function effectCells(grid, r, c, otherType) {
  const cell = grid[r][c];
  const kind = normalizeSpecial(cell.special);
  if (kind === SPECIAL_RIBBON_H) return rowCells(grid, r);
  if (kind === SPECIAL_RIBBON_V) return colCells(grid, c);
  if (kind === SPECIAL_FIZZ) return ring3(grid, r, c);
  if (kind === SPECIAL_BURST) {
    const type = otherType == null ? cell.type : otherType;
    const out = [];
    for (const row of grid) {
      for (const item of row) if (!item.hole && !item.treat && item.type === type) out.push(item);
    }
    out.push(cell);
    return out;
  }
  return [];
}

function fizzHits(kind) {
  return isFizz(kind) ? 2 : 1;
}

function collectTreats(state) {
  if (state.goal.type !== "treats") return 0;
  let gained = 0;
  for (let c = 0; c < state.cols; c++) {
    let bottom = -1;
    for (let r = state.rows - 1; r >= 0; r--) {
      if (!state.grid[r][c].hole) {
        bottom = r;
        break;
      }
    }
    if (bottom < 0) continue;
    const cell = state.grid[bottom][c];
    if (cell.treat) {
      gained += 1;
      state.grid[bottom][c] = makeCell(state, bottom, c);
    }
  }
  state.goal.have += gained;
  return gained;
}

function countIcing(state) {
  let n = 0;
  for (const row of state.grid) {
    for (const cell of row) if (!cell.hole && cell.icing > 0) n += cell.icing;
  }
  return n;
}

function applyClear(state, wanted, extraHits = new Map()) {
  const clear = new Set();
  const icingCleared = { layers: 0 };
  for (const id of wanted) {
    const pos = findPos(state.grid, id);
    if (!pos) continue;
    const cell = state.grid[pos.r][pos.c];
    if (cell.hole) continue;
    const hits = extraHits.get(id) || 1;
    if (cell.icing > 0) {
      const before = cell.icing;
      cell.icing = Math.max(0, cell.icing - hits);
      icingCleared.layers += before - cell.icing;
    }
    if (cell.treat && state.goal.type === "treats") state.goal.have += 1;
    clear.add(id);
  }
  return { clear, icingCleared: icingCleared.layers };
}

function tallyClearGoal(state, clearIds) {
  if (state.goal.type === "clear") {
    for (const id of clearIds) {
      const pos = findPos(state.grid, id);
      if (pos && !state.grid[pos.r][pos.c].hole && state.grid[pos.r][pos.c].type === state.goal.candy) {
        state.goal.have += 1;
      }
    }
  }
  if (state.goal.type === "icing") {
    state.goal.have = state.goal.target - countIcing(state);
  }
}

function eraseAndFall(state, clearIds) {
  const remove = new Set(clearIds);
  const rows = state.rows;
  const cols = state.cols;
  const icing = state.grid.map((row) => row.map((cell) => cell.icing || 0));
  for (let c = 0; c < cols; c++) {
    const stay = [];
    for (let r = rows - 1; r >= 0; r--) {
      const cell = state.grid[r][c];
      if (cell.hole) continue;
      if (!remove.has(cell.id)) stay.push({ ...cell, icing: 0 });
    }
    let i = 0;
    for (let r = rows - 1; r >= 0; r--) {
      if (state.grid[r][c].hole) continue;
      if (i < stay.length) state.grid[r][c] = stay[i++];
      else state.grid[r][c] = makeCell(state, r, c);
      state.grid[r][c].icing = icing[r][c];
    }
  }
  collectTreats(state);
}

function scoreFor(count, chain) {
  return Math.round(count * 35 * (1 + chain * 0.5));
}

export function goalReached(state) {
  if (state.goal.type === "clear" || state.goal.type === "treats" || state.goal.type === "icing") {
    return state.goal.have >= state.goal.target;
  }
  return state.score >= state.goal.target;
}

function finishIfNeeded(state) {
  if (state.status !== "playing") return;
  if (goalReached(state)) {
    if (state.goalMoves == null) state.goalMoves = state.movesLeft;
    if (state.movesLeft > 0 && !state.sparkleDone) {
      state.status = "sparkle";
      return;
    }
    state.bonus = (state.bonus || 0) + state.movesLeft * 60;
    state.score += state.movesLeft * 60;
    state.status = "won";
    return;
  }
  if (state.movesLeft <= 0) state.status = "lost";
}

function hitsForCell(cell, baseHits) {
  return baseHits + (fizzHits(cell.special) - 1);
}

function resolveLoops(state, phases, preferId) {
  let guard = 0;
  while (guard++ < 24 && state.status === "playing") {
    const groups = groupsOf(state.grid);
    if (!groups.length) break;
    const matched = [];
    const seen = new Set();
    for (const group of groups) {
      for (const cell of group.cells) {
        if (!seen.has(cell.id)) {
          seen.add(cell.id);
          matched.push(cell);
        }
      }
    }
    const activating = matched.filter((cell) => cell.special);
    const wanted = new Set(matched.map((cell) => cell.id));
    const extraHits = new Map();
    for (const cell of activating) {
      const pos = findPos(state.grid, cell.id);
      const hits = fizzHits(cell.special);
      for (const hit of effectCells(state.grid, pos.r, pos.c, cell.type)) {
        wanted.add(hit.id);
        extraHits.set(hit.id, Math.max(extraHits.get(hit.id) || 1, hits));
      }
    }
    const blocked = new Set(activating.map((cell) => cell.id));
    const made = specialFromGroups(groups, preferId, blocked);
    let spawnId = null;
    if (made && wanted.has(made.cell.id)) {
      wanted.delete(made.cell.id);
      made.cell.special = made.kind;
      spawnId = made.cell.id;
    }
    const { clear, icingCleared } = applyClear(state, wanted, extraHits);
    if (icingCleared && state.goal.type === "icing") state.goal.have = state.goal.target - countIcing(state);
    tallyClearGoal(state, clear);
    const gain = scoreFor(clear.size, phases.length) + (spawnId ? 80 : 0);
    state.score += gain;
    const clearIds = [...clear];
    eraseAndFall(state, clearIds);
    phases.push({ clearIds, spawnId, gain, grid: cloneGrid(state.grid) });
    preferId = null;
    if (goalReached(state)) break;
  }
}

function addWanted(wanted, extraHits, cells, hits) {
  for (const cell of cells) {
    wanted.add(cell.id);
    extraHits.set(cell.id, Math.max(extraHits.get(cell.id) || 0, hits));
  }
}

function comboClear(state, used, r1, c1, r2, c2, otherType) {
  const wanted = new Set();
  const extraHits = new Map();
  const kinds = used.map((cell) => normalizeSpecial(cell.special));
  const ribbons = used.filter((cell) => isRibbon(cell.special));
  const fizzes = used.filter((cell) => isFizz(cell.special));
  const bursts = used.filter((cell) => isBurst(cell.special));
  let toast = comboName(kinds[0], kinds[1] || kinds[0]);

  if (bursts.length === 2) {
    for (const row of state.grid) for (const cell of row) if (!cell.hole) wanted.add(cell.id);
    return { wanted, extraHits, toast };
  }

  if (bursts.length && ribbons.length) {
    const color = otherType != null ? otherType : bursts[0].type;
    const dir = normalizeSpecial(ribbons[0].special) === SPECIAL_RIBBON_V ? SPECIAL_RIBBON_V : SPECIAL_RIBBON_H;
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (cell.hole || cell.treat || cell.type !== color) continue;
        cell.special = dir;
        const blast = dir === SPECIAL_RIBBON_V ? colCells(state.grid, c) : rowCells(state.grid, r);
        addWanted(wanted, extraHits, blast, 1);
      }
    }
    for (const cell of used) wanted.add(cell.id);
    return { wanted, extraHits, toast };
  }

  if (bursts.length && fizzes.length) {
    const color = otherType != null ? otherType : bursts[0].type;
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (cell.hole || cell.treat || cell.type !== color) continue;
        addWanted(wanted, extraHits, ring3(state.grid, r, c), 2);
      }
    }
    for (const cell of used) wanted.add(cell.id);
    return { wanted, extraHits, toast };
  }

  if (fizzes.length === 2) {
    addWanted(wanted, extraHits, ring3(state.grid, r1, c1), 2);
    addWanted(wanted, extraHits, ring3(state.grid, r2, c2), 2);
    return { wanted, extraHits, toast };
  }

  if (ribbons.length && fizzes.length) {
    const cells = ring3(state.grid, r1, c1).concat(ring3(state.grid, r2, c2));
    const seen = new Set();
    for (const [index, cell] of cells.entries()) {
      if (seen.has(cell.id)) continue;
      seen.add(cell.id);
      const pos = findPos(state.grid, cell.id);
      const dir = index % 2 === 0 ? SPECIAL_RIBBON_H : SPECIAL_RIBBON_V;
      const blast = dir === SPECIAL_RIBBON_V ? colCells(state.grid, pos.c) : rowCells(state.grid, pos.r);
      addWanted(wanted, extraHits, blast, 1);
    }
    return { wanted, extraHits, toast };
  }

  for (const cell of used) {
    const pos = findPos(state.grid, cell.id);
    const target = isBurst(cell.special) ? otherType : cell.type;
    addWanted(wanted, extraHits, effectCells(state.grid, pos.r, pos.c, target), fizzHits(cell.special));
    wanted.add(cell.id);
  }
  return { wanted, extraHits, toast };
}

function activateSpecials(state, cells, otherType, phases, swap) {
  const used = cells.filter((cell) => isSpecialKind(cell.special));
  if (!used.length) return;
  const r1 = swap?.r1 ?? findPos(state.grid, used[0].id)?.r;
  const c1 = swap?.c1 ?? findPos(state.grid, used[0].id)?.c;
  const r2 = swap?.r2 ?? r1;
  const c2 = swap?.c2 ?? c1;
  const { wanted, extraHits, toast } = used.length >= 2
    ? comboClear(state, used, r1, c1, r2, c2, otherType)
    : (() => {
      const wanted = new Set();
      const extraHits = new Map();
      const cell = used[0];
      const pos = findPos(state.grid, cell.id);
      addWanted(wanted, extraHits, effectCells(state.grid, pos.r, pos.c, isBurst(cell.special) ? otherType : cell.type), fizzHits(cell.special));
      wanted.add(cell.id);
      return { wanted, extraHits, toast: specialName(cell.special) };
    })();
  const { clear } = applyClear(state, wanted, extraHits);
  if (state.goal.type === "icing") state.goal.have = state.goal.target - countIcing(state);
  tallyClearGoal(state, clear);
  const gain = scoreFor(clear.size, phases.length) + 40;
  state.score += gain;
  const clearIds = [...clear];
  eraseAndFall(state, clearIds);
  phases.push({ clearIds, spawnId: null, gain, grid: cloneGrid(state.grid), toast });
}

function icingPattern(rows, cols, kind, rng) {
  const spots = [];
  const total = kind === "heavy" ? Math.round(rows * cols * 0.28) : Math.round(rows * cols * 0.16);
  const tries = total * 4;
  for (let i = 0; i < tries && spots.length < total; i++) {
    const r = 1 + rng.int(Math.max(1, rows - 2));
    const c = rng.int(cols);
    const key = `${r},${c}`;
    if (spots.some((s) => s.key === key)) continue;
    spots.push({ r, c, key, icing: kind === "heavy" && rng.next() < 0.4 ? 2 : 1 });
  }
  return spots;
}

function treatPattern(rows, cols, count, rng) {
  const spots = [];
  for (let i = 0; i < count * 5 && spots.length < count; i++) {
    const r = rng.int(Math.max(1, Math.floor(rows / 2)));
    const c = rng.int(cols);
    const key = `${r},${c}`;
    if (spots.some((s) => s.key === key)) continue;
    spots.push({ r, c, key });
  }
  return spots;
}

export function createState(level, seed = 1) {
  const rows = level.rows || ROWS;
  const cols = level.cols || COLS;
  const state = {
    rows,
    cols,
    mask: level.mask || null,
    grid: [],
    score: 0,
    bonus: 0,
    movesLeft: level.moves,
    goal: { type: level.goal.type, target: level.goal.target, candy: level.goal.candy ?? 0, have: 0 },
    status: "playing",
    nextId: 1,
    sparkleDone: false,
    rng: new Rng(seed),
  };
  for (let attempt = 0; attempt < 30; attempt++) {
    state.nextId = 1;
    state.grid = Array.from({ length: rows }, () => Array(cols));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) state.grid[r][c] = makeCell(state, r, c);
    }
    if (level.goal.type === "icing" || level.icing) {
      const spots = icingPattern(rows, cols, level.icing === "heavy" ? "heavy" : "light", state.rng);
      for (const spot of spots) {
        if (!state.grid[spot.r][spot.c].hole) state.grid[spot.r][spot.c].icing = spot.icing;
      }
      if (level.goal.type === "icing") {
        state.goal.target = countIcing(state) || level.goal.target;
        state.goal.have = 0;
      }
    }
    if (level.goal.type === "treats" || level.treats) {
      const count = level.treats || level.goal.target || 6;
      for (const spot of treatPattern(rows, cols, count, state.rng)) {
        if (state.grid[spot.r][spot.c].hole) continue;
        state.grid[spot.r][spot.c].treat = true;
        state.grid[spot.r][spot.c].type = null;
        state.grid[spot.r][spot.c].special = null;
      }
    }
    if (!groupsOf(state.grid).length && hint(state)) return state;
  }
  return state;
}

function adjacent(r1, c1, r2, c2) {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
}

export function trySwap(state, r1, c1, r2, c2, opts = {}) {
  if (state.status !== "playing") return { ok: false, state, reason: "done" };
  if (!adjacent(r1, c1, r2, c2)) return { ok: false, state, reason: "far" };
  if (!isPlayable(state, r1, c1) || !isPlayable(state, r2, c2)) return { ok: false, state, reason: "hole" };
  const next = cloneState(state);
  const a = next.grid[r1][c1];
  const b = next.grid[r2][c2];
  next.grid[r1][c1] = b;
  next.grid[r2][c2] = a;
  const groups = groupsOf(next.grid);
  const used = [next.grid[r1][c1], next.grid[r2][c2]].filter((cell) => isSpecialKind(cell.special));
  const free = Boolean(opts.free);
  if (!groups.length && !used.length && !free) return { ok: false, state, reason: "nomatch" };
  if (!free) next.movesLeft -= 1;
  const phases = [];
  const swappedGrid = cloneGrid(next.grid);
  if (used.length) {
    const other = used.length === 1 ? (used[0].id === next.grid[r1][c1].id ? next.grid[r2][c2] : next.grid[r1][c1]) : null;
    const otherType = other && !other.treat ? other.type : null;
    activateSpecials(next, used, otherType, phases, { r1, c1, r2, c2 });
  }
  const prefer = next.grid[r2] && findPos(next.grid, a.id) ? a.id : null;
  resolveLoops(next, phases, prefer);
  finishIfNeeded(next);
  return { ok: true, state: next, swappedGrid, phases };
}

export function clearCells(state, ids) {
  const next = cloneState(state);
  const phases = [];
  const clearIds = ids.filter((id) => findPos(next.grid, id));
  if (!clearIds.length) return { state, phases };
  const { clear } = applyClear(next, new Set(clearIds), new Map());
  tallyClearGoal(next, clear);
  if (next.goal.type === "icing") next.goal.have = next.goal.target - countIcing(next);
  const gain = scoreFor(clear.size, 0);
  next.score += gain;
  eraseAndFall(next, [...clear]);
  phases.push({ clearIds: [...clear], spawnId: null, gain, grid: cloneGrid(next.grid) });
  resolveLoops(next, phases, null);
  finishIfNeeded(next);
  return { state: next, phases };
}

export function breakOne(state, r, c) {
  if (!isPlayable(state, r, c)) return { state, phases: [] };
  return clearCells(state, [state.grid[r][c].id]);
}

export function cellsInBurst(state, r, c, kind) {
  const grid = state.grid;
  const value = normalizeSpecial(kind);
  if (isFizz(value)) {
    const first = ring3(grid, r, c).map((cell) => cell.id);
    return [...new Set(first)];
  }
  if (value === SPECIAL_RIBBON_H || kind === "line") return rowCells(grid, r).map((cell) => cell.id);
  if (value === SPECIAL_RIBBON_V) return colCells(grid, c).map((cell) => cell.id);
  if (isBurst(value)) {
    const counts = Array(CANDY_TYPES).fill(0);
    grid.flat().forEach((cell) => { if (!cell.hole && !cell.treat && cell.type != null) counts[cell.type] += 1; });
    let type = 0;
    counts.forEach((n, i) => { if (n > counts[type]) type = i; });
    return grid.flat().filter((cell) => !cell.hole && cell.type === type).map((cell) => cell.id);
  }
  if (kind === "line") {
    return [...rowCells(grid, r), ...colCells(grid, c)].map((cell) => cell.id);
  }
  return [];
}

export function shuffleState(state) {
  const next = cloneState(state);
  for (let attempt = 0; attempt < 40; attempt++) {
    const cells = [];
    const slots = [];
    for (let r = 0; r < next.rows; r++) {
      for (let c = 0; c < next.cols; c++) {
        const cell = next.grid[r][c];
        if (cell.hole) continue;
        slots.push({ r, c, icing: cell.icing });
        cells.push({ ...cell, special: null, icing: 0 });
      }
    }
    for (let i = cells.length - 1; i > 0; i--) {
      const j = next.rng.int(i + 1);
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    slots.forEach((slot, i) => {
      next.grid[slot.r][slot.c] = { ...cells[i], icing: slot.icing };
    });
    if (!groupsOf(next.grid).length && hint(next)) return next;
  }
  return next;
}

export function grantMoves(state, n) {
  const next = cloneState(state);
  next.movesLeft += n;
  return next;
}

export function hint(state) {
  for (let r = 0; r < state.rows; r++) {
    for (let c = 0; c < state.cols; c++) {
      if (!isPlayable(state, r, c)) continue;
      const tries = [[r, c + 1], [r + 1, c]];
      for (const [r2, c2] of tries) {
        if (!isPlayable(state, r2, c2)) continue;
        const trial = trySwap(cloneState(state), r, c, r2, c2);
        if (trial.ok) return { r1: r, c1: c, r2, c2 };
      }
    }
  }
  return null;
}

export function sparkleStep(state) {
  const next = cloneState(state);
  if (next.status !== "sparkle") return { state: next, phases: [] };
  const candies = [];
  for (let r = 0; r < next.rows; r++) {
    for (let c = 0; c < next.cols; c++) {
      const cell = next.grid[r][c];
      if (!cell.hole && !cell.treat && cell.type != null) candies.push({ r, c, cell });
    }
  }
  if (!candies.length || next.movesLeft <= 0) {
    next.sparkleDone = true;
    next.bonus = (next.bonus || 0) + next.movesLeft * 60;
    next.score += next.movesLeft * 60;
    next.movesLeft = 0;
    next.status = "won";
    return { state: next, phases: [] };
  }
  const pick = candies[next.rng.int(candies.length)];
  pick.cell.special = next.rng.next() < 0.5 ? SPECIAL_RIBBON_H : SPECIAL_RIBBON_V;
  next.movesLeft -= 1;
  const phases = [];
  activateSpecials(next, [pick.cell], pick.cell.type, phases, { r1: pick.r, c1: pick.c, r2: pick.r, c2: pick.c });
  resolveLoops(next, phases, null);
  if (next.movesLeft <= 0 || !candies.length) {
    next.sparkleDone = true;
    next.bonus = (next.bonus || 0) + next.movesLeft * 60;
    next.score += next.movesLeft * 60;
    next.movesLeft = 0;
    next.status = "won";
  }
  return { state: next, phases };
}

export function icingLeft(state) {
  return countIcing(state);
}
