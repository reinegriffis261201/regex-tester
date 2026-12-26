"use strict";
const $ = (id) => document.getElementById(id);
const PRESETS = {
  email: { pattern: "\\b[\\w.+-]+@[\\w-]+\\.[\\w.]+\\b", flags: "g" },
  phone: { pattern: "(?:\\+84|0)(?:3|5|7|8|9)\\d{2}[\\s.]?\\d{3}[\\s.]?\\d{3,4}", flags: "g" },
  date: { pattern: "\\b(\\d{2})\\/(\\d{2})\\/(\\d{4})\\b", flags: "g" },
  url: { pattern: "https?:\\/\\/[^\\s/$.?#].[^\\s]*", flags: "gi" },
  number: { pattern: "-?\\d+(?:[.,]\\d+)?", flags: "g" },
  hashtag: { pattern: "#[\\p{L}\\p{N}_]+", flags: "gu" }
};
let lastMatches = [];
let lastReplaced = "";

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function currentFlags() {
  return ["g", "i", "m", "s", "u"].filter((f) => $("flag" + f.toUpperCase()).checked).join("");
}

// Collect matches, guarding against zero-length matches looping forever.
function collectMatches(regex, text) {
  const matches = [];
  let m;
  regex.lastIndex = 0;
  while ((m = regex.exec(text)) !== null) {
    matches.push({ value: m[0], index: m.index, groups: m.slice(1) });
    if (!regex.global) break;
    if (m[0] === "") regex.lastIndex++;
    if (matches.length >= 500) break;
  }
  return matches;
}
function highlight(text, matches) {
  let out = "", pos = 0;
  for (const m of matches) {
    out += escapeHtml(text.slice(pos, m.index)) + "<mark>" + escapeHtml(m.value) + "</mark>";
    pos = m.index + m.value.length;
  }
  return out + escapeHtml(text.slice(pos));
}

function run() {
  const pattern = $("patternInput").value;
  const text = $("testInput").value;
  $("statChars").textContent = text.length;
  let regex;
  try {
    regex = new RegExp(pattern, currentFlags());
  } catch (e) {
    $("errorLine").textContent = "⚠️ " + e.message;
    $("statValid").textContent = "No";
    $("statMatches").textContent = "0";
    $("statGroups").textContent = "0";
    $("highlightBox").textContent = text;
    $("matchList").innerHTML = '<li class="muted">Fix the pattern to see matches.</li>';
    $("replaceBox").textContent = text;
    lastMatches = []; lastReplaced = text;
    return;
  }
  $("errorLine").textContent = "";
  $("statValid").textContent = "Yes";
  lastMatches = pattern === "" ? [] : collectMatches(regex, text);
  $("statMatches").textContent = lastMatches.length;
  $("statGroups").textContent = lastMatches.length ? lastMatches[0].groups.length : 0;
  $("highlightBox").innerHTML = highlight(text, lastMatches) || '<span class="muted">(empty text)</span>';
  $("matchList").innerHTML = lastMatches.length
    ? lastMatches.map((m, i) => {
        const groups = m.groups.length
          ? " — groups: " + m.groups.map((g, j) => "$" + (j + 1) + "=" + (g === undefined ? "(none)" : JSON.stringify(g))).join(", ")
          : "";
        return `<li>#${i + 1} at ${m.index}: ${escapeHtml(JSON.stringify(m.value))}${escapeHtml(groups)}</li>`;
      }).join("")
    : '<li class="muted">No matches.</li>';
  lastReplaced = pattern === "" ? text : text.replace(regex, $("replaceInput").value);
  $("replaceBox").textContent = lastReplaced;
}

$("presetSelect").addEventListener("change", () => {
  const preset = PRESETS[$("presetSelect").value];
  if (!preset) return;
  $("patternInput").value = preset.pattern;
  ["g", "i", "m", "s", "u"].forEach((f) => { $("flag" + f.toUpperCase()).checked = preset.flags.includes(f); });
  run();
});
["patternInput", "testInput", "replaceInput"].forEach((id) => $(id).addEventListener("input", run));
["flagG", "flagI", "flagM", "flagS", "flagU"].forEach((id) => $(id).addEventListener("change", run));
$("copyMatchesBtn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(lastMatches.map((m) => m.value).join("\n")); $("copyNote").textContent = "Copied " + lastMatches.length + " matches."; }
  catch (e) { $("copyNote").textContent = "Copy failed — your browser blocked clipboard access."; }
});
$("copyReplaceBtn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(lastReplaced); $("copyNote").textContent = "Copied replaced text."; }
  catch (e) { $("copyNote").textContent = "Copy failed — your browser blocked clipboard access."; }
});
run();
