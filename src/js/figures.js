const INK = "#5A3874";

function angleSVG(deg) {
  const rad = ((180 - deg) * Math.PI) / 180;
  const x = 36 + Math.cos(rad) * 100;
  const y = 108 + Math.sin(rad) * 100;
  const arc = Math.max(16, Math.min(34, deg / 4));
  return `<svg class="figure" viewBox="0 0 180 130" aria-hidden="true">
    <line x1="36" y1="108" x2="160" y2="108" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <line x1="36" y1="108" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#7c4dff" stroke-width="6" stroke-linecap="round"/>
    <path d="M${36 + arc} 108 A ${arc} ${arc} 0 0 0 ${(36 + Math.cos(rad) * arc).toFixed(1)} ${(108 + Math.sin(rad) * arc).toFixed(1)}" fill="none" stroke="#ff6b9a" stroke-width="4"/>
    <text x="90" y="28" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">${deg}°</text>
  </svg>`;
}

function triangleSVG(spec) {
  const p = ["40,108", "140,108", "90,28"];
  const sideText = spec.sides ? [`${spec.sides[2]} cm`, `${spec.sides[0]} cm`, `${spec.sides[1]} cm`] : ["", "", ""];
  const angText = spec.angles ? [`${spec.angles[0]}°`, `${spec.angles[1]}°`, `${spec.angles[2]}°`] : ["", "", ""];
  return `<svg class="figure" viewBox="0 0 180 140" aria-hidden="true">
    <polygon points="${p.join(" ")}" fill="#ffe3f2" stroke="${INK}" stroke-width="4"/>
    <text x="90" y="128" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">${sideText[0] || angText[0]}</text>
    <text x="48" y="70" font-size="14" font-weight="700" fill="${INK}">${sideText[1] || angText[1]}</text>
    <text x="112" y="70" font-size="14" font-weight="700" fill="${INK}">${sideText[2] || angText[2]}</text>
  </svg>`;
}

function periSVG(parts) {
  if (parts.length === 5) {
    return `<svg class="figure" viewBox="0 0 180 140" aria-hidden="true">
      <polygon points="50,78 90,40 130,78" fill="#ffe9a8" stroke="${INK}" stroke-width="4"/>
      <rect x="50" y="78" width="80" height="48" fill="#d9f2ff" stroke="${INK}" stroke-width="4"/>
      <text x="90" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">${parts[3]}</text>
      <text x="138" y="62" font-size="13" font-weight="700" fill="${INK}">${parts[4]}</text>
      <text x="28" y="104" font-size="13" font-weight="700" fill="${INK}">${parts[0]}</text>
      <text x="150" y="104" font-size="13" font-weight="700" fill="${INK}">${parts[1]}</text>
      <text x="90" y="136" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">${parts[2]}</text>
    </svg>`;
  }
  if (parts.length === 6) {
    return `<svg class="figure" viewBox="0 0 180 120" aria-hidden="true">
      <polygon points="20,20 120,20 120,50 80,50 80,100 20,100" fill="#efe4ff" stroke="${INK}" stroke-width="4"/>
      <text x="70" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">${parts[0]}</text>
      <text x="124" y="40" font-size="12" font-weight="700" fill="${INK}">${parts[1]}</text>
      <text x="90" y="46" font-size="12" font-weight="700" fill="${INK}">${parts[2]}</text>
      <text x="84" y="80" font-size="12" font-weight="700" fill="${INK}">${parts[3]}</text>
      <text x="50" y="116" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">${parts[4]}</text>
      <text x="4" y="64" font-size="12" font-weight="700" fill="${INK}">${parts[5]}</text>
    </svg>`;
  }
  const [a, b] = [parts[0], parts[1] || parts[0]];
  return `<svg class="figure" viewBox="0 0 180 120" aria-hidden="true">
    <rect x="40" y="28" width="100" height="64" rx="6" fill="#efe4ff" stroke="${INK}" stroke-width="4"/>
    <text x="90" y="22" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">${a}</text>
    <text x="148" y="66" font-size="14" font-weight="700" fill="${INK}">${b}</text>
  </svg>`;
}

function bar(fr, x) {
  const [n, d] = fr;
  const parts = Math.max(d, 1);
  const blocks = Array.from({ length: parts }, (_, i) => `<rect x="${x + i * (70 / parts)}" y="18" width="${70 / parts - 2}" height="28" rx="3" fill="${i < n ? "#ff6b9a" : "#fff"}" stroke="${INK}" stroke-width="2"/>`).join("");
  return `${blocks}<text x="${x + 34}" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">${n}/${d}</text>`;
}

function barsSVG(spec) {
  const fracs = spec.a && spec.b ? [spec.a, spec.b] : spec.a ? [spec.a] : [[spec.num || spec.n, spec.d]];
  return `<svg class="figure" viewBox="0 0 180 76" aria-hidden="true">${fracs.map((fr, i) => bar(fr, 12 + i * 86)).join("")}</svg>`;
}

function lineSVG(spec) {
  const max = spec.max || 1;
  const ticks = spec.den * max;
  const marks = Array.from({ length: ticks + 1 }, (_, i) => {
    const x = 16 + (i / ticks) * 148;
    return `<line x1="${x}" y1="38" x2="${x}" y2="50" stroke="${INK}" stroke-width="2"/>`;
  }).join("");
  const letters = spec.points.map(([letter, fr]) => {
    const value = fr[0] / fr[1];
    const x = 16 + (value / max) * 148;
    return `<circle cx="${x}" cy="44" r="7" fill="#7c4dff"/><text x="${x}" y="28" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">${letter}</text>`;
  }).join("");
  return `<svg class="figure" viewBox="0 0 180 70" aria-hidden="true">
    <line x1="16" y1="44" x2="164" y2="44" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    ${marks}${letters}
    <text x="16" y="66" font-size="12" font-weight="700" fill="${INK}">0</text>
    <text x="156" y="66" font-size="12" font-weight="700" fill="${INK}">${max}</text>
  </svg>`;
}

function hand(cx, cy, len, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(rad) * len}" y2="${cy + Math.sin(rad) * len}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
}

function clockFace(h, m, x) {
  const hour = (h % 12) * 30 + m * 0.5;
  const minute = m * 6;
  return `<g transform="translate(${x} 8)">
    <circle cx="36" cy="36" r="32" fill="#fff" stroke="${INK}" stroke-width="3"/>
    ${hand(36, 36, 16, hour)}${hand(36, 36, 24, minute)}
    <circle cx="36" cy="36" r="3" fill="#ff6b9a"/>
  </g>`;
}

function clocksSVG(spec) {
  return `<svg class="figure" viewBox="0 0 180 84" aria-hidden="true">${clockFace(spec.sh, spec.sm, 8)}${clockFace(spec.eh, spec.em, 100)}</svg>`;
}

function shapeForFact(key) {
  if (!key) return "";
  if (key.includes("square")) return `<rect x="60" y="30" width="60" height="60" fill="#efe4ff" stroke="${INK}" stroke-width="4"/>`;
  if (key.includes("rect")) return `<rect x="40" y="36" width="100" height="52" fill="#efe4ff" stroke="${INK}" stroke-width="4"/>`;
  if (key.includes("trap")) return `<polygon points="50,90 130,90 112,36 68,36" fill="#ffe9a8" stroke="${INK}" stroke-width="4"/>`;
  if (key.includes("para") || key.includes("rhomb")) return `<polygon points="50,90 86,36 150,36 114,90" fill="#d9f6ff" stroke="${INK}" stroke-width="4"/>`;
  if (key.includes("tri") || key.includes("equilateral") || key.includes("iso") || key.includes("scalene")) return `<polygon points="40,96 140,96 90,28" fill="#ffe3f2" stroke="${INK}" stroke-width="4"/>`;
  return "";
}

export function figureSVG(spec) {
  if (!spec) return "";
  if (spec.op === "angle-type") return angleSVG(spec.deg);
  if (spec.op === "which-angle") return angleSVG(spec.options.find((d) => (spec.want === "right" ? d === 90 : spec.want === "acute" ? d < 90 : d > 90)) || 90);
  if (spec.op === "tri-sides") return triangleSVG({ sides: spec.sides });
  if (spec.op === "tri-angles") return triangleSVG({ angles: spec.angles });
  if (spec.op === "peri") return periSVG(spec.parts);
  if (spec.op === "add-frac" || spec.op === "sub-frac" || spec.op === "cmp-frac") return barsSVG(spec);
  if (spec.op === "frac-kind" && !spec.mixed) return barsSVG({ a: [spec.num, spec.d] });
  if (spec.op === "numline") return lineSVG(spec);
  if (spec.op === "elapsed") return clocksSVG(spec);
  if (spec.op === "fact") {
    const shape = shapeForFact(spec.key);
    return shape ? `<svg class="figure" viewBox="0 0 180 120" aria-hidden="true">${shape}</svg>` : "";
  }
  return "";
}
