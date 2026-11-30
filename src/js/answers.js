// Shared answer matching. Both the typed/picked value and the stored
// official answer are normalized the same way so case, commas, and
// number formatting cannot quietly mark a right answer as wrong.

export function canonAnswer(q, raw) {
  let text = String(raw ?? "").trim();
  const format = q?.answerFormat || (q?.type === "numeric" ? "integer" : "text");
  if (format !== "text") text = text.replace(/,/g, "");
  if (format === "integer") {
    const compact = text.trim();
    if (!/^-?\d+$/.test(compact)) return compact.toLowerCase();
    return String(Number(compact));
  }
  if (format === "fraction") {
    return text.toLowerCase().replace(/\s*\/\s*/g, "/").replace(/\s+/g, " ").trim();
  }
  return text.toLowerCase();
}

export function answersMatch(q, raw) {
  return raw != null && canonAnswer(q, raw) === canonAnswer(q, q.answer);
}
