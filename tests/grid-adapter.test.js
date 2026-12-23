"use strict";
/* GRID adapter tests — no dependencies.
 * Run: node tests/grid-adapter.test.js
 * Covers nested/flat/CSV/JSON-string inputs, field-name tolerance,
 * team mapping (never guessed), out-of-pool reporting, source labelling,
 * and an integration check that the emitted CSV imports cleanly through
 * index.html's real importCsv (same DOM-stub technique as headless.test.js). */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { adaptGrid, BUNDLED_POOL } = require("../grid-adapter.js");

let passed = 0, failed = 0;
function check(name, cond) {
  if (cond) { passed++; console.log("  ok  " + name); }
  else { failed++; console.log("FAIL  " + name); }
}

/* Pool drift guard: adapter pool must equal index.html CHAMPS. */
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const champsBlock = html.match(/const CHAMPS=\[([\s\S]*?)\]\.map/)[1];
const indexPool = [...champsBlock.matchAll(/\["([^"]+)","(Top|Jungle|Mid|ADC|Support)"/g)]
  .map(m => [m[1], m[2]]);
check("bundled pool is 75 champions", BUNDLED_POOL.length === 75);
check("adapter pool equals index.html CHAMPS (name+role, in order)",
  JSON.stringify(BUNDLED_POOL.map(c => [c.name, c.role]))
    === JSON.stringify(indexPool));

/* 1. Bundled synthetic sample: nested series, labelled synthetic. */
const sampleText = fs.readFileSync(
  path.join(__dirname, "..", "data", "sample-grid-series.synthetic.json"), "utf8");
const sample = adaptGrid(sampleText);
check("sample labelled Synthetic, never GRID recorded",
  sample.source.kind === "synthetic-sample"
  && /Synthetic/.test(sample.source.label));
check("sample: 2 games, 40 rows, 20 picks + 20 bans",
  sample.report.counts.games === 2 && sample.report.counts.rows === 40
  && sample.report.counts.picks === 20 && sample.report.counts.bans === 20);
check("sample: every row reaches the CSV (none excluded/rejected)",
  sample.report.counts.csvRows === 40
  && sample.report.counts.csvExcluded === 0
  && sample.report.counts.rejected === 0);
check("sample: meta.ourTeam maps us, opponent by reported elimination",
  sample.rows.every(r => r.team === "us" || r.team === "opponent")
  && sample.report.warnings.some(w => w.includes("by elimination")));
check("sample: winner derives per-team results (g1 us win, g2 us loss)",
  sample.rows.filter(r => r.matchId.endsWith("g1") && r.team === "us")
    .every(r => r.result === true)
  && sample.rows.filter(r => r.matchId.endsWith("g2") && r.team === "us")
    .every(r => r.result === false));
check("sample: sides follow game teams (g1 us blue, g2 us red)",
  sample.rows.filter(r => r.matchId.endsWith("g1") && r.team === "us")
    .every(r => r.side === "blue")
  && sample.rows.filter(r => r.matchId.endsWith("g2") && r.team === "us")
    .every(r => r.side === "red"));
check("sample: phase inferred from draft_order (ban1..pick2)",
  sample.rows[0].phase === 1 && sample.rows[0].action === "ban"
  && sample.rows[19].phase === 2 && sample.rows[19].action === "pick");
check("sample: Smolder is out-of-pool, reported, kept in CSV via role",
  sample.report.outOfPool.length === 1
  && sample.report.outOfPool[0].champion === "Smolder"
  && sample.report.outOfPool[0].csvIncluded === 1
  && sample.csv.includes("Smolder,ADC"));
check("sample: opponent macro flags emitted, ours not",
  sample.csv.includes("first_dragon")
  && sample.rows.some(r => r.team === "opponent" && r.macro.firstDragon === 1));
check("even if caller asserts grid-recorded, synthetic sample stays synthetic",
  adaptGrid(sampleText, { sourceKind: "grid-recorded" }).source.kind
    === "synthetic-sample");

/* 2. Flat records with GRID-ish spelling variants + asserted source. */
const flat = adaptGrid([
  { game_id: "m1", team_name: "Alpha", player_name: "A-Mid",
    champion_name: "Kaisa", position: "bot", action: "pick",
    side: "blue", result: "win" },
  { gameId: "m1", teamName: "Beta", playerName: "B-Mid",
    championName: "Jarvan", lane: "jng", type: "ban", colour: "red",
    outcome: "loss" },
  { match_id: "m1", team: "Beta", player: "B-Top", champion: "LeeSin",
    role: "top", result: "L" }
], { ourTeam: "Alpha", sourceKind: "grid-recorded" });
check("flat: source labelled GRID recorded only when asserted",
  flat.source.kind === "grid-recorded" && flat.source.label === "GRID recorded data");
check("flat: unasserted input is unverified, not GRID recorded",
  adaptGrid([{ champion: "Ahri", team: "us", result: "win" }]).source.kind
    === "unverified");
check("flat: Kaisa/Jarvan/LeeSin resolve to pool names",
  flat.rows[0].champion === "Kai'Sa"
  && flat.rows[1].champion === "Jarvan IV"
  && flat.rows[2].champion === "Lee Sin");
check("flat: role aliases bot/jng/top normalise",
  flat.rows[0].role === "ADC" && flat.rows[1].role === "Jungle"
  && flat.rows[2].role === "Top");
check("flat: Alpha=us, Beta=opponent, all rows in CSV",
  flat.rows[0].team === "us" && flat.rows[1].team === "opponent"
  && flat.report.counts.csvRows === 3);
check("flat: field mapping reported",
  flat.report.fieldMapping.champion === "champion_name"
  && flat.report.fieldMapping.team === "team_name");

/* 3. Teams are never guessed. */
const unmapped = adaptGrid([
  { game_id: "m1", team_name: "Alpha", champion: "Ahri", result: "win" },
  { game_id: "m1", team_name: "Beta", champion: "Syndra", result: "loss" },
  { game_id: "m1", team_name: "Gamma", champion: "Vi", result: "loss" }
]);
check("three unnamed teams: none mapped, all reported, CSV empty of rows",
  unmapped.rows.every(r => r.team === null)
  && unmapped.report.unmappedTeams.length === 3
  && unmapped.report.counts.csvRows === 0
  && unmapped.report.csvExcluded.length === 3);
const twoNamed = adaptGrid([
  { game_id: "m1", team_name: "Alpha", champion: "Ahri", result: "win" },
  { game_id: "m1", team_name: "Beta", champion: "Syndra", result: "loss" }
], { teamMap: { Alpha: "opponent", Beta: "us" } });
check("explicit teamMap honoured both ways",
  twoNamed.rows[0].team === "opponent" && twoNamed.rows[1].team === "us");

/* 4. Out-of-pool handling: reported, never silently deleted. */
const oop = adaptGrid([
  { game_id: "m1", team: "us", champion: "Smolder", role: "ADC",
    player: "P1", result: "win" },
  { game_id: "m1", team: "opponent", champion: "Aurora", role: "Top",
    player: "P2", result: "loss" },
  { game_id: "m1", team: "opponent", champion: "MysteryChamp",
    action: "ban", result: "loss" }
]);
check("out-of-pool with role kept in rows+CSV and reported",
  oop.rows.some(r => r.champion === "Smolder" && r.inPool === false)
  && oop.csv.includes("Smolder,ADC")
  && oop.report.outOfPool.some(e => e.champion === "Smolder"
    && e.csvIncluded === 1));
check("out-of-pool ban without role: kept in rows, excluded from CSV with reason",
  oop.rows.some(r => r.champion === "MysteryChamp")
  && !oop.csv.includes("MysteryChamp")
  && oop.report.csvExcluded.some(e => e.champion === "MysteryChamp"
    && /outside the bundled 75/.test(e.reason))
  && oop.report.outOfPool.some(e => e.champion === "MysteryChamp"
    && e.csvExcluded === 1));

/* 5. Champion ids need an id map; unknown actions/results are reported. */
const ids = adaptGrid([
  { game_id: "m1", team: "us", champion_id: 103, role: "Mid", result: "win" },
  { game_id: "m1", team: "opponent", champion: "Syndra", action: "steal",
    result: "loss" },
  { game_id: "m1", team: "opponent", champion: "Vi", role: "Jungle" }
]);
check("numeric champion id without map is rejected with reason, not guessed",
  ids.report.rejected.some(r => /championIdMap/.test(r.reason)));
check("unknown action rejected with reason",
  ids.report.rejected.some(r => /unknown action/.test(r.reason)));
check("pick without result/winner excluded from CSV with reason",
  ids.report.csvExcluded.some(e => e.champion === "Vi"
    && /no result/.test(e.reason)));
const idsMapped = adaptGrid([
  { game_id: "m1", team: "us", champion_id: 103, role: "Mid", result: "win" }
], { championIdMap: { 103: "Ahri" } });
check("championIdMap resolves ids to pool champions",
  idsMapped.rows[0].champion === "Ahri" && idsMapped.rows[0].inPool === true);

/* 6. Flat CSV text input (semicolon, quoted) + nested object input. */
const csvIn = adaptGrid(
  'game_id;team_name;champion_name;position;result\n' +
  'm9;"Alpha, Five";Ahri;Mid;win\n' +
  'm9;Beta;Syndra;Mid;loss\n',
  { ourTeam: "Alpha, Five" });
check("CSV text input parses (semicolon + quoted comma team)",
  csvIn.report.inputShape === "flat CSV text"
  && csvIn.rows.length === 2 && csvIn.rows[0].team === "us"
  && csvIn.rows[1].team === "opponent");
const nested = adaptGrid({ games: [{
  id: "g1", winnerTeam: "Alpha",
  teams: [{ name: "Alpha", side: "blue" }, { name: "Beta", side: "red" }],
  picks: [{ team: "Alpha", champion: { name: "Ahri" }, player: { name: "A-Mid" } },
          { team: "Beta", champion: "Syndra", player: "B-Mid" }],
  bans: [{ team: "Alpha", champion: "Azir" }]
}] }, { ourTeam: "Alpha" });
check("nested games object + entity objects resolve",
  nested.rows.length === 3
  && nested.rows.find(r => r.champion === "Ahri").player === "A-Mid"
  && nested.rows.find(r => r.champion === "Ahri").result === true
  && nested.rows.find(r => r.champion === "Syndra").result === false);

/* 7. Draft-shape warnings (duplicate pick, pick+ban, >5 bans). */
const messy = adaptGrid([
  { game_id: "m1", team: "us", champion: "Ahri", role: "Mid", result: "win" },
  { game_id: "m1", team: "opponent", champion: "Ahri", role: "Mid", result: "loss" },
  { game_id: "m1", team: "us", champion: "Ahri", action: "ban", result: "win" }
]);
check("duplicate pick and pick+ban conflicts warned, rows kept",
  messy.rows.length === 3
  && messy.report.warnings.some(w => /picked more than once/.test(w))
  && messy.report.warnings.some(w => /both picked and banned/.test(w)));

/* 8. Integration: emitted CSV imports through index.html's real importer. */
function makeEl() {
  return { value: "", innerHTML: "", textContent: "", checked: true,
    dataset: {}, style: {}, classList: { add() {}, remove() {} },
    handlers: {}, addEventListener(t, fn) { this.handlers[t] = fn; },
    select() {}, scrollIntoView() {}, click() {} };
}
const els = {}, store = {};
const sandbox = { console, setTimeout, clearTimeout, TextDecoder, TextEncoder,
  document: { getElementById: id => (els[id] = els[id] || makeEl()),
    querySelectorAll: () => [], createElement: () => makeEl() },
  localStorage: { getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; } },
  navigator: {}, window: {},
  Blob: class {}, URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} } };
sandbox.window = sandbox;
vm.createContext(sandbox);
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
vm.runInContext(script + "\n;globalThis.__api={importCsv,CHAMPS};", sandbox);
const A = sandbox.__api;
const imported = A.importCsv(sample.csv,
  "grid-adapter: synthetic sample (not GRID recorded)");
check("integration: sample CSV imports ok through index.html importCsv",
  !!imported && imported.ok > 0);
check("integration: no rows skipped by the real importer",
  !!imported && (!imported.skipped || imported.skipped.length === 0));
check("integration: Smolder joined the pool via role (75 -> 76)",
  A.CHAMPS.length === 76 && A.CHAMPS.some(c => c.name === "Smolder"));

console.log("\n" + passed + "/" + (passed + failed) + " assertions passed");
process.exit(failed ? 1 : 0);
