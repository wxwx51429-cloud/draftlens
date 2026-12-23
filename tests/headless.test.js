"use strict";
/* Headless logic tests for DraftLens — no browser, no dependencies.
   Run: node tests/headless.test.js
   Extracts the page <script>, runs it against a minimal DOM stub, and
   asserts the draft engine, Bo5 simulation, CSV import and report. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];

let passed = 0, failed = 0;
function check(name, cond) {
  if (cond) { passed++; console.log("  ok  " + name); }
  else { failed++; console.log("FAIL  " + name); }
}

/* Static checks */
check("zero external http(s) src/href references", !/(src|href)="https?:\/\//.test(html));
check("synthetic data labeled in UI", html.includes("SYNTHETIC DEMO DATA"));
check("no Riot asset URLs", !/riotgames|leagueoflegends\.com/i.test(html));

/* DOM stub */
function makeEl() {
  return {
    value: "", innerHTML: "", textContent: "", checked: true, dataset: {},
    style: {}, classList: { add() {}, remove() {} }, handlers: {},
    addEventListener(type, fn) { this.handlers[type] = fn; },
    select() {}, scrollIntoView() {}, click() {},
  };
}
const els = {};
const store = {};
const sandbox = {
  console, setTimeout, clearTimeout, TextDecoder, TextEncoder,
  document: {
    getElementById: id => (els[id] = els[id] || makeEl()),
    querySelectorAll: () => [],
    createElement: () => makeEl(),
  },
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; },
  },
  navigator: {},
  window: {},
  Blob: class {}, URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} },
};
sandbox.window = sandbox;
vm.createContext(sandbox);
const api = `
;globalThis.__api = {CHAMPS, OPPONENTS, OUR_POOL, STRATEGIES, state, assign,
  recommendations, banPriorities, fearlessLocked, winEstimate, winBreakdownFor,
  futureWeight, preserveFactor, futureDraftImpact, eliteFuturePremium,
  FUTURE_WEIGHTS, maxBipartiteMatching, matchingAtRisk, rolePoolHealth, loadSeriesPreset,
  scarcityFactor, scarcityByRole, boardScarcity, saveCostDetail, SCARCITY_STRENGTH,
  scarcityHallSurplus, scarcityJointResidual, scarcityHedgeResidual,
  importCsv, buildReport, draftPhase, simulateSeries, runSeries,
  monteCarloSeries, scoreChampion, compCurve, emptyGame, render, champByName,
  DRAFT_ORDER, usedInOtherGame, picksElsewhere, sanitizeGames, sanitizeComfort,
  loadState, shrunkWinRate, banScore, findChampion, importPlan,
  buildExportPayload, currentSimOpts, gameSide, sanitizeSides, syncSides,
  banOwners, bansRemaining, nextBanSlot, draftFeasibility, wilsonCi, escapeHtml, cleanTextLabel, sanitizeLastImport, capSkippedList, MAX_SKIPPED_RETAINED, boundedNotes, MAX_NOTES_RETAINED, champMatchesSearch,
  sanitizeOurPoolDetail, sanitizeLaneHistoryDetail,
  sanitizeAddedChampsDetail, addedChampsDropNote,
  planEntryDropNote, planMacroDropNote, planDatasetDiscardedNote,
  planNestedDropNote, planComfortRoleDropNote, planChampFieldDropNote,
  planMacroCellDropNote, planBanPriorDropNote, planSplitRoleDropNote,
  planMacroSideDropNote, planEntryListDropNote, planPoolDropNote,
  laneInvalidNote, planFieldTypeNote, planLaneShapeNote,
  planMacroShapeNote, planComfortClampNote, planPoolClampNote,
  planBanPriorClampNote, planMacroClampNote, planAddedFieldNote,
  planSettingsNote, boardRepairNote, saveState, autosaveStatus,
  sourceLabelFor, planSourceLabelNote, autosaveSettingsNote,
  planLastImportNote, datasetRoundingNote, datasetDerivedNote,
  laneDerivedNote,
  discardUnreadableAutosave, AUTOSAVE_BACKUP_KEY,
  ourPoolTruncationNote, laneTruncationNote,
  MAX_OUR_POOL_ROWS, MAX_OUR_POOL_PICKS,
  rankRecommendations, banPriorityScore, fearlessSaveCost, dataQuality,
  clearBan, undo, redo, loadSimulation, repairBanSlots,
  damageShares, damageBonus, damagePenalty, compAudit, laneMatchups,
  earlyObjectiveCall, fearlessRunway, laneScore, vulnerability, banContext,
  banThreatScore, derivedProficiency, ourPool, sanitizeOurPool, profOf,
  laneMatchupRaw, laneMatchupBonus, opponentForecast, compExposure,
  ownUseCost, opponentBanScore, opponentBanForecast, draftSequence,
  turnContext, goneProbability, counterEffective, tagSynergyBonus,
  synergyBonus, counterBonus, projectedCurve, parseCsvRecords,
  lanePriorityEdge, formatClock, resetClock, toggleClock,
  damagePenaltyImputed, replacementGaps, banGapAdjust, opponentPickScore,
  comfortGamesValue, parseCount, comfortAvg, comfortProficiencyValue,
  blindRisk, profAnywhere, invalidateSims, pairPlan, roleUrgency, draftPair,
  seriesAudit, opponentThreats, seriesLeverage, seriesWinProb, demoStep,
  slotCandidates, explainRecommendation, mapCsvHeader, findCsvHeader,
  parseWinRate, clearSlot, tickClock, opponentForecast,
  DEMO_STEPS, THREAT_WIN_WEIGHT, FUTURE_P_SHRINK,
  comfortEntries, comfortEntryForSlot, comfortBestEntry, comfortBanThreat,
  ownUseCostFor, comfortFlexByRole, ourFlexByRole,
  OPP_FLEX_CREDIT, COMFORT_FLEX_PENALTY,
  macroProfile, macroProvenance, sanitizeMacro, shrunkMacroRate, banPhasePlan,
  macroSideDetail, macroSideSummary, sanitizeMacroSide,
  macroObjSideDetail, macroHeatSideDetail, MACRO_SHARE_SHRINK_K,
  macroObjCurve, macroObjCoverage, MACRO_OBJ_SMOOTH_W1, MACRO_OBJ_SMOOTH_W2,
  MACRO_OBJ_COVERAGE_FLAG, MACRO_OBJ_SD_ASSUMED,
  MACRO_SIDE_OTHER_WEIGHT, MACRO_SIDE_UNKNOWN_WEIGHT,
  ourPoolSideDetail, ourPoolSideSummary, sanitizeOurPoolSide,
  OUR_POOL_SIDE_OTHER_WEIGHT, OUR_POOL_SIDE_UNKNOWN_WEIGHT,
  OUR_POOL_SIDE_MIN_GAMES,
  BAN_PHASE_CTX_WEIGHT, expectedFutureGames, banBurnExponent,
  banBurnAdjust, pickPropensityEstimate, profPropensityEstimate,
  BAN_BURN_HORIZON_FLOOR, BAN_BURN_RATE, seriesHistory, historySummary, historyBanBonus,
  denyBurnBonus, DENY_BURN_RATE, DENY_BURN_CAP, DENY_EDGE_DIVISOR,
  historyPickBonus, historyBanStyleBonus, historyTagShare,
  HISTORY_BAN_WEIGHT, HISTORY_BAN_PHASE2_FACTOR, HISTORY_TAG_WEIGHT,
  BAN_STYLE_WEIGHT, emptyHistory, historyDamageFeature,
  historyBanDamageBonus, expectedApByRole,
  HISTORY_DAMAGE_WEIGHT, BAN_DAMAGE_WEIGHT, DAMAGE_RESID_SHRINK,
  champProvenance, sanitizeChampOverride, applyChampOverride,
  createMonteCarloRun, startMonteCarlo, cancelMonteCarlo,
  applyAddedChamps, sanitizeAddedChamps, champProvenance,
  recommendationRobustness, ROBUSTNESS_META_SEARCH, comfort,
  MATCH_HALF_LIFE, fmtGames, mapMatchHeader, findMatchHeader,
  sanitizeBanPrior, banPriorBonus, banPriorDetail, banPriorSummary,
  comfortPooled, comfortForSide, comfortSideDetail, comfortSideSummary,
  sanitizeComfortSide, COMFORT_SIDE_OTHER_WEIGHT,
  COMFORT_SIDE_UNKNOWN_WEIGHT,
  expectedBanShares, BAN_PRIOR_WEIGHT, BAN_PRIOR_SHRINK,
  BAN_PRIOR_OTHER_WEIGHT, BAN_PRIOR_UNKNOWN_WEIGHT,
  BAN_PRIOR_PHASE_WEIGHT, BAN_PRIOR_PHASE_SHRINK,
  BAN_PRIOR_PHASE2_FACTOR, nextOpponentBanPhase,
  comfortPhaseDetail, comfortPhaseSummary, sanitizeComfortPhase,
  nextOpponentPickPhase, COMFORT_PHASE_WEIGHT, COMFORT_PHASE_SHRINK,
  COMFORT_PHASE2_FACTOR,
  ourPoolPhaseDetail, ourPoolPhaseSummary, sanitizeOurPoolPhase,
  laneHistoryDetail, laneHistorySummary, sanitizeLaneHistory,
  sanitizePickPhases, pickPhasesFromOrder,
  sideChoiceRead, SIDE_CHOICE_W, SIDE_CHOICE_K, SIDE_CHOICE_EDGE,
  SIDE_CHOICE_MACRO_W, SIDE_CHOICE_BAN_W, SIDE_CHOICE_GOLD_DIV,
  sanitizeLaneSide, laneSideBaselines, LANE_HIST_SIDE_SHRINK,
  LANE_HIST_SHRINK, LANE_HIST_SCALE, LANE_HIST_CAP,
  banH2hDetail, banH2hReason, opponentBanScoreDetail, BAN_H2H_WEIGHT,
  answerBanRiskShares, answerBanExposure,
  nextOurPickPhase, OUR_POOL_PHASE_WEIGHT, OUR_POOL_PHASE_SHRINK,
  OUR_POOL_PHASE2_FACTOR,
  MAX_ADDED_CHAMPS, PLACEHOLDER_CHAMP,
  decodeImportBytes, readImportFile, MAX_IMPORT_BYTES,
  dropHasFiles, guardMissedFileDrop,
  noteExternalAutosave, guardExternalAutosave,
  parseMacroMetric, MACRO_SHRINK_K, GOLD_SHRINK_K,
  get clockSeconds(){return clockSeconds;},
  get comfortOverride(){return comfortOverride;},
  get ourPoolOverride(){return ourPoolOverride;},
  get simResult(){return simResult;},
  get mcResult(){return mcResult;},
  get lastImport(){return lastImport;},
  get demoCurrent(){return demoCurrent;},
  get macroOverride(){return macroOverride;},
  get champOverride(){return champOverride;},
  get mcRun(){return mcRun;},
  get addedChamps(){return addedChamps;},
  get banPrior(){return banPrior;},
  get laneHistory(){return laneHistory;},
  get comfortSide(){return comfortSide;},
  get comfortPhase(){return comfortPhase;},
  get macroSide(){return macroSide;},
  get ourPoolSide(){return ourPoolSide;},
  get ourPoolPhase(){return ourPoolPhase;}};`;
vm.runInContext(script + api, sandbox);
const A = sandbox.__api;

/* Data scale: a Fearless Bo5 locks 50 champions, so the pool must exceed 50 */
check("75 champions (15 per role, v22 pool expansion)", A.CHAMPS.length === 75 &&
  ["Top","Jungle","Mid","ADC","Support"].every(r => A.CHAMPS.filter(c => c.role === r).length === 15));
check("champion names unique", new Set(A.CHAMPS.map(c => c.name)).size === 75);
check("3 opponent profiles", A.OPPONENTS.length === 3);
check("our pool: 5 starters x 6 comfort picks, all real pool champions",
  A.OUR_POOL.length === 5 && A.OUR_POOL.every(r => r.picks.length === 6 &&
    r.picks.every(([n]) => A.CHAMPS.some(c => c.name === n))));

/* Recommendations: auditable breakdown */
const recs = A.recommendations();
check("8 recommendations", recs.length === 8);
check("every breakdown sums exactly to its total",
  recs.every(r => r.parts.reduce((s, p) => s + p.value, 0) === r.score));
check("recommendations sorted descending",
  recs.every((r, i) => i === 0 || recs[i - 1].score >= r.score));
check("ban priorities: 6 full-pool rows with reasons", A.banPriorities().length === 6 &&
  A.banPriorities().every(b => b.reason.includes("comfort games")
    || b.reason.includes("meta threat")));

/* Draft phase guidance */
check("empty game starts at Ban phase 1 step 1",
  A.draftPhase(A.emptyGame()).label === "Ban phase 1" && A.draftPhase(A.emptyGame()).step === 1);
const full = { ours: ["Aatrox","Vi","Ahri","Ashe","Nautilus"],
               opp: ["Rumble","Sejuani","Taliyah","Kai'Sa","Rakan"], bans: [] };
check("10 picks = draft complete", A.draftPhase(full).label === "Draft complete");

/* Assign + Fearless lock (regression vs v1) */
els.target.value = "ours";
A.assign("Ahri");
check("pick lands in Mid slot", A.state.games[0].ours[2] === "Ahri");
A.assign("Ahri");
check("duplicate pick rejected", A.state.games[0].ours.filter(n => n === "Ahri").length === 1);
A.state.game = 1;
check("Game 2 locks Game 1 pick", A.fearlessLocked().has("Ahri"));
A.assign("Ahri");
check("locked pick cannot be drafted in Game 2",
  !A.state.games[1].ours.includes("Ahri") && !A.state.games[1].opp.includes("Ahri"));
check("recommendations exclude locked champions",
  A.recommendations().every(r => r.c.name !== "Ahri"));
A.state.game = 0;

/* Win estimate bounds */
const wp = A.winEstimate();
check("win estimate within 5-95", wp >= 5 && wp <= 95);

/* Bo5 simulation */
const sim = A.simulateSeries({ draftAll: true });
check("planning-mode simulation drafts all 5 games", sim.games.length === 5);
check("every simulated game has 10 picks and 10 bans",
  sim.games.every(g => g.ours.concat(g.opp).filter(Boolean).length === 10 && g.bans.length === 10));
const simPicks = sim.games.flatMap(g => g.ours.concat(g.opp));
check("Fearless respected across simulated series (50 unique picks)",
  new Set(simPicks).size === 50);
check("no simulated pick was banned in its own game",
  sim.games.every(g => g.ours.concat(g.opp).every(n => !g.bans.includes(n))));
check("sides alternate each game",
  sim.games.every((g, i) => i === 0 || g.side !== sim.games[i - 1].side));
check("locked count grows by 10 per game, ends at 50",
  sim.games.every((g, i) => g.lockedAfter === (i + 1) * 10) && sim.lockedTotal === 50);
check("series score consistent with game outcomes",
  sim.ourWins === sim.games.filter(g => g.weWin).length &&
  sim.ourWins + sim.oppWins === 5);
check("simulation is reproducible (same seed, same result)",
  JSON.stringify(A.simulateSeries({ draftAll: true, seed: 42 })) ===
  JSON.stringify(A.simulateSeries({ draftAll: true, seed: 42 })));
check("clinch mode stops at 3 wins",
  (() => { const s = A.simulateSeries({ draftAll: false, seed: 7 });
           return s.ourWins === 3 || s.oppWins === 3; })());
check("simulation did not overwrite the manual board",
  A.state.games[0].ours[2] === "Ahri" && A.state.games[1].ours.every(n => n === null));

/* CSV import robustness */
let r = A.importCsv("champion,games,wins\nAhri,16,12\nVi,14,10\n", "test");
check("basic CSV imports 2 champions", r.ok === 2 && A.comfortOverride.Ahri[0] === 16);
check("ban priority recomputed after import (drafted Ahri excluded, Vi top comfort, burn-discounted in Game 1)",
  A.banPriorities(75).filter(b => b.comfort)[0].name === "Vi" &&
  A.banPriorities(75).find(b => b.name === "Vi").burnDiscount > 5 &&
  A.banPriorities().every(b => b.name !== "Ahri"));
r = A.importCsv("name,played,win,extra\n\"Kai'Sa\",10,6,x\nahri,4,3,y\n", "aliases");
check("header aliases + quoted field + case-insensitive name", r.ok === 2 &&
  A.comfortOverride["Kai'Sa"][0] === 10 && A.comfortOverride.Ahri[0] === 4);
r = A.importCsv("champion,games,wins\nAhri,10,8\nAhri,5,2\nNotAChamp,9,9\nVi,-1,0\nAshe,5,9\n", "messy");
check("duplicate rows merged", A.comfortOverride.Ahri[0] === 15 && A.comfortOverride.Ahri[1] === 10);
check("unknown champion rejected with reason",
  r.skipped.some(s => s.reason.includes("unknown champion")));
check("invalid games rejected with reason",
  r.skipped.some(s => s.reason.includes("positive number")));
check("wins>games clamped and reported",
  A.comfortOverride.Ashe[1] === 5 && r.skipped.some(s => s.reason.includes("clamped")));
r = A.importCsv("garbage\nmore garbage\n", "bad");
check("garbage CSV gracefully rejected (no crash, null or 0 ok)", r === null || r.ok === 0);

/* Report depth */
A.simulateSeries({ draftAll: true });
const report = A.buildReport();
check("report covers series overview, pool risks, tailored macro plan, simulation",
  report.includes("Series overview:") && report.includes("pool-depth risks") &&
  report.includes("Macro plan (tailored") && report.includes("Bo5 simulation"));
check("report labels data source honestly", /Data note:/.test(report));
check("report shows recommendation component breakdown",
  /Top next picks[\s\S]*Meta strength/.test(report));

/* Autosave */
check("board autosaved to localStorage", typeof store["draftlens-v2"] === "string" &&
  JSON.parse(store["draftlens-v2"]).games.length === 5);

/* Rendered HTML smoke checks (via stub-captured innerHTML) */
check("phase banner rendered", els.phaseBanner.innerHTML.includes("Game 1"));
check("series strip rendered for 5 games", (els.seriesStrip.innerHTML.match(/Game \d/g) || []).length === 5);
check("recommendation breakdown + draft button rendered",
  els.recs.innerHTML.includes("auditable breakdown") && els.recs.innerHTML.includes("data-draft"));
A.render(); // v15: CSV imports above cleared the stale sim; re-render fresh one
check("simulation timeline rendered", els.simResults.innerHTML.includes("Series result (simulated)"));
check("win-probability bar rendered", els.winprob.innerHTML.includes("winbar"));

/* ---- v3: strategy presets, role-filtered recommendations ---- */
check("4 strategy presets", Object.keys(A.STRATEGIES).length === 4);
A.state.game = 0; A.state.strategy = "balanced";
A.state.games[0] = { ours: ["K'Sante", "Vi", "Ahri", "Ashe", null],
                     opp: [null, null, null, null, null], bans: [] };
check("recommendations only for still-open roles",
  A.recommendations().length > 0 &&
  A.recommendations().every(r => r.c.role === "Support"));
A.state.games[0] = A.emptyGame();
const emptyCtx = { ours: [null,null,null,null,null], opp: [null,null,null,null,null],
                   gameIdx: 0, comfort: {} };
const jinx8 = A.champByName("Jinx"), renekton = A.champByName("Renekton");
check("scaling preset rates late scaler above early preset",
  A.scoreChampion(jinx8, { ...emptyCtx, strategy: "scaling" }).score >
  A.scoreChampion(jinx8, { ...emptyCtx, strategy: "early" }).score);
check("early preset rates early bully above scaling preset",
  A.scoreChampion(renekton, { ...emptyCtx, strategy: "early" }).score >
  A.scoreChampion(renekton, { ...emptyCtx, strategy: "scaling" }).score);
check("breakdowns sum exactly under every strategy",
  Object.keys(A.STRATEGIES).every(strategy =>
    A.CHAMPS.every(c => { const r = A.scoreChampion(c, { ...emptyCtx, strategy });
      return r.parts.reduce((sum, p) => sum + p.value, 0) === r.score; })));

/* ---- v3: enriched win model ---- */
const demoOurs = ["K'Sante","Vi","Ahri","Ashe","Nautilus"];
const demoOpp = ["Rumble","Sejuani","Taliyah","Kai'Sa","Rakan"];
const wb = A.winBreakdownFor(demoOurs, demoOpp, { side: "blue" });
check("win breakdown components sum to prob-50 (within rounding)",
  Math.abs(50 + wb.parts.reduce((sum, p) => sum + p.value, 0) - wb.prob) <= 1);
check("win confidence high for full draft, low for empty draft",
  wb.confidence === "high" &&
  A.winBreakdownFor([null,null,null,null,null], [null,null,null,null,null],
    { side: "blue" }).confidence.startsWith("low"));
check("empty draft shrinks to ~50%",
  Math.abs(A.winBreakdownFor([null,null,null,null,null],
    [null,null,null,null,null], { side: "blue" }).prob - 50) <= 1);
check("blue side edge raises estimate vs red, same comps",
  A.winBreakdownFor(demoOurs, demoOpp, { side: "blue" }).prob >
  A.winBreakdownFor(demoOurs, demoOpp, { side: "red" }).prob);

/* ---- v3: softmax simulation + Monte Carlo ---- */
const greedy1 = A.runSeries({ draftAll: true, seed: 1, temperature: 0 });
const greedy2 = A.runSeries({ draftAll: true, seed: 999, temperature: 0 });
check("temperature 0 is fully greedy (seed-independent picks)",
  JSON.stringify(greedy1.games.map(g => g.ours)) ===
  JSON.stringify(greedy2.games.map(g => g.ours)));
const g1Comps = new Set();
for (let seed = 1; seed <= 40; seed++)
  g1Comps.add(A.runSeries({ draftAll: true, seed, temperature: 3 })
               .games[0].ours.join(","));
check("temperature 3 gives diverse Game-1 comps (>20/40 seeds)", g1Comps.size > 20);
const simBefore = A.simResult;
A.runSeries({ draftAll: true, seed: 5 });
check("runSeries does not overwrite displayed simulation", A.simResult === simBefore);
A.state.games[0].ours[2] = "Ahri";
const mc = A.monteCarloSeries({ runs: 50, seedBase: 42 });
check("Monte Carlo scorelines sum to runs",
  Object.values(mc.scorelines).reduce((a, b) => a + b, 0) === 50);
check("Monte Carlo aggregates in range",
  mc.seriesWinPct >= 0 && mc.seriesWinPct <= 100 &&
  mc.avgGames >= 3 && mc.avgGames <= 5 && mc.mostPicked.length === 5);
check("Monte Carlo reproducible for same seed base",
  JSON.stringify(A.monteCarloSeries({ runs: 50, seedBase: 42 })) ===
  JSON.stringify(mc));
check("Monte Carlo did not overwrite the manual board",
  A.state.games[0].ours[2] === "Ahri");
check("simulation records seed/temperature/strategy",
  (() => { const r = A.simulateSeries({ draftAll: true, seed: 123 });
           return r.seed === 123 && r.temperature === 3 &&
                  r.strategy === A.state.strategy; })());
const report3 = A.buildReport();
check("report includes strategy, win breakdown and Monte Carlo",
  report3.includes("strategy:") && report3.includes("Monte Carlo (50") &&
  report3.includes("Power-curve edge"));
A.render();
check("Monte Carlo panel rendered with distribution",
  els.mcResults.innerHTML.includes("Monte Carlo: 50 series") &&
  els.mcResults.innerHTML.includes("distrow"));
check("win component breakdown rendered", els.winprob.innerHTML.includes("winparts"));
check("champion power bars + recommendation role badges rendered",
  els.pool.innerHTML.includes("powerbars") && els.recs.innerHTML.includes("rolebadge"));
check("autosave persists strategy and seed",
  (() => { const saved = JSON.parse(store["draftlens-v2"]);
           return saved.strategy === A.state.strategy &&
                  typeof saved.seed === "number"; })());
check("export payload is version 67 with Monte Carlo",
  html.includes("version:96") && html.includes("monteCarlo:mcResult"));
check("strategy/seed/Monte Carlo controls present in UI",
  html.includes('id="strategy"') && html.includes('id="simSeed"') &&
  html.includes('id="mcBtn"'));
check("accessibility: focus-visible + reduced-motion styles",
  html.includes("focus-visible") && html.includes("prefers-reduced-motion"));

/* ---- v4: snake-order phase guidance, exhaustive over 20 steps x 2 sides ---- */
const ORDER_SEQ = [
  ...A.DRAFT_ORDER.ban1.map(c => ["ban", c]),
  ...A.DRAFT_ORDER.pick1.map(c => ["pick", c]),
  ...A.DRAFT_ORDER.ban2.map(c => ["ban", c]),
  ...A.DRAFT_ORDER.pick2.map(c => ["pick", c])];
for (const side of ["blue", "red"]) {
  A.state.side = side;
  let bans = 0, picks = 0, correct = 0;
  ORDER_SEQ.forEach(([type, colour], i) => {
    const g = A.emptyGame();
    g.bans = Array.from({ length: bans }, (_, j) => "B" + j);
    g.banSlots = Array.from({ length: bans }, (_, j) => j);
    /* v46: guidance reads per-team counts, so the prefix board must
       credit picks to the team that actually made them (v45 filled
       ours first and totals-only guidance could not tell). */
    const donePicks = ORDER_SEQ.slice(0, i).filter(([t]) => t === "pick");
    for (const team of ["ours", "opp"]) {
      const n = donePicks.filter(([, c]) =>
        (c === side ? "ours" : "opp") === team).length;
      for (let s2 = 0; s2 < n; s2++) g[team][s2] = "P" + team + s2;
    }
    const ph = A.draftPhase(g);
    const want = type === "ban" ? "ban" : (colour === side ? "ours" : "opp");
    if (ph.target === want && ph.step === i + 1) correct++;
    if (type === "ban") bans++; else picks++;
  });
  check("phase guidance exact for " + side + " side (20/20 steps)", correct === 20);
}
A.state.side = "blue";

/* ---- v4: cross-game Fearless enforcement (both directions) ---- */
els.autoTarget.checked = false;
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 2; els.target.value = "ours"; A.assign("Ahri");
A.state.game = 0;
A.importCsv("champion,games,wins\nAhri,16,12\nVi,14,10\n", "v4");
check("recommendations exclude champion planned in a later game",
  A.recommendations().every(r => r.c.name !== "Ahri"));
check("ban priorities exclude champion planned in a later game",
  A.banPriorities().every(b => b.name !== "Ahri") && A.banPriorities()[0].name === "Vi");
els.target.value = "ours"; A.assign("Ahri");
check("picking a later-game champion in Game 1 is blocked with explanation",
  !A.state.games[0].ours.includes("Ahri") && els.msg.textContent.includes("Game 3"));
els.target.value = "ban"; A.assign("Ahri");
check("banning a later-game champion this game is still legal",
  A.state.games[0].bans.includes("Ahri"));
A.state.games[0].bans = [];

/* ---- v4: flex / off-role picks are allowed but flagged ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;
els.target.value = "ours"; A.assign("K'Sante");
els.target.value = "ours"; A.assign("Ahri");
els.target.value = "ours"; A.assign("Syndra");
check("off-role pick lands in first empty slot and is flagged flex",
  A.state.games[0].ours[1] === "Syndra" && els.msg.textContent.includes("Flex")
  && els.ourSlots.innerHTML.includes("flex (Mid)"));

/* ---- v4: ban-score shrinkage (experiment-chosen formula) ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.importCsv("champion,games,wins\nAhri,1,1\nVi,14,10\nKai'Sa,12,7\n", "shrink");
const shrinkBans = A.banPriorities();
check("1-0 record no longer outranks proven comfort (Vi first, Ahri below meta threats)",
  shrinkBans[0].name === "Vi"
  && !shrinkBans.slice(0, 3).some(b => b.name === "Ahri"));
check("ban reason shows shrunk win rate for comfort rows, meta threat otherwise",
  shrinkBans.filter(b => b.comfort).every(b => b.reason.includes("shrunk"))
  && shrinkBans.some(b => !b.comfort && b.reason.includes("meta threat"))
  && Math.round(A.shrunkWinRate(1, 1)) === 60
  && Math.round(A.shrunkWinRate(14, 10)) === 67);

/* ---- v4: CSV delimiters, name variants, win-rate column, integers ---- */
let r4 = A.importCsv("champion;games;wins\nKaisa;12;7\nLeeSin;10;6\nJarvan;8;5\n", "semi");
check("semicolon CSV + name variants (Kaisa/LeeSin/Jarvan) import canonically",
  r4.ok === 3 && A.comfortOverride["Kai'Sa"][0] === 12
  && A.comfortOverride["Lee Sin"][0] === 10
  && A.comfortOverride["Jarvan IV"][0] === 8);
r4 = A.importCsv("champion\tgames\twinrate\nAhri\t10\t70%\nVi\t10\t0.6\n", "tab-rate");
check("tab CSV + win-rate column converts to wins",
  r4.ok === 2 && A.comfortOverride.Ahri[1] === 7 && A.comfortOverride.Vi[1] === 6);
r4 = A.importCsv("champion,games,wins\nAhri,2.5,1.5\n", "frac");
check("fractional games/wins rejected with reason",
  r4.ok === 0 && r4.skipped.some(s => s.reason.includes("whole numbers")));
check("name matching is exact-after-normalisation, never fuzzy",
  A.findChampion("Kaisa").name === "Kai'Sa" && A.findChampion("Yasuo") === null
  && A.findChampion("Ash") === null);

/* ---- v4: sanitizers + corrupt autosave cannot crash startup ---- */
const cleaned = A.sanitizeGames([
  { ours: ["Ahri", "Ahri", "NotAChamp", null, null], opp: "bad", bans: ["Ahri", "Vi", "Vi"] },
  null, 1, "x", []]);
check("sanitizeGames drops unknown/duplicate/malformed entries and counts them",
  cleaned.games[0].ours[0] === "Ahri" && cleaned.games[0].bans.join() === "Vi"
  && cleaned.dropped >= 5 && cleaned.games.length === 5);
check("sanitizeComfort drops zero-game and unknown rows, clamps wins",
  JSON.stringify(A.sanitizeComfort({ Ahri: [0, 0], Vi: [10, 12], Nope: [5, 5] }))
  === JSON.stringify({ Vi: [10, 10] }));
store["draftlens-v2"] = JSON.stringify({ games: [{ ours: ["NotAChamp", null, null, null, null],
  opp: [null, null, null, null, null], bans: [] }, null, 1, "x", []],
  comfortOverride: { Ahri: [0, 0] } });
let loadOk = false;
try { loadOk = A.loadState(); A.render(); } catch (e) { loadOk = false; }
check("corrupt autosave loads sanitized instead of crashing",
  loadOk && A.state.games[0].ours.every(n => n === null) && A.comfortOverride === null);

/* ---- v4: conditional simulation from the live series ---- */
A.state.oppIdx = 0; A.state.side = "blue"; A.state.strategy = "balanced";
A.state.games = [
  { ours: ["K'Sante", "Vi", "Ahri", "Ashe", "Nautilus"],
    opp: ["Rumble", "Sejuani", "Taliyah", "Kai'Sa", "Rakan"], bans: [] },
  { ours: ["Aatrox", "Xin Zhao", "Orianna", "Varus", "Renata"],
    opp: ["Camille", "Maokai", "Azir", "Ezreal", "Lulu"], bans: [] },
  { ours: [null, null, "Syndra", null, null],
    opp: [null, null, null, null, null], bans: ["Jinx"] },
  A.emptyGame(), A.emptyGame()];
A.state.game = 2; A.state.scoreUs = 1; A.state.scoreThem = 1;
const locked20 = A.state.games.slice(0, 2)
  .flatMap(g => g.ours.concat(g.opp));
A.currentSimOpts(); // materialise the stub element (checked=true in stub)
els.simFromCurrent.checked = true;
const condOpts = A.currentSimOpts();
check("currentSimOpts captures score, locks and partial draft",
  condOpts.fromCurrent && condOpts.startGame === 2 && condOpts.ourWins === 1
  && condOpts.initialLocked.length === 20
  && condOpts.initialGame.ours[2] === "Syndra");
els.simFromCurrent.checked = false;
check("currentSimOpts is empty when the toggle is off",
  Object.keys(A.currentSimOpts()).length === 0);
const cond = A.runSeries({ ...condOpts, draftAll: false, seed: 5 });
check("conditional clinch sim starts at Game 3 and keeps the partial draft",
  cond.games[0].game === 3 && cond.games[0].ours[2] === "Syndra"
  && cond.games[0].bans.includes("Jinx") && cond.games[0].bans.length === 10
  && cond.games[0].ours.concat(cond.games[0].opp).filter(Boolean).length === 10);
check("conditional sim never reuses locked champions and clinches from 1-1",
  cond.games.every(g => g.ours.concat(g.opp).every(n => !locked20.includes(n)))
  && (cond.ourWins === 3 || cond.oppWins === 3) && cond.games.length <= 3
  && cond.lockedTotal === 20 + 10 * cond.games.length);
check("conditional sim sides alternate from the current game's side",
  cond.games.every((g, i) => g.side === (i % 2 === 0 ? "blue" : "red")));
const condPlan = A.runSeries({ ...condOpts, draftAll: true, seed: 5 });
check("conditional planning sim drafts Games 3-5 to 50 locked",
  condPlan.games.length === 3 && condPlan.games[2].game === 5
  && condPlan.lockedTotal === 50);
check("conditional sim did not overwrite the manual partial draft",
  A.state.games[2].ours[2] === "Syndra"
  && A.state.games[2].ours.filter(Boolean).length === 1);
const condMc = A.monteCarloSeries({ ...condOpts, runs: 60, seedBase: 42 });
check("conditional Monte Carlo scorelines are reachable from 1-1 only",
  Object.keys(condMc.scorelines).every(k => ["3–1", "3–2", "2–3", "1–3"].includes(k))
  && Object.values(condMc.scorelines).reduce((a, b) => a + b, 0) === 60
  && condMc.avgGames <= 3 && condMc.startGame === 2);
let condStressOk = true;
for (let start = 1; start <= 4 && condStressOk; start++) {
  const locked = ["Top", "Jungle", "Mid", "ADC", "Support"]
    .flatMap(role => A.CHAMPS.filter(c => c.role === role).slice(0, start * 2).map(c => c.name));
  for (let seed = 1; seed <= 25; seed++) {
    const rr = A.runSeries({ draftAll: true, seed, startGame: start,
      ourWins: Math.min(2, start - 1), oppWins: 0, initialLocked: locked,
      initialGame: A.emptyGame(), startSide: seed % 2 ? "blue" : "red" });
    const picks = rr.games.flatMap(g => g.ours.concat(g.opp));
    if (rr.games.length !== 5 - start || rr.lockedTotal !== 50
      || new Set(picks).size !== picks.length
      || picks.some(n => locked.includes(n))
      || rr.games.some(g => g.bans.length !== 10
        || g.ours.concat(g.opp).filter(Boolean).length !== 10))
      condStressOk = false;
  }
}
check("conditional planning stress: 4 start games x 25 seeds, all invariants hold",
  condStressOk);

/* ---- v4: draft-plan JSON round-trip ---- */
A.importCsv("champion,games,wins\nAhri,16,12\nVi,14,10\n", "roundtrip");
A.state.scoreUs = 2; A.state.scoreThem = 1; A.state.game = 2;
const payload = A.buildExportPayload();
check("export payload carries score and comfort data for round-trip",
  payload.version === 96 && payload.scoreUs === 2
  && payload.comfortOverride.Ahri[0] === 16);
const savedGames = JSON.stringify(payload.games);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.scoreUs = 0; A.state.scoreThem = 0;
const imp = A.importPlan(JSON.stringify(payload), "plan.json");
check("JSON import restores board, score and comfort data exactly",
  imp && imp.ok && JSON.stringify(A.state.games) === savedGames
  && A.state.scoreUs === 2 && A.state.scoreThem === 1
  && A.comfortOverride.Ahri[0] === 16);
check("garbage JSON import rejected without touching the board",
  A.importPlan("not json", "bad.json") === null
  && JSON.stringify(A.state.games) === savedGames);
const impBad = A.importPlan(JSON.stringify({ games: [
  { ours: ["Ahri", "Ahri", "Nope", null, null], opp: [], bans: ["Ahri"] }] }), "messy.json");
check("messy JSON import sanitizes and reports dropped entries",
  impBad && impBad.dropped >= 3 && A.state.games[0].ours[0] === "Ahri"
  && A.state.games[0].bans.length === 0);
A.state.scoreUs = 2; A.render();
check("autosave persists series score",
  JSON.parse(store["draftlens-v2"]).scoreUs === 2);
check("score / conditional-sim / JSON-import controls present in UI",
  html.includes('id="scoreUs"') && html.includes('id="simFromCurrent"')
  && html.includes('id="jsonFile"'));

/* ---- v5: per-game side, ban ownership, feasibility ---- */
A.state.oppIdx = 0; A.state.strategy = "balanced";
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.side = "blue"; A.state.scoreUs = 0; A.state.scoreThem = 0;
check("sides default to alternating per game",
  [0,1,2,3,4].map(i => A.gameSide(i)).join() === "blue,red,blue,red,blue");
A.state.game = 1; A.state.side = A.gameSide(1);
check("Game 2 phase guidance uses red side (first ban is opponent's)",
  A.draftPhase(A.emptyGame()).detail.includes("opponent ban, blue side"));
A.state.side = "blue"; A.syncSides(); // coach overrides Game 2 to blue
check("side override edits only the current game",
  A.state.sides.join() === "blue,blue,blue,red,blue" && A.gameSide(3) === "red");
check("sanitizeSides keeps valid, repairs malformed to alternating",
  A.sanitizeSides(["red","red","x",null,"blue"], "blue").join() === "red,red,blue,red,blue"
  && A.sanitizeSides("junk", "red").join() === "red,blue,red,blue,red");
A.state.game = 0; A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
const ownersBlue = A.banOwners({ bans: ["A","B","C","D","E","F","G","H","I","J"] }, "blue");
check("ban ownership by draft order (blue: 5 ours / 5 theirs, phase split)",
  ownersBlue.filter(o => o.team === "ours").length === 5
  && ownersBlue.filter(o => o.team === "opp").length === 5
  && ownersBlue.slice(0,6).every(o => o.phase === 1)
  && ownersBlue.slice(6).every(o => o.phase === 2)
  && ownersBlue[0].team === "ours" && ownersBlue[6].team === "opp");
check("ban ownership flips with red side",
  A.banOwners({ bans: ["A","B"] }, "red")[0].team === "opp");
/* feasibility: Game 5, 8 Mids locked in Games 1-4, last 4 banned */
const mids = A.CHAMPS.filter(c => c.role === "Mid").map(c => c.name);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
for (let gi = 0; gi < 4; gi++) {
  A.state.games[gi].ours[2] = mids[gi*2];
  A.state.games[gi].opp[2] = mids[gi*2+1];
}
A.state.games[4].bans = mids.slice(8);
A.state.game = 4; A.state.side = A.gameSide(4); A.render();
const feas = A.draftFeasibility(4);
check("feasibility flags role with no natural pick left",
  !feas.ok && feas.blocked.length === 1 && feas.blocked[0].role === "Mid"
  && feas.blocked[0].remaining === 0 && feas.blocked[0].needed === 2);
check("feasibility warning rendered and in report",
  els.feasWarn.innerHTML.includes("no natural Mid")
  && A.buildReport().includes("Draft feasibility"));
A.state.games[4].bans = mids.slice(8, 13); // 2 Mids left for 2 slots = tight (15-pool)
check("feasibility flags exactly-tight role",
  A.draftFeasibility(4).ok && A.draftFeasibility(4).tight
    .some(r => r.role === "Mid" && r.remaining === 2));

/* ---- v5: recommendation role coverage + series-aware save cost ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.side = "blue"; A.state.oppIdx = 2; A.state.strategy = "comfort";
A.importCsv("champion,games,wins\nAhri,10,6\n", "v5-reset"); // clear prior override shape
A.state.oppIdx = 2;
const covRecs = A.recommendations();
check("recommendations include best pick for every open role (ADC no longer dropped)",
  ["Top","Jungle","Mid","ADC","Support"].every(r => covRecs.some(x => x.c.role === r))
  && covRecs.filter(x => x.roleBest).length === 5 && covRecs.length === 8);
const fakeScored = [
  ...Array.from({length: 8}, (_, i) => ({ c: { name: "M"+i, role: "Mid" }, score: 100 - i })),
  { c: { name: "BestADC", role: "ADC" }, score: 50 }];
check("rankRecommendations guarantee keeps role best that pure top-8 drops",
  A.rankRecommendations(fakeScored, ["Mid","ADC"], 8, "guarantee")
    .some(x => x.c.name === "BestADC")
  && !A.rankRecommendations(fakeScored, ["Mid","ADC"], 8, "top")
    .some(x => x.c.name === "BestADC"));
A.state.oppIdx = 0; A.state.strategy = "balanced";
const ahri = A.champByName("Ahri");
const baseCtx = { ours: [null,null,null,null,null], opp: [null,null,null,null,null],
  comfort: A.OPPONENTS[0].comfort, strategy: "balanced" };
check("save cost waived in must-win game, charged in Game 4, zero in Game 5",
  A.fearlessSaveCost(ahri, 93, { ...baseCtx, gameIdx: 2, ourWins: 0, oppWins: 2 },
    { future: 1 }) === 0
  && A.fearlessSaveCost(ahri, 93, { ...baseCtx, gameIdx: 3, ourWins: 2, oppWins: 1 },
    { future: 1 }) < 0
  && A.fearlessSaveCost(ahri, 93, { ...baseCtx, gameIdx: 4, ourWins: 2, oppWins: 2 },
    { future: 1 }) === 0);
check("match-point clinch discount lowers save cost vs no-clinch variant",
  Math.abs(A.fearlessSaveCost(ahri, 93,
      { ...baseCtx, gameIdx: 0, ourWins: 2, oppWins: 0 }, { future: 1 }))
  <= Math.abs(A.fearlessSaveCost(ahri, 93,
      { ...baseCtx, gameIdx: 0, ourWins: 2, oppWins: 0, saveMode: "context-noclinch" },
      { future: 1 })));
A.state.scoreUs = 0; A.state.scoreThem = 2; A.state.game = 2; A.state.side = A.gameSide(2);
const mustWinRecs = A.recommendations();
check("must-win recommendations show waived save cost and still sum exactly",
  mustWinRecs.every(r => r.parts.reduce((a, p) => a + p.value, 0) === r.score)
  && mustWinRecs.some(r => r.parts.some(p => p.label.includes("waived"))));
A.state.scoreUs = 0; A.state.scoreThem = 0; A.state.game = 0; A.state.side = "blue";

/* ---- v5: shown-role ban discount ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.importCsv("champion,games,wins\nAhri,16,12\nVi,14,10\nKai'Sa,12,7\n", "v5-ban");
const unshownAhri = A.banPriorities(75).find(b => b.name === "Ahri");
A.state.games[0].opp[2] = "Syndra"; // opponent Mid shown
const shownAhri = A.banPriorities(75).find(b => b.name === "Ahri");
check("ban priority discounts comfort pick whose role is already shown",
  shownAhri.score < unshownAhri.score && shownAhri.shownRole
  && shownAhri.reason.includes("flex only")
  && A.banPriorityScore(ahri, 16, 12, true) < A.banPriorityScore(ahri, 16, 12, false));
A.state.games[0].opp[2] = null;

/* ---- v5: Monte Carlo Wilson CI ---- */
const ci = A.wilsonCi(110, 200);
check("Wilson CI brackets the estimate with sane width at n=200",
  ci.lo < 55 && ci.hi > 55 && ci.hi - ci.lo > 10 && ci.hi - ci.lo < 16);
check("Wilson CI handles 0/200 and 200/200 edges",
  A.wilsonCi(0, 200).lo === 0 && A.wilsonCi(0, 200).hi < 3
  && A.wilsonCi(200, 200).hi === 100 && A.wilsonCi(200, 200).lo > 97);
const mc5 = A.monteCarloSeries({ runs: 60, seedBase: 7 });
check("Monte Carlo result carries CI containing the win rate",
  mc5.ci95 && mc5.ci95.lo <= mc5.seriesWinPct && mc5.seriesWinPct <= mc5.ci95.hi
  && mc5.seriesWins >= 0 && mc5.seriesWins <= 60);
A.render();
check("Monte Carlo CI rendered and in report",
  els.mcResults.innerHTML.includes("95% CI")
  && A.buildReport().includes("Wilson CI"));

/* ---- v5: import escaping + search aliases ---- */
A.importCsv('champion,games,wins\n<img src=x onerror=alert(1)>,5,3\nAhri,10,6',
  '<svg onload=alert(2)>.csv');
check("import preview escapes CSV rows and filename (no raw HTML injection)",
  !els.importPreview.innerHTML.includes("<img src=x")
  && !els.importPreview.innerHTML.includes("<svg onload")
  && els.importPreview.innerHTML.includes("&lt;img"));
check("escapeHtml escapes all five characters",
  A.escapeHtml('<a href="x">&\'</a>') === "&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;");
check("search matches spelling variants, rejects non-pool names",
  A.champMatchesSearch(A.champByName("Kai'Sa"), "kaisa")
  && A.champMatchesSearch(A.champByName("Lee Sin"), "leesin")
  && A.champMatchesSearch(A.champByName("Jarvan IV"), "jarvan")
  && !A.champMatchesSearch(A.champByName("Ahri"), "yasuo"));
els.search.value = "kaisa"; A.render();
check("pool search 'kaisa' finds Kai'Sa and filters others out",
  els.pool.innerHTML.includes("Kai'Sa") && !els.pool.innerHTML.includes("Ahri"));
els.search.value = "";

/* ---- v5: sim ban detail, export/import sides, autosave ---- */
const sim5 = A.runSeries({ seed: 11, draftAll: true });
check("simulation records ban owner/phase detail (10 per game, 5 per team)",
  sim5.games.every(g => g.bansDetail.length === 10
    && g.bansDetail.filter(b => b.team === "ours").length === 5
    && g.bansDetail.filter(b => b.phase === 1).length === 6
    && g.bansDetail.filter(b => b.phase === 2).length === 4));
A.state.sides = ["blue","blue","red","red","blue"]; A.state.game = 2; A.state.side = "red";
const payload5 = A.buildExportPayload();
check("export v16 carries per-game sides and feasibility",
  payload5.version === 96 && payload5.sides.join() === "blue,blue,red,red,blue"
  && payload5.feasibility && Array.isArray(payload5.feasibility.rows));
A.state.sides = ["blue","red","blue","red","blue"]; A.state.game = 0; A.state.side = "blue";
A.importPlan(JSON.stringify(payload5), "v5.json");
check("JSON import restores per-game sides and current side",
  A.state.sides.join() === "blue,blue,red,red,blue" && A.state.side === "red"
  && A.state.game === 2);
const v4payload = { ...payload5, version: 4 }; delete v4payload.sides;
v4payload.side = "red"; v4payload.currentGame = 1;
A.importPlan(JSON.stringify(v4payload), "v4.json");
check("v4 plan without sides imports with alternating sides derived",
  A.state.sides.join() === "red,blue,red,blue,red" && A.state.side === "red");
A.render();
check("autosave persists per-game sides",
  JSON.parse(store["draftlens-v2"]).sides.join() === "red,blue,red,blue,red");
check("report shows per-game side and split ban ownership",
  A.buildReport().includes("we are red side")
  && A.buildReport().includes("Our bans:") && A.buildReport().includes("Their bans:"));
check("per-game side / feasibility / CI controls present in UI",
  html.includes("Our side (this game)") && html.includes('id="feasWarn"')
  && html.includes("Wilson confidence interval"));


/* ---- v6: synergy scale retained after EXP10 tradeoff ---- */
A.state.oppIdx = 0; A.state.strategy = "balanced";
const sej = A.scoreChampion(A.champByName("Sejuani"),
  { ours: [null,null,null,null,null], opp: [null,null,null,null,null],
    gameIdx: 0, comfort: {}, ourWins: 0, oppWins: 0 });
check("synergy component at retained x1.4 scale (engage+frontline = 15, EXP10 tradeoff)",
  sej.parts.find(p => p.label.startsWith("Synergy")).value === 15
  && sej.parts.reduce((a, p) => a + p.value, 0) === sej.score);

/* ---- v6: flex recommendations for a blocked role ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
for (let gi = 0; gi < 4; gi++) {
  A.state.games[gi].ours[2] = mids[gi*2];
  A.state.games[gi].opp[2] = mids[gi*2+1];
}
A.state.game = 4; A.state.sides = ["blue","red","blue","red","blue"];
A.state.side = "blue"; A.state.scoreUs = 2; A.state.scoreThem = 2;
A.state.games[4].bans = mids.slice(8);
A.state.games[4].banSlots = [0,1,2,3];
A.state.games[4].ours = ["Aatrox", "Vi", null, "Ashe", "Nautilus"];
A.state.games[4].opp = ["Rumble", "Sejuani", null, "Kai'Sa", "Rakan"];
const flexRecs = A.recommendations();
check("blocked Mid slot gets flex recommendations instead of an empty list",
  flexRecs.length > 0 && flexRecs.every(r => r.flexFor === "Mid")
  && flexRecs.some(r => r.flexBest)
  && flexRecs.every(r => r.parts.reduce((a, p) => a + p.value, 0) === r.score));
check("flex score carries -12 penalty, other starter comfort only discounted",
  flexRecs.every(r => r.parts.some(p => p.label.includes("Flex/off-role") && p.value === -12)
    && r.parts.some(p => p.label.includes("Off-pool flex")
      || (p.label.includes("Flex comfort elsewhere") && p.value < 0))
    && !r.parts.some(p => p.label.startsWith("Player comfort"))));
A.render();
check("flex recommendation labeled in UI with blocked-slot draft target",
  els.recs.innerHTML.includes("flex for Mid")
  && els.recs.innerHTML.includes('data-draft-slot="2"'));
els.target.value = "ours";
A.assign(flexRecs[0].c.name, 2);
check("flex draft lands in the blocked Mid slot",
  A.state.games[4].ours[2] === flexRecs[0].c.name
  && els.msg.textContent.includes("Flex"));
/* guarantee: blocked Mid + open ADC keeps both bests */
A.state.games[4].ours = ["Aatrox", "Vi", null, null, "Nautilus"];
const mixRecs = A.recommendations();
check("recommendations guarantee flex best and natural ADC best together",
  mixRecs.some(r => r.flexFor === "Mid" && r.flexBest)
  && mixRecs.some(r => r.c.role === "ADC" && r.roleBest));
A.state.scoreUs = 0; A.state.scoreThem = 0;

/* ---- v6: ban-slot ownership stability ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
els.target.value = "ban"; els.autoTarget.checked = false;
["Ahri", "Vi", "Ashe"].forEach(n => A.assign(n));
A.clearBan(0); // remove Ahri (our slot-0 ban)
const ownersAfter = A.banOwners();
check("removing a ban does not flip later ban owners",
  ownersAfter.map(o => o.name + ":" + o.team).join() === "Vi:opp,Ashe:ours");
els.target.value = "ban"; A.assign("Jinx");
check("new ban reclaims the freed draft-order slot",
  A.banOwners().find(o => o.name === "Jinx").slot === 0
  && A.banOwners().find(o => o.name === "Jinx").team === "ours");
check("repairBanSlots keeps valid slots, repairs duplicates/gaps",
  A.repairBanSlots(["A","B","C"], [5, 5, 99]).join() === "5,0,1"
  && A.sanitizeGames([{ ours: [], opp: [], bans: ["Vi","Ashe"],
      banSlots: [3, 1] }]).games[0].banSlots.join() === "3,1");

/* ---- v6: simulation follows per-game sides, complete ban detail, roll ---- */
const simSides = A.runSeries({ draftAll: true, seed: 42,
  sides: ["blue","blue","blue","red","red"] });
check("simulation follows board per-game sides (same-colour games kept)",
  simSides.games.map(g => g.side).join() === "blue,blue,blue,red,red");
const cond6 = A.runSeries({ draftAll: true, seed: 5, startGame: 2,
  ourWins: 1, oppWins: 1, initialLocked: [],
  initialGame: { ours: [null,null,"Syndra",null,null],
    opp: [null,null,null,null,null], bans: ["Jinx","Azir"], banSlots: [0,1] },
  sides: ["blue","red","blue","blue","red"] });
check("conditional bansDetail covers pre-filled bans (10 rows, 5 per team)",
  cond6.games[0].bansDetail.length === 10
  && cond6.games[0].bansDetail.filter(b => b.team === "ours").length === 5
  && cond6.games[0].bansDetail.filter(b => b.prefilled).length === 2
  && cond6.games[0].side === "blue" && cond6.games[1].side === "blue");
check("simulated ban slots are a permutation of 0-9 every game",
  cond6.games.every(g => g.banSlots.slice().sort((a, b) => a - b).join()
    === "0,1,2,3,4,5,6,7,8,9"));
let rollOk = true;
for (let seed = 1; seed <= 30; seed++)
  A.runSeries({ draftAll: true, seed }).games.forEach(g => {
    if (!(g.roll >= 0 && g.roll <= 99) || g.weWin !== (g.roll < g.prob)) rollOk = false;
  });
check("outcome roll is floor-based 0-99 and consistent with estimate", rollOk);
const condMc6 = A.monteCarloSeries({ runs: 40, seedBase: 42, fromCurrent: true,
  startGame: 2, ourWins: 1, oppWins: 1, initialLocked: [],
  initialGame: { ours: [null,null,"Syndra",null,null],
    opp: [null,null,null,null,null], bans: ["Jinx"], banSlots: [0] },
  sides: ["blue","red","blue","red","blue"] });
check("Monte Carlo most-drafted excludes the pre-filled manual pick",
  !condMc6.mostPicked.some(m => m.name === "Syndra"));

/* ---- v6: load simulation syncs sides; undo restores board + sides ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.sides = ["blue","red","blue","red","blue"]; A.state.game = 0; A.state.side = "blue";
A.simulateSeries({ draftAll: true, seed: 9,
  sides: ["red","red","blue","blue","red"] });
check("loadSimulation adopts simulated sides and ban slots",
  A.loadSimulation() && A.state.sides.join() === "red,red,blue,blue,red"
  && A.state.games.every(g => g.banSlots.length === 10)
  && A.banOwners(A.state.games[0], "red")
       .filter(o => o.team === "ours").length === 5);
check("undo restores pre-load board and sides, redo reapplies",
  A.undo() && A.state.sides.join() === "blue,red,blue,red,blue"
  && A.state.games[0].ours.every(n => n === null)
  && A.redo() && A.state.sides.join() === "red,red,blue,blue,red");
A.state.sides = ["blue","red","blue","red","blue"]; A.state.game = 0; A.state.side = "blue";

/* ---- v6: champion-data audit ---- */
const dq = A.dataQuality();
check("dataQuality audits pool scale, coverage and no display-only tags (v11)",
  dq.champions === 75 && ["Top","Jungle","Mid","ADC","Support"].every(r => dq.perRole[r] === 15)
  && dq.comfortCoverage.covered === 30 && dq.comfortCoverage.total === 75
  && dq.displayOnlyTags.length === 0
  && dq.metaRange[0] >= 0 && dq.metaRange[1] <= 100);
check("dataQuality role meta-mean spread within 2 after v22 pool expansion",
  !dq.warnings.some(w => w.includes("meta-mean spread"))
  && dq.roleMetaMeans.Mid > dq.roleMetaMeans.Top
  && dq.damageSplit.AD === 37 && dq.damageSplit.AP === 27
  && dq.damageSplit.Hybrid === 11);

/* ---- v6: report fidelity ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 2; A.state.strategy = "comfort";
A.state.scoreUs = 0; A.state.scoreThem = 0;
const rep6 = A.buildReport();
check("report lists all 8 recommendations incl. every role best",
  (rep6.match(/Meta strength/g) || []).length >= 8
  && rep6.includes("(Mid)") && rep6.includes("(ADC)"));
check("report carries champion-data quality audit line",
  rep6.includes("Champion data quality: 75 champions")
  && rep6.includes("comfort coverage 30/75"));
A.state.oppIdx = 0; A.state.strategy = "balanced";
A.state.games[0].bans = ["Ahri","Taliyah","Orianna","Syndra","Viktor"];
A.state.games[0].banSlots = [0,1,2,3,4];
const repDepth = A.buildReport();
check("report pool depth excludes current bans (5/6 Mid comfort banned = 0)",
  /Signal”: 0 comfort picks/.test(repDepth) && repDepth.includes("THIN"));
A.render();
check("pool-depth panel depth excludes current bans too",
  els.poolDepth.innerHTML.includes("Depth ≥80 available"));
A.simulateSeries({ draftAll: true, seed: 3, sides: A.state.sides.slice() });
const repSim = A.buildReport();
check("report simulation section lists picks and split bans per game",
  repSim.includes("Us: ") && repSim.includes("Our bans: ")
  && repSim.includes("Their bans: "));
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.importCsv("champion,games,wins\nAhri,10,6\n", "v6-empty-ban");
A.state.games[0].ours[2] = "Ahri"; // only comfort pick drafted: meta threats remain
check("ban list falls back to meta threats when comfort is drafted (v8)",
  A.banPriorities().length === 6
  && A.banPriorities().every(b => b.name !== "Ahri")
  && A.buildReport().includes("meta threat"));

/* ---- v6: export/import compatibility ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;
const payload6 = A.buildExportPayload();
check("export carries dataQuality and flexFor fields",
  payload6.version === 96 && payload6.dataQuality.champions === 75
  && payload6.recommendations.every(r => "flexFor" in r));
const v5payload = JSON.parse(JSON.stringify(payload6));
v5payload.version = 5;
v5payload.games.forEach(g => delete g.banSlots);
v5payload.games[0].bans = ["Ahri", "Vi"];
check("v5 plan without banSlots imports with sequential slots repaired",
  A.importPlan(JSON.stringify(v5payload), "v5.json").ok
  && A.state.games[0].banSlots.join() === "0,1");
check("flex / data-quality / ban-slot behaviour present in UI text",
  html.includes("flex fills for that blocked slot")
  && html.includes("never flips the owner")
  && html.includes("follow your per-game board sides"));

/* ---- v7: damage balance, comp audit, lane matchups, runway ---- */
check("every champion has a damage-type label (37 AD / 27 AP / 11 hybrid)",
  A.CHAMPS.every(c => ["AD","AP","Hybrid"].includes(c.dmg))
  && A.dataQuality().damageSplit.AD === 37
  && A.dataQuality().damageSplit.AP === 27
  && A.dataQuality().damageSplit.Hybrid === 11);
const adHeavy = ["Aatrox","Vi","Yone",null,null]; // 3 AD picks
check("damage bonus rewards missing type, penalises more of the same",
  A.damageBonus(A.champByName("Ahri"), adHeavy) === 2
  && A.damageBonus(A.champByName("Ashe"), adHeavy) === -1
  && A.damageBonus(A.champByName("Kai'Sa"), adHeavy) === 1
  && A.damageBonus(A.champByName("Ahri"), ["Aatrox",null,null,null,null]) === 0
  && A.damageBonus(A.champByName("Ahri"),
       ["Aatrox","Ahri","Vi",null,null]) === 0); // 2 AD / 1 AP not skewed
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.games[0].ours = ["Aatrox","Vi","Yone",null,null];
const recDmg = A.recommendations();
check("recommendations carry auditable damage-balance component",
  recDmg.some(r => r.parts.some(p => p.label.includes("Damage balance")))
  && recDmg.every(r => r.parts.reduce((sum,p) => sum+p.value,0) === r.score));
check("damage penalty only for near-complete single-type comps",
  A.damagePenalty(["Aatrox","Vi","Yone","Ashe","Pyke"]) === 3
  && A.damagePenalty(["Aatrox","Vi","Yone","Kai'Sa","Rakan"]) === 0
  && A.damagePenalty(adHeavy) === 0);
const wbDmg = A.winBreakdownFor(["Aatrox","Vi","Yone","Ashe","Pyke"],
  ["Rumble","Sejuani","Ahri","Kai'Sa","Rakan"], { side: "blue" });
check("win model exposes damage-mix edge favouring the mixed comp",
  wbDmg.parts.some(p => p.label === "Damage-mix edge" && p.value < 0));
const auditDive = A.compAudit(["Aatrox","Vi","Ahri","Kai'Sa","Nautilus"]);
check("comp audit identifies dive comp, mixed damage, flags missing frontline",
  auditDive.identity === "Dive" && auditDive.adShare === 50
  && auditDive.engage >= 1
  && auditDive.warnings.some(w => w.includes("no frontline")));
const auditBad = A.compAudit(["Jax","Kindred","Azir","Jinx","Yuumi"]);
check("comp audit flags greedy scaling comp (no engage/frontline, 3+ scaling)",
  auditBad.warnings.some(w => w.includes("no engage"))
  && auditBad.warnings.some(w => w.includes("scaling picks")));
check("comp audit flags single damage type at 5 picks",
  A.compAudit(["Aatrox","Vi","Yone","Ashe","Pyke"]).warnings
    .some(w => w.includes("single damage type")));
check("comp audit is quiet on an incomplete draft",
  A.compAudit(["Jax",null,null,null,null]).warnings.length === 0
  && A.compAudit(["Jax",null,null,null,null]).identity === "Forming");
const lanes = A.laneMatchups(
  ["Renekton","Xin Zhao","Ahri","Ashe","Nautilus"],
  ["Jax","Kindred","Azir","Jinx","Yuumi"], {});
check("lane matchups: 4 rows incl. bot 2v2, early lanes favoured",
  lanes.length === 4 && lanes[3].lane === "Bot (2v2)"
  && lanes[0].score > 0 && lanes[3].score > 0
  && lanes.every(m => m.verdict !== "Pending — lane not fully drafted"));
const lanesPending = A.laneMatchups(
  [null,null,"Ahri",null,null],[null,null,null,null,null], {});
check("incomplete lanes report pending, not a fake verdict",
  lanesPending.every(m => m.score === null && m.verdict.startsWith("Pending")));
const callDragon = A.earlyObjectiveCall(lanes, A.OPPONENTS[0]); // 71% first dragon
check("objective call contests dragon behind bot priority vs dragon team",
  callDragon.call.includes("Contest first dragon") && callDragon.botSide > 0);
const lanesWeakBot = A.laneMatchups(
  ["Jax","Kindred","Azir","Jinx","Yuumi"],
  ["Renekton","Xin Zhao","Ahri","Ashe","Nautilus"], {});
check("objective call trades dragon when bot is pressured vs dragon team",
  A.earlyObjectiveCall(lanesWeakBot, A.OPPONENTS[0]).call.includes("Trade"));
check("objective call asks for more draft when no lane is complete",
  A.earlyObjectiveCall(lanesPending, A.OPPONENTS[0]).call.includes("Draft more lanes"));
/* Runway arithmetic on a clean board, Game 1: 15 per role, 10 slots */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0;
const rw1 = A.fearlessRunway();
check("runway Game 1: cushion 5 per role (v22 pool), comfort covers 5 games",
  rw1.gamesRemaining === 5 && rw1.rows.every(r => r.seriesAvailable === 15
    && r.slotsRemaining === 10 && r.surplus === 5)
  && rw1.rows.find(r => r.role === "Top").risk === "watch"
  && rw1.rows.every(r => r.ourComfortLeft >= 4));
/* Spend elite Mid comfort across earlier games -> shortfall in Game 4 */
A.state.games[0].ours[2] = "Ahri"; A.state.games[0].opp[2] = "Syndra";
A.state.games[1].ours[2] = "Taliyah"; A.state.games[1].opp[2] = "Azir";
A.state.games[2].ours[2] = "Orianna"; A.state.games[2].opp[2] = "Viktor";
A.state.game = 3;
const rw4 = A.fearlessRunway();
const midRw = rw4.rows.find(r => r.role === "Mid");
check("runway Game 4: Mid cushion shrinks and comfort shortfall flags",
  rw4.gamesRemaining === 2 && midRw.seriesAvailable === 9
  && midRw.slotsRemaining === 4 && midRw.surplus === 5
  && midRw.ourComfortLeft === 0 && midRw.ourSlotsRemaining === 2
  && midRw.flags.some(f => f.includes("comfort shortfall — 0 elite picks for 2")));
/* Ban cushion: current bans do not consume the series pool */
A.state.games[3].bans = ["Neeko","Akali"]; A.state.games[3].banSlots = [0,1];
check("runway ignores current bans for series pool (they return next game)",
  A.fearlessRunway().rows.find(r => r.role === "Mid").seriesAvailable === 9);
A.render();
check("section 8 renders audit, lanes, objective call and runway",
  els.compAudit.innerHTML.includes("Our comp")
  && els.laneMatchups.innerHTML.includes("Bot (2v2)")
  && els.objectiveCall.innerHTML.includes("First-objective call")
  && els.runway.innerHTML.includes("Ban cushion"));
const rep7 = A.buildReport();
check("report carries comp identity, lanes, objective call and runway",
  rep7.includes("comp identity:") && rep7.includes("Lane matchups")
  && rep7.includes("First-objective call:") && rep7.includes("Fearless runway from Game 4")
  && rep7.includes("damage split 37 AD / 27 AP / 11 hybrid"));
const payload7 = A.buildExportPayload();
check("export v16 carries audit, matchups, objective call and runway",
  payload7.version === 96 && payload7.compAudit.ours.identity
  && payload7.laneMatchups.length === 4
  && payload7.earlyObjectiveCall.call
  && payload7.fearlessRunway.rows.length === 5);
const v6payload = JSON.parse(JSON.stringify(payload7));
v6payload.version = 6;
delete v6payload.compAudit; delete v6payload.laneMatchups;
delete v6payload.earlyObjectiveCall; delete v6payload.fearlessRunway;
check("v6 plan without v7 fields still imports",
  A.importPlan(JSON.stringify(v6payload), "v6.json").ok);
check("v7 behaviour present in UI text",
  html.includes("Fearless Runway") && html.includes("damage balance")
  && html.includes("10 · Scouting Report"));

/* ---- v8: vulnerability, full-pool ban context, our-pool import, follow-up ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.importCsv("champion,games,wins\nAhri,16,12\nVi,14,10\n", "v8-reset");
const jinxV = A.champByName("Jinx"), ezrealV = A.champByName("Ezreal");
check("vulnerability: fragile scaling carry into dive/pick, mobility exempt",
  A.vulnerability(jinxV, ["Vi", null, null, "Kai'Sa", "Nautilus"],
    [null,null,null,null,null]) >= 3
  && A.vulnerability(ezrealV, ["Vi", null, null, "Kai'Sa", "Nautilus"],
    [null,null,null,null,null]) === 1); // poke into engage only, no fragile term
check("drafted peel cancels the fragile term (weak-early term remains)",
  A.vulnerability(jinxV, ["Vi", null, null, null, "Nautilus"],
    [null,null,null,null,"Lulu"])
    < A.vulnerability(jinxV, ["Vi", null, null, null, "Nautilus"],
        [null,null,null,null,null])
  && A.vulnerability(jinxV, [null,null,null,null,null],
    [null,null,null,null,null]) === 0);
A.state.games[0].opp = ["Vi", null, null, "Kai'Sa", "Nautilus"];
const vulnRecs = A.recommendations();
check("recommendations carry auditable vulnerability component and still sum",
  vulnRecs.every(r => r.parts.reduce((sum, x) => sum + x.value, 0) === r.score)
  && A.scoreChampion(jinxV, { ours: [null,null,null,null,null],
       opp: A.state.games[0].opp, gameIdx: 0, comfort: {}, strategy: "balanced" })
       .parts.some(x => x.label.includes("Vulnerability") && x.value < 0));
A.state.games[0].opp = [null,null,null,null,null];
check("ban context rewards completing their comp / countering our shown picks",
  A.banContext(A.champByName("Nautilus"),
    [null,null,null,"Kai'Sa",null], [null,null,null,null,null]) > 0
  && A.banThreatScore(A.champByName("Jinx"), null, false,
       [null,null,null,null,null], [null,null,null,null,null])
     > A.banThreatScore(A.champByName("Yuumi"), null, false,
       [null,null,null,null,null], [null,null,null,null,null]));
let r8 = A.importCsv("champion,games,wins\nAhri,10,6\n", "tiny");
check("tiny comfort import still yields a full 6-row ban list (meta fallback)",
  r8.ok === 1 && A.banPriorities().length === 6
  && A.banPriorities().some(b => !b.comfort)
  && A.banPriorities(75).find(b => b.name === "Ahri").ownUseCost > 0);
check("derived proficiency shrinks small samples, rewards proven picks",
  A.derivedProficiency(1, 1) <= 72
  && A.derivedProficiency(16, 12) >= 86
  && A.derivedProficiency(16, 12) > A.derivedProficiency(16, 6));
r8 = A.importCsv(
  "champion,games,wins,team,player\nAhri,16,12,opponent,\nSyndra,14,9,us,Signal\nViktor,10,7,us,Signal\nNocturne,12,8,us,Compass\n",
  "both-sides");
check("team=us CSV rows replace our starter pool, opponent rows keep comfort",
  r8.oppOk === 1 && r8.ourOk === 3
  && A.ourPoolOverride && A.ourPool().some(row => row.player === "Signal"
       && row.picks.some(pk => pk[0] === "Syndra" && pk[1] >= 80))
  && A.profOf("Syndra") >= 80 && A.profOf("Ahri") === null
  && A.comfortOverride.Ahri[0] === 16);
A.render();
check("pool depth and data source show imported starters",
  els.poolDepth.innerHTML.includes("Signal")
  && els.dataSource.textContent.includes("Our starter pool: imported CSV"));
check("report notes imported starter pool with derived proficiency",
  A.buildReport().includes("Our starter pool = imported CSV")
  && A.buildReport().includes("proficiency derived"));
const payload8 = A.buildExportPayload();
check("export v16 carries our pool override and follow-up pairings",
  payload8.version === 96 && Array.isArray(payload8.ourPoolOverride)
  && payload8.recommendations.every(r => "followUp" in r));
const savedPool = JSON.stringify(A.ourPoolOverride);
A.importCsv("champion,games,wins,team,player\nJinx,10,6,us,Lantern\n", "swap");
check("JSON import restores the exported starter pool exactly",
  A.importPlan(JSON.stringify(payload8), "v8.json").ok
  && JSON.stringify(A.ourPoolOverride) === savedPool
  && A.profOf("Syndra") >= 80);
const v7payload = JSON.parse(JSON.stringify(payload8));
v7payload.version = 7; delete v7payload.ourPoolOverride;
check("v7 plan without our-pool fields imports back to synthetic starters",
  A.importPlan(JSON.stringify(v7payload), "v7.json").ok
  && A.ourPoolOverride === null && A.profOf("Ahri") === 93);
check("sanitizeOurPool drops unknown champions and clamps proficiency",
  (() => { const rows = A.sanitizeOurPool([
      { role: "Mid", player: "X", picks: [["Ahri", 150], ["Nope", 90], ["Ahri", 80]] },
      { role: "Bogus", player: "", picks: [["Vi", 85]] },
      "garbage", { picks: [] }]);
    return rows.length === 2 && rows[0].picks.length === 1
      && rows[0].picks[0][1] === 99 && rows[1].role === "Jungle"; })());
check("unknown team value rejected with reason, valid rows still import",
  (() => { const rr = A.importCsv(
      "champion,games,wins,team\nAhri,10,6,blue\nVi,10,6,opponent\n", "team");
    return rr.ok === 1 && rr.skipped.some(x => x.reason.includes("unknown team")); })());
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;
const fuRecs = A.recommendations();
check("recommendations name a best follow-up in a different open role",
  fuRecs.length === 8 && fuRecs.every(r => r.followUp
    && r.followUp.role !== r.c.role && r.followUp.name !== r.c.name));
A.render();
check("follow-up pairing rendered and in report",
  els.recs.innerHTML.includes("Best follow-up it sets up (by expected score)")
  && A.buildReport().includes("best follow-up (by expected score):"));
const sim8 = A.runSeries({ seed: 5, draftAll: true });
check("simulation still drafts 5x(10 picks + 10 bans) with v8 ban scoring",
  sim8.games.length === 5 && sim8.games.every(g =>
    g.ours.every(Boolean) && g.opp.every(Boolean) && g.bans.length === 10
    && new Set(g.ours.concat(g.opp, g.bans)).size === 20));
check("v8 behaviour present in UI text",
  html.includes("vulnerability into revealed dive/pick")
  && html.includes("meta-threat score on the same scale")
  && html.includes("team=us"));



/* ---- v9: lane counterpart, opponent forecast, contest/drop-off,
   win interaction, pick clock ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0;
A.importCsv("champion,games,wins\nKai'Sa,14,10\nNautilus,12,8\nAhri,11,7\nVi,10,7\nRumble,9,6\nAshe,8,5\n", "v9-reset");
const laneCtx = { ours: [null,null,null,null,null],
  opp: [null,null,"LeBlanc",null,null], gameIdx: 0,
  comfort: {}, strategy: "balanced" };
const oriLane = A.scoreChampion(A.champByName("Orianna"), laneCtx);
check("lane matchup component penalises weak-early mid into shown LeBlanc",
  oriLane.parts.some(p => p.label.includes("Lane matchup vs shown LeBlanc")
    && p.value < 0)
  && oriLane.parts.reduce((s, p) => s + p.value, 0) === oriLane.score);
check("laneWeight 0 removes the lane component (v8 behaviour)",
  !A.scoreChampion(A.champByName("Orianna"),
    Object.assign({}, laneCtx, { laneWeight: 0 })).parts
    .some(p => p.label.includes("Lane matchup")));
check("lane bonus capped at +/-3 and zero without a shown counterpart",
  A.laneMatchupBonus(A.champByName("Draven"),
    [null,null,null,"Jinx",null], "ADC") === 3
  && A.laneMatchupBonus(A.champByName("Azir"),
    [null,null,"LeBlanc",null,null], "Mid") === -3
  && A.laneMatchupRaw(A.champByName("Ahri"),
    [null,null,null,null,null]) === 0);
const fcAll = A.opponentForecast(0);
check("forecast shares sum to ~100 over all legal opponent picks",
  Math.abs(fcAll.reduce((s, f) => s + f.prob, 0) - 100) < 1
  && fcAll.length === 75);
check("forecast sorted by share with reasons",
  fcAll.every((f, i) => i === 0 || fcAll[i - 1].prob >= f.prob)
  && fcAll.slice(0, 6).every(f => f.reason.length > 0));
check("forecast limit returns top 6", A.opponentForecast(6).length === 6);
A.state.games[0].opp[2] = "Ahri";
A.state.games[0].bans = ["Vi"]; A.state.games[0].banSlots = [0];
const fcShown = A.opponentForecast(0);
check("forecast excludes shown roles, drafted and banned champions",
  fcShown.every(f => f.role !== "Mid" && f.name !== "Ahri" && f.name !== "Vi"));
A.state.games[0] = A.emptyGame();
const recs9 = A.recommendations();
const nautRec = recs9.find(r => r.c.name === "Nautilus");
check("contested recommendation carries opponent forecast share",
  nautRec && nautRec.contestProb >= 8);
check("role-best recommendation carries drop-off to next in role",
  recs9.filter(r => r.roleBest).every(r => r.dropOff !== null
    && r.nextInRole && r.nextInRole !== r.c.name)
  && nautRec.dropOff > 0);
A.render();
check("forecast panel and contested/drop-off badges rendered",
  els.forecast.innerHTML.includes("Nautilus")
  && els.forecast.innerHTML.includes("%")
  && els.recs.innerHTML.includes("gone before we can take it")
  && els.recs.innerHTML.includes("drop-off"));
check("report carries forecast and contested/drop-off notes",
  A.buildReport().includes("Opponent next-pick forecast")
  && A.buildReport().includes("gone before we can take it")
  && A.buildReport().includes("drop-off +"));
const fragileComp = ["Jax","Kindred","Azir","Jinx","Karma"];
const peelComp = ["Jax","Kindred","Azir","Jinx","Lulu"];
const diveComp = ["Camille","Vi","Sylas","Kai'Sa","Nautilus"];
check("comp exposure: fragile scaling into dive exceeds peel version",
  A.compExposure(fragileComp, diveComp) > A.compExposure(peelComp, diveComp)
  && A.compExposure(peelComp, diveComp) === 0);
const wbFragile = A.winBreakdownFor(fragileComp, diveComp, { side: "blue" });
const wbPeel = A.winBreakdownFor(peelComp, diveComp, { side: "blue" });
check("win model separates fragile vs peel comp into dive (v8 tied them)",
  wbFragile.prob < wbPeel.prob
  && wbFragile.parts.some(p => p.label.includes("Matchup exposure")
    && p.value < 0)
  && wbFragile.parts.some(p => p.label.includes("Lane priority")));
check("interaction/lane weights 0 restore v8-style win parts",
  A.winBreakdownFor(fragileComp, diveComp,
    { side: "blue", interactionWeight: 0, laneWeight: 0 }).parts
    .filter(p => p.label.includes("Matchup exposure")
      || p.label.includes("Lane priority"))
    .every(p => p.value === 0));
const payload9 = A.buildExportPayload();
check("export v16 carries forecast and contest/drop-off",
  payload9.version === 96 && Array.isArray(payload9.opponentForecast)
  && payload9.opponentForecast.length === 6
  && payload9.recommendations.every(r => "contestProb" in r
    && "dropOff" in r));
const v8payload = JSON.parse(JSON.stringify(payload9));
v8payload.version = 8; delete v8payload.opponentForecast;
check("v8 plan without forecast fields still imports",
  A.importPlan(JSON.stringify(v8payload), "v8.json").ok);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;
check("pick clock formats and ticks down",
  A.formatClock(30) === "0:30" && A.formatClock(65) === "1:05"
  && A.resetClock() === 30 && A.tickClock() === 29
  && els.clockTime.textContent === "0:29");
for (let i = 0; i < 29; i++) A.tickClock();
check("pick clock expires at zero with a message, reset restores 30",
  A.clockSeconds === 0 && els.msg.textContent.includes("Pick clock expired")
  && A.resetClock() === 30);
els.target.value = "ours";
A.assign("Ahri");
check("board action resets the rehearsal clock",
  A.clockSeconds === 30 && A.state.games[0].ours[2] === "Ahri");
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
const sim9 = A.runSeries({ seed: 7, draftAll: true });
check("simulation still drafts 5x(10 picks + 10 bans) with v9 scoring",
  sim9.games.length === 5 && sim9.games.every(g =>
    g.ours.every(Boolean) && g.opp.every(Boolean) && g.bans.length === 10
    && new Set(g.ours.concat(g.opp, g.bans)).size === 20));
check("v9 behaviour present in UI text",
  html.includes("Opponent next-pick forecast")
  && html.includes("Pick clock")
  && html.includes("direct lane matchup vs the shown counterpart"));

/* ---- v10: two-sided bans + sequence-aware contest risk ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0; A.state.sides = ["blue","red","blue","red","blue"];
A.importCsv("champion,games,wins\nKai'Sa,14,10\nNautilus,12,8\nAhri,11,7\nVi,10,7\nRumble,9,6\nAshe,8,5\n", "v10-reset");
check("own-use cost prices elite comfort only while the role is open",
  A.ownUseCost(A.champByName("Ahri"), [null,null,null,null,null], 93) === 14
  && A.ownUseCost(A.champByName("Ahri"), [null,null,"Syndra",null,null], 93) === 0
  && A.ownUseCost(A.champByName("Rumble"), [null,null,null,null,null], null) === 0
  && A.ownUseCost(A.champByName("Ahri"), [null,null,null,null,null], 93, 0) === 0);
const bans10 = A.banPriorities(75);
check("ban list subtracts own-use cost and explains it (v9 topped by our elites)",
  bans10.find(b => b.name === "Ahri").ownUseCost === 14
  && bans10.find(b => b.name === "Ahri").reason.includes("own-use cost -14")
  && bans10.slice().sort((x, y) => y.preBurnScore - x.preBurnScore)[0]
    .name === "Kai'Sa"
  && !A.banPriorities().some(b => b.name === "Ahri"));
check("banThreatScore own-cost opt is opt-in (v9 score without it)",
  A.banThreatScore(A.champByName("Ahri"), [11,7], false,
    [null,null,null,null,null], [null,null,null,null,null], undefined,
    { ownProf: 93 })
  === A.banThreatScore(A.champByName("Ahri"), [11,7], false,
    [null,null,null,null,null], [null,null,null,null,null]) - 14);
const banFcAll = A.opponentBanForecast(0);
check("opponent ban forecast shares sum to ~100, sorted, with reasons",
  Math.abs(banFcAll.reduce((s2, f) => s2 + f.prob, 0) - 100) < 1
  && banFcAll.length === 75
  && banFcAll.every((f, i) => i === 0 || banFcAll[i - 1].prob >= f.prob)
  && banFcAll[0].reason.includes("denies our elite comfort"));
check("opponent ban score discounts their own comfort and shown roles",
  A.opponentBanScore(A.champByName("K'Sante"),
    { ours: [null,null,null,null,null], opp: [null,null,null,null,null] })
  > A.opponentBanScore(A.champByName("K'Sante"),
    { ours: ["Ornn",null,null,null,null], opp: [null,null,null,null,null] })
  && A.opponentBanForecast(5).length === 5);
A.state.games[0].bans = ["Ahri"]; A.state.games[0].banSlots = [0];
check("ban forecast excludes banned champions",
  A.opponentBanForecast(0).every(f => f.name !== "Ahri"));
A.state.games[0] = A.emptyGame();
check("draft sequence is the full 20-step snake order from empty",
  A.draftSequence().length === 20
  && A.draftSequence()[6].kind === "pick" && A.draftSequence()[6].team === "ours"
  && A.draftSequence()[7].team === "opp" && A.draftSequence()[8].team === "opp"
  && A.turnContext().candidateExposure.bans === 3
  && A.turnContext().candidateExposure.picks === 0);
A.state.games[0] = { ours: [null,null,"Ahri",null,null],
  opp: [null,null,null,null,null],
  bans: ["Vi","Nautilus","Ashe","Rumble","Sejuani","Taliyah"],
  banSlots: [0,1,2,3,4,5] };
check("opponent double-pick turn exposes a passed pick to 2 picks",
  A.turnContext().candidateExposure.picks === 2
  && A.turnContext().candidateExposure.bans === 0
  && A.draftSequence()[0].team === "opp");
const recs10 = A.recommendations();
const kaisaRec = recs10.find(r => r.c.name === "Kai'Sa");
check("gone probability cumulates over the exposure window (EXP23)",
  kaisaRec && kaisaRec.goneProb > kaisaRec.contestProb
  && kaisaRec.exposurePicks === 2
  && A.goneProbability(10, 0, { picks: 2, bans: 0 }) === 19
  && A.goneProbability(10, 10, { picks: 0, bans: 0 }) === 0
  && A.goneProbability(0, 10, { picks: 0, bans: 2 }) === 19);
check("follow-up carries survival across the window to our next pick",
  recs10.every(r => !r.followUp
    || (r.followUp.survivalProb === 100 - r.followUp.goneProb
        || Math.abs(r.followUp.survivalProb + r.followUp.goneProb - 100) < 0.11)));
A.state.games[0] = { ours: [null,null,"Ahri",null,null],
  opp: [null,"Vi",null,"Kai'Sa",null],
  bans: ["Nautilus","Ashe","Rumble","Sejuani","Taliyah","Nocturne"],
  banSlots: [0,1,2,3,4,5] };
check("our consecutive double pick makes a passed pick safe (exposure 0)",
  A.turnContext().candidateExposure.picks === 0
  && A.turnContext().candidateExposure.bans === 0
  && A.recommendations().every(r => r.goneProb === 0));
A.state.games[0] = { ours: ["Ornn","Xin Zhao","Ahri",null,null],
  opp: ["Rumble","Vi","Taliyah",null,null],
  bans: ["Nautilus","Ashe","Sejuani","Nocturne","Syndra","Varus"],
  banSlots: [0,1,2,3,4,5] };
check("phase-2 ban window exposes picks to opponent bans and a pick",
  A.turnContext().candidateExposure.bans === 2
  && A.turnContext().candidateExposure.picks === 1
  && A.recommendations().some(r => r.banRiskProb > 0 && r.goneProb > r.contestProb));
A.render();
check("sequence strip, protect list and gone badge rendered",
  els.sequenceStrip.innerHTML.includes("Them ban")
  && els.banForecast.innerHTML.includes("%")
  && els.recs.innerHTML.includes("gone before we can take it"));
check("report carries sequence, protect list and gone risk",
  A.buildReport().includes("Remaining draft sequence:")
  && A.buildReport().includes("Opponent ban forecast / protect list")
  && A.buildReport().includes("own-use opportunity cost subtracted"));
const payload10 = A.buildExportPayload();
check("export v16 carries ban forecast, sequence and gone risk",
  payload10.version === 96 && Array.isArray(payload10.opponentBanForecast)
  && payload10.opponentBanForecast.length === 5
  && Array.isArray(payload10.draftSequence)
  && payload10.recommendations.every(r => "goneProb" in r
    && "banRiskProb" in r && "exposurePicks" in r));
const v9payload = JSON.parse(JSON.stringify(payload10));
v9payload.version = 9; delete v9payload.opponentBanForecast;
delete v9payload.draftSequence; delete v9payload.turnContext;
check("v9 plan without v10 fields still imports",
  A.importPlan(JSON.stringify(v9payload), "v9.json").ok);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;
const sim10 = A.runSeries({ seed: 11, draftAll: true });
check("simulation still drafts 5x(10 picks + 10 bans) with two-sided ban costs",
  sim10.games.length === 5 && sim10.games.every(g =>
    g.ours.every(Boolean) && g.opp.every(Boolean) && g.bans.length === 10
    && new Set(g.ours.concat(g.opp, g.bans)).size === 20));
check("v10 behaviour present in UI text",
  html.includes("Opponent ban forecast — protect list")
  && html.includes("own-use opportunity cost")
  && html.includes("sequence-aware"));

/* ---- v11: counter diminishing, tag synergy, win imputation, undo integrity ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0; A.state.sides = ["blue","red","blue","red","blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0; A.state.strategy = "balanced";
A.importCsv("champion,games,wins\nKai'Sa,14,10\nNautilus,12,8\nAhri,11,7\nVi,10,7\nRumble,9,6\nAshe,8,5\n", "v11-reset");
check("counterEffective damp saturates (EXP24), linear opt reproduces v10",
  A.counterEffective(0) === 0 && A.counterEffective(9) === 6
  && Math.abs(A.counterEffective(22) - 9.9) < 0.01
  && A.counterEffective(22, "linear") === 22
  && A.counterEffective(22) < A.counterEffective(22, "cap12"));
const stackedOpp = ["K'Sante","Vi","Ahri","Ashe","Nautilus"];
const jayceCtx = { ours: [null,null,null,null,null], opp: stackedOpp,
  gameIdx: 0, comfort: {}, strategy: "balanced" };
check("stacked counter component is diminished vs linear mode",
  A.counterBonus(A.champByName("Jayce"), stackedOpp) >= 12
  && A.scoreChampion(A.champByName("Jayce"), jayceCtx).score
     < A.scoreChampion(A.champByName("Jayce"),
         { ...jayceCtx, counterMode: "linear" }).score
  && A.banContext(A.champByName("Jayce"), [null,null,null,null,null], stackedOpp)
     < A.banContext(A.champByName("Jayce"), [null,null,null,null,null],
         stackedOpp, "linear"));
check("tag synergy scores the six formerly display-only tags (EXP25)",
  A.tagSynergyBonus(A.champByName("Yuumi"), [null,null,null,"Jinx",null]) === 4
  && A.tagSynergyBonus(A.champByName("Taliyah"), [null,"Vi",null,null,null]) === 3
  && A.tagSynergyBonus(A.champByName("Fiora"), [null,null,"Orianna",null,null]) === 3
  && A.synergyBonus(A.champByName("Jinx"), [null,null,null,null,"Yuumi"]) > 0
  && A.synergyBonus(A.champByName("Yuumi"), [null,null,null,"Jinx",null], 0) === -4
  && A.dataQuality().displayOnlyTags.length === 0);
check("win imputation: 5v0 no longer reads 83%, 0v5 no longer 26% (EXP26)",
  A.projectedCurve([null,null,null,null,null]).join() === "72,78,76"
  && A.winBreakdownFor(["K'Sante","Vi","Ahri","Ashe","Nautilus"],
       [null,null,null,null,null], { side: "blue" }).prob < 70
  && A.winBreakdownFor(["K'Sante","Vi","Ahri","Ashe","Nautilus"],
       [null,null,null,null,null], { side: "blue" }).prob > 50
  && A.winBreakdownFor([null,null,null,null,null],
       ["Rumble","Sejuani","Taliyah","Kai'Sa","Rakan"], { side: "blue" }).prob > 30
  && A.winBreakdownFor(["K'Sante","Vi","Ahri","Ashe","Nautilus"],
       [null,null,null,null,null],
       { side: "blue", impute: false, shrinkMode: "total" }).prob === 83);
check("full-draft win estimate unchanged by imputation",
  A.winBreakdownFor(["K'Sante","Vi","Ahri","Ashe","Nautilus"],
      ["Rumble","Sejuani","Taliyah","Kai'Sa","Rakan"], { side: "blue" }).prob
  === A.winBreakdownFor(["K'Sante","Vi","Ahri","Ashe","Nautilus"],
      ["Rumble","Sejuani","Taliyah","Kai'Sa","Rakan"],
      { side: "blue", impute: false, shrinkMode: "total" }).prob);
/* Undo integrity: imports restore data, not just the board */
A.state.scoreUs = 1;
const comfortBefore11 = JSON.stringify(A.comfortOverride);
A.importPlan(JSON.stringify({ games: [A.emptyGame(), A.emptyGame(), A.emptyGame(),
    A.emptyGame(), A.emptyGame()], opponent: A.OPPONENTS[1].name, scoreUs: 2,
  scoreThem: 1, currentGame: 3, comfortOverride: { Syndra: [9,9] },
  sides: ["red","red","blue","blue","red"] }), "v11.json");
const importedOk11 = A.state.oppIdx === 1 && A.state.scoreUs === 2
  && JSON.stringify(A.comfortOverride) === JSON.stringify({ Syndra: [9,9] });
A.undo();
check("undo after JSON import restores opponent, score and comfort data",
  importedOk11 && A.state.oppIdx === 0 && A.state.scoreUs === 1
  && A.state.game === 0
  && JSON.stringify(A.comfortOverride) === comfortBefore11);
A.redo();
check("redo reapplies the imported plan and data",
  A.state.oppIdx === 1 && A.state.scoreUs === 2
  && JSON.stringify(A.comfortOverride) === JSON.stringify({ Syndra: [9,9] }));
A.undo(); A.state.scoreUs = 0;
A.importCsv("champion,games,wins\nSyndra,9,9\n", "v11.csv");
A.undo();
check("undo after CSV import restores previous comfort data",
  JSON.stringify(A.comfortOverride) === comfortBefore11);
/* Wiring handlers: demo / reset / opponent */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.games[1].ours[2] = "Ahri"; A.state.game = 0;
els.demoBtn.handlers.click();
const allPicks11 = A.state.games.flatMap(g => g.ours.concat(g.opp)).filter(Boolean);
check("demo load cannot duplicate a champion planned in a later game",
  new Set(allPicks11).size === allPicks11.length
  && A.state.games[1].ours.every(n => n === null));
A.undo();
check("undo after demo restores the previous series",
  A.state.games[1].ours[2] === "Ahri" && A.state.games[0].ours[2] === null);
A.state.scoreUs = 2;
els.resetBtn.handlers.click();
check("reset clears board and score", A.state.scoreUs === 0
  && A.state.games.every(g => g.ours.every(n => n === null)));
A.undo();
check("undo after reset restores board and score",
  A.state.scoreUs === 2 && A.state.games[1].ours[2] === "Ahri");
A.state.scoreUs = 0; A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
els.opponent.handlers.change({ target: { value: "1" } });
const oppCleared11 = A.state.oppIdx === 1 && A.comfortOverride === null;
A.undo();
check("opponent change clears imported comfort, undo restores both",
  oppCleared11 && A.state.oppIdx === 0
  && JSON.stringify(A.comfortOverride) === comfortBefore11);
/* Runway coverage: current bans return next game */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.games[0].ours[2] = "Orianna";
A.state.games[0].bans = ["Ahri","Taliyah","Syndra","Viktor"];
A.state.games[0].banSlots = [0,1,2,3];
const rwMid11 = A.fearlessRunway().rows.find(r => r.role === "Mid");
check("runway: elite banned for one game still covers future slots",
  rwMid11.ourComfortLeft === 4
  && !rwMid11.flags.some(f => f.includes("comfort shortfall")));
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 4;
A.state.games[4].bans = ["Ahri","Taliyah","Orianna","Syndra","Viktor"];
A.state.games[4].banSlots = [0,1,2,3,4];
check("runway: Game 5 banned elite cannot cover the open slot",
  A.fearlessRunway().rows.find(r => r.role === "Mid").ourComfortLeft === 0);
A.state.game = 0; A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
/* CSV records: multiline quoted field + implausible games clamp */
const csvMulti11 = A.importCsv(
  'champion,games,wins,team,player\nSyndra,10,7,us,"Sig\nnal"\n', "multi.csv");
check("CSV multiline quoted player field imports as one record",
  csvMulti11.ok === 1 && csvMulti11.skipped.length === 0
  && A.ourPool().some(row => row.player.includes("Sig")));
A.undo();
const csvHuge11 = A.importCsv("champion,games,wins\nAhri,1000000,999999\n", "huge.csv");
check("implausible games count clamped to 500 and reported",
  A.comfortOverride.Ahri[0] === 500
  && csvHuge11.skipped.some(x => x.reason.includes("clamped to 500")));
A.undo();
/* Memoization: same state, same object; changed state recomputes */
const recMemo1 = A.recommendations(), recMemo2 = A.recommendations();
els.target.value = "ours"; A.assign(recMemo1[0].c.name);
check("analysis memo hits on unchanged state, misses after a pick",
  recMemo1 === recMemo2 && A.recommendations() !== recMemo1
  && A.recommendations().every(r => r.c.name !== recMemo1[0].c.name));
A.undo();
/* Visual: pool badges, aria, projected note, chart description */
A.render();
check("pool cards show proficiency/comfort badges and aria labels",
  els.pool.innerHTML.includes("our prof 93")
  && els.pool.innerHTML.includes("their 14g comfort")
  && els.pool.innerHTML.includes('aria-label="Ahri, Mid')
  && els.winprob.innerHTML.includes("projected at league average")
  && els.scaleChart.innerHTML.includes("Line chart: Ours"));
const payload11 = A.buildExportPayload();
check("export v16 carries model parameters",
  payload11.version === 96 && payload11.model.counterMode === "damp"
  && payload11.model.tagSynergyWeight === 0.5
  && payload11.model.winImpute === true);
const v10payload = JSON.parse(JSON.stringify(payload11));
v10payload.version = 10; delete v10payload.model;
check("v10 plan without model fields still imports",
  A.importPlan(JSON.stringify(v10payload), "v10.json").ok);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;
const sim11 = A.runSeries({ seed: 11, draftAll: true });
check("simulation still drafts 5x(10 picks + 10 bans) with v11 scoring",
  sim11.games.length === 5 && sim11.games.every(g =>
    g.ours.every(Boolean) && g.opp.every(Boolean) && g.bans.length === 10
    && new Set(g.ours.concat(g.opp, g.bans)).size === 20));
check("v11 behaviour present in UI text",
  html.includes("diminishing returns") && html.includes("EXP26")
  && html.includes("tag pairs"));

/* ---- v12: deny shown discount, win interaction completeness,
   ban replacement gap, follow-up expected value ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
const denyCtx12 = { ours: [null,null,null,null,null],
  opp: [null,null,null,"Ashe",null], gameIdx: 4,
  comfort: A.OPPONENTS[0].comfort };
const kaisa12 = A.champByName("Kai'Sa");
const denyPart12 = A.scoreChampion(kaisa12, denyCtx12).parts
  .find(p => p.label.includes("Denies opponent comfort"));
const denyFull12 = A.scoreChampion(kaisa12,
  { ...denyCtx12, denyShownFactor: 1 }).parts
  .find(p => p.label.includes("Denies opponent comfort"));
check("deny bonus discounted when opponent role already shown (EXP27)",
  denyFull12.value >= 4 && denyPart12.value <= 1
  && denyPart12.label.includes("flex only, discounted"));
const naut12 = A.champByName("Nautilus");
const oppBoard12 = { ours: [null,null,null,null,"Rakan"],
  opp: [null,null,null,null,null] };
check("opponent pick deny mirror discounted when our role shown",
  A.opponentPickScore(naut12, oppBoard12, { denyShownFactor: 1 })
    - A.opponentPickScore(naut12, oppBoard12) > 3);
const fragile12 = [null,null,null,"Jinx",null];
const dive12 = [null,"Vi","Ahri",null,"Nautilus"];
const winV11 = A.winBreakdownFor(fragile12, dive12, { side: "blue",
  exposureScaleMode: "none", laneScaleMode: "none", damageMode: "current" });
const winV12 = A.winBreakdownFor(fragile12, dive12, { side: "blue" });
check("partial-draft exposure scaled by completeness (EXP28)",
  winV12.prob > winV11.prob && winV12.exposureFactor < 1
  && winV12.exposureFactor > 0);
const fullOurs12 = ["K'Sante","Vi","Ahri","Ashe","Nautilus"];
const fullOpp12 = ["Rumble","Sejuani","Taliyah","Kai'Sa","Rakan"];
check("full-comp win estimate unchanged by completeness scaling",
  A.winBreakdownFor(fullOurs12, fullOpp12, { side: "blue" }).prob
  === A.winBreakdownFor(fullOurs12, fullOpp12, { side: "blue",
    exposureScaleMode: "none", laneScaleMode: "none",
    damageMode: "current" }).prob);
check("projected damage penalty: 3 AD reads 1, full comp matches v11",
  A.damagePenaltyImputed(["Aatrox","Vi","Yone",null,null]) === 1
  && A.damagePenaltyImputed(["Aatrox","Vi","Yone","Ashe","Nautilus"])
    === A.damagePenalty(["Aatrox","Vi","Yone","Ashe","Nautilus"]));
const bans12 = A.banPriorities(6);
check("ban list carries threat/replacement/gap and adjusted score (EXP29+56)",
  bans12.length === 6 && bans12.every(b => b.threatScore != null
    && b.replacement && typeof b.replacementGap === "number"
    && b.preBurnScore === Math.round(10 * (A.banGapAdjust(b.threatScore,
        b.replacementGap) + b.styleBonus)) / 10
    && b.score === A.banBurnAdjust(b.preBurnScore, b.pickPropensity,
        A.state.scoreUs, A.state.scoreThem).score
    && b.reason.includes("replacement")));
check("ban non-leaders demoted by signed replacement gap",
  (() => { const all = A.banPriorities(75).slice()
      .sort((x, y) => y.preBurnScore - x.preBurnScore);
    return !all.slice(0, 6).some(b => b.name === "Ezreal"
        || b.name === "Jinx")
      && all[0].name === "Kai'Sa" && all[0].replacementGap >= 8; })());
const banFc12 = A.opponentBanForecast(5);
check("opponent ban forecast carries replacement gap",
  banFc12.length === 5 && banFc12.every(f =>
    typeof f.replacementGap === "number" && f.threatScore != null));
const recs12 = A.recommendations();
check("follow-up chosen by expected score, not headline score",
  recs12.every(r => !r.followUp
    || (r.followUp.expectedScore <= r.followUp.score
      && Math.abs(r.followUp.expectedScore
        - (r.followUp.score - r.followUp.goneProb / 100 * r.followUp.dropOff)) < 0.11))
  && recs12.find(r => r.c.name === "Ahri").followUp.name !== "Nautilus");
const payload12 = A.buildExportPayload();
check("export v16 carries v12 model parameters",
  payload12.version === 96 && payload12.model.denyShownFactor === 0.15
  && payload12.model.winExposureScale === "sqrttotal"
  && payload12.model.winDamageMode === "imputed"
  && payload12.model.banGapWeight === 0.25
  && payload12.model.banGapMode === "signed");
const v11payload = JSON.parse(JSON.stringify(payload12));
v11payload.version = 11;
check("v11 plan still imports",
  A.importPlan(JSON.stringify(v11payload), "v11.json").ok);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;
const sim12 = A.runSeries({ seed: 12, draftAll: true });
check("simulation still drafts 5x(10 picks + 10 bans) with v12 scoring",
  sim12.games.length === 5 && sim12.games.every(g =>
    g.ours.every(Boolean) && g.opp.every(Boolean) && g.bans.length === 10
    && new Set(g.ours.concat(g.opp, g.bans)).size === 20));
check("v12 behaviour present in UI text",
  html.includes("EXP27") && html.includes("EXP28") && html.includes("EXP29")
  && html.includes("replacement gap") && html.includes("expected score"));

/* ---- v13: comfort-games saturation + import clamp consistency ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
check("comfort value saturates: bounded at career scale, sqrt at synthetic scale (EXP30)",
  A.comfortGamesValue(500, "damp", 1.4, 9) < 11
  && A.comfortGamesValue(500, "sqrt", 1.4, 9) > 31
  && Math.abs(A.comfortGamesValue(12, "damp", 1.4, 9)
      - A.comfortGamesValue(12, "sqrt", 1.4, 9)) < 0.3
  && A.comfortGamesValue(50, "damp", 1.4, 9)
      < A.comfortGamesValue(500, "damp", 1.4, 9));
const ahri13 = A.champByName("Ahri");
const denyCtx13 = { ours: [null,null,null,null,null],
  opp: [null,null,null,null,null], gameIdx: 4,
  comfort: { Ahri: [500, 300] } };
const deny13 = A.scoreChampion(ahri13, denyCtx13).parts
  .find(p => p.label.includes("Denies opponent comfort"));
const denySqrt13 = A.scoreChampion(ahri13,
  { ...denyCtx13, comfortMode: "sqrt" }).parts
  .find(p => p.label.includes("Denies opponent comfort"));
check("deny for a 500-game comfort pick is bounded (v12 paid +32)",
  deny13.value <= 12 && denySqrt13.value >= 30);
const csvCareer13 = A.importCsv(
  "champion,games,wins\nAhri,500,300\nVi,10,6\n", "career.csv");
const fc13 = A.opponentForecast(0).find(f => f.name === "Ahri");
check("500-game comfort no longer takes a 100% forecast share",
  csvCareer13.ok === 2 && fc13.prob < 90);
const board13 = { ours: [null,null,null,null,null],
  opp: [null,null,null,null,null] };
check("opponent pick comfort term bounded vs sqrt mode",
  A.opponentPickScore(ahri13, board13, { comfortMode: "sqrt" })
    - A.opponentPickScore(ahri13, board13) > 15);
A.undo();
const csvThousands13 = A.importCsv(
  'champion,games,wins\nAhri,"1,000",600\n', "thousands.csv");
check("thousands-separator games import, clamp scales wins (not 500-500)",
  csvThousands13.ok === 1 && A.comfortOverride.Ahri[0] === 500
  && A.comfortOverride.Ahri[1] === 300);
A.undo();
const csvMerge13 = A.importCsv(
  "champion,games,wins\nAhri,400,200\nAhri,400,200\n", "merge.csv");
check("merged duplicate rows cannot bypass the 500-game clamp",
  A.comfortOverride.Ahri[0] === 500 && A.comfortOverride.Ahri[1] === 250
  && csvMerge13.skipped.some(x => x.reason.includes("merged duplicate")));
A.undo();
const csvRate13 = A.importCsv(
  "champion,games,winrate\nAhri,10,150\nVi,10,-20\n", "rate.csv");
check("win rate outside 0-100% rejected, not clamped into a 10-0 record",
  csvRate13.ok === 0
  && csvRate13.skipped.filter(x => x.reason.includes("outside 0-100%")).length === 2);
const csvSci13 = A.importCsv("champion,games,wins\nAhri,1e2,50\n", "sci.csv");
check("scientific-notation games rejected (strict count parsing)",
  csvSci13.ok === 0 && A.parseCount("1,000") === 1000
  && Number.isNaN(A.parseCount("1e2")));
check("sanitizeComfort clamps JSON/autosave comfort to the CSV bound",
  A.sanitizeComfort({ Ahri: [1000000, 600000] }).Ahri.join() === "500,300");
const payload13 = A.buildExportPayload();
check("export v16 carries comfort saturation mode",
  payload13.version === 96 && payload13.model.comfortMode === "damp");
const v12payload = JSON.parse(JSON.stringify(payload13));
v12payload.version = 12; delete v12payload.model.comfortMode;
check("v12 plan still imports",
  A.importPlan(JSON.stringify(v12payload), "v12.json").ok);
const v13payload = JSON.parse(JSON.stringify(payload13));
v13payload.version = 13; delete v13payload.model.comfortAvgMode;
check("v13 plan still imports",
  A.importPlan(JSON.stringify(v13payload), "v13.json").ok);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;
const sim13 = A.runSeries({ seed: 13, draftAll: true });
check("simulation still drafts 5x(10 picks + 10 bans) with v13 scoring",
  sim13.games.length === 5 && sim13.games.every(g =>
    g.ours.every(Boolean) && g.opp.every(Boolean) && g.bans.length === 10
    && new Set(g.ours.concat(g.opp, g.bans)).size === 20));
check("v13 behaviour present in UI text",
  html.includes("EXP30") && html.includes("saturat"));

/* ---- v14: opponent comfort on the derived-proficiency scale (EXP31) ---- */
check("0-win comfort pick is not elite (v13 linear read 81.7)",
  A.comfortProficiencyValue(20, 0, "linear") > 80
  && A.comfortProficiencyValue(20, 0) < 65
  && A.comfortAvg(["Ahri"], { Ahri: [20, 0] }, false) < 65);
check("50% comfort pick is not elite either (v13 read 90)",
  A.comfortProficiencyValue(20, 10, "linear") === 90
  && A.comfortProficiencyValue(20, 10) < 80);
check("comfort value equals derived proficiency (same scale as our pool)",
  [[1,1],[8,5],[14,10],[120,72],[500,300]].every(([g,w]) =>
    A.comfortProficiencyValue(g, w) === A.derivedProficiency(g, w)
    && A.comfortAvg(["Ahri"], { Ahri: [g, w] }, false)
      === A.derivedProficiency(g, w)));
check("proven comfort still reads elite, unknown stays 72",
  A.comfortProficiencyValue(16, 12) >= 86
  && A.comfortAvg(["Ahri"], {}, false) === 72
  && A.comfortProficiencyValue(500, 300) > A.comfortProficiencyValue(20, 10));
const winLin14 = A.winBreakdownFor(
  ["Aatrox","Sejuani","Taliyah","Varus","Rakan"],
  ["Rumble","Vi","Ahri","Kai'Sa","Nautilus"],
  { comfort: { Rumble:[9,6], Vi:[10,7], Ahri:[11,7], "Kai'Sa":[14,10],
      Nautilus:[12,8] }, comfortAvgMode: "linear" });
const winDer14 = A.winBreakdownFor(
  ["Aatrox","Sejuani","Taliyah","Varus","Rakan"],
  ["Rumble","Vi","Ahri","Kai'Sa","Nautilus"],
  { comfort: { Rumble:[9,6], Vi:[10,7], Ahri:[11,7], "Kai'Sa":[14,10],
      Nautilus:[12,8] } });
check("win comfort edge uses derived scale (less pessimistic than v13)",
  winDer14.parts.find(p => p.label === "Comfort edge").value
    > winLin14.parts.find(p => p.label === "Comfort edge").value
  && winDer14.prob >= winLin14.prob);
const lane14 = A.laneMatchups([null,null,"Ahri",null,null],
  [null,null,"Syndra",null,null], { Syndra: [20, 0] });
const laneLin14 = A.laneMatchups([null,null,"Ahri",null,null],
  [null,null,"Syndra",null,null], { Syndra: [20, 0] }, "linear");
check("lane comfort diff uses derived scale too",
  lane14[2].comfortDiff > laneLin14[2].comfortDiff + 10);
const payload14 = A.buildExportPayload();
check("export v16 carries comfort-avg mode",
  payload14.version === 96 && payload14.model.comfortAvgMode === "derived");
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;
const sim14 = A.runSeries({ seed: 14, draftAll: true });
check("simulation still drafts 5x(10 picks + 10 bans) with v14 scoring",
  sim14.games.length === 5 && sim14.games.every(g =>
    g.ours.every(Boolean) && g.opp.every(Boolean) && g.bans.length === 10
    && new Set(g.ours.concat(g.opp, g.bans)).size === 20));
check("v14 behaviour present in UI text",
  html.includes("EXP31") && html.includes("0–20 comfort pick"));


/* ---- v15: role-aware proficiency, blind risk, stale sims (EXP32-34) ---- */
A.importCsv("champion,games,wins,team,player,role\n"
  + "Ahri,40,32,us,Anchor,Top\nKai'Sa,40,32,us,Anchor,Top\n"
  + "Aatrox,20,14,us,Anchor,Top\n", "v15 role probe");
check("role column: flex comfort credited only in that starter's slot",
  A.profOf("Ahri") === null && A.profOf("Ahri", "Top") >= 95
  && A.profAnywhere("Ahri").role === "Top"
  && A.ourPool().length === 1 && A.ourPool()[0].role === "Top");
const ctx15 = { ours: [null,null,null,null,null],
  opp: [null,null,null,null,null], gameIdx: 0,
  comfort: A.buildExportPayload().comfortOverride || {},
  strategy: "balanced", ourWins: 0, oppWins: 0 };
const ahriNat15 = A.scoreChampion(A.champByName("Ahri"), ctx15);
const ahriFlex15 = A.scoreChampion(A.champByName("Ahri"),
  Object.assign({}, ctx15, { flexFor: ["Top"] }));
check("natural pick gets discounted flex-elsewhere credit, not full elite",
  ahriNat15.parts.some(p => /Flex comfort elsewhere/.test(p.label)
    && p.value > -9 && p.value < 0)
  && ahriFlex15.parts.some(p => /Flex comfort \(Top starter/.test(p.label)
    && p.value >= 9));
check("comfortAvg credits the slot starter, not another starter",
  A.comfortAvg(["Ahri",null,null,null,null], {}, true) >= 95
  && A.comfortAvg([null,null,"Ahri",null,null], {}, true) === 68);
check("ban own-use prices other-slot flex comfort partially (v19, was ignored)",
  (() => { const b = A.banPriorities(75).find(x => x.name === "Ahri");
    return b.ownUseCost > 0 && b.ownUseCost < 17
      && b.ourProfRole === "Top"; })());
const badRole15 = A.importCsv(
  "champion,games,wins,team,player,role\nAhri,10,6,us,Anchor,Coach\n",
  "v15 bad role");
check("unknown role value rejected with reason",
  badRole15.ok === 0 && badRole15.skipped.some(s2 => /unknown role/.test(s2.reason)));
A.importCsv("champion,games,wins,team,player,role\n"
  + "Ashe,20,14,us,Lantern,bot\nRakan,20,14,us,Harbor,sup\n", "v15 aliases");
check("role aliases bot/sup normalise to ADC/Support slots",
  A.profOf("Ashe", "ADC") >= 80 && A.profOf("Rakan", "Support") >= 80);
els.resetDataBtn.handlers.click();
check("blind-pick risk charges fragile scaling while counterpart unshown",
  A.blindRisk(A.champByName("Orianna"), [null,null,null,null,null]) > 1
  && A.blindRisk(A.champByName("Renekton"), [null,null,null,null,null]) === 0
  && A.blindRisk(A.champByName("Orianna"),
      [null,null,"LeBlanc",null,null]) === 0);
const oriBlind15 = A.scoreChampion(A.champByName("Orianna"), ctx15);
const oriShown15 = A.scoreChampion(A.champByName("Orianna"),
  Object.assign({}, ctx15, { opp: [null,null,"Syndra",null,null] }));
check("blind component in breakdown, gone once counterpart shown",
  oriBlind15.parts.some(p => /Blind-pick risk/.test(p.label) && p.value === -1)
  && !oriShown15.parts.some(p => /Blind-pick risk/.test(p.label))
  && oriBlind15.parts.reduce((s2, p) => s2 + p.value, 0) === oriBlind15.score);
check("opponent model mirrors blind risk",
  A.opponentPickScore(A.champByName("Orianna"),
      { ours: [null,null,null,null,null], opp: [null,null,null,null,null] })
    < A.opponentPickScore(A.champByName("Orianna"),
      { ours: [null,null,null,null,null], opp: [null,null,null,null,null] },
      { blindWeight: 0 }));
check("forecast defaults are the EXP34 recalibrated temperatures",
  JSON.stringify(A.opponentBanForecast(5).map(f => f.prob))
    === JSON.stringify(A.opponentBanForecast(5, 3.5).map(f => f.prob))
  && JSON.stringify(A.opponentForecast(5).map(f => f.prob))
    === JSON.stringify(A.opponentForecast(5, 4).map(f => f.prob)));
/* Stale simulation invalidation */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.strategy = "balanced";
A.simulateSeries({ seed: 42, draftAll: true });
A.monteCarloSeries({ runs: 5, seedBase: 42 });
els.target.value = "ours"; A.assign("Ahri");
check("board edit keeps fresh-series sim/MC (they do not depend on it)",
  A.simResult !== null && A.mcResult !== null);
els.strategy.handlers.change({ target: { value: "scaling" } });
check("strategy change clears sim and MC and repaints placeholders",
  A.simResult === null && A.mcResult === null
  && els.simResults.innerHTML.includes("No simulation yet")
  && els.mcResults.innerHTML.includes("No Monte Carlo yet"));
els.strategy.handlers.change({ target: { value: "balanced" } });
A.simulateSeries(Object.assign({ draftAll: true, seed: 42 },
  { fromCurrent: true, startGame: 0, ourWins: 0, oppWins: 0,
    initialGame: { ours: A.state.games[0].ours.slice(),
      opp: A.state.games[0].opp.slice(), bans: [], banSlots: [] } }));
check("conditional sim exists before board edit", A.simResult !== null
  && A.simResult.fromCurrent === true);
A.assign("Vi");
check("board edit clears conditional sim", A.simResult === null);
A.simulateSeries({ seed: 42, draftAll: true });
A.importCsv("champion,games,wins\nAhri,16,12\n", "v15 stale probe");
check("CSV import clears sim built on old data", A.simResult === null);
const payload15 = A.buildExportPayload();
check("export v16 carries blind/flex/forecast model parameters",
  payload15.version === 96 && payload15.model.blindWeight === 0.5
  && payload15.model.flexCredit === 0.4
  && payload15.model.banForecastTemp === 3.5
  && payload15.model.pickForecastTemp === 4
  && payload15.dataQuality.flexComfort >= 0);
const v14payload = JSON.parse(JSON.stringify(payload15));
v14payload.version = 14; delete v14payload.model.blindWeight;
check("v14 plan still imports",
  A.importPlan(JSON.stringify(v14payload), "v14 plan").ok === true);
const v15payload = JSON.parse(JSON.stringify(payload15));
v15payload.version = 15; delete v15payload.pairPlan;
delete v15payload.roleUrgency;
check("v15 plan still imports",
  A.importPlan(JSON.stringify(v15payload), "v15 plan").ok === true);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0;
const sim15 = A.runSeries({ seed: 15, draftAll: true });
check("simulation still drafts 5x(10 picks + 10 bans) with v15 scoring",
  sim15.games.length === 5 && sim15.games.every(g =>
    g.ours.every(Boolean) && g.opp.every(Boolean) && g.bans.length === 10
    && new Set(g.ours.concat(g.opp, g.bans)).size === 20));
check("v15 behaviour present in UI text",
  html.includes("EXP32") && html.includes("EXP33")
  && html.includes("blind-pick counterpick risk"));

/* ---- v16: pair plan + role urgency (EXP35/36) ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
const pp16 = A.pairPlan();
check("pair plan applicable on empty board with distinct slots",
  pp16.applicable === true && pp16.best.first.role !== pp16.best.second.role
  && pp16.best.first.name !== pp16.best.second.name
  && pp16.consecutive === false && pp16.ourPicksLeft === 5);
check("pair plan greedy comparator contains the top single pick",
  pp16.greedy !== null
  && (pp16.greedy.first.name === pp16.topSingle.name
    || pp16.greedy.second.name === pp16.topSingle.name)
  && pp16.gainVsGreedy === Math.round(10
    * (pp16.best.symTotal - pp16.greedy.symTotal)) / 10);
check("pair value charges anchor penalty only when top pick dropped",
  pp16.best.value === Math.round(10 * (pp16.best.symTotal
    - (pp16.best.anchored ? 0 : 2))) / 10
  && pp16.anchorPenalty === 2);
check("pair alternatives are legal distinct pairs",
  pp16.alternatives.length === 3 && pp16.alternatives.every(pr =>
    pr.first.role !== pr.second.role && pr.first.name !== pr.second.name));
const urg16 = A.roleUrgency();
check("role urgency covers every open role, sorted descending",
  urg16.length === 5
  && urg16.every((u, i) => i === 0 || urg16[i - 1].urgency >= u.urgency)
  && urg16.every(u => Math.abs(u.urgency
    - Math.round(100 * (u.goneProb / 100) * ((u.dropOff || 0) + 3)) / 100) < 1e-9));
check("draftPair refuses on a non-consecutive turn",
  A.draftPair() === false
  && A.state.games[0].ours.every(n => n === null));
/* Consecutive double-pick: blue side, 6 bans in, picks blue/red/red,
   so the next two actions are blue/blue (ours). */
const g16 = A.state.games[0];
g16.bans = ["Ahri","Vi","Ashe","Rakan","Sylas","Rumble"];
g16.banSlots = [0,1,2,3,4,5];
g16.ours[2] = "Orianna"; g16.opp[0] = "Aatrox"; g16.opp[1] = "Sejuani";
const pp16b = A.pairPlan();
check("pair plan detects consecutive double-pick turn, survival 100%",
  pp16b.applicable === true && pp16b.consecutive === true
  && pp16b.best.firstSurvivalProb === 100
  && pp16b.best.secondSurvivalProb === 100);
A.render();
check("pair plan UI offers one-click draft both on double-pick turn",
  els.pairPlan.innerHTML.includes("Draft both:")
  && els.pairPlan.innerHTML.includes("Role urgency"));
check("draftPair with stale pair names is refused, board unchanged",
  A.draftPair("NotAChamp", "AlsoNot") === false
  && g16.ours.filter(Boolean).length === 1);
check("draftPair drafts both picks into their slots",
  A.draftPair() === true
  && g16.ours.filter(Boolean).length === 3
  && g16.ours.includes(pp16b.best.first.name)
  && g16.ours.includes(pp16b.best.second.name));
A.undo();
check("one Undo restores both pair slots",
  A.state.games[0].ours.filter(Boolean).length === 1
  && A.state.games[0].ours[2] === "Orianna");
check("report carries pair plan, urgency and T=3.5 ban forecast",
  A.buildReport().includes("Pair plan for our next two picks")
  && A.buildReport().includes("Role urgency (gone-risk x (drop-off + 3)")
  && A.buildReport().includes("softmax T=3.5"));
const payload16 = A.buildExportPayload();
check("export v16 carries pair plan, urgency and model parameters",
  payload16.version === 96 && payload16.pairPlan.applicable === true
  && Array.isArray(payload16.roleUrgency)
  && payload16.model.pairAnchorPenalty === 2
  && payload16.model.urgencyDropOffset === 3);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0;
check("pair plan inapplicable with fewer than two open slots",
  (() => { A.state.games[0].ours = ["K'Sante","Vi","Ahri","Ashe",null];
    const pp = A.pairPlan();
    A.state.games[0].ours = [null,null,null,null,null];
    return pp.applicable === false && /fewer than two/.test(pp.reason); })());
check("v16 behaviour present in UI text",
  html.includes("EXP35") && html.includes("EXP36")
  && html.includes("Pair plan &amp; role urgency"));


/* ---- v17: series audit, counterfactual threats, leverage, demo tour ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0; A.state.scoreUs = 0;
A.state.scoreThem = 0; A.state.sides = ["blue","red","blue","red","blue"];
A.state.strategy = "balanced";
const auditOk17 = A.seriesAudit();
check("audit: empty Game 1 at 0-0 is consistent, prefix step 0",
  auditOk17.ok === true && auditOk17.scoreConsistent === true
  && auditOk17.prefixStep === 0 && auditOk17.issues.length === 0);
A.state.game = 4;
const auditG5 = A.seriesAudit();
check("audit: Game 5 at 0-0 flagged (live Game 5 is always 2-2)",
  auditG5.ok === false && auditG5.scoreConsistent === false
  && auditG5.issues.some(i => /2–2/.test(i.text)));
A.state.game = 1; A.state.scoreUs = 2;
const auditImpossible = A.seriesAudit();
check("audit: Game 2 at 2-0 is an impossible-score error",
  auditImpossible.issues.some(i => i.level === "error"
    && /impossible/.test(i.text)));
A.state.game = 0; A.state.scoreUs = 0;
A.state.games[0].ours = ["K'Sante","Vi","Ahri","Ashe","Nautilus"];
const auditSkew = A.seriesAudit();
check("audit: our 5 picks vs their 0 is out of snake sequence",
  auditSkew.prefixStep === -1
  && auditSkew.issues.some(i => /not reachable in snake/.test(i.text)));
A.state.games[0].ours = [null,null,null,null,null];
A.state.games[0].bans = ["Azir","Jinx","LeBlanc","Lee Sin","Sylas","Varus"];
A.state.games[0].banSlots = [0,1,2,3,4,5];
check("audit: 6 phase-1 bans match prefix step 6",
  A.seriesAudit().prefixStep === 6 && A.seriesAudit().ok === true);
A.state.games[0].bans = []; A.state.games[0].banSlots = [];
const threats17 = A.opponentThreats(5);
check("threats: 5 counterfactual rows ranked by expected loss",
  threats17.length === 5 && threats17.every((th, i) =>
    i === 0 || threats17[i-1].expectedLoss >= th.expectedLoss)
  && threats17.every(th => Math.abs(th.expectedLoss
    - Math.round(100 * (th.prob/100) * th.severity) / 100) < 1e-9
    && th.severity === Math.round(10 * (th.responseDrop
      + A.THREAT_WIN_WEIGHT * th.winDrop)) / 10));
check("threats: best response is a legal pick, win estimate played out",
  threats17.every(th => th.bestResponse
    && th.bestResponse.name !== th.name
    && th.winDrop === Math.max(0, th.winBefore - th.winAfter)
    && th.responseDrop >= 0));
check("seriesWinProb DP: 2-2 is the game prob, 0-0 at 50% is 50%",
  Math.abs(A.seriesWinProb(2,2,0.6,0.5) - 0.6) < 1e-12
  && Math.abs(A.seriesWinProb(0,0,0.5,0.5) - 0.5) < 1e-12
  && A.seriesWinProb(2,0,0.5,0.5) > A.seriesWinProb(0,2,0.5,0.5));
const lev17 = A.seriesLeverage();
check("leverage: empty board 0-0 series prob 50%, swing symmetric",
  lev17.seriesProb === 50 && lev17.currentGameProb === 50
  && lev17.futureGameProb === 50
  && Math.abs(lev17.ifWin + lev17.ifLose - 100) < 0.11
  && lev17.swing > 0 && lev17.shrink === A.FUTURE_P_SHRINK);
A.state.scoreUs = 2; A.state.scoreThem = 2; A.state.game = 4;
const levG5 = A.seriesLeverage();
check("leverage: Game 5 swing is the whole series",
  levG5.ifWin === 100 && levG5.ifLose === 0 && levG5.swing === 100);
A.state.scoreUs = 0; A.state.scoreThem = 0; A.state.game = 0;
A.render();
check("UI renders audit, threats and leverage panels",
  els.seriesAudit.innerHTML.includes("Series state consistent")
  && els.threats.innerHTML.includes("Expected loss")
  && els.seriesLeverage.innerHTML.includes("Series leverage"));
check("report carries audit, threats and leverage lines",
  A.buildReport().includes("Series audit: consistent")
  && A.buildReport().includes("If they take it (counterfactual")
  && A.buildReport().includes("Series leverage (exact DP"));
const payload17 = A.buildExportPayload();
check("export v19 carries audit, threats, leverage and model parameters",
  payload17.version === 96 && payload17.seriesAudit.ok === true
  && payload17.opponentThreats.length === 5
  && payload17.seriesLeverage.seriesProb === 50
  && payload17.model.threatWinWeight === 1
  && payload17.model.futurePshrink === 0.25);
/* Demo tour: deterministic synthetic scenarios, Undo-able */
check("demo tour has 6 narrated steps in UI",
  A.DEMO_STEPS.length === 6
  && A.DEMO_STEPS.every(s => s.title && s.narration.includes("Step"))
  && html.includes("data-demo-step=\"6\"")
  && html.includes("3-minute judge demo"));
A.state.games[0].ours[2] = "Syndra";
check("demo step 1: Game 2 at 1-0 with 10 Fearless locks, audit clean",
  A.demoStep(1) === true && A.state.game === 1
  && A.state.scoreUs === 1 && A.fearlessLocked().size === 10
  && A.seriesAudit().ok === true
  && els.demoNarration.textContent.includes("Fearless lock"));
A.undo();
check("undo after demo step restores the coach board",
  A.state.games[0].ours[2] === "Syndra" && A.state.game === 0);
check("demo step 4: 1-1 into Game 3, 20 locked, partial draft, audit clean",
  A.demoStep(4) === true && A.state.game === 2
  && A.state.scoreUs === 1 && A.state.scoreThem === 1
  && A.fearlessLocked().size === 20
  && A.seriesAudit().ok === true
  && A.seriesAudit().prefixStep === 10);
check("demo step 5: sample CSV imported locally, ban list re-ranked",
  A.demoStep(5) === true && A.comfortOverride !== null
  && A.banPriorities().length === 6);
check("demo step 6: seeded Bo5 simulation present, board untouched",
  A.demoStep(6) === true && A.simResult !== null
  && A.simResult.games.length === 5
  && A.state.games.every(g => g.ours.every(n => n === null)));
check("demo step rejects out-of-range steps",
  A.demoStep(0) === false && A.demoStep(7) === false);
check("v17 behaviour present in UI text",
  html.includes("EXP37") && html.includes("EXP38")
  && html.includes("If they take it"));


/* ---- v18: demo wiring, CSV header safety, complete flex, decision read ---- */
/* Demo buttons bind once at wiring, not inside tickClock (v17: dead
   until the clock ticked, then a new listener every second). */
check("demo buttons bound at wiring, tickClock does not bind them",
  (html.match(/querySelectorAll\("\[data-demo-step\]"\)\.forEach\(el=>\s*\n?\s*el\.addEventListener/g) || []).length === 1
  && !/function tickClock\(\)\{[^}]*data-demo-step/.test(html)
  && html.includes('id="demoNextBtn"') && html.includes('id="demoProgress"'));
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
els.target.value = "ours"; A.assign("Syndra"); // manual action exits demo mode
check("demo step 5: one Undo restores coach board (no double snapshot)",
  A.demoStep(5) === true && A.demoCurrent === 5
  && A.comfortOverride !== null
  && els.demoProgress.textContent.includes("Step 5 of 6")
  && els.demoNextBtn.textContent.includes("Simulate")
  && (() => { A.undo();
       return A.state.games[0].ours[2] === "Syndra"
         && A.comfortOverride === null && A.demoCurrent === 0; })());
check("demo step 3: distinct reachable counterfactual state",
  A.demoStep(3) === true && A.state.games[0].ours[3] === "Ashe"
  && A.state.games[0].opp[3] === "Kai'Sa"
  && A.seriesAudit().ok === true && A.seriesAudit().prefixStep === 9
  && A.opponentThreats(5).length === 5);
check("demo step 6 narration does not claim Monte Carlo ran",
  A.demoStep(6) === true && A.simResult !== null && A.mcResult === null
  && A.DEMO_STEPS[5].narration.includes("not auto-run"));
check("demo steps carry focus targets present in the page",
  A.DEMO_STEPS.every(st => st.target && html.includes('id="' + st.target + '"')));
/* CSV header safety */
let r18 = A.importCsv(
  "champion_name,games_played,wins,team_name,player_name,role_name\nAhri,10,6,us,Signal,Mid",
  "aliases18");
check("CSV aliases games_played/player_name/team_name/role_name import as ours",
  r18.ok === 1 && r18.ourOk === 1 && r18.mapping.games === "games_played"
  && A.ourPoolOverride !== null);
r18 = A.importCsv("champion,wins,losses\nAhri,6,4", "losses18");
check("CSV wins+losses derives games (not misread as games=wins)",
  r18.ok === 1 && A.comfortOverride.Ahri[0] === 10
  && A.comfortOverride.Ahri[1] === 6);
r18 = A.importCsv("champion;games;winrate\nAhri;10;62,5%", "decimal18");
check("semicolon CSV decimal-comma win rate imports",
  r18.ok === 1 && A.comfortOverride.Ahri[1] === 6);
r18 = A.importCsv("GRID export (synthetic)\nchampion,games,wins\nVi,10,6", "title18");
check("title row before header is skipped with a note",
  r18.ok === 1 && A.comfortOverride.Vi[0] === 10
  && r18.notes.some(n => n.includes("title row")));
const beforeDup18 = JSON.stringify(A.comfortOverride);
r18 = A.importCsv("champion,games,games,wins\nAhri,99,10,6", "dup18");
check("duplicate mapped header refused, previous data untouched",
  r18.ok === 0 && r18.skipped.some(x => x.reason.includes("duplicate mapped"))
  && JSON.stringify(A.comfortOverride) === beforeDup18);
r18 = A.importCsv("champion,team\nAhri,opponent", "incomplete18");
check("header-like incomplete CSV refused instead of guessed",
  r18.ok === 0 && r18.skipped.some(x => x.reason.includes("missing required")));
r18 = A.importCsv("Ahri,10,6", "headerless18");
check("headerless champion,games,wins still imports",
  r18.ok === 1 && A.comfortOverride.Ahri[0] === 10
  && r18.syntheticRemainder.some(x => x.includes("champion meta (75/75 still synthetic)")));
r18 = A.importCsv("champion,games,wins,losses\nAhri,10,6,3", "inconsistent18");
check("games != wins+losses row refused with reason",
  r18.ok === 0 && r18.skipped.some(x => x.reason.includes("does not equal")));
check("import preview shows columns and still-synthetic remainder",
  els.importPreview.innerHTML.includes("Columns:")
  && els.importPreview.innerHTML.includes("Still synthetic:"));
/* Complete flex candidacy: blocked Top + open Mid, imported Top flex */
A.importCsv("champion,games,wins,team,player,role\nAhri,100,90,us,Anchor,Top\nSyndra,20,15,us,Signal,Mid",
  "flex18");
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0;
A.state.games[0].ours = [null, "Vi", null, "Ashe", "Nautilus"];
A.state.games[0].bans = ["Aatrox","Camille","Renekton","K'Sante","Jax",
  "Rumble","Fiora","Gnar","Jayce","Ornn"];
A.state.games[0].banSlots = [0,1,2,3,4,5,6,7,8,9];
A.state.games[1].ours[0] = "Darius"; A.state.games[1].opp[0] = "Gangplank";
const recs18 = A.recommendations();
const ahriFlex18 = recs18.find(r => r.c.name === "Ahri" && r.flexFor === "Top");
check("blocked-role flex includes open-role champions (Ahri flex Top shown)",
  !!ahriFlex18 && ahriFlex18.flexBest === true && ahriFlex18.score >= 30
  && recs18.some(r => r.c.name === "Syndra" && !r.flexFor));
check("pair plan never pairs a champion with itself across slot variants",
  (() => { const pp = A.pairPlan();
    return !pp.applicable || pp.best.first.name !== pp.best.second.name; })());
check("decision read: verdict, drivers incl. meta, provenance, not a probability",
  recs18.every(r => r.explanation && r.explanation.verdict
    && r.explanation.summary.includes("Total " + r.score)
    && r.explanation.provenance.includes("not a win probability")
    && r.explanation.provenance.includes("synthetic"))
  && recs18[0].why.toLowerCase().includes("meta strength"));
A.render();
check("decision read rendered in recommendation panel",
  els.recs.innerHTML.includes("decision")
  && els.recs.innerHTML.includes("Drivers:")
  && els.recs.innerHTML.includes("not a win probability"));
check("report and export carry decision read + import provenance (v19)",
  A.buildReport().includes("Decision:")
  && A.buildReport().includes("still synthetic: champion meta")
  && (() => { const pl = A.buildExportPayload();
       return pl.version === 96 && pl.lastImport !== null
         && pl.recommendations[0].explanation.verdict.length > 0
         && pl.dataNote.includes("stay synthetic"); })());
/* Fearless assign honesty */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.games[2].ours[2] = "Ahri";
els.target.value = "ban"; A.assign("Ahri");
check("banning a future-planned champion explains bans do not carry",
  A.state.games[0].bans.includes("Ahri")
  && els.msg.textContent.includes("ban only applies to this game"));
A.state.games[0].ours[2] = "Ahri"; A.state.games[0].bans = [];
A.state.game = 1; els.target.value = "ban"; A.assign("Ahri");
check("banning a Fearless-locked champion refused as a wasted ban",
  !A.state.games[1].bans.includes("Ahri")
  && els.msg.textContent.includes("waste a ban slot"));
A.state.game = 0; els.target.value = "ours";
A.assign("Vi", 2);
check("stale explicit slot refused instead of landing elsewhere",
  A.state.games[0].ours[1] === null
  && els.msg.textContent.includes("stale"));
check("clearSlot validates team/index/empty without snapshot pollution",
  A.clearSlot("bogus", 0) === false && A.clearSlot("ours", 9) === false
  && A.clearSlot("ours", 0) === false);
check("v18 behaviour present in UI text",
  html.includes("decision read") && html.includes("games_played")
  && html.includes("Still synthetic"));

/* ---- v19: role-aware opponent comfort + comfort-flex candidates ---- */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.oppIdx = 0;
let r19 = A.importCsv(
  "champion,games,wins,team,player,role\nAhri,16,12,opponent,OppTop,Top\n"
  + "Syndra,10,6,opponent,OppMid,Mid\nVi,12,8,opponent,OppJg,Jungle\n",
  "oppflex19");
check("opponent flex comfort stored per slot, natural stays compact",
  r19.ok === 3 && A.comfortOverride.Ahri.Top[0] === 16
  && A.comfortOverride.Syndra[0] === 10
  && r19.notes.some(n => n.includes("credited in their Top slot")));
check("comfortEntries normalises both shapes",
  A.comfortEntries(A.comfortOverride, "Ahri")[0].role === "Top"
  && A.comfortEntries({ Ahri: [9, 5] }, "Ahri")[0].role === "Mid"
  && A.comfortEntryForSlot(A.comfortOverride, "Ahri", "Mid").credit
    === A.OPP_FLEX_CREDIT
  && A.comfortEntryForSlot(A.comfortOverride, "Ahri", "Top").exact === true);
A.state.games[0].opp[2] = "Orianna"; // their Mid shown, Top still open
const fc19 = A.opponentForecast(0).find(f => f.name === "Ahri");
check("forecast keeps Top-starter Ahri visible after Mid shown (v18: gone)",
  !!fc19 && fc19.role === "Top" && fc19.flexKind === "comfort"
  && fc19.comfortRole === "Top" && fc19.reason.includes("Top slot"));
const ban19 = A.banPriorities(75).find(b => b.name === "Ahri");
check("ban threat priced in comfort slot, not discounted by shown Mid",
  ban19.threatSlot === "Top" && ban19.shownRole === false
  && ban19.threatScore >= 70 && ban19.reason.includes("Top slot")
  && A.champByName(ban19.replacement).role === "Top"); // next Top threat
const deny19 = A.scoreChampion(A.champByName("Ahri"),
  { ours: [null,null,null,null,null],
    opp: [null,null,"Orianna",null,null], gameIdx: 0,
    comfort: A.comfortOverride, strategy: "balanced",
    ourWins: 0, oppWins: 0 });
check("deny value keeps Top-slot comfort after Mid shown",
  deny19.parts.some(x => /Denies opponent comfort \(16 games in their Top slot\)/
    .test(x.label) && x.value >= 4));
A.state.games[0].opp[2] = null;
const runway19 = A.fearlessRunway().rows;
check("runway counts opponent elite comfort in its slot (v58 proficiency>=80 bar: Syndra 10/6 derived 77 no longer counts)",
  runway19.find(r => r.role === "Top").oppComfortLeft === 1
  && runway19.find(r => r.role === "Mid").oppComfortLeft === 0);
check("win-model comfort: exact slot full, cross-slot blended to baseline",
  A.comfortAvg(["Ahri",null,null,null,null], A.comfortOverride, false) >= 85
  && A.comfortAvg([null,null,"Ahri",null,null], A.comfortOverride, false) < 80);
check("opponent pick score: cross-slot credit is partial, not full/zero",
  (() => { const mid = cr => A.opponentPickScore(A.champByName("Ahri"),
      A.emptyGame(), { slotRole: "Mid", oppFlexCredit: cr });
    return mid(0) < mid(A.OPP_FLEX_CREDIT) && mid(A.OPP_FLEX_CREDIT) < mid(1); })());
r19 = A.importCsv(
  "champion,games,wins,team,player,role\nAhri,10,8,opponent,OppTop,Top\n"
  + "Ahri,2,0,opponent,OppMid,Mid\n", "merge19");
check("same champion in two slots stays two entries (v18 merged 12-8)",
  A.comfortOverride.Ahri.Top[0] === 10
  && A.comfortOverride.Ahri.Mid[0] === 2
  && A.comfortOverride.Ahri.Mid[1] === 0);
check("sanitizeComfort nested: unknown role dropped, clamp, normalise",
  (() => { const c1 = A.sanitizeComfort(
      { Ahri: { Top: [600, 600], Coach: [9, 9] }, Vi: { Jungle: [8, 5] } });
    return c1.Ahri.Top[0] === 500 && !c1.Ahri.Coach
      && Array.isArray(c1.Vi) && c1.Vi[0] === 8; })());
/* Our comfort flex candidate when natural role already shown */
A.importCsv("champion,games,wins,team,player,role\n"
  + "Ahri,100,90,us,Anchor,Top\nSyndra,20,15,us,Signal,Mid\n"
  + "Vi,20,15,us,Compass,Jungle\nAshe,20,15,us,Lantern,ADC\n"
  + "Nautilus,20,15,us,Harbor,Support\n", "ourflex19");
A.state.games[0].ours = [null, null, "Orianna", null, null];
const recs19 = A.recommendations();
const ahriRec19 = recs19.find(r => r.c.name === "Ahri");
check("our Top-starter Ahri recommended as comfort flex after Mid shown",
  !!ahriRec19 && ahriRec19.flexFor === "Top"
  && ahriRec19.flexKind === "comfort"
  && ahriRec19.explanation.verdict === "Comfort flex for Top"
  && ahriRec19.parts.some(x => x.label.includes("Comfort flex")
    && x.value === A.COMFORT_FLEX_PENALTY));
check("role urgency has one row per slot despite flex variants",
  (() => { const u = A.roleUrgency();
    return new Set(u.map(x => x.role)).size === u.length; })());
A.state.games[0].ours = [null, null, null, null, null];
const payload19 = A.buildExportPayload();
check("export v19 carries opp flex parameters and nested comfort",
  payload19.version === 96
  && payload19.model.oppFlexCredit === A.OPP_FLEX_CREDIT
  && payload19.model.comfortFlexPenalty === A.COMFORT_FLEX_PENALTY
  && payload19.comfortOverride.Ahri.Top[0] === 10);
const plan19 = JSON.parse(JSON.stringify(payload19));
plan19.opponent = "Unknown Team XYZ"; plan19.version = 99;
const import19 = A.importPlan(JSON.stringify(plan19), "shared19.json");
check("importPlan restores provenance and warns on unknown opponent/version",
  import19.ok === true && import19.warnings.length === 2
  && A.lastImport !== null && A.lastImport.source === "ourflex19"
  && els.msg.textContent.includes("not a bundled profile"));
els.target.value = "ours"; A.assign("NotAChamp");
check("assign unknown champion refused, no crash",
  els.msg.textContent.includes("Unknown champion"));
const sim19 = A.runSeries({ draftAll: true, seed: 7 });
check("simulation with flex comfort completes Fearless invariants",
  sim19.games.length === 5
  && sim19.games.every(g => g.ours.concat(g.opp).filter(Boolean).length === 10
    && g.bans.length === 10)
  && new Set(sim19.games.flatMap(g => g.ours.concat(g.opp))).size === 50);
check("v19 behaviour present in UI text",
  html.includes("EXP39") && html.includes("comfort flex")
  && html.includes("role-aware since v19"));

/* ---- v20: macro CSV import with shrinkage (EXP40) ---- */
check("shrunk macro rate: 3/3 reads 60 not 100, 14/20 reads 63",
  A.shrunkMacroRate(3, 3) === 60 && A.shrunkMacroRate(20, 14) === 63
  && A.MACRO_SHRINK_K === 12);
const macroImp = A.importCsv(
  "metric,games,wins,value\nfirst_dragon,3,3,\nfirst_herald,20,14,\n"
  + "gold15,20,,+700\nobj_15,20,16,\nheat_bot_early,,,34\nbogus_metric,10,5,\n"
  + "first_baron,10,12,\n", "macro20.csv");
check("macro CSV imports, unknown metric + wins>games rejected with reasons",
  macroImp.kind === "macro" && macroImp.ok === 5
  && macroImp.skipped.length === 2
  && macroImp.skipped.some(x => x.reason.includes("unknown metric"))
  && macroImp.skipped.some(x => x.reason.includes("refused rather than clamped")));
check("macro profile shrinks rates and gold, keeps synthetic remainder",
  A.macroProfile().firstDragon === 60 && A.macroProfile().firstHerald === 63
  && A.macroProfile().gold15 === "+500"
  && A.macroProfile().obj[2] === 69 && A.macroProfile().heat[0][3] === 34
  && A.macroProfile().firstBaron === A.OPPONENTS[A.state.oppIdx].firstBaron
  && A.macroProvenance().synthetic.some(t => t.includes("first baron"))
  && A.macroProvenance().imported.includes("first dragon"));
check("report carries macro provenance + raw record, not just shrunk %",
  A.buildReport().includes("Macro data = imported macro CSV")
  && A.buildReport().includes("imported 3/3 raw 100%, shrunk k=12")
  && A.buildReport().includes("still synthetic:"));
const payload20 = A.buildExportPayload();
check("export v20 carries macro override/profile/provenance + shrink params",
  payload20.version === 96 && payload20.model.macroShrinkK === 12
  && payload20.macroOverride.metrics.firstDragon.games === 3
  && payload20.macroProfile.firstDragon === 60
  && payload20.macroProvenance.synthetic.length > 0);
A.undo();
check("undo after macro import restores synthetic macro profile",
  A.macroOverride === null
  && A.macroProfile().firstDragon === A.OPPONENTS[A.state.oppIdx].firstDragon);
A.redo();
check("redo restores imported macro profile",
  A.macroOverride !== null && A.macroProfile().firstDragon === 60);
const mixed = A.importCsv("champion,metric,games,wins\nAhri,first_dragon,10,6\n",
  "mixed.csv");
check("mixed champion+metric file refused, macro data untouched",
  mixed.ok === 0 && mixed.skipped[0].reason.includes("both champion and metric")
  && A.macroProfile().firstDragon === 60);
const rateOnly = A.importCsv("metric,value\nfirst_dragon,71%\nheat_top_early,40\n"
  + "heat_jungle_early,30\nheat_mid_early,20\nheat_bot_early,30\n", "rate.csv");
check("rate-only import unshrunk + flagged; full heat row renormalised",
  rateOnly.ok === 5 && A.macroProfile().firstDragon === 71
  && A.buildReport().includes("n unknown (unshrunk)")
  && Math.abs(A.macroProfile().heat[0].reduce((a, v) => a + v, 0) - 100) < 0.2
  && rateOnly.notes.some(n => n.includes("renormalised")));
const dupMacro = A.importCsv(
  "metric,games,wins\nfirst_dragon,10,8\nfirst_dragon,10,2\n", "dup.csv");
check("duplicate count rows merge before shrinkage (10/20 -> 50)",
  dupMacro.ok === 1 && A.macroProfile().firstDragon === 50);
check("sanitizeMacro drops garbage, clamps games, keeps valid cells",
  A.sanitizeMacro({ metrics: { firstDragon: { games: 9999, wins: 9999 },
      nope: { games: 5, wins: 5 } }, gold15: { value: 99999 },
    heat: [[50, "x", 120, 10]] }).metrics.firstDragon.games === 500
  && A.sanitizeMacro({ metrics: { firstDragon: { games: 9999, wins: 9999 } },
    gold15: { value: 99999 } }).gold15 === null
  && A.sanitizeMacro("junk") === null);
const plan20 = JSON.parse(JSON.stringify(A.buildExportPayload()));
A.importCsv("metric,value\nfirst_dragon,33\n", "other.csv");
A.importPlan(JSON.stringify(plan20), "plan20.json");
check("JSON round-trip restores macro override exactly",
  A.macroProfile().firstDragon === 50 && A.macroOverride.metrics.firstDragon.games === 20);
check("v20 behaviour present in UI text",
  html.includes("EXP40") && html.includes("macro CSV")
  && html.includes("still synthetic"));

/* ---- v21: champion-data CSV import (meta/curve/damage/tags) ---- */
const ahriCtx21 = { ours: [null,null,null,null,null],
  opp: [null,null,null,null,null], gameIdx: 0, comfort: {},
  strategy: "balanced", ourWins: 0, oppWins: 0 };
const ahriScoreBefore21 = A.scoreChampion(A.champByName("Ahri"), ahriCtx21).score;
const champImp = A.importCsv(
  "champion,meta,early,mid,late,damage,tags\n"
  + "Ahri,95,80,90,85,AP,pick|mobility\nVi,60,,,,AD,\n", "champ21.csv");
check("champion CSV imports per-field, empty cells stay synthetic",
  champImp.kind === "champion" && champImp.ok === 2
  && A.champByName("Ahri").meta === 95 && A.champByName("Ahri").early === 80
  && A.champByName("Vi").meta === 60 && A.champByName("Vi").early === 72
  && A.champProvenance().counts.meta === 2
  && A.champProvenance().counts.early === 1
  && champImp.syntheticRemainder.some(x => x.includes("73/75 still synthetic")));
check("imported meta actually moves the recommendation score",
  A.scoreChampion(A.champByName("Ahri"), ahriCtx21).score > ahriScoreBefore21
  && A.recommendations()[0].explanation.provenance.includes("meta 2/75 imported"));
check("report carries champion-data provenance counts",
  A.buildReport().includes("Champion meta/curve/tags = imported champion CSV")
  && A.buildReport().includes("73/75 still synthetic"));
const mixedChamp = A.importCsv("champion,games,wins,meta\nAhri,16,12,50\n",
  "mixed21.csv");
check("comfort+meta file refused as mixed, meta not silently ignored/applied",
  mixedChamp.ok === 0
  && mixedChamp.skipped[0].reason.includes("mixes champion-data")
  && A.champByName("Ahri").meta === 95);
const badChamp = A.importCsv(
  "champion,meta,tags,damage,role\nAhri,101,pick,AP,Mid\nVi,80,bogus,AD,Jungle\n"
  + "Ashe,80,pick,XX,ADC\nNope,80,pick,AD,\n"
  + "Jinx,88,scaling|teamfight,AD,ADC\nJinx,70,scaling,AD,ADC\n"
  + "Ahri,90,pick,AP,Top\n", "bad21.csv");
check("invalid champion rows rejected with reasons, first duplicate kept",
  badChamp.ok === 1 && badChamp.skipped.length === 6
  && badChamp.skipped.some(x => x.reason.includes("rejected, not clamped"))
  && badChamp.skipped.some(x => x.reason.includes("unknown tag"))
  && badChamp.skipped.some(x => x.reason.includes("flex-role meta is not modeled"))
  && A.champByName("Jinx").meta === 88
  && A.champByName("Ahri").meta === 82); // replace-import resets prior fields
A.undo();
check("undo after champion import restores previous champion data",
  A.champByName("Ahri").meta === 95 && A.champByName("Jinx").meta === 80);
A.redo();
check("redo restores imported champion data",
  A.champByName("Jinx").meta === 88 && A.champByName("Ahri").meta === 82);
const payload21 = A.buildExportPayload();
check("export v21 carries champion override/provenance",
  payload21.version === 96 && payload21.champOverride.Jinx.meta === 88
  && payload21.champProvenance.counts.meta === 1
  && payload21.model.champDataMode === "direct-rating-per-field");
A.importCsv("champion,meta\nAhri,70\n", "other21.csv");
A.importPlan(JSON.stringify(payload21), "plan21.json");
check("JSON round-trip restores champion override exactly",
  A.champByName("Jinx").meta === 88 && A.champByName("Ahri").meta === 82);
check("sanitizeChampOverride drops garbage, keeps valid fields",
  A.sanitizeChampOverride({ Ahri: { meta: 90, dmg: "XX", tags: ["pick", "nope"] },
    Nope: { meta: 90 }, Vi: { meta: 101 } }).Ahri.meta === 90
  && A.sanitizeChampOverride({ Ahri: { meta: 90, dmg: "XX" } }).Ahri.dmg === undefined
  && A.sanitizeChampOverride("junk") === null);
A.demoStep(2);
check("judge demo clears champion import (deterministic synthetic board)",
  A.champOverride === null && A.champByName("Jinx").meta === 80);
A.undo();
check("undo after demo restores imported champion data",
  A.champByName("Jinx").meta === 88);
els.opponent.handlers.change({ target: { value: "1" } });
check("switching opponent keeps champion data, clears comfort/macro",
  A.state.oppIdx === 1 && A.champOverride !== null
  && A.champByName("Jinx").meta === 88 && A.comfortOverride === null
  && A.macroOverride === null);
check("v21 behaviour present in UI text",
  html.includes("champion CSV") && html.includes("EXP41")
  && html.includes("opponent-independent"));


/* ---- v22: 75-champion pool, ban-phase planner, pick order ---- */
els.resetDataBtn.handlers.click();
A.state.oppIdx = 0; A.state.game = 0;
A.state.sides = ["blue","red","blue","red","blue"];
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.scoreUs = 0; A.state.scoreThem = 0; A.state.strategy = "balanced";
const bp22 = A.banPhasePlan();
check("ban-phase planner allocates 3 now + 2 reserve on an empty board",
  bp22.applicable && bp22.stage === "ban1" && bp22.nowCount === 3
  && bp22.reserveCount === 2 && bp22.now.length === 3
  && bp22.reserve.length === 2
  && new Set([...bp22.now, ...bp22.reserve].map(r => r.name)).size === 5);
check("ban-phase planner beats or matches score-order baseline (EXP42)",
  bp22.expectedTotal >= bp22.baselineTotal
  && bp22.gainVsScoreOrder === Math.round(10 * (bp22.expectedTotal - bp22.baselineTotal)) / 10);
check("defer value formula is auditable per row",
  [...bp22.now, ...bp22.reserve].every(r =>
    r.deferValue === Math.round(10 * (1 - r.earlyPickProb / 100)
      * (r.score + A.BAN_PHASE_CTX_WEIGHT * r.contextPotential)) / 10
    && r.reason.length > 0));
check("reserved bans survive to phase 2 (no high early-pick risk reserved)",
  bp22.reserve.every(r => r.earlyPickProb < 50)
  && !bp22.reserve.some(r => r.name === "Nautilus"));
A.state.games[0].bans = ["Ahri","Vi","Ashe","Rumble","Syndra","Nocturne"];
A.state.games[0].banSlots = [0,1,2,3,4,5];
A.state.games[0].ours[3] = "Kai'Sa"; A.state.games[0].opp[4] = "Nautilus";
const bpPick1 = A.banPhasePlan();
check("ban-phase planner in pick phase 1 reserves both phase-2 bans",
  bpPick1.applicable && bpPick1.stage === "pick1" && bpPick1.nowCount === 0
  && bpPick1.reserveCount === 2 && bpPick1.reserve.length === 2);
A.state.games[0].ours[0] = "Aatrox"; A.state.games[0].ours[2] = "Taliyah";
A.state.games[0].opp[0] = "K'Sante"; A.state.games[0].opp[1] = "Sejuani";
const bpBan2 = A.banPhasePlan();
check("ban-phase planner in ban phase 2 bans now, reserves nothing",
  bpBan2.applicable && bpBan2.stage === "ban2" && bpBan2.nowCount === 2
  && bpBan2.reserveCount === 0 && bpBan2.now.length === 2);
A.state.games[0].bans.push("Jinx","Lulu","Azir","Orianna");
A.state.games[0].banSlots.push(6,7,8,9);
A.state.games[0].ours[1] = "Xin Zhao"; A.state.games[0].ours[4] = "Rakan";
A.state.games[0].opp[2] = "Sylas"; A.state.games[0].opp[3] = "Varus";
check("ban-phase planner inapplicable when no bans remain",
  A.banPhasePlan().applicable === false);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
const sim22 = A.runSeries({ seed: 7, draftAll: true, sides: A.state.sides.slice() });
check("simulation records pick order (6 phase-1 + 4 phase-2, 5 per team)",
  sim22.games.every(g => g.pickOrder.length === 10
    && g.pickOrder.filter(pk => pk.phase === 1).length === 6
    && g.pickOrder.filter(pk => pk.phase === 2).length === 4
    && g.pickOrder.filter(pk => pk.team === "ours").length === 5
    && g.pickOrder.map(pk => pk.name).sort().join()
      === [...g.ours, ...g.opp].sort().join()));
check("75 pool leaves 25 champions after Game 5 bans (was exactly 10)",
  A.CHAMPS.length - 40 - 10 === 25 && sim22.lockedTotal === 50);
check("new v22 champions importable via comfort and champion CSV",
  A.importCsv("champion,games,wins\nSenna,10,7\nGwen,9,5\n", "v22.csv").ok === 2
  && A.importCsv("champion,meta\nAmbessa,88\n", "v22champ.csv").ok === 1
  && A.champByName("Ambessa").meta === 88);
els.resetDataBtn.handlers.click();
const topNames = A.CHAMPS.filter(c => c.role === "Top").map(c => c.name);
A.importCsv("champion,meta\n" + topNames.map(n => n + ",99").join("\n") + "\n",
  "skew22.csv");
check("dataQuality meta-spread warning fires on skewed imported meta",
  A.dataQuality().warnings.some(w => w.includes("meta-mean spread")));
els.resetDataBtn.handlers.click();
A.simulateSeries({ draftAll: true, seed: 7, sides: A.state.sides.slice() });
const payload22 = A.buildExportPayload();
check("export v26 carries ban-phase plan, pick order and pool size",
  payload22.version === 96 && payload22.banPhasePlan.applicable
  && payload22.model.banPhaseCtxWeight === A.BAN_PHASE_CTX_WEIGHT
  && payload22.model.poolSize === 75
  && payload22.simulation.games[0].pickOrder.length === 10);
check("report carries ban-phase plan and pick order",
  A.buildReport().includes("Ban-phase plan (EXP42")
  && A.buildReport().includes("Pick order:"));
A.render();
check("ban-phase planner and pool summary render",
  els.banPlan.innerHTML.includes("Ban now")
  && els.banPlan.innerHTML.includes("Reserve for ban phase 2")
  && els.poolSummary.textContent.includes("75 champions (15 per role"));
check("v22 behaviour present in UI text",
  html.includes("ban-phase planner") && html.includes("EXP42")
  && html.includes("15 per role"));



/* ---- v23: series tendency learning (EXP43/44) ---- */
els.resetDataBtn.handlers.click();
A.state.oppIdx = 0; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 2; A.state.scoreUs = 1; A.state.scoreThem = 1;
A.state.games[0].ours = ["Aatrox","Vi","Syndra","Ashe","Rakan"];
A.state.games[0].opp = ["Renekton","Sejuani","Orianna","Varus","Nautilus"];
A.state.games[1].ours = ["Jax","Xin Zhao","Azir","Kai'Sa","Lulu"];
A.state.games[1].opp = ["Camille","Maokai","Taliyah","Ezreal","Karma"];
const ahriNoHist = A.opponentBanForecast(0).find(x => x.name === "Ahri");
check("no observed bans: tendency bonus is zero",
  ahriNoHist.historyBans === 0 && ahriNoHist.historyBonus === 0
  && A.seriesHistory().games === 2 && A.seriesHistory().oppPicks === 10);
/* Opponent bans Ahri in both earlier games (slots: G1 us blue -> opp
   slots 1,3,5,6,8; G2 us red -> opp blue slots 0,2,4,7,9). */
A.state.games[0].bans = ["Ahri","Lee Sin","Thresh"];
A.state.games[0].banSlots = [1,3,5];
A.state.games[1].bans = ["Ahri","Lee Sin","Thresh"];
A.state.games[1].banSlots = [0,2,4];
const ahriHist = A.opponentBanForecast(0).find(x => x.name === "Ahri");
check("repeat opponent phase-1 ban raises protect score by +2.25 per game (EXP43/46)",
  ahriHist.historyBans === 2 && ahriHist.historyBonus === 4.5
  && ahriHist.historyPhase1 === 2 && ahriHist.historyPhase2 === 0
  && ahriHist.score === Math.round(10 * (ahriNoHist.score + 4.5)) / 10
  && ahriHist.prob > ahriNoHist.prob
  && ahriHist.reason.includes("banned by them in 2 earlier games"));
check("our own bans do not count as opponent tendency",
  A.seriesHistory().oppBans["Ahri"] === 2
  && A.historyBanBonus(A.seriesHistory(), "Syndra") === 0);
const histSum23 = A.historySummary();
check("history summary lists repeat bans and pick-tag lean",
  histSum23.games === 2 && histSum23.repeatBans.length === 3
  && histSum23.topTags.length > 0 && histSum23.topTags[0].share > 0);
/* Later pre-filled games are plans, not observations. */
A.state.games[3].bans = ["Ahri"]; A.state.games[3].banSlots = [1];
check("pre-filled later game does not enter observed history",
  A.seriesHistory().oppBans["Ahri"] === 2);
A.state.games[3] = A.emptyGame();
const fcHist = A.opponentForecast(0);
check("pick forecast carries observed-style bonus fields",
  fcHist.every(f => typeof f.historyBonus === "number")
  && fcHist.some(f => f.historyBonus > 0)
  && A.HISTORY_BAN_WEIGHT === 2.25 && A.HISTORY_TAG_WEIGHT === 1);
check("history bonus helpers are zero without history",
  A.historyBanBonus(A.emptyHistory(), "Ahri") === 0
  && A.historyPickBonus(A.emptyHistory(), A.champByName("Ahri")) === 0
  && A.seriesHistory(0).games === 0);
/* Adaptive simulator: history accumulates across simulated games and
   conditional mode seeds it from the manual board. */
const simHist = A.runSeries({ seed: 11, draftAll: true, sides: A.state.sides.slice() });
check("simulated opponent history accumulates 5 games of bans/picks",
  simHist.history.games === 5 && simHist.history.oppPicks === 25
  && Object.values(simHist.history.oppBans).reduce((a, b) => a + b, 0) === 25
  && simHist.historySummary.games === 5);
const simCond = A.runSeries({ seed: 11, draftAll: false, fromCurrent: true,
  startGame: 2, ourWins: 1, oppWins: 1,
  initialLocked: [...A.state.games[0].ours, ...A.state.games[0].opp,
    ...A.state.games[1].ours, ...A.state.games[1].opp],
  sides: A.state.sides.slice() });
check("conditional simulation seeds tendency from manual earlier games",
  simCond.history.oppBans["Ahri"] >= 2 && simCond.history.games >= 3);
const payload23 = A.buildExportPayload();
check("export v26 carries series history and tendency weights",
  payload23.version === 96
  && payload23.model.historyBanWeight === 2.25
  && payload23.model.historyBanPhase2Factor === 0.5
  && payload23.model.banStyleWeight === 2
  && payload23.model.historyTagWeight === 1
  && payload23.seriesHistory.repeatBans.some(b => b.name === "Ahri" && b.count === 2));
check("report carries series tendency line",
  A.buildReport().includes("Series tendency observed")
  && A.buildReport().includes("Ahri x2"));
A.render();
check("forecast panels render series tendency note",
  els.banForecast.innerHTML.includes("series tendency from 2 earlier game(s)")
  && els.banForecast.innerHTML.includes("repeat bans"));
check("v23 behaviour present in UI text",
  html.includes("learns this series") && html.includes("EXP43")
  && html.includes("EXP44"));
/* Importing our own v23 export must not warn it is from the future
   (v22 export tripped the stale build-21 warning on re-import). */
const imp23 = A.importPlan(JSON.stringify(payload23), "plan26.json");
check("v26 plan re-imports without future-version warning",
  imp23.ok && !imp23.warnings.some(w => w.includes("newer than this build")));
A.undo();


/* ---- v24: our bans learn opponent style (EXP45) + phase-weighted
   repeat-ban tendency (EXP46) ---- */
els.resetDataBtn.handlers.click();
A.state.oppIdx = 0; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 2; A.state.scoreUs = 1; A.state.scoreThem = 1;
A.state.games[0].ours = ["Aatrox","Vi","Syndra","Ashe","Rakan"];
A.state.games[0].opp = ["Renekton","Sejuani","Taliyah","Varus","Nautilus"];
A.state.games[1].ours = ["Jax","Xin Zhao","Azir","Kai'Sa","Lulu"];
A.state.games[1].opp = ["Camille","Lee Sin","Ahri","Ezreal","Rakan"];
const banStyle = A.banPriorities(75);
check("our ban priorities carry observed-style bonus fields (EXP45)",
  banStyle.every(b => typeof b.styleBonus === "number")
  && banStyle.some(b => b.styleBonus >= 0.5
    && b.reason.includes("observed pick style")
    && b.reason.includes("EXP45")));
check("ban style bonus is exactly 2 x tag share + 8 x damage residual, after gap adjustment",
  banStyle.every(b => Math.abs(b.styleBonus
      - Math.round(10 * A.historyBanStyleBonus(A.seriesHistory(),
          A.champByName(b.name))) / 10) < 1e-9
    && typeof b.damageBonus === "number")
  && A.BAN_STYLE_WEIGHT === 2
  && A.historyBanStyleBonus(A.emptyHistory(), A.champByName("Ahri")) === 0);
/* Phase weighting: Thresh banned phase-1 in both earlier games vs
   phase-2 in both (G1 us blue: opp phase1 slots 1,3,5, phase2 6,8;
   G2 us red: opp blue phase1 slots 0,2,4, phase2 7,9). */
A.state.games[0].bans = ["Thresh"]; A.state.games[0].banSlots = [1];
A.state.games[1].bans = ["Thresh"]; A.state.games[1].banSlots = [0];
const threshP1 = A.opponentBanForecast(0).find(x => x.name === "Thresh");
A.state.games[0].banSlots = [6]; A.state.games[1].banSlots = [7];
const threshP2 = A.opponentBanForecast(0).find(x => x.name === "Thresh");
check("phase-2 repeat bans count half of phase-1 (EXP46)",
  threshP1.historyPhase1 === 2 && threshP1.historyBonus === 4.5
  && threshP2.historyPhase2 === 2 && threshP2.historyBonus === 2.25
  && threshP1.score > threshP2.score && threshP1.prob > threshP2.prob
  && threshP2.reason.includes("phase2 x2")
  && A.HISTORY_BAN_PHASE2_FACTOR === 0.5);
check("history summary splits repeat bans by phase",
  A.historySummary().repeatBans.some(b => b.name === "Thresh"
    && b.count === 2 && b.phase1 === 0 && b.phase2 === 2)
  && A.historySummary().oppBanPhase2["Thresh"] === 2);
check("phase-unknown history counts price at phase-1 weight (compat)",
  A.historyBanBonus({ oppBans: { Ahri: 2 } }, "Ahri") === 4.5);
/* Simulator: our simulated bans use the style bonus and opponent ban
   history accumulates with phase split summing to the raw count. */
const sim24 = A.runSeries({ seed: 11, draftAll: true, sides: A.state.sides.slice() });
check("simulated history phase split sums to opponent ban count",
  Object.values(sim24.history.oppBanPhase1).reduce((a, b) => a + b, 0)
    + Object.values(sim24.history.oppBanPhase2).reduce((a, b) => a + b, 0)
    === Object.values(sim24.history.oppBans).reduce((a, b) => a + b, 0)
  && sim24.historySummary.oppBanPhase1 !== undefined);
const payload24 = A.buildExportPayload();
check("export v26 carries style/phase model parameters",
  payload24.version === 96
  && payload24.model.banStyleWeight === 2
  && payload24.model.historyBanPhase2Factor === 0.5
  && payload24.banPriorities.every(b => typeof b.styleBonus === "number"));
check("report carries EXP45/46 tendency wording",
  A.buildReport().includes("EXP43/46")
  && A.buildReport().includes("our ban priorities EXP45"));
A.render();
check("v24 behaviour present in UI text",
  html.includes("learns their observed pick style")
  && html.includes("EXP45") && html.includes("EXP46"));
const imp24 = A.importPlan(JSON.stringify(payload24), "plan26.json");
check("v26 plan re-imports without future-version warning",
  imp24.ok && !imp24.warnings.some(w => w.includes("newer than this build")));
A.undo();


/* ---- v25: opponent damage-distribution style (EXP47/48) + role
   distribution accounting. Slot share is degenerate (one pick per
   role per game); the learnable signal is the AP residual vs the
   model's own slot expectation, plus natural-role/flex counts. ---- */
els.resetDataBtn.handlers.click();
A.state.oppIdx = 0; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 2; A.state.scoreUs = 1; A.state.scoreThem = 1;
A.state.games[0].ours = ["Aatrox","Vi","Syndra","Ashe","Rakan"];
A.state.games[1].ours = ["Jax","Xin Zhao","Azir","Kai'Sa","Lulu"];
/* AP-heavy earlier picks (8 AP + 2 Hybrid, 0 AD). */
A.state.games[0].opp = ["Rumble","Sejuani","Orianna","Varus","Nautilus"];
A.state.games[1].opp = ["Gwen","Maokai","Viktor","Ezreal","Karma"];
const histAp = A.seriesHistory(), sumAp = A.historySummary();
const ahriAp = A.opponentForecast(0).find(x => x.name === "Ahri");
const ahriBanAp = A.banPriorities(75).find(x => x.name === "Ahri");
const jinxBanAp = A.banPriorities(75).find(x => x.name === "Jinx");
check("damage history counts AP/AD/Hybrid and model expectation (EXP47)",
  histAp.oppPickDmg.AP === 8 && histAp.oppPickDmg.AD === 0
  && histAp.oppPickDmg.Hybrid === 2 && histAp.oppPickAp === 9
  && histAp.oppPickApExpected > 5 && histAp.oppPickApExpected < 8
  && sumAp.damage.lean === "AP" && sumAp.damage.apShare === 90
  && sumAp.damage.apResidualPerPick > 0.2);
check("AP lean raises AP forecast/ban and lowers AD ban (EXP47/48)",
  ahriAp.historyDamageBonus > 0.5
  && ahriAp.reason.includes("EXP47")
  && ahriBanAp.damageBonus > 0.5 && jinxBanAp.damageBonus < -0.5
  && ahriBanAp.reason.includes("EXP48")
  && A.HISTORY_DAMAGE_WEIGHT === 6 && A.BAN_DAMAGE_WEIGHT === 8
  && A.DAMAGE_RESID_SHRINK === 5);
check("damage feature is exactly sgn*residualSum/(picks+5), Hybrid neutral",
  Math.abs(A.historyDamageFeature(histAp, A.champByName("Ahri"))
    - (histAp.oppPickAp - histAp.oppPickApExpected) / 15) < 1e-12
  && A.historyDamageFeature(histAp, A.champByName("Kai'Sa")) === 0
  && A.historyDamageFeature(A.emptyHistory(), A.champByName("Ahri")) === 0
  && A.historyDamageFeature({ oppPicks: 10, oppPickTags: {} },
      A.champByName("Ahri")) === 0);
/* AD-heavy mirror world: same slots, opposite lean. */
A.state.games[0].opp = ["Renekton","Xin Zhao","Taliyah","Jinx","Pyke"];
A.state.games[1].opp = ["Camille","Lee Sin","Yone","Lucian","Senna"];
const sumAd = A.historySummary();
const ahriAd = A.opponentForecast(0).find(x => x.name === "Ahri");
const ahriBanAd = A.banPriorities(75).find(x => x.name === "Ahri");
check("AD lean mirrors: Ahri forecast/ban drop vs AP world",
  sumAd.damage.lean === "AD" && sumAd.damage.apShare === 10
  && ahriAd.historyDamageBonus < -0.5
  && ahriAd.score < ahriAp.score && ahriBanAd.score < ahriBanAp.score);
/* Role distribution: slots uniform, natural roles + flex counted. */
A.state.games[0].opp = ["Ahri","Vi","Syndra","Ashe","Nautilus"];
A.state.games[1].opp = ["Sylas","Sejuani","Orianna","Varus","Rakan"];
const sumFlex = A.historySummary();
check("role distribution counts slots, natural roles and flex picks",
  sumFlex.roleDistribution.slots.Top === 2
  && sumFlex.roleDistribution.slots.Support === 2
  && sumFlex.roleDistribution.naturalRoles.Mid === 4
  && !sumFlex.roleDistribution.naturalRoles.Top
  && sumFlex.roleDistribution.flexPicks === 2);
check("expected AP by role is model-based, not pool prevalence",
  A.expectedApByRole().Mid > 0.9 && A.expectedApByRole().ADC < 0.35
  && A.expectedApByRole().Top > 0.4);
const sim25 = A.runSeries({ seed: 11, draftAll: true, sides: A.state.sides.slice() });
check("simulated history accumulates damage/role distribution",
  sim25.history.oppPicks === 25
  && sim25.history.oppPickDmg.AD + sim25.history.oppPickDmg.AP
    + sim25.history.oppPickDmg.Hybrid === 25
  && Object.values(sim25.history.oppPickSlots)
      .reduce((a, b) => a + b, 0) === 25
  && sim25.historySummary.damage.lean !== null);
const payload25 = A.buildExportPayload();
check("export v26 carries damage model parameters and distribution",
  payload25.version === 96
  && payload25.model.historyDamageWeight === 6
  && payload25.model.banDamageWeight === 8
  && payload25.model.damageResidShrink === 5
  && payload25.seriesHistory.damage.counts.AP === 7
  && payload25.seriesHistory.roleDistribution.flexPicks === 2
  && payload25.banPriorities.every(b => typeof b.damageBonus === "number"));
check("report carries EXP47/48 damage and role distribution wording",
  A.buildReport().includes("EXP47")
  && A.buildReport().includes("model-expected for those slots")
  && A.buildReport().includes("flex picks 2"));
A.render();
check("forecast panel renders damage lean note",
  els.forecast.innerHTML.includes("damage lean AP")
  && els.forecast.innerHTML.includes("flex picks x2"));
check("v25 behaviour present in UI text",
  html.includes("damage-distribution") && html.includes("EXP47")
  && html.includes("EXP48"));
const imp25 = A.importPlan(JSON.stringify(payload25), "plan26.json");
check("v26 plan re-imports without future-version warning",
  imp25.ok && !imp25.warnings.some(w => w.includes("newer than this build")));
A.undo();


/* ---- v26: encoding-aware import + chunked Monte Carlo. Excel
   "Unicode text" is UTF-16LE TSV; v25 read files as UTF-8, so every
   field arrived NUL-interleaved and a valid export imported 0 rows.
   Monte Carlo ran 200 series synchronously (~11.5s frozen page on
   shared CPU); it is now a stepper with progress/cancel whose result
   must stay bit-identical to the synchronous loop. ---- */
els.resetDataBtn.handlers.click();
A.state.oppIdx = 0; A.state.strategy = "balanced";
A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
const csv26 = "champion\tgames\twins\nAhri\t16\t12\nVi\t10\t6\n";
const utf16le26 = t => { const b = [];
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i);
    b.push(c & 255, c >> 8); } return b; };
const leBom26 = new Uint8Array([0xFF, 0xFE].concat(utf16le26(csv26)));
const beBom26 = new Uint8Array([0xFE, 0xFF].concat(
  utf16le26(csv26).reduce((a, v, i, arr) =>
    i % 2 ? a : a.concat([arr[i + 1], v]), [])));
const decLe26 = A.decodeImportBytes(leBom26);
check("UTF-16LE BOM file decodes exactly (Excel Unicode text)",
  decLe26.encoding === "utf-16le" && decLe26.text === csv26);
check("UTF-16BE BOM and BOM-less UTF-16LE decode exactly",
  A.decodeImportBytes(beBom26).encoding === "utf-16be"
  && A.decodeImportBytes(beBom26).text === csv26
  && A.decodeImportBytes(new Uint8Array(utf16le26(csv26))).text === csv26);
check("UTF-8 BOM stripped, plain UTF-8 untouched",
  A.decodeImportBytes(new TextEncoder().encode("\uFEFF" + csv26)).text === csv26
  && A.decodeImportBytes(new TextEncoder().encode(csv26)).encoding === "utf-8");
check("manual UTF-16 fallback matches TextDecoder path",
  A.decodeImportBytes(leBom26, true).text === csv26);
const impLe26 = A.importCsv(decLe26.text, "excel-unicode.tsv");
check("decoded UTF-16 comfort CSV imports both rows",
  impLe26.ok === 2 && A.comfortOverride.Ahri[0] === 16
  && A.comfortOverride.Vi[1] === 6);
/* Non-ASCII player names survive UTF-16 (team=us roster import). */
const roster26 = "champion,games,wins,team,player,role\n"
  + "Ahri,16,12,us,选手甲,Mid\n";
const decRoster26 = A.decodeImportBytes(
  new Uint8Array([0xFF, 0xFE].concat(utf16le26(roster26))));
A.importCsv(decRoster26.text, "roster-utf16.csv");
check("non-ASCII player name survives UTF-16 roster import",
  !!A.ourPoolOverride
  && A.ourPoolOverride.some(r => r.player === "选手甲"));
/* Already-mangled text (UTF-16 read as UTF-8) recovers via NUL strip. */
els.resetDataBtn.handlers.click();
const mangled26 = csv26.split("").join("\0") + "\0";
const impMangled26 = A.importCsv(mangled26, "mangled.tsv");
check("NUL-mangled pasted text recovers rows with an explicit note",
  impMangled26.ok === 2
  && A.lastImport.notes.some(n => n.includes("NUL byte")));
/* File-size guard + end-to-end fake File through readImportFile. */
let oversizeCalled26 = false;
A.readImportFile({ name: "huge.csv", size: A.MAX_IMPORT_BYTES + 1,
  arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) },
  () => { oversizeCalled26 = true; });
check("oversize import file refused before reading",
  !oversizeCalled26 && els.msg.textContent.includes("capped at"));
let fileText26 = null;
A.readImportFile({ name: "excel.tsv", size: leBom26.length,
  arrayBuffer: () => Promise.resolve(leBom26.buffer) },
  t => { fileText26 = t; });
/* Chunked Monte Carlo: equivalence, partial, cancel. */
const sync26 = A.monteCarloSeries({ runs: 24, seedBase: 7 });
const run26 = A.createMonteCarloRun({ runs: 24, seedBase: 7 });
const midNull26 = run26.result() === null;
const step1_26 = run26.step(7), prog26 = run26.progress();
while (run26.done < 24) run26.step(7);
check("chunked Monte Carlo is bit-identical to synchronous",
  JSON.stringify(run26.result()) === JSON.stringify(sync26));
check("partial Monte Carlo publishes no result, progress exact",
  midNull26 && step1_26 === 7 && prog26 === 29.2);
const runCancel26 = A.createMonteCarloRun({ runs: 24, seedBase: 7 });
runCancel26.step(5); runCancel26.cancel();
check("cancelled Monte Carlo discards partial work",
  runCancel26.result() === null && runCancel26.step(5) === 5
  && runCancel26.done === 5);
/* Async UI driver: progress + cancel painted, button disabled. */
els.simFromCurrent.checked = false;
const started26 = A.startMonteCarlo();
check("async Monte Carlo paints progressbar + Cancel, disables button",
  started26 && !!A.mcRun
  && els.mcResults.innerHTML.includes('role="progressbar"')
  && els.mcResults.innerHTML.includes("Cancel Monte Carlo")
  && els.mcBtn.disabled === true
  && A.startMonteCarlo() === false);
A.render();
check("render during Monte Carlo keeps progress (not wiped)",
  els.mcResults.innerHTML.includes('role="progressbar"'));
check("cancelMonteCarlo clears run and re-enables button",
  A.cancelMonteCarlo(false) === true && A.mcRun === null
  && els.mcBtn.disabled === false
  && els.msg.textContent.includes("cancelled"));
/* Input change mid-run cancels a conditional run (stale distribution). */
els.simFromCurrent.checked = true;
A.startMonteCarlo();
const condRun26 = !!A.mcRun && A.mcRun.fromCurrent;
A.invalidateSims(true);
check("board edit cancels conditional Monte Carlo mid-run",
  condRun26 && A.mcRun === null);
els.simFromCurrent.checked = false;
const payload26 = A.buildExportPayload();
check("export v26 carries chunked-MC and encoding model fields",
  payload26.version === 96
  && payload26.model.monteCarloMode === "chunked-cancellable"
  && payload26.model.importEncodings.join() === "utf-8,utf-16le,utf-16be"
  && payload26.model.maxImportBytes === A.MAX_IMPORT_BYTES);
check("v26 behaviour present in UI text",
  html.includes("Cancel Monte Carlo")
  && html.includes("UTF-16LE") && html.includes("readImportFile"));
const imp26 = A.importPlan(JSON.stringify(payload26), "plan26.json");
check("v26 plan re-imports without future-version warning",
  imp26.ok && !imp26.warnings.some(w => w.includes("newer than this build")));
A.undo();

/* ---- v27 pool extension: champions outside the bundled 75 ---- */
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
const grid27 = "champion,games,wins,team,role\n"
  + "Ahri,16,12,opponent,Mid\nVi,14,10,opponent,Jungle\n"
  + "Ziggs,13,9,opponent,Mid\nTristana,12,8,opponent,ADC\n"
  + "Rell,11,7,opponent,Support\nHecarim,10,6,opponent,Jungle\n"
  + "Quinn,9,5,opponent,Top\nKai'Sa,12,7,opponent,ADC\n"
  + "Nautilus,11,8,opponent,Support\nRumble,10,7,opponent,Top\n"
  + "Ashe,9,4,opponent,ADC\nSyndra,8,5,opponent,Mid\n";
const imp27 = A.importCsv(grid27, "grid27.csv");
check("comfort rows for outside-pool champions with role are imported (v26 lost 5/12)",
  imp27.ok === 12 && imp27.skipped.length === 0
  && imp27.addedChampions.length === 5 && A.CHAMPS.length === 80);
const ziggs27 = A.champByName("Ziggs");
check("added champion gets EXP49 placeholder estimates, supplied=[]",
  ziggs27 && ziggs27.role === "Mid" && ziggs27.meta === 75
  && ziggs27.early === 70 && ziggs27.mid === 78 && ziggs27.late === 76
  && ziggs27.dmg === "AP" && ziggs27.tags.length === 0
  && A.addedChamps.find(e => e.name === "Ziggs").supplied.length === 0
  && A.champByName("Quinn").dmg === "AD");
check("added champions reach ban priorities and opponent forecast",
  A.banPriorities(20).some(b => b.name === "Ziggs")
  && A.opponentForecast(0).some(f => f.name === "Ziggs")
  && A.findChampion("ziggs") === ziggs27);
check("placeholder fields counted still-synthetic, dataQuality warns",
  A.dataQuality().addedChampions.length === 5
  && A.dataQuality().warnings.some(w => w.includes("placeholder estimates"))
  && A.buildReport().includes("added by CSV import: Ziggs"));
A.undo();
check("Undo after pool-extending import removes added champions",
  A.CHAMPS.length === 75 && !A.champByName("Ziggs"));
const noRole27 = A.importCsv(
  "champion,games,wins,team,role\nZiggs,13,9,opponent,\nAhri,16,12,opponent,Mid\n",
  "norole27.csv");
check("unknown champion without role still rejected with reason, not added",
  noRole27.ok === 1 && noRole27.skipped.some(x =>
    x.reason.includes("unknown champion") && x.reason.includes("add a role"))
  && A.CHAMPS.length === 75);
const badName27 = A.importCsv(
  "champion,games,wins,team,role\n<img src=x>,10,5,opponent,Mid\nAhri,16,12,opponent,Mid\n",
  "badname27.csv");
check("markup champion name rejected by charset, never added",
  badName27.ok === 1 && A.CHAMPS.length === 75
  && !els.pool.innerHTML.includes("<img"));
const badRow27 = A.importCsv(
  "champion,games,wins,team,role\nNewchamp,0,0,opponent,Mid\nAhri,16,12,opponent,Mid\n",
  "badrow27.csv");
check("invalid row for a new champion does not add it",
  badRow27.ok === 1 && !A.champByName("Newchamp") && A.CHAMPS.length === 75);
const champ27 = A.importCsv(
  "champion,meta,early,mid,late,damage,tags,role\n"
  + "Ziggs,80,,, ,AP,poke|teamfight,Mid\n"
  + "Ziggs,81,70,85,82,AP,poke,Mid\n"
  + "Rell,,,,,,,Support\n", "champ27.csv");
check("champion CSV adds outside-pool champions with supplied fields tracked",
  champ27.ok === 2 && champ27.addedChampions.join() === "Ziggs,Rell"
  && champ27.skipped.some(x => x.reason.includes("duplicate"))
  && A.champByName("Ziggs").meta === 80
  && A.champByName("Ziggs").early === 70
  && A.addedChamps.find(e => e.name === "Ziggs").supplied.join() === "meta,dmg,tags"
  && A.champByName("Rell").meta === 75);
check("supplied fields count as imported in provenance, placeholder do not",
  A.champProvenance().counts.meta >= 1
  && A.champProvenance().addedChampions === 2
  && A.champProvenance().total === 77);
els.target.value = "ours";
A.assign("Ziggs");
check("added champion can be drafted to its slot",
  A.state.games[0].ours[2] === "Ziggs");
const payload27 = A.buildExportPayload();
check("export v29 carries addedChamps and pool-extension model fields",
  payload27.version === 96 && payload27.addedChamps.length === 2
  && payload27.model.poolExtension.maxAddedChampions === A.MAX_ADDED_CHAMPS
  && payload27.model.poolExtension.placeholder.meta === A.PLACEHOLDER_CHAMP.meta
  && payload27.model.poolSize === 77);
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
const impPlan27 = A.importPlan(JSON.stringify(payload27), "plan27.json");
check("plan import restores added champions before board references",
  impPlan27.ok && A.CHAMPS.length === 77
  && A.state.games[0].ours[2] === "Ziggs"
  && !impPlan27.warnings.some(w => w.includes("newer than this build")));
const sim27 = A.runSeries({ seed: 42 });
check("simulation drafts legally with extended pool",
  sim27.games.length === 5 && sim27.games.every(g =>
    g.ours.filter(Boolean).length === 5 && g.opp.filter(Boolean).length === 5
    && g.bans.length === 10)
  && sim27.lockedTotal === 50);
const many27 = A.sanitizeAddedChamps(
  [{ name: "Ahri", role: "Mid" }, { name: "Bad", role: "Coach" }]
  .concat(Array.from({ length: 50 }, (_, i) =>
    ({ name: "Champ" + "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[i % 26]
      + "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[(i / 26) | 0], role: "Mid" }))));
check("sanitizeAddedChamps caps at 40 and drops collisions/bad roles",
  many27.length === 40 && !many27.some(e => e.name === "Ahri"));
els.resetDataBtn.handlers.click();
check("Restore synthetic data removes added champions and board references",
  A.CHAMPS.length === 75 && !A.champByName("Ziggs")
  && A.state.games[0].ours[2] === null
  && els.msg.textContent.includes("added champion"));
A.undo();
check("Undo restores added champions and board together",
  A.CHAMPS.length === 77 && A.state.games[0].ours[2] === "Ziggs");
const us27 = A.importCsv(
  "champion,games,wins,team,player,role\nZiggs,14,9,us,Signal,Mid\n",
  "us27.csv");
check("team=us comfort on added champion credits starter proficiency",
  us27.ok === 1 && A.profOf("Ziggs", "Mid") !== null);
check("v27 behaviour present in UI text",
  html.includes("Champions outside the bundled 75")
  && html.includes("placeholder estimates"));
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];



/* ---- v28 recommendation robustness (display only, ranking unchanged) ---- */
/* ---- v35: series-aware ban value / Fearless burn (EXP56) ---- */
check("expected future games by series state",
  A.expectedFutureGames(0,0) === 3.125
  && A.expectedFutureGames(1,0) === 2.125
  && A.expectedFutureGames(0,1) === 2.125
  && A.expectedFutureGames(1,1) === 1.5
  && A.expectedFutureGames(2,0) === 0.75
  && A.expectedFutureGames(0,2) === 0.75
  && A.expectedFutureGames(2,1) === 0.5
  && A.expectedFutureGames(2,2) === 0);
check("burn exponent only in Games 1-2 (EXP56 ramp)",
  Math.abs(A.banBurnExponent(0,0) - 1.95) < 1e-9
  && Math.abs(A.banBurnExponent(1,0) - 0.75) < 1e-9
  && A.banBurnExponent(1,1) === 0 && A.banBurnExponent(2,0) === 0
  && A.banBurnExponent(0,2) === 0 && A.banBurnExponent(2,2) === 0);
check("banBurnAdjust discounts excess, full value at 2-2, floor at 55",
  Math.abs(A.banBurnAdjust(75, 0.5, 0, 0).score
    - (55 + 20 * Math.pow(0.5, 1.95))) < 0.11
  && A.banBurnAdjust(75, 0.5, 0, 0).discount > 14
  && A.banBurnAdjust(75, 0.5, 2, 2).score === 75
  && A.banBurnAdjust(75, 0.5, 2, 2).discount === 0
  && A.banBurnAdjust(50, 0.9, 0, 0).score === 50
  && A.banBurnAdjust(75, 0.9, 0, 0).score
    < A.banBurnAdjust(75, 0.2, 0, 0).score);
check("propensity estimates saturate and clamp",
  A.pickPropensityEstimate(0, 75) === 0.1
  && A.pickPropensityEstimate(12, 75) > A.pickPropensityEstimate(3, 75)
  && A.pickPropensityEstimate(500, 95) <= 0.85
  && A.profPropensityEstimate(95, 75) > A.profPropensityEstimate(85, 75)
  && A.profPropensityEstimate(null, 75)
    === A.pickPropensityEstimate(0, 75));
els.resetDataBtn.handlers.click();
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"];
const banG1 = A.banPriorities(20);
const kaisaG1 = banG1.find(b => b.name === "Kai'Sa");
const protG1 = A.opponentBanForecast(0).find(f => f.name === "Ahri");
A.state.game = 4; A.state.scoreUs = 2; A.state.scoreThem = 2;
const banG5 = A.banPriorities(20);
const kaisaG5 = banG5.find(b => b.name === "Kai'Sa");
const protG5 = A.opponentBanForecast(0).find(f => f.name === "Ahri");
check("Game 1 ban list is burn-discounted, Game 5 full value",
  kaisaG1 && kaisaG5 && kaisaG1.burnDiscount > 5
  && kaisaG5.burnDiscount === 0
  && kaisaG1.score < kaisaG5.score
  && banG1[0].score < banG5[0].score
  && kaisaG1.reason.includes("series burn discount")
  && !kaisaG5.reason.includes("series burn discount"));
check("protect list mirrors the burn discount",
  protG1 && protG5 && protG1.burnDiscount > 5
  && protG5.burnDiscount === 0
  && protG1.prob < protG5.prob
  && protG1.reason.includes("series burn discount"));
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
const payload35 = A.buildExportPayload();
check("export v37 carries banBurn model + row fields",
  payload35.version === 96
  && payload35.model.banBurn.horizonFloor === A.BAN_BURN_HORIZON_FLOOR
  && payload35.model.banBurn.rate === A.BAN_BURN_RATE
  && payload35.model.banBurn.horizon === 3.125
  && payload35.banPriorities[0].burnDiscount >= 0
  && payload35.opponentBanForecast[0].burnHorizon === 3.125
  && A.buildReport().includes("series burn discount in Games 1-2, EXP56"));
let simBurnOk = true, simBurnDiff = false;
for (let seed = 1; seed <= 12; seed++) {
  const withBurn = A.runSeries({ seed: seed, draftAll: true });
  const noBurn = A.runSeries({ seed: seed, draftAll: true,
    banBurn: false });
  withBurn.games.forEach(g => {
    const picks = g.ours.concat(g.opp).filter(Boolean);
    if (picks.length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20) simBurnOk = false;
  });
  if (JSON.stringify(withBurn.games[0].bans)
    !== JSON.stringify(noBurn.games[0].bans)) simBurnDiff = true;
}
check("simulator bans price the burn, drafts stay legal",
  simBurnOk && simBurnDiff);
const v34plan35 = JSON.parse(JSON.stringify(payload35));
v34plan35.version = 34; delete v34plan35.model.banBurn;
const impV34on35 = A.importPlan(JSON.stringify(v34plan35), "plan34.json");
check("v34 plan imports on v35 without newer-build warning",
  impV34on35.ok
  && !impV34on35.warnings.some(w => w.includes("newer than this build")));
check("v35 behaviour present in UI text",
  html.includes("series-aware") && html.includes("EXP56")
  && html.includes("it preserves it"));
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0; A.state.strategy = "balanced";
A.state.scoreUs = 0; A.state.scoreThem = 0;
/* ---- v36: series-aware deny value / steal-and-burn (EXP57) ---- */
check("denyBurnBonus: capped premium by horizon, zero at 2-2 / no score",
  A.denyBurnBonus(6, 0, 0).bonus === 2
  && A.denyBurnBonus(6, 1, 0).bonus === 2
  && A.denyBurnBonus(6, 1, 1).bonus === 1
  && A.denyBurnBonus(6, 2, 0).bonus === 1
  && A.denyBurnBonus(6, 2, 1).bonus === 0
  && A.denyBurnBonus(6, 2, 2).bonus === 0
  && A.denyBurnBonus(20, 0, 0).bonus === A.DENY_BURN_CAP
  && A.denyBurnBonus(6, null, null).bonus === 0
  && A.denyBurnBonus(0, 0, 0).bonus === 0
  && A.DENY_BURN_RATE === 0.13 && A.DENY_EDGE_DIVISOR === 8);
const ctx36 = (u, t, gi) => ({ ours: [null, null, null, null, null],
  opp: [null, null, null, null, null], gameIdx: gi,
  comfort: A.comfort(), strategy: "balanced", ourWins: u, oppWins: t });
const kaisaDenyG1 = A.scoreChampion(A.champByName("Kai'Sa"), ctx36(0, 0, 0));
const kaisaDenyG5 = A.scoreChampion(A.champByName("Kai'Sa"), ctx36(2, 2, 4));
const denyPart36 = x => x.parts.find(p => p.label.startsWith("Denies"));
const burnPart36 = x => x.parts.find(p => p.label.startsWith("Series burn"));
check("steal priced by series state: Kai'Sa deny 7 + burn 2 in G1, burn 0 in G5",
  denyPart36(kaisaDenyG1).value === 7 && burnPart36(kaisaDenyG1).value === 2
  && burnPart36(kaisaDenyG1).label.includes("EXP57")
  && denyPart36(kaisaDenyG5).value === 7 && !burnPart36(kaisaDenyG5)
  && kaisaDenyG1.denyBurn.bonus === 2 && kaisaDenyG1.denyBurn.horizon === 3.125
  && kaisaDenyG5.denyBurn.bonus === 0
  && kaisaDenyG1.parts.reduce((sum, p) => sum + p.value, 0) === kaisaDenyG1.score);
const kaisaV35 = A.scoreChampion(A.champByName("Kai'Sa"),
  Object.assign(ctx36(0, 0, 0), { denyBurnRate: 0, denyEdgeDivisor: 12 }));
check("denyBurnRate 0 + edge/12 reproduces v35 deny exactly",
  denyPart36(kaisaV35).value === 6 && !burnPart36(kaisaV35));
const ahriShown36 = A.scoreChampion(A.champByName("Ahri"),
  Object.assign(ctx36(0, 0, 0),
    { opp: [null, null, "Syndra", null, null] }));
check("shown-slot deny stays discounted, burn proportional to discounted base",
  denyPart36(ahriShown36).value <= 1
  && denyPart36(ahriShown36).label.includes("flex only")
  && !burnPart36(ahriShown36));
const board36 = { ours: [null, null, null, null, null],
  opp: [null, null, null, null, null], bans: [] };
const mirrorG1 = A.opponentPickScore(A.champByName("Ahri"), board36,
  { ourWins: 0, oppWins: 0 });
const mirrorG5 = A.opponentPickScore(A.champByName("Ahri"), board36,
  { ourWins: 2, oppWins: 2 });
const mirrorNone = A.opponentPickScore(A.champByName("Ahri"), board36, {});
check("opponent mirror deny earns burn premium early, unburned without score",
  Math.abs(mirrorG1 - mirrorG5 - 2) < 1e-9
  && Math.abs(mirrorNone - mirrorG5) < 1e-9);
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
const fc36 = A.opponentForecast(6);
A.state.game = 4; A.state.scoreUs = 2; A.state.scoreThem = 2;
const fc36g5 = A.opponentForecast(6);
check("forecast reason names the series burn early, not at 2-2",
  fc36.some(f => f.reason.includes("Fearless-burns it for later games (EXP57)"))
  && !fc36g5.some(f => f.reason.includes("EXP57")));
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
const payload36 = A.buildExportPayload();
check("export v37 carries denyBurn model + per-rec burn field + report note",
  payload36.version === 96
  && payload36.model.denyBurn.rate === A.DENY_BURN_RATE
  && payload36.model.denyBurn.cap === A.DENY_BURN_CAP
  && payload36.model.denyBurn.edgeDivisor === 8
  && payload36.model.denyBurn.horizon === 3.125
  && payload36.recommendations[0].denyBurn.bonus === 2
  && A.buildReport().includes("series-burn premium")
  && A.buildReport().includes("EXP57"));
let simBurn36Ok = true, simBurn36Diff = false;
for (let seed = 1; seed <= 12; seed++) {
  const withBurn = A.runSeries({ seed: seed, draftAll: true });
  const noBurn = A.runSeries({ seed: seed, draftAll: true,
    denyBurnRate: 0 });
  withBurn.games.forEach(g => {
    const picks = g.ours.concat(g.opp).filter(Boolean);
    if (picks.length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20) simBurn36Ok = false;
  });
  if (JSON.stringify(withBurn.games.map(g => g.ours.concat(g.opp)))
    !== JSON.stringify(noBurn.games.map(g => g.ours.concat(g.opp))))
    simBurn36Diff = true;
}
check("simulator picks price the deny burn, drafts stay legal",
  simBurn36Ok && simBurn36Diff);
const v35plan36 = JSON.parse(JSON.stringify(payload36));
v35plan36.version = 35; delete v35plan36.model.denyBurn;
const impV35on36 = A.importPlan(JSON.stringify(v35plan36), "plan35.json");
check("v35 plan imports on v36 without newer-build warning",
  impV35on36.ok
  && !impV35on36.warnings.some(w => w.includes("newer than this build")));
check("v36 behaviour present in UI text",
  html.includes("series-burn premium") && html.includes("EXP57")
  && html.includes("Fearless-locks it for Games 2"));
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0; A.state.strategy = "balanced";
A.state.scoreUs = 0; A.state.scoreThem = 0;
const recs28 = A.recommendations();
check("empty-board ranking (Nautilus 61 top incl. v36 deny burn, margin 7)",
  recs28[0].c.name === "Nautilus" && recs28[0].score === 61
  && recs28[1].c.name === "Ahri" && recs28[1].score === 54);
check("every recommendation carries a consistent robustness read",
  recs28.length === 8 && recs28.every(r => {
    const rb = r.robustness;
    return rb && rb.strategiesTotal === 4 && rb.metaSearch === 12
      && rb.byStrategy.balanced.score === r.score
      && rb.scoreRange[0] <= r.score && r.score <= rb.scoreRange[1]
      && rb.strategiesSlotBest === Object.values(rb.byStrategy)
        .filter(v => v.slotBest).length
      && rb.worstSlotRank === Math.max(...Object.values(rb.byStrategy)
        .map(v => v.slotRank))
      && (!r.roleBest || rb.byStrategy.balanced.slotRank === 1)
      && rb.summary.includes("not a probability"); }));
check("12-point slot lead reads robust 4/4 with no meta flip in range",
  recs28[0].robustness.label === "robust"
  && recs28[0].robustness.strategiesSlotBest === 4
  && recs28[0].robustness.metaFlipDelta === null
  && recs28[0].robustness.peerBest.name === "Rakan");
check("non-leader alternative is labeled alternative, never robust",
  recs28.filter(r => !r.robustness.isSlotLeader)
    .every(r => r.robustness.label === "alternative"
      && (r.robustness.metaFlipDelta === null
        || r.robustness.metaFlipDelta > 0)));
/* Exact flip verification: independently re-score at the flip delta
   and one step before it (brute force matters — the meta-80 Fearless
   save-cost threshold makes the score non-monotone in meta). */
const ctx28 = { ours: [null, null, null, null, null],
  opp: [null, null, null, null, null], gameIdx: 0,
  comfort: A.comfort(), strategy: "balanced", ourWins: 0, oppWins: 0 };
const scoreAtMeta28 = (r, d) => A.scoreChampion(
  Object.assign({}, r.c, { meta: r.c.meta + d }),
  r.flexFor ? Object.assign({}, ctx28,
    { flexFor: [r.flexFor], flexKind: r.flexKind }) : ctx28).score;
const flip28 = recs28.find(r => r.robustness.metaFlipDelta !== null
  && Math.abs(r.robustness.metaFlipDelta) > 1);
check("meta flip delta is exact (crosses at flip, not one step earlier)",
  !!flip28
  && scoreAtMeta28(flip28, flip28.robustness.metaFlipDelta)
    === flip28.robustness.metaScoreAtFlip
  && (flip28.robustness.isSlotLeader
    ? scoreAtMeta28(flip28, flip28.robustness.metaFlipDelta)
        < flip28.robustness.peerBest.score
      && scoreAtMeta28(flip28, flip28.robustness.metaFlipDelta + 1)
        >= flip28.robustness.peerBest.score
    : scoreAtMeta28(flip28, flip28.robustness.metaFlipDelta)
        >= flip28.robustness.peerBest.score
      && scoreAtMeta28(flip28, flip28.robustness.metaFlipDelta - 1)
        < flip28.robustness.peerBest.score));
/* Tied slot lead (Glasshouse empty board: Ahri and Orianna both 46;
   the old K'Sante/Ornn tie was broken by v36 deny pricing) must read
   sensitive for both — dropOff alone skipped the tie peer. */
A.state.oppIdx = 2;
const recs28b = A.recommendations();
const ks28 = recs28b.find(r => r.c.name === "Ahri");
const ornn28 = recs28b.find(r => r.c.name === "Orianna");
check("tied slot lead reads sensitive with a near meta flip for both",
  ks28 && ornn28 && ks28.score === ornn28.score
  && ks28.robustness.label === "sensitive"
  && ornn28.robustness.label === "sensitive"
  && ks28.robustness.peerBest.name === "Orianna"
  && ornn28.robustness.peerBest.name === "Ahri"
  && Math.abs(ks28.robustness.metaFlipDelta) <= 2
  && Math.abs(ornn28.robustness.metaFlipDelta) <= 2);
A.state.oppIdx = 0;
A.render();
check("robustness shown in panel and report with synthetic-meta caveat",
  els.recs.innerHTML.includes("Robustness:")
  && els.recs.innerHTML.includes("slot-best under 4/4")
  && A.buildReport().includes("Robustness: robust")
  && A.buildReport().includes("synthetic label unless imported"));
const payload28 = A.buildExportPayload();
check("export v33 carries robustness model fields and per-rec reads",
  payload28.version === 96
  && payload28.model.recommendationRobustness.metaSearch
    === A.ROBUSTNESS_META_SEARCH
  && payload28.recommendations.every(r => r.robustness
    && typeof r.robustness.summary === "string"));
const imp28 = A.importPlan(JSON.stringify(payload28), "plan28.json");
const v27plan28 = JSON.parse(JSON.stringify(payload28));
v27plan28.version = 27;
const imp27on28 = A.importPlan(JSON.stringify(v27plan28), "plan27.json");
const future28 = JSON.parse(JSON.stringify(payload28));
future28.version = 97;
const impFuture28 = A.importPlan(JSON.stringify(future28), "plan32.json");
check("v31 and v27 plans import without newer-version warning, v42 warns",
  imp28.ok && !imp28.warnings.some(w => w.includes("newer than this build"))
  && imp27on28.ok
  && !imp27on28.warnings.some(w => w.includes("newer than this build"))
  && impFuture28.warnings.some(w => w.includes("build (96)")));
check("v28 behaviour present in UI text",
  html.includes("robustness read") && html.includes("ranking is unchanged"));


/* ---- v29 match-history CSV import ---- */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0;
const match29 = "match_id,date,team,side,champion,role,player,result,first_dragon,first_herald,gold15,action\n"
  + "m1,2026-12-01,opponent,blue,Ahri,Mid,,win,1,0,320,pick\n"
  + "m1,2026-12-01,opponent,blue,Vi,Jungle,,win,1,0,320,pick\n"
  + "m1,2026-12-01,us,red,Orianna,Mid,Signal,loss,,,,,pick\n"
  + "m2,2026-12-08,opponent,red,Ahri,Mid,,loss,0,1,-210,pick\n"
  + "m3,2026-12-15,opponent,blue,Ziggs,Mid,,win,1,,,pick\n"
  + "m3,2026-12-15,opponent,blue,Nautilus,Support,,win,1,,,ban\n";
const imp29 = A.importCsv(match29, "matches29.csv");
check("match-history CSV imports pick rows and ban rows feed the prior",
  imp29.kind === "match" && imp29.ok === 5 && imp29.matches === 3
  && imp29.banRows === 1 && imp29.oppBanRows === 1
  && imp29.banPriorMatches === 1 && imp29.skipped.length === 0
  && A.banPrior && A.banPrior.matches === 1
  && A.banPrior.counts.Nautilus === 1
  && imp29.notes.some(n => n.includes("feed the side-aware protect-list")));
const wAge = age => Math.pow(0.5, age / A.MATCH_HALF_LIFE);
check("opponent comfort is recency-weighted effective counts (EXP50)",
  Math.abs(A.comfortPooled().Ahri[0] - (wAge(2) + wAge(1))) < 0.011
  && Math.abs(A.comfortPooled().Ahri[1] - wAge(2)) < 0.011
  && A.comfortPooled().Ziggs.join() === "1,1"
  && imp29.recencyBasis.includes("ordered by date"));
check("outside-pool pick with role added from match history",
  A.CHAMPS.length === 76 && !!A.champByName("Ziggs")
  && imp29.addedChampions.join() === "Ziggs");
check("macro flags deduplicated per match, gold averaged per match",
  A.macroOverride.metrics.firstDragon.games === 3
  && A.macroOverride.metrics.firstDragon.wins === 2
  && A.macroOverride.metrics.firstHerald.games === 2
  && A.macroOverride.metrics.firstHerald.wins === 1
  && A.macroOverride.gold15.value === 55
  && A.macroOverride.gold15.games === 2);
check("our starter pool derived from team=us pick rows (tiny sample unknown per colour, EXP55)",
  A.ourPoolOverride && A.ourPoolOverride[0].player === "Signal"
  && A.profOf("Orianna", "Mid", "pooled") !== null
  && A.profOf("Orianna", "Mid") === null);
check("effective games labeled in ban/forecast reasons, not raw integers",
  A.opponentForecast(0).some(b => b.name === "Ahri"
    && (b.reason.includes("effective comfort games")
      || b.reason.includes("side-adjusted")))
  && A.fmtGames(2) === "2" && A.fmtGames(1.95) === "2 effective");
const payload29 = A.buildExportPayload();
check("export v33 carries match-history model fields",
  payload29.version === 96
  && payload29.model.matchHistory.halfLifeMatches === A.MATCH_HALF_LIFE
  && payload29.lastImport.kind === "match");
A.undo();
check("Undo after match import restores synthetic comfort/macro/pool/prior",
  !A.comfortOverride && !A.macroOverride && !A.ourPoolOverride
  && !A.banPrior && A.CHAMPS.length === 75);
const impPlan29 = A.importPlan(JSON.stringify(payload29), "plan29.json");
check("plan round-trip preserves effective comfort counts, added champ, prior",
  impPlan29.ok && A.CHAMPS.length === 76
  && A.banPrior && A.banPrior.counts.Nautilus === 1
  && Math.abs(A.comfortPooled().Ahri[0] - (wAge(2) + wAge(1))) < 0.011
  && !impPlan29.warnings.some(w => w.includes("newer than this build")));
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
const messy29 = "match_id,team,champion,role,result,first_dragon\n"
  + "m1,opponent,Ahri,Mid,win,1\n"
  + "m1,opponent,Ahri,Mid,win,1\n"
  + "m1,us,Ahri,Mid,loss,\n"
  + "m1,opponent,Vi,Jungle,win,0\n"
  + "m2,Cloud9,Vi,Jungle,win,\n"
  + "m2,opponent,Vi,Jungle,draw,\n"
  + "m2,opponent,Vi,Jungle,win,\n"
  + "m2,opponent,Nautilus,Support,loss,\n";
const impMessy29 = A.importCsv(messy29, "messy29.csv");
check("duplicate/both-teams/result-conflict/unknown-team/bad-result rows refused with reasons",
  impMessy29.ok === 3 && impMessy29.skipped.length === 5
  && impMessy29.skipped.some(x => x.reason.includes("duplicate pick row"))
  && impMessy29.skipped.some(x => x.reason.includes("other team"))
  && impMessy29.skipped.some(x => x.reason.includes("result conflicts"))
  && impMessy29.skipped.some(x => x.reason.includes("unknown team"))
  && impMessy29.skipped.some(x => x.reason.includes("not recognised")));
check("conflicting macro repeats excluded for that match, comfort kept",
  !A.macroOverride && impMessy29.notes.some(n =>
    n.includes("macro value(s) excluded")));
const mixed29 = A.importCsv(
  "match_id,champion,result,games,wins\nm1,Ahri,win,10,6\n", "mixed29.csv");
check("match rows mixed with aggregate columns refused, not half-read",
  mixed29.ok === 0 && mixed29.skipped.some(x =>
    x.reason.includes("mixes per-match rows")));
const flat29 = A.importCsv(
  "champion,team,role,result\nAhri,opponent,Mid,win\nAhri,opponent,Mid,loss\n",
  "flat29.csv");
check("no match_id column falls back to flat exact counts, stated",
  flat29.ok === 2 && A.comfort().Ahri.join() === "2,1"
  && flat29.recencyBasis.includes("flat counts"));
const dateOrder29 = A.importCsv(
  "match_id,date,team,champion,role,result\n"
  + "mNew,2026-12-08,opponent,Vi,Jungle,win\n"
  + "mOld,2026-11-01,opponent,Ahri,Mid,win\n", "dates29.csv");
check("recency orders by date, not file order, when matches are dated",
  dateOrder29.ok === 2 && A.comfort().Vi.join() === "1,1"
  && A.comfort().Ahri[0] < 1
  && Math.abs(A.comfort().Ahri[0] - wAge(1)) < 0.011);
check("sanitizeComfort preserves effective counts, drops near-zero",
  A.sanitizeComfort({ Ahri: [1.95, 0.97] }).Ahri.join() === "1.95,0.97"
  && A.sanitizeComfort({ Ahri: [0.04, 0] }) === null);
els.templateBtn.handlers.click();
check("match-history template offered with the other CSV templates",
  els.msg.textContent.includes("match-history template"));
check("v29 behaviour present in UI text",
  html.includes("match-history CSV")
  && html.includes("deduplicate per match"));
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];

/* ---- v30 imported ban-history prior (EXP51) ---- */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0; A.state.sides = ["blue","red","blue","red","blue"];
const dariusBefore30 = A.opponentBanForecast(0).find(x => x.name === "Darius");
const others30 = ["Azir","Jinx","LeBlanc","Lee Sin","Sylas","Varus","Camille",
  "Draven","Fiora","Gnar","Renekton","Ezreal","Karma","Thresh","Lulu",
  "Orianna","Syndra","Rumble","Sejuani","Taliyah"];
let hist30 = "match_id,date,team,champion,role,result,action\n";
for (let m = 1; m <= 20; m++) {
  const d = "2026-11-" + String(m).padStart(2, "0");
  hist30 += "m" + m + "," + d + ",opponent,Ahri,Mid,win,pick\n";
  hist30 += "m" + m + "," + d + ",opponent,Darius,,win,ban\n";
  for (let k = 0; k < 4; k++)
    hist30 += "m" + m + "," + d + ",opponent,"
      + others30[(m + k) % 20] + ",,win,ban\n";
  hist30 += "m" + m + "," + d + ",us,Darius,,loss,ban\n";
}
const imp30 = A.importCsv(hist30, "bans30.csv");
const dariusAfter30 = A.opponentBanForecast(0).find(x => x.name === "Darius");
check("opponent ban rows derive prior; our ban rows not counted as theirs",
  imp30.banRows === 120 && imp30.oppBanRows === 100
  && imp30.ourBanRows === 20 && imp30.banPriorMatches === 20
  && A.banPrior.matches === 20 && A.banPrior.totalBans === 100
  && A.banPrior.counts.Darius === 20);
check("20/20 banned champion rises on protect list with auditable reason",
  dariusAfter30.priorBans === 20 && dariusAfter30.priorMatches === 20
  && dariusAfter30.priorBonus > 9
  && dariusAfter30.score > dariusBefore30.score + 9
  && dariusAfter30.prob > dariusBefore30.prob
  && dariusAfter30.reason.includes("banned by them in 20/20 imported matches")
  && dariusAfter30.reason.includes("EXP51"));
check("never-banned elite is demoted by the residual, not just boosted",
  A.banPriorBonus("K'Sante") < -3
  && A.banPriorDetail("Darius").expectedRate < 0.05);
const payload30 = A.buildExportPayload();
check("export v33 carries ban prior, summary and model fields",
  payload30.version === 96
  && payload30.model.banPrior.weight === A.BAN_PRIOR_WEIGHT
  && payload30.model.banPrior.shrink === A.BAN_PRIOR_SHRINK
  && payload30.banPrior.counts.Darius === 20
  && payload30.banPriorSummary.top[0].name === "Darius"
  && A.buildReport().includes("Imported ban-history prior (EXP51"));
/* Series tendency stacks undiscounted beside the prior (EXP51). */
A.state.games[0] = { ours: ["K'Sante","Vi","Ahri","Ashe","Nautilus"],
  opp: ["Rumble","Sejuani","Taliyah","Kai'Sa","Rakan"],
  bans: ["Azir","Darius","Jinx","LeBlanc","Lee Sin","Sylas"],
  banSlots: [0,1,2,3,4,5] };
A.state.game = 1; A.state.scoreUs = 1; A.state.scoreThem = 0;
const dariusStack30 = A.opponentBanForecast(0).find(x => x.name === "Darius");
check("current-series repeat ban stacks with imported prior",
  dariusStack30.historyBans === 1
  && Math.abs(dariusStack30.historyBonus - 2.25) < 0.001
  && dariusStack30.priorBonus > 9);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
/* Simulator opponent bans use the same prior. */
const countSimDarius30 = () => {
  let n = 0;
  for (let seed = 1; seed <= 30; seed++)
    A.runSeries({ seed: seed, draftAll: true }).games.forEach(g =>
      g.bansDetail.forEach(b => {
        if (b.team === "opp" && b.name === "Darius") n++; }));
  return n;
};
const simWithPrior30 = countSimDarius30();
A.undo();
check("Undo after ban-history import removes the prior",
  !A.banPrior && A.banPriorBonus("Darius") === 0);
const simNoPrior30 = countSimDarius30();
check("simulator opponent bans Darius far more with the prior",
  simWithPrior30 > simNoPrior30 * 2 && simWithPrior30 > 20);
const impPlan30 = A.importPlan(JSON.stringify(payload30), "plan30.json");
check("plan round-trip preserves ban prior without version warning",
  impPlan30.ok && A.banPrior && A.banPrior.counts.Darius === 20
  && !impPlan30.warnings.some(w => w.includes("newer than this build")));
const future30 = JSON.parse(JSON.stringify(payload30));
future30.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future30), "plan32.json")
    .warnings.some(w => w.includes("build (96)")));
check("sanitizeBanPrior drops unknowns, clamps, refuses impossible totals",
  A.sanitizeBanPrior({ matches: 4, counts: { Darius: 9, Nope: 3 } })
    .counts.Darius === 4
  && A.sanitizeBanPrior({ matches: 2,
      counts: { Darius: 2, Ahri: 2, Vi: 2, Ashe: 2, Jinx: 2, Azir: 2 } })
    === null
  && A.sanitizeBanPrior({ matches: 0, counts: { Darius: 1 } }) === null
  && A.sanitizeBanPrior(null) === null);
els.resetDataBtn.handlers.click();
check("restore synthetic data clears the ban prior", !A.banPrior);
const banOnly30 = A.importCsv(
  "match_id,team,champion,result,action\n"
  + "m1,opponent,Nautilus,win,ban\nm1,opponent,Azir,win,ban\n"
  + "m2,opponent,Nautilus,loss,ban\nm2,opponent,Jinx,loss,ban\n",
  "banonly30.csv");
check("ban-only match history imports and sets the prior alone",
  banOnly30.ok === 4 && A.banPrior && A.banPrior.matches === 2
  && A.banPrior.counts.Nautilus === 2 && !A.comfortOverride);
els.resetDataBtn.handlers.click();
const noMatch30 = A.importCsv(
  "team,champion,role,result,action\n"
  + "opponent,Ahri,Mid,win,pick\nopponent,Darius,,win,ban\n",
  "nomatch30.csv");
check("ban rows without match_id counted only, stated in preview",
  !A.banPrior && noMatch30.notes.some(n =>
    n.includes("no ban-rate denominator")));
const conflict30 = A.importCsv(
  "match_id,team,champion,role,result,action\n"
  + "m1,opponent,Ahri,Mid,win,pick\n"
  + "m1,opponent,Ahri,,win,ban\n"
  + "m2,opponent,Vi,,win,ban\n"
  + "m2,us,Vi,Jungle,loss,pick\n"
  + "m3,opponent,Azir,,win,ban\nm3,opponent,Jinx,,win,ban\n"
  + "m3,opponent,Sylas,,win,ban\nm3,opponent,Varus,,win,ban\n"
  + "m3,opponent,Camille,,win,ban\nm3,opponent,Draven,,win,ban\n"
  + "m3,opponent,Ahri,Mid,win,pick\n",
  "conflict30.csv");
check("pick+ban conflicts and >5 bans per team refused with reasons",
  conflict30.skipped.filter(x =>
    x.reason.includes("both picked and banned")).length === 2
  && conflict30.skipped.some(x =>
    x.reason.includes("more than 5 bans")));
check("v30 behaviour present in UI text",
  html.includes("imported ban-history prior")
  && html.includes("EXP51"));
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;


/* ---- v31 side-aware ban-history prior (EXP52) ---- */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0; A.state.sides = ["blue","red","blue","red","blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0;
let hist31 = "match_id,date,team,side,champion,role,result,action\n";
for (let m = 1; m <= 20; m++) {
  const d = "2026-11-" + String(m).padStart(2, "0");
  hist31 += "r" + m + "," + d + ",opponent,red,Ahri,Mid,win,pick\n";
  hist31 += "r" + m + "," + d + ",opponent,red,Darius,,win,ban\n";
  for (let k = 0; k < 4; k++)
    hist31 += "r" + m + "," + d + ",opponent,red,"
      + others30[(m + k) % 20] + ",,win,ban\n";
}
for (let m = 1; m <= 20; m++) {
  const d = "2026-12-" + String(m).padStart(2, "0");
  hist31 += "b" + m + "," + d + ",opponent,blue,Ahri,Mid,win,pick\n";
  for (let k = 0; k < 5; k++)
    hist31 += "b" + m + "," + d + ",opponent,blue,"
      + others30[(m + k) % 20] + ",,win,ban\n";
}
const imp31 = A.importCsv(hist31, "sidebans31.csv");
check("ban prior splits by opponent colour from the side column",
  imp31.banPriorMatches === 40
  && imp31.banPriorSideMatches.blue === 20
  && imp31.banPriorSideMatches.red === 20
  && imp31.banPriorSideMatches.unknown === 0
  && A.banPrior.bySide.red.matches === 20
  && A.banPrior.bySide.red.counts.Darius === 20
  && !A.banPrior.bySide.blue.counts.Darius
  && imp31.notes.some(n => n.includes("split by opponent colour")));
const dariusOppRed31 = A.opponentBanForecast(0).find(x => x.name === "Darius");
A.state.sides = ["red","blue","red","blue","red"];
const dariusOppBlue31 = A.opponentBanForecast(0).find(x => x.name === "Darius");
check("protect list prices the opponent colour this game (EXP52)",
  dariusOppRed31.priorSide === "red" && dariusOppRed31.priorSideBans === 20
  && dariusOppRed31.priorSideMatches === 20
  && dariusOppRed31.priorBonus > 10
  && dariusOppRed31.reason.includes("20/20 when they were red")
  && dariusOppRed31.reason.includes("EXP51/52")
  && dariusOppBlue31.priorSide === "blue"
  && dariusOppBlue31.priorSideBans === 0
  && dariusOppBlue31.priorBonus < 2
  && dariusOppBlue31.reason.includes("0/20 when they were blue")
  && dariusOppRed31.score > dariusOppBlue31.score + 8
  && dariusOppRed31.prob > dariusOppBlue31.prob * 5);
A.state.sides = ["blue","red","blue","red","blue"];
check("detail exposes same/other/unknown buckets and pooled reference",
  (() => { const d = A.banPriorDetail("Darius");
    const dBlue = A.banPriorDetail("Darius", undefined, "blue");
    return d.side === "red" && d.sideBans === 20 && d.otherBans === 0
      && d.unknownMatches === 0 && d.bonus > 10
      && dBlue.side === "blue" && dBlue.bonus < 2
      && Math.abs(d.pooledBonus - 6.338) < 0.01; })());
const payload31 = A.buildExportPayload();
check("export v33 carries side split, summary and model weights",
  payload31.version === 96
  && payload31.banPrior.bySide.red.counts.Darius === 20
  && payload31.banPriorSummary.sideMatches.red === 20
  && payload31.banPriorSummary.side === "red"
  && payload31.model.banPrior.otherSideWeight === A.BAN_PRIOR_OTHER_WEIGHT
  && payload31.model.banPrior.unknownSideWeight === A.BAN_PRIOR_UNKNOWN_WEIGHT
  && A.buildReport().includes("side-aware")
  && A.buildReport().includes("20/20 as red"));
/* Simulator opponent bans follow the simulated game's colour. */
let simRed31 = 0, simBlue31 = 0, simRedGames31 = 0, simBlueGames31 = 0;
for (let seed = 1; seed <= 30; seed++)
  A.runSeries({ seed: seed, draftAll: true }).games.forEach(g => {
    const oppRed = g.side === "blue";
    if (oppRed) simRedGames31++; else simBlueGames31++;
    g.bansDetail.forEach(b => {
      if (b.team === "opp" && b.name === "Darius")
        if (oppRed) simRed31++; else simBlue31++; });
  });
check("simulator bans the red-side must-ban far more as red than blue",
  simRed31 / simRedGames31 > 2 * (simBlue31 / simBlueGames31)
  && simRed31 > 20);
A.undo();
check("Undo after side-split import removes the prior",
  !A.banPrior && A.banPriorBonus("Darius") === 0);
const impPlan31 = A.importPlan(JSON.stringify(payload31), "plan31.json");
check("plan round-trip preserves the side split without warning",
  impPlan31.ok && A.banPrior && A.banPrior.bySide.red.counts.Darius === 20
  && !impPlan31.warnings.some(w => w.includes("newer than this build")));
const v30plan31 = JSON.parse(JSON.stringify(payload31));
v30plan31.version = 30; delete v30plan31.banPrior.bySide;
const impV30on31 = A.importPlan(JSON.stringify(v30plan31), "plan30.json");
check("v30 pooled plan imports, colour-blind until re-imported with side",
  impV30on31.ok && A.banPrior && !A.banPrior.bySide
  && !impV30on31.warnings.some(w => w.includes("newer than this build"))
  && Math.abs(A.banPriorBonus("Darius", undefined, "red")
    - A.banPriorBonus("Darius", undefined, "blue")) < 0.001
  && A.banPriorDetail("Darius").unknownMatches === 40);
check("sanitizeBanPrior drops an inconsistent side split, keeps pooled",
  (() => { const bad = A.sanitizeBanPrior({ matches: 4,
      counts: { Darius: 4 },
      bySide: { red: { matches: 4, counts: { Darius: 4 } },
                blue: { matches: 4, counts: { Darius: 4 } } } });
    const good = A.sanitizeBanPrior({ matches: 4,
      counts: { Darius: 3 },
      bySide: { red: { matches: 2, counts: { Darius: 2 } },
                blue: { matches: 2, counts: { Darius: 1 } } } });
    return bad && !bad.bySide && bad.counts.Darius === 4
      && good && good.bySide.red.counts.Darius === 2; })());
els.resetDataBtn.handlers.click();
const infer31 = A.importCsv(
  "match_id,team,side,champion,role,result,action\n"
  + "m1,us,blue,Ahri,Mid,win,pick\n"
  + "m1,opponent,,Darius,,loss,ban\n"
  + "m2,us,blue,Vi,Jungle,win,pick\n"
  + "m2,opponent,,Darius,,loss,ban\n",
  "infer31.csv");
check("opponent colour inferred from our rows when theirs omit side",
  infer31.banPriorSideMatches.red === 2
  && A.banPrior.bySide.red.counts.Darius === 2);
els.resetDataBtn.handlers.click();
const conflictSide31 = A.importCsv(
  "match_id,team,side,champion,role,result,action\n"
  + "m1,opponent,blue,Darius,,win,ban\n"
  + "m1,opponent,red,Azir,,win,ban\n"
  + "m1,opponent,blue,Ahri,Mid,win,pick\n",
  "conflictside31.csv");
check("conflicting side rows leave the match side-unrecorded, counted",
  conflictSide31.banPriorSideConflicts === 1
  && conflictSide31.banPriorSideMatches.unknown === 1
  && A.banPrior && !A.banPrior.bySide
  && A.banPriorDetail("Darius").unknownMatches === 1
  && conflictSide31.notes.some(n => n.includes("conflicting side rows")));
els.resetDataBtn.handlers.click();
const noSide31 = A.importCsv(
  "match_id,team,champion,result,action\n"
  + "m1,opponent,Nautilus,win,ban\nm2,opponent,Nautilus,loss,ban\n",
  "noside31.csv");
check("no side column: pooled prior, identical bonus both colours",
  noSide31.banPriorSideMatches.unknown === 2
  && Math.abs(A.banPriorBonus("Nautilus", undefined, "red")
    - A.banPriorBonus("Nautilus", undefined, "blue")) < 0.001);
check("v31 behaviour present in UI text",
  html.includes("side-aware") && html.includes("EXP52"));
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;

/* ---- v32 side-aware opponent comfort (EXP53) ---- */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0; A.state.sides = ["blue","red","blue","red","blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0;
let hist32 = "match_id,team,side,champion,role,result\n";
for (let m = 1; m <= 40; m++) {
  const red = m % 2 === 1;
  hist32 += "m" + m + ",opponent," + (red ? "red" : "blue") + ","
    + (red ? "Ahri" : "Syndra") + ",Mid,"
    + (red ? (m <= 29 ? "win" : "loss") : (m <= 20 ? "win" : "loss")) + "\n";
  hist32 += "m" + m + ",us," + (red ? "blue" : "red")
    + ",Vi,Jungle,loss\n";
}
const imp32 = A.importCsv(hist32, "sidecomfort32.csv");
check("opponent comfort splits by opponent colour from the side column",
  imp32.comfortSideMatches.blue === 20
  && imp32.comfortSideMatches.red === 20
  && imp32.comfortSideMatches.unknown === 0
  && A.comfortSide && A.comfortSide.rawMatches.red === 20
  && A.comfortSide.entries.Ahri.Mid.red[0] > 10
  && A.comfortSide.entries.Ahri.Mid.blue[0] === 0
  && A.comfortSide.entries.Syndra.Mid.blue[0] > 10
  && imp32.notes.some(n => n.includes("side-aware (EXP53)")));
const ahriBanRed32 = A.banPriorities(75).find(b => b.name === "Ahri");
const ahriFcRed32 = A.opponentForecast(0).find(x => x.name === "Ahri");
const runwayRed32 = A.fearlessRunway().rows.find(r => r.role === "Mid");
A.state.sides = ["red","blue","red","blue","red"];
const ahriBanBlue32 = A.banPriorities(75).find(b => b.name === "Ahri");
const ahriFcBlue32 = A.opponentForecast(0).find(x => x.name === "Ahri");
const runwayBlue32 = A.fearlessRunway().rows.find(r => r.role === "Mid");
check("ban list and forecast price the opponent colour this game (EXP53)",
  ahriBanRed32.preBurnScore > ahriBanBlue32.preBurnScore + 20
  && ahriBanRed32.score > ahriBanBlue32.score
  && ahriBanRed32.reason.includes("side-adjusted for them on red")
  && ahriBanRed32.reason.includes("pooled")
  && ahriBanRed32.reason.includes("EXP53")
  && ahriBanBlue32.reason.includes("side-adjusted for them on blue")
  && ahriFcRed32.prob > ahriFcBlue32.prob
  && ahriFcRed32.comfortSide.adjustedGames
    > ahriFcRed32.comfortSide.pooledGames
  && ahriFcBlue32.comfortSide.adjustedGames
    < ahriFcBlue32.comfortSide.pooledGames);
check("detail buckets, pooled aggregate and runway stay colour-blind",
  (() => { const dR = A.comfortSideDetail("Ahri", "Mid", "red");
    const dB = A.comfortSideDetail("Ahri", "Mid", "blue");
    const dS = A.comfortSideDetail("Syndra", "Mid", "blue");
    return dR.sameGames > 10 && dR.otherGames === 0
      && dB.sameGames === 0 && dB.otherGames > 10
      && dR.adjustedGames > dR.pooledGames
      && dB.adjustedGames < dB.pooledGames
      && dS.adjustedGames > dS.pooledGames
      && A.comfortPooled().Ahri[0] > 10
      && runwayRed32.oppComfortLeft === runwayBlue32.oppComfortLeft; })());
A.state.sides = ["blue","red","blue","red","blue"];
const payload32 = A.buildExportPayload();
check("export v33 carries comfort split, summary and model weights",
  payload32.version === 96
  && payload32.comfortSide.entries.Ahri.Mid.red[0] > 10
  && payload32.comfortSideSummary.rawMatches.red === 20
  && payload32.comfortSideSummary.side === "red"
  && payload32.model.comfortSide.otherSideWeight
    === A.COMFORT_SIDE_OTHER_WEIGHT
  && payload32.model.comfortSide.unknownSideWeight
    === A.COMFORT_SIDE_UNKNOWN_WEIGHT
  && A.buildReport().includes("Side-aware opponent comfort (EXP53")
  && A.buildReport().includes("Ahri (Mid) pooled"));
/* Simulator bans follow the simulated game's opponent colour: we ban
   the red-side comfort pick far more when they are red. */
let simBanRed32 = 0, simBanBlue32 = 0, simRedGames32 = 0, simBlueGames32 = 0;
for (let seed = 1; seed <= 30; seed++)
  A.runSeries({ seed: seed, draftAll: true }).games.forEach(g => {
    const oppRed = g.side === "blue";
    if (oppRed) simRedGames32++; else simBlueGames32++;
    g.bansDetail.forEach(b => {
      if (b.team === "ours" && b.name === "Ahri")
        if (oppRed) simBanRed32++; else simBanBlue32++; });
  });
check("simulator bans the red-side comfort pick far more as red",
  simBanRed32 / simRedGames32 > 2 * (simBanBlue32 / simBlueGames32)
  && simBanRed32 >= 5); // v35 burn discount lets her through Game 1 to
  // be Fearless-burned, so the raw ban count falls (was >20 pre-v35)
A.undo();
check("Undo after side-comfort import removes the split",
  !A.comfortSide && !A.comfortOverride);
const impPlan32 = A.importPlan(JSON.stringify(payload32), "plan32.json");
check("plan round-trip preserves the comfort split without warning",
  impPlan32.ok && A.comfortSide
  && A.comfortSide.entries.Ahri.Mid.red[0] > 10
  && !impPlan32.warnings.some(w => w.includes("newer than this build")));
const v31plan32 = JSON.parse(JSON.stringify(payload32));
v31plan32.version = 31; delete v31plan32.comfortSide;
const impV31on32 = A.importPlan(JSON.stringify(v31plan32), "plan31.json");
const pooledBan32 = A.banPriorities(75).find(b => b.name === "Ahri");
A.state.sides = ["red","blue","red","blue","red"];
const pooledBanBlue32 = A.banPriorities(75).find(b => b.name === "Ahri");
check("v31 pooled plan imports, colour-blind until re-imported with side",
  impV31on32.ok && !A.comfortSide
  && !impV31on32.warnings.some(w => w.includes("newer than this build"))
  && pooledBan32.score === pooledBanBlue32.score);
A.state.sides = ["blue","red","blue","red","blue"];
check("sanitizeComfortSide drops inconsistent entries, refuses no-colour",
  (() => { const pooled = { Ahri: [10, 6] };
    const bad = A.sanitizeComfortSide(
      { matches: { blue: 10, red: 10, unknown: 0 },
        rawMatches: { blue: 10, red: 10, unknown: 0 },
        entries: { Ahri: { Mid: { blue: [9, 5], red: [9, 5],
          unknown: [0, 0] } } } }, pooled);
    const good = A.sanitizeComfortSide(
      { matches: { blue: 10, red: 10, unknown: 0 },
        rawMatches: { blue: 10, red: 10, unknown: 0 },
        entries: { Ahri: { Mid: { blue: [2, 1], red: [8, 5],
          unknown: [0, 0] } } } }, pooled);
    const noColour = A.sanitizeComfortSide(
      { matches: { blue: 0, red: 0, unknown: 10 },
        entries: { Ahri: { Mid: { unknown: [10, 6] } } } }, pooled);
    return bad === null && good
      && good.entries.Ahri.Mid.red[0] === 8 && noColour === null; })());
els.resetDataBtn.handlers.click();
A.importCsv(hist32, "sidecomfort32.csv");
A.importCsv("champion,games,wins\nAhri,16,12\nVi,14,10\n", "agg32.csv");
check("aggregate comfort import clears the colour split",
  !A.comfortSide && A.comfortOverride && A.comfortOverride.Ahri[0] === 16);
els.resetDataBtn.handlers.click();
const noSide32 = A.importCsv(
  "match_id,team,champion,role,result\n"
  + "m1,opponent,Ahri,Mid,win\nm2,opponent,Ahri,Mid,loss\n",
  "noside32.csv");
check("no side column: comfort stays pooled, stated in preview",
  !A.comfortSide
  && noSide32.notes.some(n => n.includes("comfort stays pooled")));
els.resetDataBtn.handlers.click();
const conflict32 = A.importCsv(
  "match_id,team,side,champion,role,result\n"
  + "m1,opponent,blue,Ahri,Mid,win\n"
  + "m1,us,blue,Vi,Jungle,loss\n"
  + "m2,opponent,red,Ahri,Mid,win\n"
  + "m2,us,blue,Vi,Jungle,loss\n",
  "conflict32.csv");
check("conflicting side rows leave comfort matches unrecorded, counted",
  conflict32.comfortSideConflicts === 1
  && conflict32.comfortSideMatches.unknown === 1
  && conflict32.comfortSideMatches.red === 1
  && A.comfortSide
  && A.comfortSide.entries.Ahri.Mid.unknown[0] > 0);
check("v32 behaviour present in UI text",
  html.includes("side-aware") && html.includes("EXP53"));
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;


/* ---- v33 side-aware opponent macro (EXP54) ---- */
els.resetDataBtn.handlers.click();
A.state.game = 0; A.state.oppIdx = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0;
let hist33 = "match_id,team,side,champion,role,result,first_dragon,"
  + "first_herald,first_baron,early_invade,gold15\n";
for (let m = 1; m <= 40; m++) {
  const red = m % 2 === 1;
  hist33 += "m" + m + ",opponent," + (red ? "red" : "blue")
    + ",Ahri,Mid,win," + (red ? 1 : 0) + "," + (red ? 0 : 1) + ","
    + (red ? 1 : 0) + "," + (red ? 1 : 0) + "," + (red ? 600 : -600) + "\n";
  hist33 += "m" + m + ",us," + (red ? "blue" : "red")
    + ",Vi,Jungle,loss,,,,\n";
}
const imp33 = A.importCsv(hist33, "sidemacro33.csv");
check("opponent macro splits by opponent colour from the side column",
  imp33.macroSideMatches.blue === 20
  && imp33.macroSideMatches.red === 20
  && imp33.macroSideMatches.unknown === 0
  && A.macroSide
  && A.macroSide.metrics.firstDragon.red.wins === 20
  && A.macroSide.metrics.firstDragon.blue.wins === 0
  && A.macroSide.gold15.red.sum === 12000
  && imp33.notes.some(n => n.includes("macro is side-aware (EXP54)")));
const profRed33 = A.macroProfile();
A.state.sides = ["red", "blue", "red", "blue", "red"];
const profBlue33 = A.macroProfile();
check("macro profile prices the opponent colour this game (EXP54)",
  profRed33.firstDragon === 76 && profBlue33.firstDragon === 24
  && profRed33.firstHerald === 24 && profBlue33.firstHerald === 76
  && profRed33.gold15 === "+360" && profBlue33.gold15 === "-360"
  && A.macroProfile("red").firstDragon === 76
  && A.macroProfile("blue").firstDragon === 24);
check("macro detail buckets and pooled values stay colour-blind",
  (() => { const dR = A.macroSideDetail("firstDragon", "red");
    const dB = A.macroSideDetail("firstDragon", "blue");
    const dG = A.macroSideDetail("gold15", "red");
    return dR.same.wins === 20 && dR.other.wins === 0
      && dR.pooledValue === 50 && dR.adjusted === 76
      && dB.same.wins === 0 && dB.adjusted === 24
      && dG.pooledValue === 0 && dG.adjusted === 360
      && A.macroOverride.metrics.firstDragon.wins === 20; })());
check("macro plan thresholds react to the side-adjusted price",
  (() => { A.state.sides = ["blue", "red", "blue", "red", "blue"];
    const repRed = A.buildReport();
    A.state.sides = ["red", "blue", "red", "blue", "red"];
    const repBlue = A.buildReport();
    return repRed.includes("They take first dragon 76%")
      && !repBlue.includes("They take first dragon")
      && repBlue.includes("They are herald-first (76%)")
      && repRed.includes("Side-aware opponent macro (EXP54")
      && repRed.includes("firstDragon pooled 50% -> 76%"); })());
A.state.sides = ["blue", "red", "blue", "red", "blue"];
const payload33 = A.buildExportPayload();
check("export v33 carries macro split, summary and model weights",
  payload33.version === 96
  && payload33.macroSide.metrics.firstDragon.red.wins === 20
  && payload33.macroSideSummary.side === "red"
  && payload33.macroSideSummary.rows
       .find(r => r.key === "firstDragon").adjusted === 76
  && payload33.model.macroSide.otherSideWeight
       === A.MACRO_SIDE_OTHER_WEIGHT
  && payload33.model.macroSide.unknownSideWeight
       === A.MACRO_SIDE_UNKNOWN_WEIGHT
  && payload33.macroProfile.firstDragon === 76);
A.undo();
check("Undo after side-macro import removes the split",
  !A.macroSide && !A.macroOverride);
const impPlan33 = A.importPlan(JSON.stringify(payload33), "plan33.json");
check("plan round-trip preserves the macro split without warning",
  impPlan33.ok && A.macroSide
  && A.macroSide.metrics.firstDragon.red.wins === 20
  && A.macroProfile().firstDragon === 76
  && !impPlan33.warnings.some(w => w.includes("newer than this build")));
const v32plan33 = JSON.parse(JSON.stringify(payload33));
v32plan33.version = 32; delete v32plan33.macroSide;
const impV32on33 = A.importPlan(JSON.stringify(v32plan33), "plan32.json");
check("v32 pooled plan imports, colour-blind until re-imported with side",
  impV32on33.ok && !A.macroSide
  && !impV32on33.warnings.some(w => w.includes("newer than this build"))
  && A.macroProfile().firstDragon === 50);
check("sanitizeMacroSide drops inconsistent metrics, refuses no-colour",
  (() => { const macro = { metrics: { firstDragon: { games: 40, wins: 20 } },
      gold15: { value: 0, games: 40 } };
    const bad = A.sanitizeMacroSide({ metrics: { firstDragon:
      { blue: { games: 20, wins: 20 }, red: { games: 20, wins: 20 },
        unknown: { games: 0, wins: 0 } } }, gold15: null }, macro);
    const good = A.sanitizeMacroSide({ metrics: { firstDragon:
      { blue: { games: 20, wins: 0 }, red: { games: 20, wins: 20 },
        unknown: { games: 0, wins: 0 } } },
      gold15: { blue: { games: 20, sum: -12000 },
        red: { games: 20, sum: 12000 },
        unknown: { games: 0, sum: 0 } } }, macro);
    const noColour = A.sanitizeMacroSide({ metrics: { firstDragon:
      { unknown: { games: 40, wins: 20 } } }, gold15: null }, macro);
    return bad === null && good
      && good.metrics.firstDragon.red.wins === 20
      && good.gold15.red.sum === 12000 && noColour === null; })());
els.resetDataBtn.handlers.click();
A.importCsv(hist33, "sidemacro33.csv");
A.importCsv("metric,games,wins\nfirst_dragon,20,14\n", "aggmacro33.csv");
check("aggregate macro import clears the colour split",
  !A.macroSide && A.macroOverride
  && A.macroOverride.metrics.firstDragon.wins === 14
  && A.macroProfile().firstDragon === 63);
els.resetDataBtn.handlers.click();
const noSide33 = A.importCsv(
  "match_id,team,champion,role,result,first_dragon\n"
  + "m1,opponent,Ahri,Mid,win,1\nm2,opponent,Ahri,Mid,loss,0\n",
  "noside33.csv");
check("no side column: macro stays pooled, stated in preview",
  !A.macroSide
  && noSide33.notes.some(n => n.includes("macro stays pooled"))
  && A.macroProfile().firstDragon === 50);
els.resetDataBtn.handlers.click();
const conflict33 = A.importCsv(
  "match_id,team,side,champion,role,result,first_dragon\n"
  + "m1,opponent,blue,Ahri,Mid,win,1\n"
  + "m1,us,blue,Vi,Jungle,loss,\n"
  + "m2,opponent,red,Ahri,Mid,win,1\n"
  + "m2,us,blue,Vi,Jungle,loss,\n",
  "conflict33.csv");
check("conflicting side rows leave macro matches unrecorded, counted",
  conflict33.macroSideConflicts === 1
  && conflict33.macroSideMatches.unknown === 1
  && conflict33.macroSideMatches.red === 1
  && A.macroSide
  && A.macroSide.metrics.firstDragon.unknown.games === 1);
check("v33 behaviour present in UI text",
  html.includes("side-aware") && html.includes("EXP54")
  && html.includes("first dragon 20/20 as red"));
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];


/* ---- v34 side-aware starter pool (EXP55) ---- */
els.resetDataBtn.handlers.click();
A.state.game = 0; A.state.oppIdx = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0;
let hist34 = "match_id,team,side,champion,role,player,result\n";
let ri34 = 0, bi34 = 0;
for (let m = 1; m <= 40; m++) {
  const red = m % 2 === 1;
  let win;
  if (red) { win = ri34 % 4 !== 3; ri34++; }
  else { win = bi34 % 2 === 0; bi34++; }
  hist34 += "m" + m + ",us," + (red ? "red" : "blue") + ","
    + (red ? "Ahri" : "Syndra") + ",Mid,OurMid,"
    + (win ? "win" : "loss") + "\n";
  hist34 += "m" + m + ",opponent," + (red ? "blue" : "red")
    + ",Vi,Jungle,OppJg," + (win ? "loss" : "win") + "\n";
}
const imp34 = A.importCsv(hist34, "sidepool34.csv");
check("starter pool splits by our colour from the side column",
  imp34.ourPoolSideMatches.blue === 20
  && imp34.ourPoolSideMatches.red === 20
  && imp34.ourPoolSideMatches.unknown === 0
  && A.ourPoolSide
  && A.ourPoolSide.entries.find(e => e.name === "Ahri").red[0] > 0
  && A.ourPoolSide.entries.find(e => e.name === "Ahri").blue[0] === 0
  && imp34.notes.some(n => n.includes("starter proficiency is side-aware (EXP55)")));
check("proficiency prices our colour this game (EXP55)",
  A.profOf("Ahri", "Mid", "red") === 90
  && A.profOf("Ahri", "Mid", "blue") === 76
  && A.profOf("Syndra", "Mid", "blue") === 75
  && A.profOf("Syndra", "Mid", "red") === 72
  && A.profOf("Ahri", "Mid", "pooled") === 84
  && A.profOf("Ahri", "Mid") === 76);
check("recommendation score and detail follow the side-adjusted prof",
  (() => { const empty = [null, null, null, null, null];
    const ahri = A.champByName("Ahri");
    const red = A.scoreChampion(ahri,
      { ours: empty, opp: empty, gameIdx: 0, side: "red" });
    const blue = A.scoreChampion(ahri,
      { ours: empty, opp: empty, gameIdx: 0, side: "blue" });
    const d = A.ourPoolSideDetail("Ahri", "Mid", "blue");
    return red.score === 45 && blue.score === 38
      && red.parts.some(p => p.label.includes("side-adjusted for us on red"))
      && d.pooledProf === 84 && d.adjustedProf === 76
      && d.sameGames === 0 && d.otherGames > 13; })());
check("opponent ban threat prices our elite comfort per colour",
  (() => { const board = { ours: [null, null, null, null, null],
      opp: [null, null, null, null, null], bans: [] };
    const ahri = A.champByName("Ahri");
    return A.opponentBanScore(ahri, board, { side: "red" })
      > A.opponentBanScore(ahri, board, { side: "blue" })
      && A.opponentBanScore(ahri, board, { side: "pooled" })
        > A.opponentBanScore(ahri, board, { side: "blue" }); })());
const payload34 = A.buildExportPayload();
check("export v34 carries pool split, summary and model weights",
  payload34.version === 96
  && payload34.ourPoolSide.entries
       .find(e => e.name === "Ahri").red[0] > 0
  && payload34.ourPoolSideSummary.side === "blue"
  && payload34.ourPoolSideSummary.top[0].name === "Ahri"
  && payload34.ourPoolSideSummary.top[0].adjustedProf === 76
  && payload34.model.ourPoolSide.otherSideWeight
       === A.OUR_POOL_SIDE_OTHER_WEIGHT
  && payload34.model.ourPoolSide.minGames === A.OUR_POOL_SIDE_MIN_GAMES
  && payload34.report.includes("Side-aware starter pool (EXP55")
  && payload34.report.includes("Ahri (Mid, OurMid) pooled 84 -> 76"));
A.undo();
check("Undo after side-pool import removes the split",
  !A.ourPoolSide && !A.ourPoolOverride);
const impPlan34 = A.importPlan(JSON.stringify(payload34), "plan34.json");
check("plan round-trip preserves the pool split without warning",
  impPlan34.ok && A.ourPoolSide
  && A.profOf("Ahri", "Mid", "red") === 90
  && !impPlan34.warnings.some(w => w.includes("newer than this build")));
const v33plan34 = JSON.parse(JSON.stringify(payload34));
v33plan34.version = 33; delete v33plan34.ourPoolSide;
const impV33on34 = A.importPlan(JSON.stringify(v33plan34), "plan33.json");
check("v33 pooled plan imports, colour-blind until re-imported with side",
  impV33on34.ok && !A.ourPoolSide
  && A.profOf("Ahri", "Mid", "red") === 84
  && A.profOf("Ahri", "Mid", "blue") === 84);
const future34 = JSON.parse(JSON.stringify(payload34));
future34.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future34), "plan35.json")
    .warnings.some(w => w.includes("build (96)")));
check("sanitizeOurPoolSide drops invented splits, refuses no-colour",
  (() => { const pool = [{ role: "Mid", player: "OurMid",
      picks: [["Ahri", A.derivedProficiency(20, 15)]] }];
    const base = { matches: { blue: 20, red: 20, unknown: 0 },
      rawMatches: { blue: 20, red: 20, unknown: 0 } };
    const good = A.sanitizeOurPoolSide(Object.assign({}, base,
      { entries: [{ player: "OurMid", role: "Mid", name: "Ahri",
        blue: [0, 0], red: [20, 15], unknown: [0, 0],
        pooled: [20, 15] }] }), pool);
    const invented = A.sanitizeOurPoolSide(Object.assign({}, base,
      { entries: [{ player: "OurMid", role: "Mid", name: "Ahri",
        blue: [0, 0], red: [20, 20], unknown: [0, 0],
        pooled: [20, 15] }] }), pool);
    const wrongProf = A.sanitizeOurPoolSide(Object.assign({}, base,
      { entries: [{ player: "OurMid", role: "Mid", name: "Ahri",
        blue: [0, 0], red: [40, 40], unknown: [0, 0],
        pooled: [40, 40] }] }), pool);
    const noColour = A.sanitizeOurPoolSide(
      { matches: { blue: 0, red: 0, unknown: 40 },
        rawMatches: { blue: 0, red: 0, unknown: 40 },
        entries: [{ player: "OurMid", role: "Mid", name: "Ahri",
          blue: [0, 0], red: [0, 0], unknown: [20, 15],
          pooled: [20, 15] }] }, pool);
    return good && good.entries[0].red[0] === 20
      && invented === null && wrongProf === null
      && noColour === null; })());
els.resetDataBtn.handlers.click();
A.importCsv(hist34, "sidepool34.csv");
A.importCsv("champion,games,wins,team,player,role\n"
  + "Ahri,14,9,us,OurMid,Mid\n", "aggpool34.csv");
check("aggregate team=us import clears the colour split",
  !A.ourPoolSide && A.ourPoolOverride
  && A.profOf("Ahri", "Mid", "red")
    === A.profOf("Ahri", "Mid", "blue"));
els.resetDataBtn.handlers.click();
const noSide34 = A.importCsv(
  "match_id,team,champion,role,player,result\n"
  + "m1,us,Ahri,Mid,OurMid,win\nm2,us,Ahri,Mid,OurMid,loss\n",
  "noside34.csv");
check("no side column: starter pool stays pooled, stated in preview",
  !A.ourPoolSide
  && noSide34.notes.some(n => n.includes("starter proficiency stays pooled")));
els.resetDataBtn.handlers.click();
let tiny34 = "match_id,team,side,champion,role,player,result\n";
for (let m = 1; m <= 22; m++) {
  const red = m <= 2;
  tiny34 += "m" + m + ",us," + (red ? "red" : "blue") + ","
    + (red ? "Ahri" : "Syndra") + ",Mid,OurMid,win\n";
  tiny34 += "m" + m + ",opponent," + (red ? "blue" : "red")
    + ",Vi,Jungle,OppJg,loss\n";
}
A.importCsv(tiny34, "tinypool34.csv");
check("under 1 side-adjusted effective game is unknown on that colour",
  A.ourPoolSide
  && A.profOf("Ahri", "Mid", "blue") === null
  && A.profOf("Ahri", "Mid", "red") !== null
  && A.profOf("Ahri", "Mid", "pooled") !== null
  && A.ourPoolSideDetail("Ahri", "Mid", "blue").adjustedProf === null);
els.resetDataBtn.handlers.click();
const conflict34 = A.importCsv(
  "match_id,team,side,champion,role,player,result\n"
  + "m1,us,blue,Ahri,Mid,OurMid,win\n"
  + "m1,opponent,blue,Vi,Jungle,OppJg,loss\n"
  + "m2,us,red,Ahri,Mid,OurMid,win\n"
  + "m2,opponent,blue,Vi,Jungle,OppJg,loss\n",
  "conflict34.csv");
check("conflicting side rows leave our matches unrecorded, counted",
  conflict34.ourPoolSideConflicts === 1
  && conflict34.ourPoolSideMatches.unknown === 1
  && conflict34.ourPoolSideMatches.red === 1
  && A.ourPoolSide
  && A.ourPoolSide.entries.find(e => e.name === "Ahri").unknown[0] > 0);
check("v34 behaviour present in UI text",
  html.includes("side-aware") && html.includes("EXP55")
  && html.includes("20/20 red-side counterpick pool"));
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame(), A.emptyGame()];
A.state.game = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];


/* ---- v37 phase-aware imported ban-history prior (EXP58) ---- */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0;
const others37 = ["Azir", "Jinx", "LeBlanc", "Lee Sin", "Sylas", "Varus",
  "Draven", "Fiora", "Gnar", "Renekton", "Ezreal", "Karma", "Thresh",
  "Lulu", "Orianna", "Syndra", "Rumble", "Sejuani", "Taliyah", "Ashe"];
let hist37 = "match_id,team,champion,role,result,action,phase\n";
for (let m = 1; m <= 20; m++) {
  hist37 += "m" + m + ",opponent,Ahri,Mid,win,pick,1\n";
  hist37 += "m" + m + ",opponent,Darius,,win,ban,1\n";
  hist37 += "m" + m + ",opponent," + others37[m % 20] + ",,win,ban,1\n";
  hist37 += "m" + m + ",opponent," + others37[(m + 5) % 20] + ",,win,ban,1\n";
  hist37 += "m" + m + ",opponent,Camille,,win,ban,2\n";
  hist37 += "m" + m + ",opponent," + others37[(m + 10) % 20] + ",,win,ban,2\n";
}
const imp37 = A.importCsv(hist37, "phasebans37.csv");
check("phase column splits opponent ban prior by ban phase (EXP58)",
  imp37.mapping.phase === "phase" && imp37.skipped.length === 0
  && A.banPrior.byPhase.phase1.totalBans === 60
  && A.banPrior.byPhase.phase2.totalBans === 40
  && A.banPrior.byPhase.phase1.counts.Darius === 20
  && A.banPrior.byPhase.phase2.counts.Camille === 20
  && !A.banPrior.byPhase.phase2.counts.Darius
  && imp37.banPriorPhaseBans.phase1 === 60
  && imp37.banPriorPhaseBans.unrecorded === 0
  && imp37.pickPhaseRows === 20
  && imp37.notes.some(n => n.includes("EXP58 phase timing tilt"))
  && imp37.notes.some(n => n.includes("EXP59 pick-phase timing tilt")));
const dariusP1_37 = A.opponentBanForecast(0).find(x => x.name === "Darius");
const camilleP1_37 = A.opponentBanForecast(0).find(x => x.name === "Camille");
check("ban phase 1: phase-1 specialist priced up, phase-2 specialist down",
  A.nextOpponentBanPhase() === 1
  && dariusP1_37.priorPhase === 1
  && Math.abs(dariusP1_37.priorPhaseTilt - 3) < 0.01
  && Math.abs(dariusP1_37.priorBonus - 14.498) < 0.01
  && Math.abs(camilleP1_37.priorPhaseTilt + 4.5) < 0.01
  && Math.abs(camilleP1_37.priorBonus - 6.99) < 0.01
  && dariusP1_37.prob > camilleP1_37.prob * 3
  && dariusP1_37.reason.includes("phase1 x20, phase2 x0")
  && dariusP1_37.reason.includes("EXP51/52/58"));
A.state.games[0] = { ours: ["K'Sante", "Vi", "Ahri", null, null],
  opp: ["Rumble", "Sejuani", "Taliyah", null, null],
  bans: ["Azir", "Jinx", "LeBlanc", "Lee Sin", "Sylas", "Varus"],
  banSlots: [0, 1, 2, 3, 4, 5] };
const dariusP2_37 = A.opponentBanForecast(0).find(x => x.name === "Darius");
const camilleP2_37 = A.opponentBanForecast(0).find(x => x.name === "Camille");
check("ban phase 2: tilt flips (survived phase 1), phase-2 specialist leads",
  A.nextOpponentBanPhase() === 2
  && camilleP2_37.priorPhase === 2
  && Math.abs(camilleP2_37.priorPhaseTilt - 3) < 0.01
  && Math.abs(camilleP2_37.priorBonus - 14.49) < 0.01
  && Math.abs(dariusP2_37.priorPhaseTilt + 2) < 0.01
  && Math.abs(dariusP2_37.priorBonus - 9.498) < 0.01
  && camilleP2_37.prob > dariusP2_37.prob * 2);
check("detail: no phase = v36 bonus exactly, tilt is auditable",
  (() => {
    const d0 = A.banPriorDetail("Darius");
    const d1 = A.banPriorDetail("Darius", undefined, undefined, 1);
    const d2 = A.banPriorDetail("Darius", undefined, undefined, 2);
    return d0.phase === null && d0.phaseTilt === 0
      && Math.abs(d0.bonus - d0.sideBonus) < 1e-9
      && Math.abs(d0.bonus - 11.498) < 0.01
      && Math.abs(d1.bonus - d1.sideBonus - 3) < 0.01
      && Math.abs(d2.bonus - d2.sideBonus + 2) < 0.01
      && Math.abs(d1.phaseBaseline - 0.6) < 1e-9
      && Math.abs(d1.phaseShare - 0.9333) < 0.001
      && A.BAN_PRIOR_PHASE_WEIGHT === 9
      && A.BAN_PRIOR_PHASE_SHRINK === 4
      && Math.abs(A.BAN_PRIOR_PHASE2_FACTOR - 2 / 3) < 1e-9;
  })());
A.state.games[0] = { ours: ["K'Sante", "Vi", "Ahri", "Ashe", null],
  opp: ["Rumble", "Sejuani", "Taliyah", "Kai'Sa", null],
  bans: ["Azir", "Jinx", "LeBlanc", "Lee Sin", "Sylas", "Varus",
    "Draven", "Fiora", "Gnar", "Renekton"],
  banSlots: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] };
check("no opponent ban left: no phase, no protect forecast (v85)",
  A.nextOpponentBanPhase() === null
  && A.opponentBanForecast(0).length === 0);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0;
const payload37 = A.buildExportPayload();
check("export v37 carries phase split, summary and model fields",
  payload37.version === 96
  && payload37.banPrior.byPhase.phase1.counts.Darius === 20
  && payload37.banPriorSummary.phaseBans.phase1 === 60
  && payload37.banPriorSummary.phaseBans.phase2 === 40
  && payload37.banPriorSummary.nextBanPhase === 1
  && payload37.model.banPrior.phaseWeight === 9
  && payload37.model.banPrior.phaseShrink === 4
  && Math.abs(payload37.model.banPrior.phase2Factor - 2 / 3) < 1e-9
  && payload37.opponentBanForecast
    .every(f => typeof f.priorPhaseTilt === "number")
  && A.buildReport().includes("EXP58 phase-aware since v37")
  && A.buildReport().includes("phase1 x60, phase2 x40"));
const impPlan37 = A.importPlan(JSON.stringify(payload37), "plan37.json");
check("plan round-trip preserves the phase split without warning",
  impPlan37.ok && A.banPrior.byPhase.phase2.counts.Camille === 20
  && !impPlan37.warnings.some(w => w.includes("newer than this build")));
const v36plan37 = JSON.parse(JSON.stringify(payload37));
v36plan37.version = 36; delete v36plan37.banPrior.byPhase;
const impV36on37 = A.importPlan(JSON.stringify(v36plan37), "plan36.json");
check("v36 plan imports phase-blind, identical bonus in both phases",
  impV36on37.ok && A.banPrior && !A.banPrior.byPhase
  && !impV36on37.warnings.some(w => w.includes("newer than this build"))
  && Math.abs(A.banPriorBonus("Darius", undefined, undefined, 1)
    - A.banPriorBonus("Darius", undefined, undefined, 2)) < 1e-9);
const future37 = JSON.parse(JSON.stringify(payload37));
future37.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future37), "plan41.json")
    .warnings.some(w => w.includes("build (96)")));
check("sanitizeBanPrior drops an inconsistent phase split, keeps pooled",
  (() => {
    const bad = A.sanitizeBanPrior({ matches: 4,
      counts: { Darius: 4 },
      byPhase: { phase1: { counts: { Darius: 4 } },
        phase2: { counts: { Darius: 4 } } } });
    const good = A.sanitizeBanPrior({ matches: 4,
      counts: { Darius: 3 },
      byPhase: { phase1: { counts: { Darius: 2 } },
        phase2: { counts: { Darius: 1 } } } });
    return bad && !bad.byPhase && bad.counts.Darius === 4
      && good && good.byPhase.phase1.counts.Darius === 2
      && good.byPhase.phase1.totalBans === 2;
  })());
els.resetDataBtn.handlers.click();
const badPhase37 = A.importCsv(
  "match_id,team,champion,role,result,action,phase\n"
  + "m1,opponent,Ahri,Mid,win,pick,early\n"
  + "m1,opponent,Darius,,win,ban,1\n"
  + "m1,opponent,Azir,,win,ban,1\n"
  + "m1,opponent,Jinx,,win,ban,1\n"
  + "m1,opponent,Sylas,,win,ban,1\n"
  + "m2,opponent,Vi,Jungle,win,pick,phase2\n",
  "badphase37.csv");
check("unknown phase and >3 phase-1 bans refused with reasons",
  badPhase37.skipped.some(x => x.reason.includes("unknown phase"))
  && badPhase37.skipped.some(x =>
    x.reason.includes("more than 3 phase-1 bans"))
  && badPhase37.pickPhaseRows === 1);
/* Simulator opponent bans price the phase they are actually in. */
els.resetDataBtn.handlers.click();
A.importCsv(hist37, "phasebans37.csv");
const simPhase37 = opts => {
  const c = { darius1: 0, darius2: 0, camille1: 0, camille2: 0 };
  for (let seed = 1; seed <= 30; seed++)
    A.runSeries(Object.assign({ seed: seed, draftAll: true }, opts))
      .games.forEach(g => g.bansDetail.forEach(b => {
        if (b.team !== "opp") return;
        if (b.name === "Darius") c[b.phase === 1 ? "darius1" : "darius2"]++;
        if (b.name === "Camille") c[b.phase === 1 ? "camille1" : "camille2"]++;
      }));
  return c;
};
const simOn37 = simPhase37({});
const simOff37 = simPhase37({ banPhasePrior: false });
check("simulator bans phase specialists in their phase (EXP58)",
  simOn37.darius1 > simOn37.darius2 * 2
  && simOn37.camille2 > simOn37.camille1 * 2
  && simOn37.darius1 + simOn37.camille2
    > simOff37.darius1 + simOff37.camille2);
check("v37 behaviour present in UI text",
  html.includes("phase-aware") && html.includes("EXP58")
  && html.includes("20/20 phase-1 ban"));
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0;



/* ---- v38 pick-phase opponent comfort (EXP59) ---- */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0;
/* Equalise Sylas/Viktor labels so only pick timing differs (probe). */
A.importCsv("champion,meta,early,mid,late,damage,tags\n"
  + "Sylas,80,70,80,80,AP,pick\nViktor,80,70,80,80,AP,pick\n",
  "eq38.csv");
let hist38 = "match_id,team,champion,role,result,action,phase\n";
for (let m = 1; m <= 20; m++) {
  hist38 += "a" + m + ",opponent,Sylas,Mid,"
    + (m <= 12 ? "win" : "loss") + ",pick,1\n";
  hist38 += "b" + m + ",opponent,Viktor,Mid,"
    + (m <= 12 ? "win" : "loss") + ",pick,2\n";
}
const imp38 = A.importCsv(hist38, "pickphase38.csv");
check("pick phase splits opponent comfort by pick phase (EXP59)",
  imp38.skipped.length === 0 && imp38.pickPhaseRows === 40
  && imp38.oppPickPhase1Rows === 20 && imp38.oppPickPhase2Rows === 20
  && A.comfortPhase.entries.Sylas.Mid.phase1 > 12
  && A.comfortPhase.entries.Sylas.Mid.phase2 === 0
  && A.comfortPhase.entries.Viktor.Mid.phase2 > 12
  && A.comfortPhase.entries.Viktor.Mid.phase1 === 0
  && imp38.notes.some(n => n.includes("EXP59 pick-phase timing tilt")));
const sylasP1_38 = A.opponentForecast(0).find(x => x.name === "Sylas");
const viktorP1_38 = A.opponentForecast(0).find(x => x.name === "Viktor");
check("pick phase 1: phase-1 signature priced up, phase-2 specialist down",
  A.nextOpponentPickPhase() === 1
  && sylasP1_38.pickPhase === 1
  && sylasP1_38.phaseTilt > 2.5 && viktorP1_38.phaseTilt < -2.5
  && sylasP1_38.prob > viktorP1_38.prob * 3
  && sylasP1_38.reason.includes("pick-phase timing")
  && sylasP1_38.reason.includes("EXP59"));
A.state.games[0] = { ours: ["K'Sante", "Vi", null, "Ashe", null],
  opp: ["Rumble", "Sejuani", null, "Kai'Sa", null],
  bans: ["Azir", "Jinx", "LeBlanc", "Lee Sin", "Akali", "Varus",
    "Draven", "Fiora", "Gnar", "Renekton"],
  banSlots: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] };
const sylasP2_38 = A.opponentForecast(0).find(x => x.name === "Sylas");
const viktorP2_38 = A.opponentForecast(0).find(x => x.name === "Viktor");
check("pick phase 2: tilt flips symmetric, phase-2 specialist leads",
  A.nextOpponentPickPhase() === 2
  && viktorP2_38.phaseTilt > 2.5 && sylasP2_38.phaseTilt < -2.5
  && Math.abs(viktorP2_38.phaseTilt + viktorP1_38.phaseTilt) < 0.01
  && viktorP2_38.prob > sylasP2_38.prob * 3);
check("detail: no phase = no tilt, constants auditable",
  (() => {
    const d0 = A.comfortPhaseDetail("Sylas", "Mid");
    const d1 = A.comfortPhaseDetail("Sylas", "Mid", 1);
    const d2 = A.comfortPhaseDetail("Sylas", "Mid", 2);
    return d0.phase === null && d0.tilt === 0
      && Math.abs(d1.tilt + d2.tilt) < 1e-9
      && d1.baseline > 0.45 && d1.baseline < 0.55
      && A.COMFORT_PHASE_WEIGHT === 8
      && A.COMFORT_PHASE_SHRINK === 4
      && A.COMFORT_PHASE2_FACTOR === 1;
  })());
check("phase-blind contexts unchanged: ban list and generic score",
  (() => {
    A.state.games[0] = A.emptyGame();
    const banS = A.banPriorities(75).find(x => x.name === "Sylas");
    const board = { ours: [null, null, null, null, null],
      opp: [null, null, null, null, null], bans: [] };
    const generic = A.opponentPickScore(A.champByName("Sylas"), board, {});
    const phased = A.opponentPickScore(A.champByName("Sylas"), board,
      { pickPhase: 1 });
    const off = A.opponentPickScore(A.champByName("Sylas"), board,
      { pickPhase: 1, pickPhaseTilt: false });
    return banS && Math.abs(phased - generic
        - A.comfortPhaseDetail("Sylas", "Mid", 1).tilt) < 1e-9
      && Math.abs(off - generic) < 1e-9;
  })());
const payload38 = A.buildExportPayload();
check("export v39 carries pick-phase split, summary and model fields",
  payload38.version === 96
  && payload38.comfortPhase.entries.Viktor.Mid.phase2 > 12
  && payload38.comfortPhaseSummary.nextPickPhase === 1
  && payload38.model.comfortPhase.weight === 8
  && payload38.model.comfortPhase.shrink === 4
  && payload38.model.comfortPhase.phase2Factor === 1
  && payload38.opponentForecast
    .every(f => typeof f.phaseTilt === "number")
  && A.buildReport().includes("Pick-phase opponent comfort (EXP59")
  && A.buildReport().includes("recorded effective picks phase1"));
const impPlan38 = A.importPlan(JSON.stringify(payload38), "plan38.json");
check("plan round-trip preserves the pick-phase split without warning",
  impPlan38.ok && A.comfortPhase.entries.Sylas.Mid.phase1 > 12
  && !impPlan38.warnings.some(w => w.includes("newer than this build")));
const v37plan38 = JSON.parse(JSON.stringify(payload38));
v37plan38.version = 37; delete v37plan38.comfortPhase;
const impV37on38 = A.importPlan(JSON.stringify(v37plan38), "plan37.json");
check("v37 plan imports phase-blind, identical forecast tilt zero",
  impV37on38.ok && !A.comfortPhase
  && !impV37on38.warnings.some(w => w.includes("newer than this build"))
  && A.opponentForecast(0).find(x => x.name === "Sylas").phaseTilt === 0);
const future38 = JSON.parse(JSON.stringify(payload38));
future38.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future38), "plan41.json")
    .warnings.some(w => w.includes("build (96)")));
check("sanitizeComfortPhase drops invented phase picks, keeps pooled",
  (() => {
    const pooled = { Sylas: [10, 5], Viktor: [10, 5] };
    const bad = A.sanitizeComfortPhase({ entries: {
      Sylas: { Mid: { phase1: 20, phase2: 0 } },
      Viktor: { Mid: { phase1: 2, phase2: 8 } } } }, pooled);
    return bad && !bad.entries.Sylas
      && bad.entries.Viktor.Mid.phase2 === 8
      && bad.totalPhase1 === 2 && bad.totalPhase2 === 8
      && A.sanitizeComfortPhase({ entries: {
        Sylas: { Mid: { phase1: 99, phase2: 0 } } } }, pooled) === null;
  })());
/* Re-import without phase clears the split (no stale timing read). */
A.importCsv(hist38, "pickphase38.csv");
const noPhase38 = A.importCsv(
  "match_id,team,champion,role,result\n"
  + "a1,opponent,Sylas,Mid,win\nb1,opponent,Viktor,Mid,win\n",
  "nophase38.csv");
check("match import without opponent pick phase clears the split",
  noPhase38.oppPickPhaseRows === 0 && !A.comfortPhase
  && noPhase38.notes.some(n => n.includes("phase-blind")));
/* Simulator opponent picks price the phase they are actually in. */
els.resetDataBtn.handlers.click();
A.importCsv("champion,meta,early,mid,late,damage,tags\n"
  + "Sylas,80,70,80,80,AP,pick\nViktor,80,70,80,80,AP,pick\n",
  "eq38.csv");
A.importCsv(hist38, "pickphase38.csv");
const simPhase38 = opts => {
  const c = { sylas1: 0, sylas2: 0, viktor1: 0, viktor2: 0 };
  for (let seed = 1; seed <= 30; seed++)
    A.runSeries(Object.assign({ seed: seed, draftAll: true }, opts))
      .games.forEach(g => g.pickOrder.forEach(pk => {
        if (pk.team !== "opp") return;
        if (pk.name === "Sylas") c[pk.phase === 1 ? "sylas1" : "sylas2"]++;
        if (pk.name === "Viktor") c[pk.phase === 1 ? "viktor1" : "viktor2"]++;
      }));
  return c;
};
const simOn38 = simPhase38({});
const simOff38 = simPhase38({ pickPhaseTilt: false });
check("simulator picks phase specialists in their phase (EXP59)",
  simOn38.sylas1 > simOn38.sylas2
  && simOn38.viktor2 > simOn38.viktor1
  && simOn38.sylas1 + simOn38.viktor2
    > simOff38.sylas1 + simOff38.viktor2);
check("v38 behaviour present in UI text",
  html.includes("pick-phase-aware since v38") && html.includes("EXP59")
  && html.includes("20/20 phase-2 comfort"));
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0;

/* ---- v39 our pick-phase starter comfort (EXP60) ---- */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0;
/* Equalise Ahri/Syndra labels so only our pick timing differs. */
A.importCsv("champion,meta,early,mid,late,damage,tags\n"
  + "Ahri,80,70,80,80,AP,pick\nSyndra,80,70,80,80,AP,pick\n",
  "eq39.csv");
let hist39 = "match_id,team,champion,role,player,result,action,phase\n";
for (let m = 1; m <= 20; m++) {
  hist39 += "a" + m + ",us,Ahri,Mid,MidA,"
    + (m <= 12 ? "win" : "loss") + ",pick,1\n";
  hist39 += "b" + m + ",us,Syndra,Mid,MidA,"
    + (m <= 12 ? "win" : "loss") + ",pick,2\n";
  hist39 += "a" + m + ",opponent,Vi,Jungle,oppJ,"
    + (m <= 10 ? "loss" : "win") + ",pick,1\n";
  hist39 += "b" + m + ",opponent,Vi,Jungle,oppJ,"
    + (m <= 10 ? "loss" : "win") + ",pick,1\n";
}
const imp39 = A.importCsv(hist39, "ourpickphase39.csv");
const ahriEntry39 = A.ourPoolPhase.entries
  .find(e => e.name === "Ahri" && e.role === "Mid");
const syndraEntry39 = A.ourPoolPhase.entries
  .find(e => e.name === "Syndra" && e.role === "Mid");
check("our pick phase splits starter pool by pick phase (EXP60)",
  imp39.skipped.length === 0 && imp39.ourPickPhaseRows === 40
  && imp39.ourPickPhase1Rows === 20 && imp39.ourPickPhase2Rows === 20
  && ahriEntry39.phase1 > 12 && ahriEntry39.phase2 === 0
  && syndraEntry39.phase2 > 12 && syndraEntry39.phase1 === 0
  && imp39.notes.some(n => n.includes("EXP60 pick-phase timing tilt")));
const score39 = (name, phase) => A.scoreChampion(A.champByName(name),
  { ours: A.state.games[0].ours, opp: A.state.games[0].opp,
    gameIdx: 0, comfort: A.comfort(), strategy: "balanced",
    ourWins: 0, oppWins: 0,
    ...(phase === undefined ? {} : { ourPickPhase: phase }) });
A.state.games[0] = A.emptyGame();
const ahriP1_39 = score39("Ahri"), syndraP1_39 = score39("Syndra");
const urgP1_39 = A.roleUrgency().find(u => u.role === "Mid");
check("pick phase 1: phase-1 signature priced up, phase-2 comfort down",
  A.nextOurPickPhase() === 1
  && ahriP1_39.ourPhase.tilt === 3 && syndraP1_39.ourPhase.tilt === -3
  && ahriP1_39.score === syndraP1_39.score + 6
  && ahriP1_39.parts.reduce((sum, p) => sum + p.value, 0)
    === ahriP1_39.score
  && ahriP1_39.parts.some(p => p.label.includes("Our pick-phase timing")
    && p.label.includes("EXP60") && p.value === 3)
  && urgP1_39.name === "Ahri" && urgP1_39.phaseTilt === 3
  && urgP1_39.pickPhase === 1);
A.state.games[0] = { ours: ["K'Sante", "Vi", null, "Ashe", null],
  opp: ["Rumble", "Sejuani", null, "Kai'Sa", null],
  bans: ["Azir", "Jinx", "LeBlanc", "Lee Sin", "Akali", "Varus",
    "Draven", "Fiora", "Gnar", "Renekton"],
  banSlots: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] };
const ahriP2_39 = score39("Ahri"), syndraP2_39 = score39("Syndra");
const urgP2_39 = A.roleUrgency().find(u => u.role === "Mid");
check("pick phase 2: tilt flips symmetric, phase-2 comfort leads urgency",
  A.nextOurPickPhase() === 2
  && syndraP2_39.ourPhase.tilt === 3 && ahriP2_39.ourPhase.tilt === -3
  && syndraP2_39.score === ahriP2_39.score + 6
  && urgP2_39.name === "Syndra" && urgP2_39.phaseTilt === 3
  && urgP2_39.pickPhase === 2);
check("detail: no phase = no tilt, constants auditable",
  (() => {
    const d0 = A.ourPoolPhaseDetail("Ahri", "Mid");
    const d1 = A.ourPoolPhaseDetail("Ahri", "Mid", 1);
    const d2 = A.ourPoolPhaseDetail("Ahri", "Mid", 2);
    return d0.phase === null && d0.tilt === 0 && d0.tiltRaw === 0
      && Math.abs(d1.tiltRaw + d2.tiltRaw) < 1e-9
      && d1.baseline > 0.45 && d1.baseline < 0.55
      && A.OUR_POOL_PHASE_WEIGHT === 8
      && A.OUR_POOL_PHASE_SHRINK === 4
      && A.OUR_POOL_PHASE2_FACTOR === 1;
  })());
check("phase-blind opt-out reproduces the v38 score exactly",
  (() => {
    A.state.games[0] = A.emptyGame();
    const off = score39("Ahri", null);
    const on = score39("Ahri", 1);
    return off.ourPhase === null && on.score - off.score === 3
      && !off.parts.some(p => p.label.includes("pick-phase timing"));
  })());
check("decision read: phase-2 comfort can wait in phase 1 (EXP60)",
  (() => {
    A.state.games[0] = { ours: ["K'Sante", "Vi", null, "Ashe",
        "Nautilus"],
      opp: ["Rumble", null, null, null, null], bans: [],
      banSlots: [] };
    const syn = A.recommendations().find(r => r.c.name === "Syndra");
    A.state.games[0] = A.emptyGame();
    return syn && syn.explanation.verdict
        === "Can wait \u2014 phase-2 comfort"
      && syn.explanation.action.includes("EXP60");
  })());
const payload39 = A.buildExportPayload();
check("export v39 carries our pick-phase split, summary and model",
  payload39.version === 96
  && payload39.ourPoolPhase.entries
    .some(e => e.name === "Syndra" && e.phase2 > 12)
  && payload39.ourPoolPhaseSummary.nextPickPhase === 1
  && payload39.model.ourPoolPhase.weight === 8
  && payload39.model.ourPoolPhase.shrink === 4
  && payload39.model.ourPoolPhase.phase2Factor === 1
  && payload39.recommendations
    .every(r => "ourPhase" in r)
  && payload39.roleUrgency
    .every(u => typeof u.phaseTilt === "number")
  && A.buildReport().includes("Pick-phase starter pool (EXP60")
  && A.buildReport().includes("recorded effective picks phase1"));
const impPlan39 = A.importPlan(JSON.stringify(payload39), "plan39.json");
check("plan round-trip preserves our pick-phase split without warning",
  impPlan39.ok && A.ourPoolPhase.entries
    .some(e => e.name === "Ahri" && e.phase1 > 12)
  && !impPlan39.warnings.some(w => w.includes("newer than this build")));
const v38plan39 = JSON.parse(JSON.stringify(payload39));
v38plan39.version = 38; delete v38plan39.ourPoolPhase;
const impV38on39 = A.importPlan(JSON.stringify(v38plan39), "plan38.json");
check("v38 plan imports phase-blind, identical scores both phases",
  impV38on39.ok && !A.ourPoolPhase
  && !impV38on39.warnings.some(w => w.includes("newer than this build"))
  && score39("Ahri", 1).score === score39("Syndra", 1).score);
const future39 = JSON.parse(JSON.stringify(payload39));
future39.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future39), "plan41.json")
    .warnings.some(w => w.includes("build (96)")));
check("sanitizeOurPoolPhase drops invented phase picks, keeps pooled",
  (() => {
    const pool = [{ role: "Mid", player: "MidA",
      picks: [["Ahri", A.derivedProficiency(10, 6)],
        ["Syndra", A.derivedProficiency(10, 6)]] }];
    const bad = A.sanitizeOurPoolPhase({ entries: [
      { player: "MidA", role: "Mid", name: "Ahri",
        phase1: 20, phase2: 0, pooled: [10, 6] },
      { player: "MidA", role: "Mid", name: "Syndra",
        phase1: 2, phase2: 8, pooled: [10, 6] }] }, pool);
    return bad && bad.entries.length === 1
      && bad.entries[0].name === "Syndra"
      && bad.totalPhase1 === 2 && bad.totalPhase2 === 8
      && A.sanitizeOurPoolPhase({ entries: [
        { player: "MidA", role: "Mid", name: "Ahri",
          phase1: 99, phase2: 0, pooled: [10, 6] }] }, pool) === null;
  })());
/* Re-import without our phase clears the split (no stale timing). */
A.importCsv(hist39, "ourpickphase39.csv");
const noPhase39 = A.importCsv(
  "match_id,team,champion,role,player,result\n"
  + "a1,us,Ahri,Mid,MidA,win\nb1,us,Syndra,Mid,MidA,win\n",
  "nophase39.csv");
check("match import without our pick phase clears the split",
  noPhase39.ourPickPhaseRows === 0 && !A.ourPoolPhase
  && noPhase39.notes.some(n => n.includes("phase-blind")));
/* Aggregate team=us rows carry no phase either. */
A.importCsv(hist39, "ourpickphase39.csv");
A.importCsv("champion,games,wins,team,player,role\n"
  + "Ahri,10,6,us,MidA,Mid\n", "agg39.csv");
check("aggregate starter import clears the pick-phase split",
  !A.ourPoolPhase);
/* Simulator our picks price the phase they are actually in. */
els.resetDataBtn.handlers.click();
A.importCsv("champion,meta,early,mid,late,damage,tags\n"
  + "Ahri,80,70,80,80,AP,pick\nSyndra,80,70,80,80,AP,pick\n",
  "eq39.csv");
A.importCsv(hist39, "ourpickphase39.csv");
const simPhase39 = opts => {
  const c = { ahri1: 0, ahri2: 0, syndra1: 0, syndra2: 0 };
  for (let seed = 1; seed <= 30; seed++)
    A.runSeries(Object.assign({ seed: seed, draftAll: true }, opts))
      .games.forEach(g => g.pickOrder.forEach(pk => {
        if (pk.team !== "ours") return;
        if (pk.name === "Ahri") c[pk.phase === 1 ? "ahri1" : "ahri2"]++;
        if (pk.name === "Syndra")
          c[pk.phase === 1 ? "syndra1" : "syndra2"]++;
      }));
  return c;
};
const simOn39 = simPhase39({});
const simOff39 = simPhase39({ ourPickPhaseTilt: false });
check("simulator takes our comfort in its phase (EXP60)",
  simOn39.ahri1 > simOn39.ahri2
  && simOn39.syndra2 > simOff39.syndra2
  && simOn39.ahri1 + simOn39.syndra2
    > simOff39.ahri1 + simOff39.syndra2);
check("v39 behaviour present in UI text",
  html.includes("our pick-phase timing") && html.includes("EXP60")
  && html.includes("20/20 phase-2 comfort scored identically"));
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0;


/* ---- v40 per-match objective curve + heatmap (EXP61) ---- */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0;
let hist40 = "match_id,team,side,champion,role,result,first_dragon,"
  + "obj_15,heat_top_early,heat_jungle_early,heat_mid_early,"
  + "heat_bot_early\n";
for (let m = 1; m <= 20; m++) {
  hist40 += "r" + m + ",opponent,red,Vi,Jungle,win,1,90,10,10,10,70\n";
  hist40 += "b" + m + ",opponent,blue,Vi,Jungle,loss,0,10,40,30,20,10\n";
}
const imp40 = A.importCsv(hist40, "objheat40.csv");
check("per-match obj/heat columns derive curve + heatmap (EXP61)",
  imp40.skipped.length === 0 && imp40.macroObjPoints === 1
  && imp40.macroHeatCells === 4
  && A.macroOverride.obj[2].games === 40
  && A.macroOverride.obj[2].sum === 2000
  && A.macroSide.obj[2].red.games === 20
  && A.macroSide.heat[0][3].red.sum === 1400
  && imp40.notes.some(n => n.includes("EXP61"))
  && A.macroProvenance().synthetic
    .some(t => t.includes("objective-by-minute curve (1/7"))
  && A.macroProvenance().synthetic
    .some(t => t.includes("lane-pressure heatmap (4/16")));
A.state.side = "blue"; // opponent red
const profRed40 = A.macroProfile();
A.state.side = "red"; // opponent blue
const profBlue40 = A.macroProfile();
check("objective curve + heatmap priced per opponent colour",
  profRed40.obj[2] === 80 && profBlue40.obj[2] === 20
  && profRed40.heat[0][3] > 55 && profBlue40.heat[0][3] < 20
  && Math.abs(profRed40.heat[0].reduce((a, v) => a + v, 0) - 100) < 0.3
  && Math.abs(profBlue40.heat[0].reduce((a, v) => a + v, 0) - 100) < 0.3
  && A.MACRO_SHARE_SHRINK_K === 2
  && A.macroObjSideDetail(2, "red").adjusted === 80
  && A.macroHeatSideDetail(0, 3, "red").same.games === 20);
check("unrecorded curve points / heat cells stay synthetic, labeled",
  profRed40.obj[0] === A.OPPONENTS[0].obj[0]
  && profRed40.heat[1][0] === A.OPPONENTS[0].heat[1][0]
  && A.macroOverride.heat[1][0] === null);
const payload40 = A.buildExportPayload();
check("export carries obj/heat split, summary and model",
  payload40.version === 96
  && payload40.macroSide.obj[2].red.sum === 1800
  && payload40.macroSideSummary.obj
    .some(r => r.minute === 15 && r.adjusted === 20)
  && payload40.macroSideSummary.heat.length === 4
  && payload40.model.macroSide.shareShrinkK === 2
  && payload40.model.macroSide.basis.includes("EXP61")
  && A.buildReport().includes("objective curve (EXP61")
  && A.buildReport().includes("obj_15 pooled 50% -> 20%"));
const impPlan40 = A.importPlan(JSON.stringify(payload40), "plan40.json");
check("plan round-trip preserves obj/heat split without warning",
  impPlan40.ok && A.macroProfile("red").obj[2] === 80
  && !impPlan40.warnings.some(w => w.includes("newer than this build")));
const v39plan40 = JSON.parse(JSON.stringify(payload40));
v39plan40.version = 39;
delete v39plan40.macroSide.obj; delete v39plan40.macroSide.heat;
const impV39on40 = A.importPlan(JSON.stringify(v39plan40), "plan39.json");
check("v39 plan imports pooled obj/heat, no colour contrast invented",
  impV39on40.ok && A.macroProfile("red").obj[2] === 50
  && A.macroProfile("blue").obj[2] === 50
  && !impV39on40.warnings.some(w => w.includes("newer than this build")));
const future40 = JSON.parse(JSON.stringify(payload40));
future40.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future40), "plan41.json")
    .warnings.some(w => w.includes("build (96)")));
check("sanitizeMacroSide drops invented obj/heat contrast, keeps pooled",
  (() => {
    const macro = { metrics: {}, gold15: null,
      obj: [null, null, { games: 40, sum: 2000 }, null, null, null, null],
      heat: [[null, null, null, 39.3],
        [null, null, null, null], [null, null, null, null],
        [null, null, null, null]] };
    const bad = A.sanitizeMacroSide({ metrics: {}, gold15: null,
      obj: [null, null, { blue: { games: 20, sum: 200 },
        red: { games: 20, sum: 1800 }, unknown: { games: 0, sum: 0 } },
        null, null, null, null],
      heat: [[null, null, null, { blue: { games: 20, sum: 200 },
        red: { games: 20, sum: 2000 }, unknown: { games: 0, sum: 0 } }],
        [null, null, null, null], [null, null, null, null],
        [null, null, null, null]] }, macro);
    return bad && bad.obj[2] !== null && bad.heat[0][3] === null;
  })());
/* Conflicting / invalid share cells excluded, fraction accepted. */
const impConflict40 = A.importCsv(
  "match_id,team,side,champion,role,result,obj_15\n"
  + "m1,opponent,red,Vi,Jungle,win,0.9\n"
  + "m1,opponent,red,Ahri,Mid,win,10\n"
  + "m2,opponent,red,Vi,Jungle,win,150\n"
  + "m3,opponent,red,Vi,Jungle,win,80\n", "conflict40.csv");
check("conflicting/invalid share cells excluded, rest derived",
  impConflict40.macroObjPoints === 1
  && A.macroOverride.obj[2].games === 1
  && A.macroOverride.obj[2].sum === 80
  && impConflict40.notes.some(n => n.includes("disagreed"))
  && impConflict40.notes.some(n => n.includes("invalid macro cell")));
/* Aggregate macro import clears the side split (no colour). */
A.importCsv(hist40, "objheat40.csv");
A.importCsv("metric,games,wins,value\nobj_15,20,16,\nheat_bot_early,,,34\n",
  "aggmacro40.csv");
check("aggregate macro import clears obj/heat side split",
  !A.macroSide && A.macroProfile().obj[2] === 69
  && A.macroProfile().heat[0][3] === 34
  && A.macroOverride.heat[1][0] === null);
check("v40 behaviour present in UI text",
  html.includes("EXP61") && html.includes("silently ignored those columns")
  && html.includes("heat_&lt;lane&gt;_&lt;phase&gt;"));

/* ---- v41 adjacent-minute objective-curve borrowing (EXP62) ---- */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.oppIdx = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0;
/* Probe: 2-match points at 100/0 beside 40-match points at 55.
   v40 read 75/54.8/25/54.8/75/54.8/25 (50-point zigzag). */
let hist41 = "match_id,team,side,champion,role,result,obj_5,obj_10,"
  + "obj_15,obj_20,obj_25,obj_30,obj_35\n";
for (let m = 1; m <= 40; m++) {
  const small = m <= 2;
  hist41 += "m" + m + ",opponent,red,Vi,Jungle,win,"
    + (small ? "100" : "") + ",55," + (small ? "0" : "") + ",55,"
    + (small ? "100" : "") + ",55," + (small ? "0" : "") + "\n";
}
const imp41 = A.importCsv(hist41, "zigzag41.csv");
const curve41 = A.macroProfile("red").obj;
check("adjacent-minute borrowing tames small-sample zigzag (EXP62)",
  imp41.macroObjPoints === 7
  && curve41.join() === "62.5,54.7,48,54.7,59.4,54.7,43.5"
  && A.macroObjCurve("red").map(d => d.rawAdjusted).join()
    === "75,54.8,25,54.8,75,54.8,25"
  && A.macroObjCurve("red").every(d => d.neighborEffectiveGames > 0)
  && A.MACRO_OBJ_SMOOTH_W1 === 0.15 && A.MACRO_OBJ_SMOOTH_W2 === 0.04
  && imp41.notes.some(n => n.includes("EXP62")));
/* A genuine decline stays a decline: cumulative share may fall,
   no non-decreasing shape is forced. */
let histDecline41 = "match_id,team,side,champion,role,result,obj_5,"
  + "obj_10,obj_15,obj_20,obj_25,obj_30,obj_35\n";
for (let m = 1; m <= 40; m++)
  histDecline41 += "d" + m + ",opponent,red,Vi,Jungle,win,"
    + "80,70,60,50,40,30,20\n";
A.importCsv(histDecline41, "decline41.csv");
const decline41 = A.macroProfile("red").obj;
check("genuine objective-share decline is preserved, not flattened",
  decline41.join() === "76.9,68.7,59.7,50,40.3,31.3,23.1"
  && decline41.every((v, i) => i === 0 || v < decline41[i - 1]));
/* Lone imported point priced exactly as v40, no borrowing. */
A.importCsv(hist40, "objheat41.csv");
check("lone objective point unchanged from v40 (no neighbours)",
  A.macroProfile("red").obj[2] === 80
  && A.macroProfile("blue").obj[2] === 20
  && A.macroObjSideDetail(2, "red").neighborEffectiveGames === 0
  && A.macroObjSideDetail(2, "red").rawAdjusted === 80);
/* Sparse columns borrow across the unrecorded point, which itself
   stays synthetic and labeled. */
let histSparse41 = "match_id,team,side,champion,role,result,obj_5,obj_15\n";
for (let m = 1; m <= 40; m++)
  histSparse41 += "s" + m + ",opponent,red,Vi,Jungle,win,"
    + (m <= 2 ? "100" : "") + ",55\n";
A.importCsv(histSparse41, "sparse41.csv");
check("sparse points borrow across gap, synthetic point untouched",
  A.macroProfile("red").obj[0] === 69.3
  && A.macroProfile("red").obj[2] === 54.8
  && A.macroProfile("red").obj[1] === A.OPPONENTS[0].obj[1]
  && A.macroObjCurve("red")[1] === null
  && A.macroProvenance().synthetic
    .some(t => t.includes("objective-by-minute curve (2/7")));
/* Pooled (no side recorded) points borrow the same way. */
A.importCsv(hist41.replace(/,red,/g, ",,"), "zigzag41noside.csv");
check("pooled objective curve borrows adjacent minutes too",
  !A.macroSide
  && A.macroProfile().obj.join() === "62.5,54.7,48,54.7,59.4,54.7,43.5");
/* Aggregate wins/rate points carry no percentage-point sum: they
   neither borrow nor lend (crafted plan, mixed entry kinds). */
A.importCsv(hist41, "zigzag41.csv");
const payload41 = A.buildExportPayload();
const mixed41 = JSON.parse(JSON.stringify(payload41));
mixed41.macroOverride.obj = [{ games: 2, sum: 200 },
  { games: 20, wins: 16 }, null, null, null, null, null];
mixed41.macroSide = null;
A.importPlan(JSON.stringify(mixed41), "mixed41.json");
check("aggregate wins point neither borrows nor lends",
  A.macroProfile().obj[0] === 75 && A.macroProfile().obj[1] === 69
  && A.macroObjCurve()[1] === null);
A.importCsv(hist41, "zigzag41.csv");
const payload41b = A.buildExportPayload();
check("export v43 carries smoothing weights, raw price and report",
  payload41b.version === 96
  && payload41b.model.macroSide.objSmoothW1 === 0.15
  && payload41b.model.macroSide.objSmoothW2 === 0.04
  && payload41b.model.macroSide.basis.includes("EXP62")
  && payload41b.macroSideSummary.objSmoothW1 === 0.15
  && payload41b.macroSideSummary.obj
    .some(r => r.minute === 15 && r.rawAdjusted === 25
      && r.adjusted === 48 && r.neighborEffectiveGames > 0)
  && A.buildReport().includes("EXP62 adjacent-minute")
  && A.buildReport().includes("independent v40 price 25%"));
const impPlan41 = A.importPlan(JSON.stringify(payload41b), "plan41.json");
check("plan round-trip preserves smoothed curve without warning",
  impPlan41.ok
  && A.macroProfile("red").obj.join() === "62.5,54.7,48,54.7,59.4,54.7,43.5"
  && !impPlan41.warnings.some(w => w.includes("newer than this build")));
const v40plan41 = JSON.parse(JSON.stringify(payload41b));
v40plan41.version = 40;
check("v40 plan imports without newer-version warning",
  A.importPlan(JSON.stringify(v40plan41), "plan40.json").ok
  && A.macroProfile("red").obj[2] === 48);
const future41 = JSON.parse(JSON.stringify(payload41b));
future41.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future41), "plan42.json")
    .warnings.some(w => w.includes("build (96)")));
check("v41 behaviour present in UI text",
  html.includes("EXP62")
  && html.includes("no monotone shape is forced")
  && html.includes("neighbouring minutes lend each other strength"));


/* ---- v42 objective-curve recorded-match coverage (EXP63) ---- */
/* Probe: obj_30 recorded in all 40 matches, obj_35 only in the
   8 long games. v41 priced obj_35 at 53.7% (raw 46%) with no
   coverage shown anywhere; the estimator is unchanged (EXP63
   corrections lost at production weights), coverage is explicit. */
let hist42 = "match_id,team,side,champion,role,result,obj_25,obj_30,obj_35\n";
for (let m = 0; m < 40; m++) {
  const long = m >= 32;
  hist42 += "c" + m + ",opponent,red,Ahri,Mid," + (long ? "loss" : "win")
    + "," + (long ? 42 : 68) + "," + (long ? 40 : 70) + ","
    + (long ? "45" : "") + "\n";
}
const imp42 = A.importCsv(hist42, "coverage42.csv");
const cov42 = A.macroObjCoverage("red");
const cov35 = cov42.find(r => r.minute === 35);
check("late-point coverage surfaced, estimator unchanged (EXP63)",
  imp42.notes.some(n => n.includes("curve coverage (EXP63)")
    && n.includes("obj_35 recorded in 8/40"))
  && cov35.recordedGames === 8 && cov35.widestGames === 40
  && cov35.coveragePct === 20 && cov35.lowCoverage === true
  && cov35.adjusted === 53.7 && cov35.rawAdjusted === 46
  && cov35.uncertaintyPts === 7
  && A.macroProfile("red").obj[6] === 53.7
  && A.MACRO_OBJ_COVERAGE_FLAG === 0.5
  && A.MACRO_OBJ_SD_ASSUMED === 15);
A.render();
check("chart caption + hollow low-coverage marker",
  els.macroCurveNote.textContent.includes("obj_35 n=8 (20% of widest point 40)")
  && els.macroCurveNote.textContent.includes("conditional")
  && els.macroCurveNote.textContent.includes("hollow markers")
  && els.macroChart.innerHTML.includes('r="4" fill="none" stroke="#ef4444"')
  && els.macroChart.innerHTML.includes("recorded 8 matches, 20% of widest point"));
const payload42 = A.buildExportPayload();
check("export v43 carries coverage rows and report line",
  payload42.version === 96
  && payload42.macroObjCoverage.some(r => r.minute === 35
    && r.coveragePct === 20 && r.lowCoverage)
  && payload42.model.macroSide.objCoverageFlag === 0.5
  && payload42.model.macroSide.basis.includes("EXP63")
  && A.buildReport().includes("Objective curve coverage (EXP63")
  && A.buildReport().includes("obj_35 recorded 8 matches (20% of widest point 40) [low coverage]"));
check("plan round-trip preserves coverage without warning",
  A.importPlan(JSON.stringify(payload42), "plan42.json").ok
  && A.macroObjCoverage("red").find(r => r.minute === 35).coveragePct === 20);
const v41plan42 = JSON.parse(JSON.stringify(payload42));
v41plan42.version = 41;
delete v41plan42.macroObjCoverage;
check("v41 plan imports, coverage derived from pooled games",
  A.importPlan(JSON.stringify(v41plan42), "plan41.json").ok
  && A.macroObjCoverage("red").find(r => r.minute === 35).recordedGames === 8);
const future42 = JSON.parse(JSON.stringify(payload42));
future42.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future42), "plan43.json")
    .warnings.some(w => w.includes("build (96)")));
/* Aggregate macro points carry coverage too; rate-only n unknown. */
const impAgg42 = A.importCsv(
  "metric,games,wins,value\nobj_30,40,26,\nobj_35,8,4,\nobj_25,,,55\n",
  "agg42.csv");
const covAgg42 = A.macroObjCoverage();
check("aggregate curve coverage + rate-only n unknown",
  impAgg42.notes.some(n => n.includes("curve coverage (EXP63)")
    && n.includes("obj_35 recorded in 8/40"))
  && covAgg42.find(r => r.minute === 35).lowCoverage === true
  && covAgg42.find(r => r.minute === 25).recordedGames === null
  && covAgg42.find(r => r.minute === 25).coveragePct === null);
/* Full coverage: no low flag, no hollow marker. */
A.importCsv(histDecline41, "decline42.csv");
A.render();
check("full-coverage curve has no low-coverage flag",
  A.macroObjCoverage("red").every(r => r.coveragePct === 100
    && !r.lowCoverage)
  && !els.macroChart.innerHTML.includes('r="4" fill="none" stroke="#ef4444"'));
/* Synthetic curve: caption says so, no invented coverage. */
els.resetDataBtn.handlers.click();
A.render();
check("synthetic curve labeled, no coverage invented",
  A.macroObjCoverage().length === 0
  && els.macroCurveNote.textContent.includes("synthetic demo profile"));
check("v42 behaviour present in UI text",
  html.includes("EXP63")
  && html.includes("hollow markers")
  && html.includes("macroCurveNote"));

els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.scoreUs = 0; A.state.scoreThem = 0;

/* ---- v43 head-to-head lane history (EXP64) ---- */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
let hist43 = "match_id,team,champion,role,result\n";
for (let i = 0; i < 20; i++) { const w = i < 18;
  hist43 += "a" + i + ",us,Ahri,Mid," + (w ? "win" : "loss") + "\n"
    + "a" + i + ",opponent,Syndra,Mid," + (w ? "loss" : "win") + "\n"; }
for (let i = 0; i < 20; i++) { const w = i < 2;
  hist43 += "o" + i + ",us,Orianna,Mid," + (w ? "win" : "loss") + "\n"
    + "o" + i + ",opponent,Syndra,Mid," + (w ? "loss" : "win") + "\n"; }
const imp43 = A.importCsv(hist43, "lane43.csv");
const ahri43 = A.laneHistoryDetail("Ahri", "Syndra", "Mid");
const ori43 = A.laneHistoryDetail("Orianna", "Syndra", "Mid");
check("match import derives head-to-head pairs with baseline residual",
  imp43.lanePairs === 2 && imp43.lanePairMatches === 40
  && imp43.notes.some(n => n.includes("head-to-head lane history (EXP64)"))
  && ahri43.rawWins === 18 && ahri43.rawGames === 20
  && ahri43.bonusInt === 3 && ori43.bonusInt === -4
  && ahri43.baseline > 0.40 && ahri43.baseline < 0.44);
const ctx43 = { ours: [null, null, null, null, null],
  opp: [null, null, "Syndra", null, null], comfort: {},
  gameIdx: 0, ourWins: 0, oppWins: 0 };
const scoreAhri43 = A.scoreChampion(A.champByName("Ahri"), ctx43);
const scoreOri43 = A.scoreChampion(A.champByName("Orianna"), ctx43);
check("recommendation parts carry the head-to-head term and sum exactly",
  scoreAhri43.parts.some(x => x.label.includes("Head-to-head history vs Syndra")
    && x.label.includes("18-2") && x.value === 3)
  && scoreOri43.parts.some(x => x.label.includes("2-18") && x.value === -4)
  && scoreAhri43.parts.reduce((a, x) => a + x.value, 0) === scoreAhri43.score
  && scoreAhri43.laneHistory.rawWins === 18);
check("ctx.laneHistory=false reproduces the v42 scores",
  A.scoreChampion(A.champByName("Ahri"),
    Object.assign({}, ctx43, { laneHistory: false })).score
    === scoreAhri43.score - 3
  && A.scoreChampion(A.champByName("Orianna"),
    Object.assign({}, ctx43, { laneHistory: false })).score
    === scoreOri43.score + 4);
const g43 = { ours: [null, null, "Ahri", null, null],
  opp: [null, null, null, null, null], bans: [] };
const oppScore43 = A.opponentPickScore(A.champByName("Syndra"), g43,
  { comfort: {} });
const oppScore43Off = A.opponentPickScore(A.champByName("Syndra"), g43,
  { comfort: {}, laneHistory: false });
check("opponent pick score mirrors the pair history",
  Math.abs((oppScore43Off - oppScore43) - ahri43.bonus) < 1e-9
  && oppScore43 < oppScore43Off);
const lane43 = A.laneMatchups([null, null, "Ahri", null, null],
  [null, null, "Syndra", null, null]).find(m => m.lane === "Mid");
check("lane priority carries the history read",
  lane43.history && lane43.history.rawWins === 18
  && Math.abs(lane43.score - Math.round((0.45 * lane43.earlyDiff
    + 0.35 * lane43.metaDiff + 0.18 * lane43.comfortDiff
    + lane43.history.bonus) * 10) / 10) < 0.051);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.games[0].ours[2] = "Ahri";
A.state.games[0].opp[2] = "Syndra";
A.render();
check("lane table and report show the head-to-head record",
  els.laneMatchups.innerHTML.includes("head-to-head 18-2")
  && A.buildReport().includes("Head-to-head lane history (EXP64")
  && A.buildReport().includes("Ahri vs Syndra (Mid) 18-2"));
const payload43 = A.buildExportPayload();
check("export v43 carries lane history, model constants and report",
  payload43.version === 96
  && payload43.laneHistory.entries.length === 2
  && payload43.laneHistorySummary.pairs === 2
  && payload43.model.laneHistory.shrink === 12
  && payload43.model.laneHistory.cap === 4
  && payload43.model.laneHistory.basis.includes("EXP64"));
check("plan round-trip preserves lane history without warning",
  A.importPlan(JSON.stringify(payload43), "plan43.json").ok
  && A.laneHistoryDetail("Ahri", "Syndra", "Mid").bonusInt === 3);
const v42plan43 = JSON.parse(JSON.stringify(payload43));
v42plan43.version = 42; delete v42plan43.laneHistory;
check("v42 plan imports, lane history cleared not stale",
  A.importPlan(JSON.stringify(v42plan43), "plan42.json").ok
  && A.laneHistory === null);
const future43 = JSON.parse(JSON.stringify(payload43));
future43.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future43), "plan44.json")
    .warnings.some(w => w.includes("build (96)")));
A.importCsv(hist43, "lane43b.csv");
A.undo();
check("Undo after lane-history import restores the prior pairs",
  A.laneHistory && A.laneHistoryDetail("Ahri", "Syndra", "Mid").bonusInt === 3);
const conflict43 = A.importCsv(
  "match_id,team,champion,role,result\n"
  + "m1,us,Ahri,Mid,win\nm1,opponent,Syndra,Mid,win\n"
  + "m2,us,Ahri,Mid,win\nm2,opponent,Syndra,Mid,loss\n"
  + "m3,us,Orianna,Mid,loss\nm3,opponent,Syndra,Mid,win\n",
  "conflict43.csv");
check("agreeing team results excluded from pairs and baseline",
  conflict43.laneConflicts === 1 && conflict43.lanePairMatches === 2
  && A.laneHistoryDetail("Ahri", "Syndra", "Mid").rawGames === 1
  && conflict43.notes.some(n => n.includes("results agreed")));
const amb43 = A.importCsv(
  "match_id,team,champion,role,result\n"
  + "m1,us,Ahri,Mid,win\nm1,us,Orianna,Mid,win\n"
  + "m1,opponent,Syndra,Mid,loss\n", "amb43.csv");
check("two picks in one slot: pairing skipped, stated, history cleared",
  amb43.laneAmbiguous === 1 && A.laneHistory === null
  && amb43.notes.some(n => n.includes("no head-to-head lane pairs")));
A.importCsv(hist43, "lane43c.csv");
const banOnly43 = A.importCsv(
  "match_id,team,champion,result,action\n"
  + "b1,opponent,Nautilus,win,ban\nb2,opponent,Azir,loss,ban\n",
  "banonly43.csv");
check("ban-only import keeps lane history",
  banOnly43.ok === 2 && A.laneHistory
  && A.laneHistoryDetail("Ahri", "Syndra", "Mid").bonusInt === 3);
const agg43 = A.importCsv("champion,games,wins,team,role\nSyndra,20,10,opponent,Mid\n",
  "agg43.csv");
check("aggregate comfort import clears lane history, stated",
  A.laneHistory === null
  && agg43.notes.some(n => n.includes("lane history cleared")));
check("sanitizeLaneHistory clamps, merges, drops unknown/same-champ",
  (() => { const v = A.sanitizeLaneHistory({ baseline: 2, matches: 5,
      entries: [
        { role: "Mid", ours: "Ahri", theirs: "Syndra", games: 10, wins: 99, rawGames: 10, rawWins: 99 },
        { role: "Mid", ours: "Ahri", theirs: "Syndra", games: 5, wins: 1, rawGames: 5, rawWins: 1 },
        { role: "Mid", ours: "Ahri", theirs: "Ahri", games: 5, wins: 5 },
        { role: "Mid", ours: "Nope", theirs: "Syndra", games: 5, wins: 5 },
        { role: "Coach", ours: "Ahri", theirs: "Syndra", games: 5, wins: 5 }] });
    return v && v.baseline === 0.95 && v.entries.length === 1
      && v.entries[0].games === 15 && v.entries[0].wins === 11
      && v.entries[0].rawWins === 11; })()
  && A.sanitizeLaneHistory(null) === null
  && A.sanitizeLaneHistory({ entries: [] }) === null);
check("v43 behaviour present in UI text",
  html.includes("EXP64")
  && html.includes("head-to-head lane history"));
els.resetDataBtn.handlers.click();
check("restore synthetic data clears lane history", !A.laneHistory);


/* ---- v44 ban value net of head-to-head answers (EXP65) ---- */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
let hist44 = "match_id,team,champion,role,result\n";
const pair44 = (tag, ours, theirs, wins) => {
  for (let i = 0; i < 20; i++) { const w = i < wins;
    hist44 += tag + i + ",us," + ours + ",Mid," + (w ? "win" : "loss") + "\n"
      + tag + i + ",opponent," + theirs + ",Mid," + (w ? "loss" : "win") + "\n"; } };
pair44("a", "Ahri", "Syndra", 18);
pair44("b", "Ahri", "Azir", 2);
pair44("c", "Orianna", "Syndra", 2);
pair44("d", "Orianna", "Azir", 18);
A.importCsv(hist44, "ban44.csv");
const board44 = () => {
  A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
    A.emptyGame(), A.emptyGame()];
  A.state.game = 0; A.state.sides = ["blue", "red", "blue", "red", "blue"];
  A.state.scoreUs = 2; A.state.scoreThem = 2; };
board44();
const syn44 = A.banPriorities(14).find(r => r.name === "Syndra");
check("ban discounted when a proven head-to-head answer is available",
  syn44 && syn44.h2h && syn44.h2h.answer === "Ahri"
  && syn44.h2h.basis === "best-available-answer"
  && syn44.h2h.adjustment <= -0.5
  && syn44.reason.includes("we answer it with Ahri")
  && syn44.reason.includes("EXP65"));
A.state.games[0].bans = ["Ahri"]; A.state.games[0].banSlots = [0];
const syn44b = A.banPriorities(14).find(r => r.name === "Syndra");
check("answer banned: no mitigation, stated, ban value stands higher",
  syn44b.h2h.adjustment === 0
  && syn44b.h2h.bestUnavailable
  && syn44b.h2h.bestUnavailable.answer === "Ahri"
  && syn44b.reason.includes("is unavailable")
  && syn44b.threatScore > syn44.threatScore);
board44(); A.state.games[1].ours[2] = "Ahri";
const syn44c = A.banPriorities(14).find(r => r.name === "Syndra");
check("answer planned in another game mitigates nothing (Fearless)",
  syn44c.h2h.adjustment === 0
  && syn44c.reason.includes("is unavailable"));
board44(); A.state.games[0].ours[2] = "Orianna";
const syn44d = A.banPriorities(14).find(r => r.name === "Syndra");
check("shown slot losing the pairing raises ban value (signed)",
  syn44d.h2h.basis === "shown-answer" && syn44d.h2h.adjustment > 0
  && syn44d.reason.includes("ban premium"));
board44(); A.state.games[0].ours[2] = "Ahri";
const syn44e = A.banPriorities(14).find(r => r.name === "Syndra");
check("shown winning answer discounts more than the open-slot option",
  syn44e.h2h.basis === "shown-answer"
  && syn44e.h2h.adjustment < syn44.h2h.adjustment);
board44();
const ahri44 = A.opponentBanForecast(0).find(r => r.name === "Ahri");
check("protect list mirrors: their proven answer discounts the ban",
  ahri44 && ahri44.h2h && ahri44.h2h.answer === "Azir"
  && ahri44.h2h.adjustment < 0
  && ahri44.reason.includes("they answer it with Azir"));
A.state.games[0].bans = ["Azir"]; A.state.games[0].banSlots = [0];
const ahri44b = A.opponentBanForecast(0).find(r => r.name === "Ahri");
check("their answer banned: protect threat rises, no mitigation",
  ahri44b.h2h.adjustment === 0
  && ahri44b.threatScore > ahri44.threatScore
  && ahri44b.reason.includes("is unavailable"));
board44();
const det44 = A.opponentBanScoreDetail(A.champByName("Ahri"),
  A.state.games[0], {});
const det44off = A.opponentBanScoreDetail(A.champByName("Ahri"),
  A.state.games[0], { laneHistory: false });
check("laneHistory:false reproduces the v43 opponent ban score",
  det44.h2h.adjustment < 0 && det44off.h2h === null
  && Math.abs((det44off.score - det44.score)
    + det44.h2h.adjustment) < 0.051);
let simDiff44 = 0, simOk44 = true;
for (let seed = 1; seed <= 10; seed++) {
  const on = A.runSeries({ seed: seed, draftAll: true });
  const off = A.runSeries({ seed: seed, draftAll: true, banH2h: false });
  on.games.forEach(g => {
    if (g.ours.filter(Boolean).length !== 5
      || g.opp.filter(Boolean).length !== 5 || g.bans.length !== 10)
      simOk44 = false; });
  if (JSON.stringify(on.games.map(g => g.bans))
    !== JSON.stringify(off.games.map(g => g.bans))) simDiff44++;
}
check("simulator bans price head-to-head answers, drafts stay legal",
  simOk44 && simDiff44 >= 1);
board44(); A.render();
const payload44 = A.buildExportPayload();
check("export carries ban-answer weight, rows and report text (v44 term)",
  payload44.version === 96
  && payload44.model.laneHistory.banWeight === 1.5
  && payload44.model.laneHistory.basis.includes("EXP65")
  && payload44.banPriorities.some(r => r.h2h
    && r.h2h.basis === "best-available-answer")
  && A.buildReport().includes("EXP65")
  && els.banRecs.innerHTML.includes("EXP65"));
const v43plan44 = JSON.parse(JSON.stringify(payload44));
v43plan44.version = 43;
check("v43 plan imports, pair history preserved",
  A.importPlan(JSON.stringify(v43plan44), "plan43.json").ok
  && A.laneHistoryDetail("Ahri", "Syndra", "Mid").rawWins === 18);
const future44 = JSON.parse(JSON.stringify(payload44));
future44.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future44), "plan45.json")
    .warnings.some(w => w.includes("build (96)")));
check("v44 behaviour present in UI text",
  html.includes("EXP65") && html.includes("net of head-to-head answers"));
els.resetDataBtn.handlers.click();
board44();
check("no imported pairs: ban rows carry no head-to-head term",
  A.banPriorities(14).every(r => r.h2h === null)
  && A.opponentBanForecast(5).every(r => r.h2h === null));


/* ---- v45 answer-survival-weighted ban mitigation (EXP66) ---- */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
let hist45 = "match_id,team,champion,role,result\n";
const pair45 = (tag, ours, theirs, wins) => {
  for (let i = 0; i < 20; i++) { const w = i < wins;
    hist45 += tag + i + ",us," + ours + ",Mid," + (w ? "win" : "loss") + "\n"
      + tag + i + ",opponent," + theirs + ",Mid," + (w ? "loss" : "win") + "\n"; } };
pair45("a", "Ahri", "Syndra", 18);
pair45("b", "Ahri", "Azir", 18);
pair45("c", "Orianna", "Syndra", 2);
pair45("d", "Orianna", "Azir", 2);
A.importCsv(hist45, "ban45.csv");
const board45 = () => {
  A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
    A.emptyGame(), A.emptyGame()];
  A.state.game = 0; A.state.sides = ["blue", "red", "blue", "red", "blue"];
  A.state.scoreUs = 2; A.state.scoreThem = 2; };
board45();
const syn45 = A.banPriorities(75).find(r => r.name === "Syndra");
check("elite answer discount is survival-weighted, not full credit",
  syn45.h2h.answer === "Ahri" && syn45.h2h.rawAdjustment <= -1.5
  && syn45.h2h.adjustment > syn45.h2h.rawAdjustment + 0.5
  && syn45.h2h.answerBanShare >= 0.2
  && syn45.h2h.answerSurvival <= 0.5
  && syn45.h2h.exposureNow === 3 && syn45.h2h.exposureLater === 2
  && syn45.reason.includes("EXP66")
  && syn45.reason.includes("to survive until it can be drafted"));
const det45raw = A.banH2hDetail("Syndra", "Mid", "ours",
  { oursPicks: A.state.games[0].ours, oppPicks: A.state.games[0].opp,
    unavailable: new Set() });
check("no survival map reproduces v44 full-credit mitigation",
  det45raw.adjustment === det45raw.rawAdjustment
  && det45raw.answerSurvival === 1 && det45raw.answerBanShare === null);
const shares45 = A.answerBanRiskShares("ours", A.state.games[0],
  new Set(), {});
const prot45 = A.opponentBanForecast(0).find(r => r.name === "Ahri");
check("answer ban-risk shares sum to 1 and match the protect share",
  Math.abs(Object.values(shares45).reduce((a, b) => a + b, 0) - 1) < 1e-9
  && Math.abs(shares45.Ahri - prot45.prob / 100) < 0.02);
check("exposure counts opposing bans around the pick phase",
  JSON.stringify(A.answerBanExposure(A.state.games[0], 0, "ours"))
    === JSON.stringify({ now: 3, later: 2 })
  && JSON.stringify(A.answerBanExposure(
      { ours: ["Aatrox", null, null, null, null],
        opp: [null, null, "Syndra", null, null],
        bans: ["Vi", "Jinx", "Ashe", "Rumble", "Nautilus", "Taliyah"] },
      0, "ours")) === JSON.stringify({ now: 0, later: 2 }));
board45(); A.state.games[0].ours[2] = "Ahri";
const syn45shown = A.banPriorities(75).find(r => r.name === "Syndra");
check("shown answer keeps full discount (survival 1)",
  syn45shown.h2h.basis === "shown-answer"
  && syn45shown.h2h.answerSurvival === 1
  && syn45shown.h2h.adjustment < syn45.h2h.adjustment);
board45();
A.state.games[0].bans = ["Vi", "Jinx", "Ashe", "Rumble", "Nautilus", "Taliyah"];
A.state.games[0].banSlots = [0, 1, 2, 3, 4, 5];
A.state.games[0].ours = ["Aatrox", "Sejuani", null, "Ezreal", null];
A.state.games[0].opp = ["Renekton", null, null, "Kai'Sa", "Lulu"];
const syn45p2 = A.banPriorities(75).find(r => r.name === "Syndra");
check("ban phase 2 exposure is smaller, survival and discount rise",
  syn45p2.h2h.exposureNow === 2 && syn45p2.h2h.exposureLater === 0
  && syn45p2.h2h.answerSurvival > syn45.h2h.answerSurvival
  && syn45p2.h2h.adjustment < syn45.h2h.adjustment);
let simDiff45 = 0, simOk45 = true;
for (let seed = 1; seed <= 10; seed++) {
  const on = A.runSeries({ seed: seed, draftAll: true });
  const off = A.runSeries({ seed: seed, draftAll: true,
    answerSurvival: false });
  on.games.forEach(g => {
    if (g.ours.filter(Boolean).length !== 5
      || g.opp.filter(Boolean).length !== 5 || g.bans.length !== 10)
      simOk45 = false; });
  if (JSON.stringify(on.games.map(g => g.bans))
    !== JSON.stringify(off.games.map(g => g.bans))) simDiff45++;
}
check("simulator bans price answer survival, drafts stay legal",
  simOk45 && simDiff45 >= 1);
board45(); A.render();
const payload45 = A.buildExportPayload();
check("export v45 carries answer-survival model, rows and report text",
  payload45.version === 96
  && payload45.model.laneHistory.answerSurvival.mode
    === "expected-max-over-surviving-answers"
  && payload45.model.laneHistory.basis.includes("EXP66")
  && payload45.banPriorities.some(r => r.h2h
    && r.h2h.answerSurvival !== null && r.h2h.rawAdjustment !== undefined)
  && A.buildReport().includes("EXP66")
  && els.banRecs.innerHTML.includes("EXP66"));
const v44plan45 = JSON.parse(JSON.stringify(payload45));
v44plan45.version = 44;
check("v44 plan imports, pair history preserved",
  A.importPlan(JSON.stringify(v44plan45), "plan44.json").ok
  && A.laneHistoryDetail("Ahri", "Syndra", "Mid").rawWins === 18);
const future45 = JSON.parse(JSON.stringify(payload45));
future45.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future45), "plan46.json")
    .warnings.some(w => w.includes("build (96)")));
check("v45 behaviour present in UI text",
  html.includes("EXP66") && html.includes("survival-weighted"));
/* Fallback: second answer contributes when the best is likely banned */
let hist45b = "match_id,team,champion,role,result\n";
const pair45b = (tag, ours, theirs, wins) => {
  for (let i = 0; i < 20; i++) { const w = i < wins;
    hist45b += tag + i + ",us," + ours + ",Mid," + (w ? "win" : "loss") + "\n"
      + tag + i + ",opponent," + theirs + ",Mid," + (w ? "loss" : "win") + "\n"; } };
pair45b("a", "Ahri", "Syndra", 18);
pair45b("b", "Orianna", "Syndra", 14);
pair45b("c", "Ahri", "Azir", 2);
pair45b("d", "Orianna", "Azir", 6);
A.importCsv(hist45b, "ban45b.csv");
board45();
const det45fb = A.banH2hDetail("Syndra", "Mid", "ours",
  { oursPicks: A.state.games[0].ours, oppPicks: A.state.games[0].opp,
    unavailable: new Set(), answerSurvival: { Ahri: 0.9, Orianna: 0 },
    answerExposure: { now: 3, later: 0 } });
check("fallback answer lifts expected mitigation above best-only",
  det45fb.answer === "Ahri"
  && det45fb.mitigation
    > det45fb.rawMitigation * det45fb.answerSurvival + 0.05
  && det45fb.mitigation < det45fb.rawMitigation);
/* Protect mirror: their elite answer is our top ban target */
let hist45c = "match_id,team,champion,role,result\n";
const pair45c = (tag, ours, theirs, wins) => {
  for (let i = 0; i < 20; i++) { const w = i < wins;
    hist45c += tag + i + ",us," + ours + ",Mid," + (w ? "win" : "loss") + "\n"
      + tag + i + ",opponent," + theirs + ",Mid," + (w ? "loss" : "win") + "\n"; } };
pair45c("a", "Ahri", "Syndra", 18);
pair45c("b", "Ahri", "Azir", 2);
pair45c("c", "Orianna", "Syndra", 18);
pair45c("d", "Orianna", "Azir", 2);
A.importCsv(hist45c, "ban45c.csv");
board45();
const ahri45 = A.opponentBanForecast(0).find(r => r.name === "Ahri");
check("protect mirror: their answer likely banned by us, discount shrinks",
  ahri45.h2h.answer === "Azir" && ahri45.h2h.rawAdjustment <= -1
  && ahri45.h2h.adjustment > ahri45.h2h.rawAdjustment + 0.5
  && ahri45.h2h.answerSurvival < 0.5
  && ahri45.reason.includes("EXP66"));
els.resetDataBtn.handlers.click();
board45();
check("no imported pairs: no survival term anywhere",
  A.banPriorities(14).every(r => r.h2h === null)
  && A.opponentBanForecast(5).every(r => r.h2h === null));


/* ---- v46: exact-count remaining sequence on pre-filled boards (EXP67) ----
   v45 derived the step from pick/ban totals: 10 bans before any pick
   implied 14 bans, 1 pick with 0 bans erased phase-1 bans, 6 picks
   with 0 bans read "ban -5 of 4". Earliest team matching + complement
   keeps length and per-team counts exact; reachable boards unchanged. */
const board46 = (ourP, oppP, banSlots) => {
  const names = A.CHAMPS.map(c => c.name);
  const g = { ours: [null, null, null, null, null],
    opp: [null, null, null, null, null],
    bans: banSlots.map((_, i) => names[20 + i]), banSlots: banSlots.slice() };
  for (let i = 0; i < ourP; i++) g.ours[i] = names[i];
  for (let i = 0; i < oppP; i++) g.opp[i] = names[10 + i];
  return g;
};
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.side = "blue"; A.state.scoreUs = 0; A.state.scoreThem = 0;
let exact46 = true, nextOk46 = true;
for (let P = 0; P <= 9; P++) for (let B = 0; B <= 10; B++) {
  const g = board46(Math.min(5, P), P - Math.min(5, P),
    Array.from({ length: B }, (_, i) => i));
  const seq = A.draftSequence(g, 0), ph = A.draftPhase(g, 0);
  if (seq.length !== 20 - P - B
    || seq.filter(a => a.kind === "pick").length !== 10 - P
    || seq.filter(a => a.kind === "ban").length !== 10 - B) exact46 = false;
  if (!seq.length || ph.step !== 21 - seq.length
    || (ph.target === "ban") !== (seq[0].kind === "ban")
    || (ph.target !== "ban" && ph.target !== seq[0].team)) nextOk46 = false;
}
check("remaining length/pick/ban counts exact for all 110 (picks,bans) totals",
  exact46);
check("phase banner next action always matches sequence head", nextOk46);
const seqTeam46 = A.draftSequence(board46(5, 0, [1, 3, 5, 6, 8]), 0);
check("per-team remaining counts exact (5 our picks in, only their bans in)",
  seqTeam46.filter(a => a.kind === "pick" && a.team === "ours").length === 0
  && seqTeam46.filter(a => a.kind === "pick" && a.team === "opp").length === 5
  && seqTeam46.filter(a => a.kind === "ban" && a.team === "ours").length === 5
  && seqTeam46.filter(a => a.kind === "ban" && a.team === "opp").length === 0);
const gBans46 = board46(0, 0, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
const phBans46 = A.draftPhase(gBans46, 0);
check("10 bans before any pick: no phantom phase-2 bans remain",
  A.draftSequence(gBans46, 0).length === 10
  && A.draftSequence(gBans46, 0).every(a => a.kind === "pick")
  && phBans46.label === "Pick phase 1" && phBans46.step === 11
  && phBans46.detail.includes("10 picks, 0 bans left"));
const gPick46 = board46(1, 0, []);
const phPick46 = A.draftPhase(gPick46, 0);
check("1 pre-filled pick, 0 bans: phase-1 bans are not erased",
  A.draftSequence(gPick46, 0).length === 19
  && A.draftSequence(gPick46, 0)[0].kind === "ban"
  && phPick46.label === "Ban phase 1" && phPick46.step === 2
  && phPick46.detail.includes("9 picks, 10 bans left"));
const phSix46 = A.draftPhase(board46(3, 3, []), 0);
check("6 picks, 0 bans: ban phase 1 guidance, never 'ban -5 of 4'",
  phSix46.label === "Ban phase 1" && !phSix46.detail.includes("-5")
  && phSix46.detail.includes("4 picks, 10 bans left"));
let reach46 = true;
for (const side46 of ["blue", "red"]) {
  A.state.sides[0] = side46;
  const order46 = [["ban", A.DRAFT_ORDER.ban1, 1],
    ["pick", A.DRAFT_ORDER.pick1, 1], ["ban", A.DRAFT_ORDER.ban2, 2],
    ["pick", A.DRAFT_ORDER.pick2, 2]]
    .flatMap(([kind, colours, phase]) => colours.map(colour =>
      ({ kind: kind, phase: phase,
         team: colour === side46 ? "ours" : "opp" })));
  for (let step46 = 0; step46 < 20; step46++) {
    const done46 = order46.slice(0, step46);
    let banCount46 = 0;
    const slots46 = done46.filter(a => a.kind === "ban")
      .map(() => banCount46++);
    const g = board46(
      done46.filter(a => a.kind === "pick" && a.team === "ours").length,
      done46.filter(a => a.kind === "pick" && a.team === "opp").length,
      slots46);
    const seq = A.draftSequence(g, 0);
    if (JSON.stringify(seq.map(a => a.kind + a.team + a.phase))
      !== JSON.stringify(order46.slice(step46)
        .map(a => a.kind + a.team + a.phase))
      || A.draftPhase(g, 0).reachable !== true) reach46 = false;
  }
}
A.state.sides[0] = "blue"; A.state.side = "blue";
check("reachable prefixes reproduce canonical suffix, both sides (40 boards)",
  reach46);
A.state.games[0] = board46(1, 0, []);
const turn46 = A.turnContext(A.state.games[0], 0);
check("gone-risk window counts the unrecorded phase-1 bans (3 bans, 2 picks)",
  turn46.candidateExposure.bans === 3
  && turn46.candidateExposure.picks === 2);
check("answer-survival exposure sees phase-1 bans behind a pre-filled pick",
  JSON.stringify(A.answerBanExposure(A.state.games[0], 0, "ours"))
    === JSON.stringify({ now: 3, later: 2 }));
A.state.games[0] = board46(0, 0, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
check("ban-phase planner allocates nothing when all 10 bans are recorded",
  A.banPhasePlan().applicable === false);
A.state.games[0] = board46(1, 0, []);
A.render();
const payload46 = A.buildExportPayload();
check("export v52 carries exact-slot sequence model and EXP67-EXP71 text",
  payload46.version === 96
  && payload46.model.draftSequence.mode
    === "exact-ban-slot+pick-phase-tagged-matching-complement"
  && payload46.model.draftSequence.basis.includes("EXP67")
  && payload46.model.draftSequence.basis.includes("EXP68")
  && payload46.model.draftSequence.basis.includes("EXP69")
  && payload46.model.draftSequence.basis.includes("EXP71")
  && payload46.draftSequence.length === 19
  && html.includes("EXP67"));
const v45plan46 = JSON.parse(JSON.stringify(payload46));
v45plan46.version = 47;
check("v47 plan imports under v48",
  A.importPlan(JSON.stringify(v45plan46), "plan45.json").ok);
const future46 = JSON.parse(JSON.stringify(payload46));
future46.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future46), "plan48.json")
    .warnings.some(w => w.includes("build (96)")));
let simOk46 = true;
for (let seed = 1; seed <= 3; seed++) {
  const sim46 = A.runSeries({ seed: seed, draftAll: true });
  sim46.games.forEach(g => {
    if (g.ours.filter(Boolean).length !== 5
      || g.opp.filter(Boolean).length !== 5 || g.bans.length !== 10)
      simOk46 = false; });
}
check("simulator drafts stay legal after sequence reconstruction", simOk46);

/* ---- v47: simulator executes the reconstructed sequence (EXP68) ----
   v46 completed a conditional draft with its own phase loop: behind
   one pre-filled pick it finished pick phase 1 first, then made all
   10 bans at phase-2 scoring (six labelled P1 by slot), and behind 5
   pre-filled bans for one team it gave that team 3 more bans (8-2).
   Now completion executes draftSequence at the simulated colour. */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.side = "blue"; A.state.scoreUs = 0; A.state.scoreThem = 0;
const sub47 = (list, kind) => list.filter(a => a.kind === kind)
  .map(a => a.team + a.phase).join(",");
const init47 = { ours: [null, null, "Syndra", null, null],
  opp: [null, null, null, null, null], bans: [], banSlots: [] };
const seq47 = A.draftSequence(init47, 0, "blue");
const sim47 = A.runSeries({ seed: 5, draftAll: false, startGame: 0,
  initialGame: JSON.parse(JSON.stringify(init47)),
  sides: ["blue", "red", "blue", "red", "blue"] }).games[0];
check("1 pre-filled pick: simulated bans follow sequence, 6 phase-1 first",
  sim47.bansDetail.map(b => b.team + b.phase).join(",")
    === sub47(seq47, "ban")
  && sim47.bansDetail.slice(0, 6).every(b => b.phase === 1)
  && sim47.bansDetail.map(b => b.slot).join(",") === "0,1,2,3,4,5,6,7,8,9");
check("1 pre-filled pick: simulated picks follow sequence phases/teams",
  sim47.pickOrder.filter(pk => pk.phase > 0)
    .map(pk => pk.team + pk.phase).join(",") === sub47(seq47, "pick"));
const init47b = { ours: [null, null, "Syndra", null, null],
  opp: [null, null, null, null, null],
  bans: ["Vi", "Ashe", "Jax", "Senna", "Rakan"], banSlots: [0, 2, 4, 7, 9] };
const sim47b = A.runSeries({ seed: 5, draftAll: false, startGame: 0,
  initialGame: JSON.parse(JSON.stringify(init47b)),
  sides: ["blue", "red", "blue", "red", "blue"] }).games[0];
check("5 pre-filled our bans: opponent gets the other 5 (not 8-2)",
  sim47b.bansDetail.filter(b => b.team === "ours").length === 5
  && sim47b.bansDetail.filter(b => b.team === "opp").length === 5
  && sim47b.bansDetail.slice(5).every(b => b.team === "opp")
  && sim47b.bansDetail.slice(5).map(b => b.slot).join(",") === "1,3,5,6,8"
  && sim47b.bansDetail.slice(5).map(b => b.phase).join(",") === "1,1,1,2,2");
const init47c = { ours: ["Ahri", "Lee Sin", "Orianna", "Jinx", null],
  opp: [null, null, null, null, null],
  bans: ["Vi", "Ashe"], banSlots: [0, 1] };
const seq47c = A.draftSequence(init47c, 0, "blue");
const sim47c = A.runSeries({ seed: 5, draftAll: false, startGame: 0,
  initialGame: JSON.parse(JSON.stringify(init47c)),
  sides: ["blue", "red", "blue", "red", "blue"] }).games[0];
check("skewed 4-0 picks: opponent phase-1 picks stay phase 1",
  sim47c.pickOrder.filter(pk => pk.phase > 0)
    .map(pk => pk.team + pk.phase).join(",") === sub47(seq47c, "pick")
  && sim47c.bansDetail.slice(2).map(b => b.team + b.phase).join(",")
    === sub47(seq47c, "ban"));
check("draftSequence side override prices the simulated colour",
  A.draftSequence(init47, 0, "red")[0].team === "opp"
  && A.draftSequence(init47, 0)[0].team === "ours");
const sim47d = A.runSeries({ seed: 5, draftAll: false, startGame: 0,
  initialGame: JSON.parse(JSON.stringify(init47)),
  sides: ["red", "blue", "red", "blue", "red"] }).games[0];
check("simulated red game: opponent (blue) bans first, counts 5-5",
  sim47d.side === "red" && sim47d.bansDetail[0].team === "opp"
  && sim47d.bansDetail.filter(b => b.team === "ours").length === 5
  && sim47d.bansDetail.filter(b => b.team === "opp").length === 5);
let fresh47 = true;
for (const side47 of ["blue", "red"]) for (let seed = 1; seed <= 3; seed++) {
  const sim = A.runSeries({ seed: seed, draftAll: true,
    sides: [side47, side47, side47, side47, side47] });
  sim.games.forEach(g => {
    if (g.bansDetail.map(b => b.slot).join(",") !== "0,1,2,3,4,5,6,7,8,9"
      || g.bansDetail.map(b => b.phase).join(",") !== "1,1,1,1,1,1,2,2,2,2"
      || g.pickOrder.map(pk => pk.phase).join(",") !== "1,1,1,1,1,1,2,2,2,2"
      || g.bansDetail.filter(b => b.team === "ours").length !== 5)
      fresh47 = false; });
}
check("fresh games keep canonical ban slots/phases, both colours", fresh47);
const init47e = { ours: ["Ahri", null, null, null, null],
  opp: ["Vi", "Kai'Sa", null, null, null],
  bans: ["Jax", "Ashe", "Senna", "Rakan", "Camille", "Gnar"],
  banSlots: [0, 1, 2, 3, 4, 5] };
const seq47e = A.draftSequence(init47e, 0, "blue");
const sim47e = A.runSeries({ seed: 7, draftAll: false, startGame: 0,
  initialGame: JSON.parse(JSON.stringify(init47e)),
  sides: ["blue", "red", "blue", "red", "blue"] }).games[0];
check("reachable prefix completes as the canonical suffix",
  sim47e.bansDetail.slice(6).map(b => b.team + b.phase).join(",")
    === sub47(seq47e, "ban")
  && sim47e.pickOrder.filter(pk => pk.phase > 0)
    .map(pk => pk.team + pk.phase).join(",") === sub47(seq47e, "pick"));
const names47 = A.CHAMPS.map(c => c.name);
const init47f = { ours: names47.slice(0, 5), opp: names47.slice(5, 10),
  bans: names47.slice(10, 13), banSlots: [0, 1, 2] };
const sim47f = A.runSeries({ seed: 5, draftAll: false, startGame: 0,
  initialGame: JSON.parse(JSON.stringify(init47f)),
  sides: ["blue", "red", "blue", "red", "blue"] }).games[0];
check("10 picks, 3 recorded bans: fallback fills bans 5-5 by slot",
  sim47f.bans.length === 10
  && sim47f.bansDetail.filter(b => b.team === "ours").length === 5
  && sim47f.bansDetail.filter(b => b.team === "opp").length === 5
  && sim47f.banSlots.slice().sort((a, b) => a - b).join(",")
    === "0,1,2,3,4,5,6,7,8,9");
let stress47 = true, stressGames47 = 0;
const inits47 = [init47, init47b, init47c, init47e, init47f,
  { ours: [null, null, null, null, null],
    opp: ["Vi", "Kai'Sa", "Nautilus", "Ashe", null],
    bans: ["Jax", "Senna"], banSlots: [6, 8] },
  { ours: ["Ahri", "Lee Sin", "Orianna", null, null],
    opp: ["Vi", "Kai'Sa", "Nautilus", null, null],
    bans: [], banSlots: [] }];
for (let seed = 1; seed <= 10; seed++) inits47.forEach((init, ii) => {
  const sim = A.runSeries({ seed: seed * 17 + ii, draftAll: true,
    startGame: 0, initialGame: JSON.parse(JSON.stringify(init)),
    sides: seed % 2 ? ["blue", "red", "blue", "red", "blue"]
      : ["red", "red", "blue", "blue", "red"] });
  const locked47 = new Set();
  sim.games.forEach(g => { stressGames47++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 5 + 5 || g.bans.length !== 10
      || g.bansDetail.filter(b => b.team === "ours").length !== 5
      || g.bansDetail.filter(b => b.team === "opp").length !== 5
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked47.has(n))
      || g.banSlots.slice().sort((a, b) => a - b).join(",")
        !== "0,1,2,3,4,5,6,7,8,9") stress47 = false;
    picks.forEach(n => locked47.add(n)); });
});
check("conditional completion stress: 70 series, 5-5 bans, legal drafts",
  stress47 && stressGames47 === 350);
check("UI explains simulator sequence completion (EXP68)",
  html.includes("EXP68") && html.includes("8 bans"));

/* ---- v48: ban entry names its owner (EXP69) ----
   v47 had one ownerless Ban target claiming the smallest free slot:
   recording the opponent's first ban before ours credited it to blue,
   and out-of-order recording misattributed 39-50% of ban owners,
   poisoning the per-team counts behind the sequence/planner/history.
   Now Our ban / Opponent ban claim that team's earliest
   remaining-sequence slot; auto-target follows the sequence head. */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.side = "blue"; els.autoTarget.checked = false;
els.target.value = "ban-opp"; A.assign("Ahri");
check("opponent ban recorded first is theirs (slot 1, not blue slot 0)",
  A.state.games[0].banSlots[0] === 1
  && A.banOwners(A.state.games[0], "blue")[0].team === "opp");
els.target.value = "ban-ours"; A.assign("Syndra");
check("our ban recorded second is ours (slot 0)",
  A.state.games[0].banSlots[1] === 0
  && A.banOwners(A.state.games[0], "blue")[1].team === "ours");
els.autoTarget.checked = true;
els.target.value = "ban-opp"; A.assign("Orianna");
check("auto-target follows sequence head to the next ban owner",
  A.state.games[0].banSlots[2] === 3 && els.target.value === "ban-ours");
A.state.games[0] = A.emptyGame(); A.state.sides[0] = "red";
A.state.side = "red"; els.autoTarget.checked = false;
els.target.value = "ban-ours"; A.assign("Ahri");
els.target.value = "ban-opp"; A.assign("Syndra");
check("red side: our ban claims red slot 1, theirs blue slot 0",
  A.state.games[0].banSlots.join(",") === "1,0"
  && A.banOwners(A.state.games[0], "red").map(o => o.team).join(",")
    === "ours,opp");
A.state.sides[0] = "blue"; A.state.side = "blue";
A.state.games[0] = A.emptyGame();
["Ahri", "Syndra", "Orianna", "Vi", "Jax", "Gnar"].forEach((n, i) => {
  els.target.value = i % 2 ? "ban-opp" : "ban-ours"; A.assign(n); });
check("in-order ban entry claims canonical slots 0-5",
  A.state.games[0].banSlots.join(",") === "0,1,2,3,4,5");
A.state.games[0] = { ours: [null, null, null, null, null],
  opp: [null, null, null, null, null],
  bans: ["Vi", "Ashe", "Jax", "Senna", "Rakan"],
  banSlots: [0, 2, 4, 7, 9] };
els.target.value = "ban-ours"; A.assign("Ahri");
check("sixth ban for one team is refused, board unchanged",
  A.state.games[0].bans.length === 5
  && els.msg.textContent.includes("all 5 bans"));
els.target.value = "ban-opp"; A.assign("Ahri");
check("opponent ban still recordable behind 5 of ours (slot 1)",
  A.state.games[0].banSlots[5] === 1);
A.state.games[0] = A.emptyGame();
els.target.value = "ban"; A.assign("Ahri");
els.target.value = "ban"; A.assign("Syndra");
check("legacy ownerless ban target follows the sequence (slots 0,1)",
  A.state.games[0].banSlots.join(",") === "0,1");
check("pre-filled slot collision reclaims freed earlier team slot",
  A.nextBanSlot({ ours: [null, null, null, null, null],
    opp: [null, null, null, null, null],
    bans: ["Vi"], banSlots: [2] }, 0, "ours") === 0);
const names48 = A.CHAMPS.map(c => c.name);
A.state.games[0] = { ours: names48.slice(0, 5), opp: names48.slice(5, 10),
  bans: names48.slice(10, 13), banSlots: [0, 1, 2] };
els.target.value = "ban-opp"; A.assign(names48[13]);
check("10 picks, bans unrecorded: opponent ban claims red slot 3",
  A.state.games[0].banSlots[3] === 3);
check("UI offers named ban owners and explains EXP69",
  html.includes('value="ban-ours"') && html.includes('value="ban-opp"')
  && html.includes("EXP69") && html.includes("ownerless"));


/* ---- v49 side-corrected lane history (EXP70) ---- */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
const hist49 = (ourSide, ahriWins) => {
  let csv = "match_id,team,side,champion,role,result\n";
  const filler = [];
  for (let i = 0; i < 40; i++) filler.push(["b" + i, "blue", "red", i < 30]);
  for (let i = 0; i < 40; i++) filler.push(["c" + i, "red", "blue", i < 10]);
  for (let i = 0; i < 40; i++) for (const r of [filler[i], filler[40 + i]])
    csv += r[0] + ",us," + r[1] + ",Vi,Jungle," + (r[3] ? "win" : "loss")
      + "\n" + r[0] + ",opponent," + r[2] + ",Sejuani,Jungle,"
      + (r[3] ? "loss" : "win") + "\n";
  if (ourSide) {
    const oppSide = ourSide === "blue" ? "red" : "blue";
    for (let i = 0; i < 20; i++) { const w = i < ahriWins;
      csv += "a" + i + ",us," + ourSide + ",Ahri,Mid,"
        + (w ? "win" : "loss") + "\na" + i + ",opponent," + oppSide
        + ",Syndra,Mid," + (w ? "loss" : "win") + "\n"; }
  }
  return csv;
};
const imp49blue = A.importCsv(hist49("blue", 14), "lane49blue.csv");
const d49blue = A.laneHistoryDetail("Ahri", "Syndra", "Mid");
check("pair games and baseline split by our colour on import",
  imp49blue.laneSideMatches.blue === 60
  && imp49blue.laneSideMatches.red === 40
  && imp49blue.laneSideMatches.unknown === 0
  && d49blue.side.blue[0] > 15 && d49blue.side.red[0] === 0
  && d49blue.sideBaselines.blue > d49blue.sideBaselines.red
  && imp49blue.notes.some(n => n.includes("side-corrected (EXP70)")));
const pooled49 = Math.max(-4, Math.min(4,
  10 * (d49blue.wins - d49blue.looBaseline * d49blue.games)
    / (d49blue.games + 12)));
check("all-blue record discounted vs leave-pair-out pooled residual",
  d49blue.bonus < pooled49 - 0.2
  && Math.abs(d49blue.expectedWins
    - d49blue.sideBaselines.blue * d49blue.games) < 1e-9);
A.importCsv(hist49("red", 14), "lane49red.csv");
const d49red = A.laneHistoryDetail("Ahri", "Syndra", "Mid");
check("same 14-6 record all-red prices above all-blue (v48: identical)",
  d49red.rawWins === d49blue.rawWins
  && d49red.bonus > d49blue.bonus + 0.3
  && d49red.side.red[0] > 15 && d49red.side.blue[0] === 0);
A.importCsv(hist49("red", 18), "lane49red18.csv");
const d49red18 = A.laneHistoryDetail("Ahri", "Syndra", "Mid");
const ctx49 = { ours: [null, null, null, null, null],
  opp: [null, null, "Syndra", null, null], comfort: {},
  gameIdx: 0, ourWins: 0, oppWins: 0 };
const score49 = A.scoreChampion(A.champByName("Ahri"), ctx49);
check("recommendation label discloses side correction, parts sum",
  d49red18.bonusInt === 3
  && score49.parts.some(x => x.label.includes("side-corrected")
    && x.label.includes("EXP70") && x.value === 3)
  && score49.parts.reduce((a, x) => a + x.value, 0) === score49.score);
const g49 = { ours: [null, null, "Ahri", null, null],
  opp: [null, null, null, null, null], bans: [] };
check("opponent pick score mirrors the corrected bonus",
  Math.abs((A.opponentPickScore(A.champByName("Syndra"), g49,
      { comfort: {}, laneHistory: false })
    - A.opponentPickScore(A.champByName("Syndra"), g49,
      { comfort: {} })) - d49red18.bonus) < 1e-9);
const payload49 = A.buildExportPayload();
check("export v52 carries side split, baselines and EXP70 model",
  payload49.version === 96
  && payload49.model.laneHistory.sideShrink === 30
  && payload49.model.laneHistory.basis.includes("EXP70")
  && payload49.laneHistory.sideBaseline.blue[0] > 0
  && payload49.laneHistorySummary.sideBaselines.recordedGames > 0
  && A.buildReport().includes("side-corrected since v49 (EXP70")
  && A.buildReport().includes("side baselines)"));
check("plan round-trip preserves side split and corrected bonus",
  A.importPlan(JSON.stringify(payload49), "plan49.json").ok
  && Math.abs(A.laneHistoryDetail("Ahri", "Syndra", "Mid").bonus
    - d49red18.bonus) < 1e-9);
const v48plan49 = JSON.parse(JSON.stringify(payload49));
v48plan49.version = 48;
delete v48plan49.laneHistory.sideBaseline;
v48plan49.laneHistory.entries.forEach(e => delete e.side);
check("v48 plan imports and reproduces pooled v48 bonus exactly",
  A.importPlan(JSON.stringify(v48plan49), "plan48.json").ok
  && (() => { const d = A.laneHistoryDetail("Ahri", "Syndra", "Mid");
    return Math.abs(d.expectedWins - d.baseline * d.games) < 1e-9
      && Math.abs(d.side.unknown[0] - d.games) < 1e-9
      && Math.abs(d.bonus - Math.max(-4, Math.min(4,
        10 * (d.wins - d.baseline * d.games) / (d.games + 12)))) < 1e-9;
    })());
const future49 = JSON.parse(JSON.stringify(payload49));
future49.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future49), "plan52.json")
    .warnings.some(w => w.includes("build (96)")));
const noSide49 = A.importCsv(
  "match_id,team,champion,role,result\n"
  + "m1,us,Ahri,Mid,win\nm1,opponent,Syndra,Mid,loss\n"
  + "m2,us,Ahri,Mid,loss\nm2,opponent,Syndra,Mid,win\n",
  "noside49.csv");
check("no side recorded: pooled baseline, stated in preview",
  noSide49.laneSideMatches.unknown === 2
  && (() => { const d = A.laneHistoryDetail("Ahri", "Syndra", "Mid");
    return d.loo === true
      && Math.abs(d.expectedWins - d.looBaseline * d.games) < 1e-9; })()
  && noSide49.notes.some(n => n.includes("pooled baseline (add a side")));
const conflictSide49 = A.importCsv(
  "match_id,team,side,champion,role,result\n"
  + "m1,us,blue,Ahri,Mid,win\nm1,opponent,blue,Syndra,Mid,loss\n"
  + "m2,us,red,Ahri,Mid,win\nm2,opponent,blue,Syndra,Mid,loss\n",
  "conflictside49.csv");
check("conflicting side rows counted unrecorded, not guessed",
  conflictSide49.laneSideConflicts === 1
  && conflictSide49.laneSideMatches.unknown === 1
  && conflictSide49.laneSideMatches.red === 1);
check("sanitizeLaneSide scales over-claimed splits to entry totals",
  (() => { const v = A.sanitizeLaneSide(
      { blue: [100, 100], red: [100, 0] }, 10, 5);
    const tg = v.blue[0] + v.red[0] + v.unknown[0];
    const tw = v.blue[1] + v.red[1] + v.unknown[1];
    return Math.abs(tg - 10) < 1e-9 && tw <= 5 + 1e-9
      && v.blue[0] === 5 && v.unknown[0] === 0; })()
  && A.sanitizeLaneSide(null, 10, 5).unknown.join() === "10,5"
  && A.LANE_HIST_SIDE_SHRINK === 30);
check("v49 behaviour present in UI text",
  html.includes("EXP70") && html.includes("side-corrected"));
els.resetDataBtn.handlers.click();
check("restore synthetic data clears side-corrected history",
  !A.laneHistory);

/* ---- v50: exact ban-slot steps in reconstruction (EXP71) ----
   v49 matched recorded bans to the earliest canonical step of their
   team, discarding the phase their slot displays: one pre-filled
   slot-9 (our phase-2) ban left both our phase-2 bans in the
   remaining sequence, and the conditional simulator banned 2 P1 /
   3 P2 for us. Now a recorded ban occupies its exact slot step. */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.side = "blue"; A.state.scoreUs = 0; A.state.scoreThem = 0;
const g50a = { ours: [null, null, null, null, null],
  opp: [null, null, null, null, null], bans: ["Ahri"], banSlots: [9] };
const seq50a = A.draftSequence(g50a, 0, "blue");
check("pre-filled phase-2 ban (slot 9) leaves one our phase-2 ban",
  seq50a.filter(a => a.kind === "ban" && a.team === "ours"
    && a.phase === 2).length === 1
  && seq50a.filter(a => a.kind === "ban").map(a => a.step).join(",")
    === "1,2,3,4,5,6,13,14,15"
  && A.banOwners(g50a, "blue")[0].phase === 2);
const g50b = { ours: [null, null, null, null, null],
  opp: [null, null, null, null, null], bans: ["Ahri"], banSlots: [5] };
check("slot-5 ban: remaining bans alternate, no double our ban",
  A.draftSequence(g50b, 0, "blue").slice(0, 6)
    .map(a => a.kind + a.team + a.phase).join(",")
    === "banours1,banopp1,banours1,banopp1,banours1,pickours1");
check("all 1024 ban-slot subsets: phase counts canonical, exact length",
  (() => { for (let mask = 0; mask < 1024; mask++) {
      const slots = [];
      for (let sl = 0; sl < 10; sl++) if (mask >> sl & 1) slots.push(sl);
      const g = { ours: [null, null, null, null, null],
        opp: [null, null, null, null, null],
        bans: slots.map((sl, i) => A.CHAMPS[i].name),
        banSlots: slots.slice() };
      const seq = A.draftSequence(g, 0, "blue");
      if (seq.length !== 20 - slots.length) return false;
      const cnt = { "ours|1": 0, "ours|2": 0, "opp|1": 0, "opp|2": 0 };
      A.banOwners(g, "blue").forEach(o => cnt[o.team + "|" + o.phase]++);
      seq.filter(a => a.kind === "ban")
        .forEach(a => cnt[a.team + "|" + a.phase]++);
      if (cnt["ours|1"] !== 3 || cnt["ours|2"] !== 2
        || cnt["opp|1"] !== 3 || cnt["opp|2"] !== 2) return false; }
    return true; })());
check("reachable prefixes still reproduce the canonical suffix",
  (() => { const order = [["ban", A.DRAFT_ORDER.ban1],
        ["pick", A.DRAFT_ORDER.pick1], ["ban", A.DRAFT_ORDER.ban2],
        ["pick", A.DRAFT_ORDER.pick2]];
      const full = [];
      order.forEach(([kind, cols]) => cols.forEach(c =>
        full.push({ kind: kind, colour: c })));
      for (let pre = 0; pre < 20; pre++) {
        const g = { ours: [null, null, null, null, null],
          opp: [null, null, null, null, null], bans: [], banSlots: [] };
        let oi = 0, pi = 0, bi = 0;
        full.slice(0, pre).forEach((a, i) => {
          if (a.kind === "ban") { g.bans.push(A.CHAMPS[bi].name);
            g.banSlots.push(i < 6 ? i : i - 6); bi++; }
          else if (a.colour === "blue") g.ours[oi++] = A.CHAMPS[20 + i].name;
          else g.opp[pi++] = A.CHAMPS[20 + i].name; });
        const steps = A.draftSequence(g, 0, "blue")
          .map(a => a.step).join(",");
        const want = full.map((a, i) => i + 1).slice(pre).join(",");
        if (steps !== want) return false; }
      return true; })());
const sim50 = A.runSeries({ seed: 42, draftAll: false, startGame: 0,
  initialGame: JSON.parse(JSON.stringify(g50a)),
  sides: ["blue", "red", "blue", "red", "blue"] }).games[0];
check("conditional sim from slot-9 ban: our bans 3 P1 / 2 P2 by slot",
  sim50.bansDetail.filter(b => b.team === "ours" && b.phase === 1).length === 3
  && sim50.bansDetail.filter(b => b.team === "ours" && b.phase === 2).length === 2
  && sim50.bansDetail.every(b => b.phase === (b.slot < 6 ? 1 : 2))
  && sim50.banSlots.slice().sort((a, b) => a - b).join(",")
    === "0,1,2,3,4,5,6,7,8,9");
check("red side: slot 9 is opponent phase-2, one such ban remains",
  A.draftSequence(g50a, 0, "red")
    .filter(a => a.kind === "ban" && a.team === "opp"
      && a.phase === 2).length === 1
  && A.banOwners(g50a, "red")[0].team === "opp");
check("next ban slot after slot-9 pre-fill claims slot 0 for us",
  A.nextBanSlot(JSON.parse(JSON.stringify(g50a)), 0, "ours") === 0
  && A.nextBanSlot(JSON.parse(JSON.stringify(g50a)), 0, "opp") === 1);
const payload50 = A.buildExportPayload();
check("export v52 carries exact-ban-slot sequence model (EXP71)",
  payload50.version === 96
  && payload50.model.draftSequence.mode.includes("exact-ban-slot")
  && payload50.model.draftSequence.basis.includes("EXP71"));
const v49plan50 = JSON.parse(JSON.stringify(payload50));
v49plan50.version = 49;
check("v49 plan still imports under exact-slot reconstruction",
  A.importPlan(JSON.stringify(v49plan50), "plan49.json").ok);
const future50 = JSON.parse(JSON.stringify(payload50));
future50.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future50), "plan52.json")
    .warnings.some(w => w.includes("build (96)")));
check("v50 behaviour present in UI text",
  html.includes("EXP71") && html.includes("phase-2 ban"));
let stress50 = true, stressGames50 = 0;
const inits50 = [g50a, g50b,
  { ours: [null, null, "Syndra", null, null],
    opp: [null, null, null, null, null],
    bans: ["Vi", "Ashe"], banSlots: [6, 9] },
  { ours: ["Ahri", null, null, null, null],
    opp: ["Vi", null, null, null, null],
    bans: ["Jax", "Senna", "Rakan"], banSlots: [8, 3, 7] }];
for (let seed = 1; seed <= 10; seed++) inits50.forEach((init, ii) => {
  const sim = A.runSeries({ seed: seed * 31 + ii, draftAll: true,
    startGame: 0, initialGame: JSON.parse(JSON.stringify(init)),
    sides: seed % 2 ? ["blue", "red", "blue", "red", "blue"]
      : ["red", "red", "blue", "blue", "red"] });
  const locked50 = new Set();
  sim.games.forEach(g => { stressGames50++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || g.bansDetail.filter(b => b.team === "ours").length !== 5
      || g.bansDetail.filter(b => b.team === "opp").length !== 5
      || g.bansDetail.some(b => b.phase !== (b.slot < 6 ? 1 : 2))
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked50.has(n))
      || g.banSlots.slice().sort((a, b) => a - b).join(",")
        !== "0,1,2,3,4,5,6,7,8,9") stress50 = false;
    picks.forEach(n => locked50.add(n)); });
});
check("exact-slot conditional stress: 40 series, phase=slot, legal",
  stress50 && stressGames50 === 200);


/* ---- v51: leave-pair-out lane-history baseline (EXP72) ----
   v50 priced each pair against a baseline containing the pair's own
   matches: Ahri 18-2 vs Syndra as the whole import read bonus 0.83
   against a self-inflated 73% baseline. Now the pair's own effective
   games/wins leave the pooled and per-colour buckets first. */
els.resetDataBtn.handlers.click();
A.applyAddedChamps([]);
const pairCsv51 = (wins, games) => {
  let csv = "match_id,team,champion,role,result\n";
  for (let i = 0; i < games; i++) { const w = i < wins;
    csv += "p" + i + ",us,Ahri,Mid," + (w ? "win" : "loss")
      + "\np" + i + ",opponent,Syndra,Mid," + (w ? "loss" : "win")
      + "\n"; }
  return csv; };
const imp51 = A.importCsv(pairCsv51(18, 20), "paironly51.csv");
const d51 = A.laneHistoryDetail("Ahri", "Syndra", "Mid");
check("pair-only 18-2: leave-pair-out baseline is the 50% prior",
  d51.loo === true && Math.abs(d51.looBaseline - 0.5) < 1e-9
  && d51.baseline > 0.73 && d51.baselineGames === 0
  && Math.abs(d51.bonus - 2.171) < 0.01 && d51.bonusInt === 2
  && imp51.notes.some(n => n.includes("leave-pair-out")));
A.importCsv(pairCsv51(2, 20), "paironly51b.csv");
const d51b = A.laneHistoryDetail("Ahri", "Syndra", "Mid");
check("pair-only 2-18 mirror penalty is symmetric in scale",
  d51b.loo === true && Math.abs(d51b.bonus + 2.410) < 0.01
  && d51b.bonusInt === -2);
const embedded51 = (() => {
  let csv = "match_id,team,champion,role,result\n"; let id = 0;
  const seq = [];
  for (let i = 0; i < 180; i++) seq.push(["Orianna", "Viktor", i % 2 === 0]);
  for (let i = 0; i < 20; i++) seq.push(["Ahri", "Syndra", i % 10 !== 9]);
  seq.forEach(([a, b, w]) => { id++;
    csv += "m" + id + ",us," + a + ",Mid," + (w ? "win" : "loss")
      + "\nm" + id + ",opponent," + b + ",Mid,"
      + (w ? "loss" : "win") + "\n"; });
  return csv; })();
A.importCsv(embedded51, "embedded51.csv");
const d51c = A.laneHistoryDetail("Ahri", "Syndra", "Mid");
check("same pair behind 180 other matches: LOO baseline from others",
  d51c.loo === true && d51c.baselineGames > 20
  && d51c.looBaseline > 0.45 && d51c.looBaseline < 0.55
  && d51c.bonus > d51.bonus);
A.importCsv(hist49("blue", 14), "lane51blue.csv");
const d51d = A.laneHistoryDetail("Ahri", "Syndra", "Mid");
check("side baselines are leave-pair-out too (EXP70/72 compose)",
  d51d.loo === true && d51d.looBaseline < d51d.baseline
  && Math.abs(d51d.expectedWins
    - d51d.sideBaselines.blue * d51d.games) < 1e-9
  && d51d.sideBaselines.blue > d51d.looBaseline);
A.importCsv(pairCsv51(18, 20), "paironly51c.csv");
const score51 = A.scoreChampion(A.champByName("Ahri"), ctx49);
check("recommendation label discloses leave-pair-out, parts sum",
  score51.parts.some(x => x.label.includes("leave-pair-out")
    && x.label.includes("EXP72") && x.value === 2)
  && score51.parts.reduce((a, x) => a + x.value, 0) === score51.score);
const g51 = { ours: [null, null, "Ahri", null, null],
  opp: [null, null, null, null, null], bans: [] };
check("opponent pick score mirrors the leave-pair-out bonus",
  Math.abs((A.opponentPickScore(A.champByName("Syndra"), g51,
      { comfort: {}, laneHistory: false })
    - A.opponentPickScore(A.champByName("Syndra"), g51,
      { comfort: {} })) - d51.bonus) < 1e-9);
const payload51 = A.buildExportPayload();
check("export v52 carries leave-pair-out model (EXP72)",
  payload51.version === 96
  && payload51.model.laneHistory.baselineMode === "leave-pair-out"
  && payload51.model.laneHistory.basis.includes("EXP72")
  && A.buildReport().includes("leave-pair-out since v51 (EXP72")
  && html.includes("EXP72") && html.includes("leave-pair-out"));
check("plan round-trip preserves leave-pair-out bonus",
  A.importPlan(JSON.stringify(payload51), "plan51.json").ok
  && Math.abs(A.laneHistoryDetail("Ahri", "Syndra", "Mid").bonus
    - d51.bonus) < 1e-9);
const v50plan51 = JSON.parse(JSON.stringify(payload51));
v50plan51.version = 50;
check("v50 plan imports, bonus repriced leave-pair-out",
  A.importPlan(JSON.stringify(v50plan51), "plan50.json").ok
  && A.laneHistoryDetail("Ahri", "Syndra", "Mid").loo === true);
const future51 = JSON.parse(JSON.stringify(payload51));
future51.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future51), "plan52.json")
    .warnings.some(w => w.includes("build (96)")));
const crafted51 = JSON.parse(JSON.stringify(payload51));
crafted51.laneHistory.baseline = 0.95;
check("crafted buckets not reproducing baseline fall back inclusive",
  A.importPlan(JSON.stringify(crafted51), "crafted51.json").ok
  && (() => { const d = A.laneHistoryDetail("Ahri", "Syndra", "Mid");
    return d.loo === false
      && Math.abs(d.expectedWins - d.baseline * d.games) < 1e-9; })());
const pre49plan51 = JSON.parse(JSON.stringify(payload51));
delete pre49plan51.laneHistory.sideBaseline;
pre49plan51.laneHistory.entries.forEach(e => delete e.side);
check("pre-v49 plan without side buckets keeps inclusive baseline",
  A.importPlan(JSON.stringify(pre49plan51), "pre49.json").ok
  && (() => { const d = A.laneHistoryDetail("Ahri", "Syndra", "Mid");
    return d.loo === false
      && Math.abs(d.bonus - Math.max(-4, Math.min(4,
        10 * (d.wins - d.baseline * d.games) / (d.games + 12)))) < 1e-9;
    })());
A.importCsv(pairCsv51(18, 20), "paironly51d.csv");
let stress51 = true, stressGames51 = 0;
for (let seed = 1; seed <= 20; seed++) {
  const sim = A.runSeries({ seed: seed * 17, draftAll: true,
    startGame: 0,
    sides: seed % 2 ? ["blue", "red", "blue", "red", "blue"]
      : ["red", "red", "blue", "blue", "red"] });
  const locked51 = new Set();
  sim.games.forEach(g => { stressGames51++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked51.has(n))) stress51 = false;
    picks.forEach(n => locked51.add(n)); }); }
check("leave-pair-out history stress: 20 series legal, Fearless held",
  stress51 && stressGames51 === 100);
els.resetDataBtn.handlers.click();
check("restore synthetic data clears leave-pair-out history",
  !A.laneHistory);

A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.render();

/* ---- v52: pick-phase tags in reconstruction (EXP73) ----
   v51 matched recorded picks to their team's earliest steps: a
   pre-filled phase-2 counterpick left both phase-2 picks in the
   remaining sequence and the conditional simulator completed
   2 P1 / 2 P2 behind it. Now an explicit phase-2 pick target tags
   the pick; tagged picks match their team+phase step, untagged
   keep v51 earliest matching. */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.sides = ["blue", "red", "blue", "red", "blue"];
A.state.side = "blue"; A.state.scoreUs = 0; A.state.scoreThem = 0;
const g52a = { ours: ["Ahri", null, null, null, null],
  opp: [null, null, null, null, null], bans: [], banSlots: [],
  pickPhases: { ours: [2, null, null, null, null],
    opp: [null, null, null, null, null] } };
check("tagged phase-2 pick leaves 3 P1 / 1 P2 our picks (steps 7,10,11,19)",
  A.draftSequence(g52a, 0, "blue")
    .filter(a => a.kind === "pick" && a.team === "ours")
    .map(a => a.step).join(",") === "7,10,11,19");
const g52untagged = JSON.parse(JSON.stringify(g52a));
delete g52untagged.pickPhases;
check("untagged board reproduces v51 earliest matching exactly",
  A.draftSequence(g52untagged, 0, "blue")
    .filter(a => a.kind === "pick" && a.team === "ours")
    .map(a => a.step).join(",") === "10,11,18,19");
const g52opp = { ours: [null, null, null, null, null],
  opp: [null, null, "Syndra", null, null], bans: [], banSlots: [],
  pickPhases: { ours: [null, null, null, null, null],
    opp: [null, null, 2, null, null] } };
check("opponent tagged phase-2 pick leaves their 3 P1 / 1 P2",
  A.draftSequence(g52opp, 0, "blue")
    .filter(a => a.kind === "pick" && a.team === "opp")
    .map(a => a.step).join(",") === "8,9,12,20");
check("red-side mirror: tagged phase-2 pick leaves 3 P1 / 1 P2",
  A.draftSequence(g52a, 0, "red")
    .filter(a => a.kind === "pick" && a.team === "ours")
    .map(a => a.phase).join(",") === "1,1,1,2");
check("all 142 phase-count combos: tagged remaining counts canonical",
  (() => { let combos = 0;
    for (let o1 = 0; o1 <= 3; o1++) for (let o2 = 0; o2 <= 2; o2++)
    for (let p1 = 0; p1 <= 3; p1++) for (let p2 = 0; p2 <= 2; p2++) {
      if (o1 + o2 + p1 + p2 === 0 || o1 + o2 + p1 + p2 >= 10) continue;
      combos++;
      const mk = (n1, n2, off) => ({
        list: [...Array(n1 + n2)].map((_, i) => A.CHAMPS[off + i].name)
          .concat(Array(5 - n1 - n2).fill(null)),
        tags: [...Array(n1).fill(1), ...Array(n2).fill(2)]
          .concat(Array(5 - n1 - n2).fill(null)) });
      const o = mk(o1, o2, 0), p = mk(p1, p2, 20);
      const g = { ours: o.list, opp: p.list, bans: [], banSlots: [],
        pickPhases: { ours: o.tags, opp: p.tags } };
      const seq = A.draftSequence(g, 0, "blue");
      const cnt = (t, ph) => seq.filter(a => a.kind === "pick"
        && a.team === t && a.phase === ph).length;
      if (seq.length !== 20 - (o1 + o2 + p1 + p2)
        || cnt("ours", 1) !== 3 - o1 || cnt("ours", 2) !== 2 - o2
        || cnt("opp", 1) !== 3 - p1 || cnt("opp", 2) !== 2 - p2)
        return false; }
    return combos === 142; })());
check("excess/invalid/empty-slot tags sanitise to untagged, caps hold",
  (() => { const t = A.sanitizePickPhases(
      { ours: [2, 2, 2, 9, 1], opp: [1, 1, 1, 1, null] },
      ["Ahri", "Vi", "Ashe", "Rakan", null],
      ["Syndra", "Sejuani", "Kai'Sa", "Nautilus", "Rumble"]);
    return t.ours[0] === 2 && t.ours[1] === 2 && t.ours[2] === null
      && t.ours[3] === null && t.ours[4] === null
      && t.opp.filter(x => x === 1).length === 3; })());
/* Explicit phase-2 target tags; plain target does not; third refused. */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.side = "blue";
els.target.value = "ours-p2"; A.assign("Ahri");
check("phase-2 target assigns and tags, board shows P2",
  A.state.games[0].ours[2] === "Ahri"
  && A.state.games[0].pickPhases.ours[2] === 2
  && els.ourSlots.innerHTML.includes("<small>P2</small>"));
els.target.value = "ours"; A.assign("Vi");
check("plain pick target stays untagged (no auto-tag inference)",
  A.state.games[0].ours[1] === "Vi"
  && A.state.games[0].pickPhases.ours[1] === null);
els.target.value = "ours-p2"; A.assign("Ashe");
els.target.value = "ours-p2"; A.assign("Rakan");
check("third phase-2 pick for a team is refused, nothing changed",
  A.state.games[0].ours[3] === "Ashe"
  && !A.state.games[0].ours.includes("Rakan")
  && els.msg.textContent.includes("both phase-2 picks"));
check("clearSlot clears the phase tag with the pick",
  A.clearSlot("ours", 2) === true
  && A.state.games[0].ours[2] === null
  && A.state.games[0].pickPhases.ours[2] === null);
check("report names phase-tagged picks (EXP73)",
  A.buildReport().includes("Phase-tagged recorded picks (EXP73): Ashe P2"));
const payload52 = A.buildExportPayload();
check("export v52 carries pick-phase-tagged sequence model (EXP73)",
  payload52.version === 96
  && payload52.model.draftSequence.mode
    === "exact-ban-slot+pick-phase-tagged-matching-complement"
  && payload52.model.draftSequence.basis.includes("EXP73")
  && payload52.games[0].pickPhases.ours[3] === 2
  && html.includes("EXP73") && html.includes('value="ours-p2"'));
check("plan round-trip preserves pick-phase tags and sequence",
  A.importPlan(JSON.stringify(payload52), "plan52.json").ok
  && A.state.games[0].pickPhases.ours[3] === 2
  && A.draftSequence(A.state.games[0], 0, "blue")
    .filter(a => a.kind === "pick" && a.team === "ours")
    .map(a => a.phase).join(",") === "1,1,2");
const v51plan52 = JSON.parse(JSON.stringify(payload52));
v51plan52.version = 51;
v51plan52.games.forEach(g => delete g.pickPhases);
check("v51 plan imports untagged, sequence is v51 earliest matching",
  A.importPlan(JSON.stringify(v51plan52), "plan51.json").ok
  && A.state.games[0].pickPhases.ours.every(t => t === null)
  && A.draftSequence(A.state.games[0], 0, "blue")
    .filter(a => a.kind === "pick" && a.team === "ours")
    .map(a => a.phase).join(",") === "1,2,2");
const sim52 = A.runSeries({ seed: 42, draftAll: false, startGame: 0,
  initialGame: JSON.parse(JSON.stringify(g52a)),
  sides: ["blue", "red", "blue", "red", "blue"] }).games[0];
check("conditional sim behind tagged P2: completes 3 P1 / 1 P2 for us",
  sim52.pickOrder.filter(p => p.team === "ours" && !p.prefilled)
    .map(p => p.phase).sort().join(",") === "1,1,1,2"
  && sim52.pickOrder.find(p => p.name === "Ahri").phase === 2
  && sim52.pickPhases.ours.filter(t => t === 1).length === 3
  && sim52.pickPhases.ours.filter(t => t === 2).length === 2);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.simulateSeries({ seed: 7, draftAll: true, startGame: 0,
  sides: ["blue", "red", "blue", "red", "blue"] });
check("loaded simulation carries pick-phase tags onto the board",
  A.loadSimulation() === true
  && A.state.games.every(g =>
    g.pickPhases.ours.filter(t => t === 1).length === 3
    && g.pickPhases.ours.filter(t => t === 2).length === 2
    && g.pickPhases.opp.filter(t => t === 1).length === 3
    && g.pickPhases.opp.filter(t => t === 2).length === 2));
let stress52 = true, stressGames52 = 0;
for (let seed = 1; seed <= 40; seed++) {
  const side52 = seed % 2 ? "blue" : "red";
  const init52 = { ours: ["Ahri", null, null, null, null],
    opp: [null, null, "Syndra", null, null],
    bans: ["Azir"], banSlots: [seed % 2 ? 9 : 6],
    pickPhases: { ours: [2, null, null, null, null],
      opp: [null, null, 2, null, null] } };
  const sim = A.runSeries({ seed: seed * 13, draftAll: true,
    startGame: 0, initialGame: init52,
    sides: [side52, side52 === "blue" ? "red" : "blue",
      side52, side52 === "blue" ? "red" : "blue", side52] });
  const locked52 = new Set();
  sim.games.forEach(g => { stressGames52++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked52.has(n))) stress52 = false;
    ["ours", "opp"].forEach(t => {
      if (g.pickPhases[t].filter(x => x === 1).length !== 3
        || g.pickPhases[t].filter(x => x === 2).length !== 2)
        stress52 = false; });
    if (g.bansDetail.some(b => b.phase !== (b.slot < 6 ? 1 : 2)))
      stress52 = false;
    picks.forEach(n => locked52.add(n)); }); }
check("tagged conditional stress: 40 series / 200 games legal, phases canonical",
  stress52 && stressGames52 === 200);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.render();

/* ---- v53 side-choice read (EXP74) ---- */
els.resetDataBtn.handlers.click();
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];
const scDefault = A.sideChoiceRead(0);
check("side choice with no side data: labelled default-blue edge only",
  scDefault.evidence === 0 && scDefault.strengthDiff === 0
  && scDefault.recommend === "blue" && scDefault.estBlue === 52.3
  && scDefault.estRed === 47.7
  && scDefault.verdict.includes("default blue edge only")
  && A.SIDE_CHOICE_W === 0.5 && A.SIDE_CHOICE_K === 10
  && A.SIDE_CHOICE_EDGE === 2.25);
let hist53 = "match_id,team,side,champion,role,player,result\n";
let ri53 = 0, bi53 = 0;
for (let m = 1; m <= 40; m++) {
  const red = m % 2 === 1; let win;
  if (red) { win = ri53 % 4 !== 3; ri53++; }
  else { win = bi53 % 2 === 0; bi53++; }
  hist53 += "m" + m + ",us," + (red ? "red" : "blue") + ","
    + (red ? "Ahri" : "Syndra") + ",Mid,OurMid,"
    + (win ? "win" : "loss") + "\n";
  hist53 += "m" + m + ",opponent," + (red ? "blue" : "red")
    + ",Vi,Jungle,OppJg," + (win ? "loss" : "win") + "\n"; }
A.importCsv(hist53, "sidechoice53.csv");
const sc53 = A.sideChoiceRead(0);
check("side-split import prices both colours (red pool stronger)",
  sc53.strengthDiff === -5.6 && sc53.evidence === 13.2
  && sc53.shrink === 0.569 && sc53.estBlue === 50.7
  && sc53.estRed === 49.3 && sc53.recommend === "blue"
  && sc53.verdict === "slight lean"
  && sc53.blue.ourAvg === 69.6 && sc53.red.ourAvg === 72.4);
check("side-choice drivers name the colour-sensitive roles",
  sc53.drivers[0].contribution === -2.8
  && sc53.drivers.some(d => d.role === "Mid"
    && d.contribution === -2.8 && d.redOur === "Ahri")
  && Math.abs(sc53.drivers.reduce((a, d) => a + d.contribution, 0)
    - sc53.strengthDiff) < 0.011);
A.render();
check("side-choice read renders and never changes the board side",
  els.sideChoice.innerHTML.includes("Side-choice read for Game 1 (EXP74/75)")
  && els.sideChoice.innerHTML.includes("take <b>blue</b>")
  && A.state.sides[0] === "blue" && html.includes("EXP74"));
check("report and export carry the side-choice read (v54)",
  A.buildReport().includes("Side-choice read for Game 1 (EXP74/75): take blue")
  && (() => { const pl = A.buildExportPayload();
    return pl.version === 96 && pl.sideChoice.strengthDiff === -5.6
      && pl.model.sideChoice.weight === 0.5
      && pl.model.sideChoice.shrinkK === 10
      && pl.model.sideChoice.basis.includes("EXP74"); })());
/* Fearless-locked champions leave the available pool strength */
A.state.games[1].ours[2] = "Ahri";
const scLocked53 = A.sideChoiceRead(0);
check("planned-elsewhere Ahri excluded from side-choice pool strength",
  scLocked53.drivers.find(d => d.role === "Mid").redOur === "Syndra"
  && scLocked53.strengthDiff !== sc53.strengthDiff);
A.state.games[1].ours[2] = null;
/* Stronger evidence flips the recommendation to red */
let hist53b = "match_id,team,side,champion,role,player,result\n";
ri53 = 0; bi53 = 0;
for (let m = 1; m <= 200; m++) {
  const red = m % 2 === 1; let win;
  if (red) { win = ri53 % 4 !== 3; ri53++; }
  else { win = bi53 % 2 === 0; bi53++; }
  hist53b += "m" + m + ",us," + (red ? "red" : "blue") + ","
    + (red ? "Ahri" : "Syndra") + ",Mid,OurMid,"
    + (win ? "win" : "loss") + "\n";
  hist53b += "m" + m + ",opponent," + (red ? "blue" : "red")
    + ",Vi,Jungle,OppJg," + (win ? "loss" : "win") + "\n"; }
A.importCsv(hist53b, "sidechoice53b.csv");
const scFlip53 = A.sideChoiceRead(0);
check("strong red-side evidence flips recommendation to red",
  scFlip53.recommend === "red" && scFlip53.estBlue === 49.9
  && scFlip53.estRed === 50.1 && scFlip53.strengthDiff === -7
  && scFlip53.evidence === 21.7);
const payload53 = A.buildExportPayload();
const v52plan53 = JSON.parse(JSON.stringify(payload53));
v52plan53.version = 52; delete v52plan53.sideChoice;
check("v52 plan imports, side choice recomputed from imported splits",
  A.importPlan(JSON.stringify(v52plan53), "plan52.json").ok
  && A.sideChoiceRead(0).recommend === "red");
const future53 = JSON.parse(JSON.stringify(payload53));
future53.version = 97;
check("v97 plan warns against build (96)",
  A.importPlan(JSON.stringify(future53), "plan54.json")
    .warnings.some(w => w.includes("build (96)")));
els.resetDataBtn.handlers.click();
check("reset returns side choice to the labelled default",
  A.sideChoiceRead(0).evidence === 0
  && A.sideChoiceRead(0).recommend === "blue");
let stress53 = true, stressGames53 = 0;
for (let seed = 1; seed <= 20; seed++) {
  const sim = A.runSeries({ seed: seed * 17, draftAll: true,
    startGame: 0, sides: ["red", "blue", "red", "blue", "red"] });
  const locked53 = new Set();
  sim.games.forEach(g => { stressGames53++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked53.has(n))) stress53 = false;
    picks.forEach(n => locked53.add(n)); }); }
check("side-choice round stress: 20 series / 100 games legal",
  stress53 && stressGames53 === 100);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.render();


/* ---- v54 side-choice macro + ban-pressure colour reads (EXP75) ---- */
els.resetDataBtn.handlers.click();
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue", "red", "blue", "red", "blue"];
const sc54Default = A.sideChoiceRead(0);
check("no colour data: macro/ban terms absent, v53 default unchanged",
  sc54Default.macro === null && sc54Default.banPressure === null
  && sc54Default.contributions.pool === 0
  && sc54Default.contributions.macro === 0
  && sc54Default.contributions.ban === 0
  && sc54Default.estBlue === 52.3
  && A.SIDE_CHOICE_MACRO_W === 0.04 && A.SIDE_CHOICE_BAN_W === 0.1
  && A.SIDE_CHOICE_GOLD_DIV === 20);
/* Identical picks/results; only opponent macro colour flips. v53 read
   52.3 both ways (probe); v54 must move opposite directions. */
const macroCsv54 = strongColour => {
  let csv = "match_id,team,side,champion,role,player,result,"
    + "first_dragon,first_herald,first_baron,early_invade,gold15\n";
  for (let m = 1; m <= 40; m++) {
    const oppSide = m % 2 === 1 ? "red" : "blue";
    const usSide = oppSide === "red" ? "blue" : "red";
    const f = oppSide === strongColour ? 1 : 0;
    const gold = oppSide === strongColour ? 600 : -600;
    csv += "m" + m + ",us," + usSide + ",Ahri,Mid,OurMid,win,,,,\n";
    csv += "m" + m + ",opponent," + oppSide
      + ",Vi,Jungle,OppJg,loss," + f + "," + f + "," + f + "," + f
      + "," + gold + "\n"; }
  return csv; };
A.importCsv(macroCsv54("red"), "macro54red.csv");
const scMacroRed54 = A.sideChoiceRead(0);
check("opponent macro strong as red lowers the blue estimate",
  scMacroRed54.macro.redIndex === 24.4
  && scMacroRed54.macro.blueIndex === -24.4
  && scMacroRed54.macro.diff === 48.8
  && scMacroRed54.macro.components.length === 5
  && scMacroRed54.contributions.macro === -1.952
  && scMacroRed54.estBlue === 50.3 && scMacroRed54.estRed === 49.7);
els.resetDataBtn.handlers.click();
A.importCsv(macroCsv54("blue"), "macro54blue.csv");
const scMacroBlue54 = A.sideChoiceRead(0);
check("opponent macro strong as blue raises the blue estimate",
  scMacroBlue54.macro.diff === -48.8
  && scMacroBlue54.contributions.macro === 1.952
  && scMacroBlue54.estBlue === 54.2
  && scMacroBlue54.recommend === "blue");
A.render();
check("macro colour read renders with contribution (EXP75)",
  els.sideChoice.innerHTML.includes("opponent macro index -24.4 as red vs +24.4 as blue")
  && els.sideChoice.innerHTML.includes("contribution +1.952pp")
  && A.buildReport().includes("opponent macro index -24.4 as red")
  && html.includes("EXP75"));
/* Aggregate macro CSV carries no colour: no macro term invented. */
els.resetDataBtn.handlers.click();
A.importCsv("metric,games,wins\nfirst_dragon,20,18\nfirst_herald,20,2\n",
  "aggmacro54.csv");
check("aggregate macro import invents no colour term",
  A.sideChoiceRead(0).macro === null
  && A.sideChoiceRead(0).estBlue === 52.3);
/* Ban pressure: opponent bans our best pick per role only on one
   colour (opponent-only import keeps the synthetic pool). */
els.resetDataBtn.handlers.click();
const synthTop54 = A.ourPool().map(r => r.picks[0][0]);
const banCsv54 = banColour => {
  let csv = "match_id,team,side,champion,role,player,result,action\n";
  const fillers = ["Darius", "Camille", "Azir", "Jinx", "Sylas"];
  for (let m = 1; m <= 40; m++) {
    const oppSide = m % 2 === 1 ? "red" : "blue";
    csv += "m" + m + ",opponent," + oppSide
      + ",Vi,Jungle,OppJg,win,pick\n";
    (oppSide === banColour ? synthTop54 : fillers).forEach(n => {
      csv += "m" + m + ",opponent," + oppSide + "," + n
        + ",,,win,ban\n"; }); }
  return csv; };
A.importCsv(banCsv54("blue"), "ban54blue.csv");
const scBanBlue54 = A.sideChoiceRead(0);
check("they ban our top picks as blue: prefer blue (they ban worse red)",
  scBanBlue54.banPressure.blue === 3.66
  && scBanBlue54.banPressure.red === -4.98
  && scBanBlue54.banPressure.diff === -8.64
  && scBanBlue54.banPressure.targets.join() === synthTop54.join()
  && scBanBlue54.contributions.ban === 0.864
  && scBanBlue54.estBlue === 53.1);
els.resetDataBtn.handlers.click();
A.importCsv(banCsv54("red"), "ban54red.csv");
const scBanRed54 = A.sideChoiceRead(0);
check("they ban our top picks as red: blue estimate drops",
  scBanRed54.banPressure.diff === 8.64
  && scBanRed54.contributions.ban === -0.864
  && scBanRed54.estBlue === 51.4);
A.render();
check("ban-pressure read renders and reports with targets",
  els.sideChoice.innerHTML.includes("opponent ban pressure")
  && els.sideChoice.innerHTML.includes("contribution -0.864pp")
  && A.buildReport().includes("opponent ban pressure 3.66 as red"));
/* Ban history on one colour only: no diff invented. */
els.resetDataBtn.handlers.click();
let oneCsv54 = "match_id,team,side,champion,role,player,result,action\n";
for (let m = 1; m <= 20; m++) {
  oneCsv54 += "m" + m + ",opponent,red,Vi,Jungle,OppJg,win,pick\n";
  synthTop54.forEach(n => {
    oneCsv54 += "m" + m + ",opponent,red," + n + ",,,win,ban\n"; }); }
A.importCsv(oneCsv54, "oneban54.csv");
check("one-colour ban history invents no ban-pressure diff",
  A.sideChoiceRead(0).banPressure === null
  && A.sideChoiceRead(0).estBlue === 52.3);
/* Export v54 carries weights and both terms; v53 plan still imports. */
els.resetDataBtn.handlers.click();
A.importCsv(banCsv54("blue"), "ban54blue2.csv");
const payload54 = A.buildExportPayload();
check("export v54 carries macro/ban side-choice weights and terms",
  payload54.version === 96
  && payload54.model.sideChoice.macroWeight === 0.04
  && payload54.model.sideChoice.banWeight === 0.1
  && payload54.model.sideChoice.goldDivisor === 20
  && payload54.model.sideChoice.basis.includes("EXP75")
  && payload54.sideChoice.banPressure.diff === -8.64
  && payload54.sideChoice.contributions.ban === 0.864);
const v53plan54 = JSON.parse(JSON.stringify(payload54));
v53plan54.version = 53; delete v53plan54.sideChoice;
check("v53 plan imports, macro/ban terms recomputed from splits",
  A.importPlan(JSON.stringify(v53plan54), "plan53.json").ok
  && A.sideChoiceRead(0).estBlue === 53.1
  && A.sideChoiceRead(0).banPressure !== null);
els.resetDataBtn.handlers.click();
check("reset clears macro/ban side-choice terms",
  A.sideChoiceRead(0).macro === null
  && A.sideChoiceRead(0).banPressure === null
  && A.sideChoiceRead(0).estBlue === 52.3);
let stress54 = true, stressGames54 = 0;
for (let seed = 1; seed <= 20; seed++) {
  const sim = A.runSeries({ seed: seed * 31, draftAll: true,
    startGame: 0, sides: ["blue", "blue", "red", "red", "blue"] });
  const locked54 = new Set();
  sim.games.forEach(g => { stressGames54++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked54.has(n))) stress54 = false;
    picks.forEach(n => locked54.add(n)); }); }
check("side-choice macro/ban round stress: 20 series / 100 games legal",
  stress54 && stressGames54 === 100);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.render();


/* ---- v55 Future Draft Impact + Role Pool Health + presets (EXP76/77) ---- */
els.resetDataBtn.handlers.click();
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();
check("Future Weight decays G1 0.40 to G5 0 at balanced slider",
  [0,1,2,3,4].map(gi => A.futureWeight(gi, 0, 0, 50)).join()
    === "0.4,0.3,0.2,0.1,0"
  && A.FUTURE_WEIGHTS.join() === "0.4,0.3,0.2,0.1,0");
check("Future Weight waived must-win, discounted on match point",
  A.futureWeight(2, 0, 2, 50) === 0
  && A.futureWeight(0, 2, 0, 50) === 0.24
  && A.futureWeight(3, 2, 1, 50) === 0.06);
const ahri55 = A.champByName("Ahri");
const ctx55 = bias => ({ ours: [null,null,null,null,null],
  opp: [null,null,null,null,null], comfort: A.OPPONENTS[0].comfort,
  strategy: "balanced", gameIdx: 0, ourWins: 0, oppWins: 0,
  preserveBias: bias });
check("Win now-Preserve slider scales elite save cost 0 / balanced / double",
  A.preserveFactor(0) === 0 && A.preserveFactor(50) === 1
  && A.preserveFactor(100) === 2
  && A.fearlessSaveCost(ahri55, 93, ctx55(0), { future: 1 }) === 0
  && A.fearlessSaveCost(ahri55, 93, ctx55(50), { future: 1 }) === -3
  && A.fearlessSaveCost(ahri55, 93, ctx55(100), { future: 1 }) === -6);
const recs55 = A.recommendations();
check("Future Draft Impact: Series Value = current - weighted cost = score",
  recs55.length === 8 && recs55.every(r => r.futureImpact
    && r.futureImpact.seriesValue === r.score
    && r.futureImpact.currentValue - r.futureImpact.weightedFutureCost
      + r.futureImpact.seriesBurnBenefit === r.score
    && r.parts.reduce((a, x) => a + x.value, 0) === r.score)
  && recs55.some(r => r.futureImpact.elite
    && r.futureImpact.futureWeight === 0.4
    && r.futureImpact.weightedFutureCost > 0));
els.preserveBias.handlers.input({ target: { value: "100" } });
const recsPreserve55 = A.recommendations();
els.preserveBias.handlers.input({ target: { value: "0" } });
const recsWinNow55 = A.recommendations();
check("slider贯通 recommendations: preserve charges, win-now waives",
  recsPreserve55.some(r => r.futureImpact.weightedFutureCost >= 4)
  && recsWinNow55.every(r => r.futureImpact.weightedFutureCost === 0
    && r.futureImpact.futureWeight === 0)
  && els.preserveBiasVal.textContent.includes("win now"));
els.preserveBias.handlers.input({ target: { value: "50" } });
check("maximum matching solves Hall case greedy slot-order misses",
  A.maxBipartiteMatching([["A","B"],["A"]]).size === 2
  && A.maxBipartiteMatching([["A"],["A"]]).size === 1
  && A.maxBipartiteMatching([[],["A","B"],["B"]]).size === 2);
const health55 = A.rolePoolHealth();
check("Role Pool Health empty board: current 5/5 and series 25/25 matched",
  health55.currentMatching.matched === 5
  && health55.currentMatching.feasible
  && health55.seriesMatching.matched === 25
  && health55.seriesMatching.feasible
  && health55.rows.length === 5
  && health55.rows.every(r => r.health >= 0 && r.health <= 100));
A.render();
check("FDI + Role Pool Health render with slider read",
  els.recs.innerHTML.includes("Future Draft Impact")
  && els.recs.innerHTML.includes("Series Value")
  && els.rolePoolHealth.innerHTML.includes("Role Pool Health")
  && els.rolePoolHealth.innerHTML.includes("maximum bipartite matching")
  && els.preserveBiasVal.textContent.includes("balanced"));
check("report carries FDI, slider and Role Pool Health",
  A.buildReport().includes("Future Draft Impact: current")
  && A.buildReport().includes("Win now–Preserve slider: 50")
  && A.buildReport().includes("Role Pool Health"));
els.presetG3Btn.handlers.click();
check("Game 3 preset: 1-1, 20 locked, reachable, Future Weight 0.2",
  A.state.game === 2 && A.state.scoreUs === 1 && A.state.scoreThem === 1
  && A.fearlessLocked().size === 20 && A.seriesAudit().ok
  && A.recommendations().every(r => r.futureImpact.futureWeight === 0.2));
els.presetG5Btn.handlers.click();
check("Game 5 preset: 2-2, 40 locked, Future Weight 0, spend elites",
  A.state.game === 4 && A.state.scoreUs === 2 && A.state.scoreThem === 2
  && A.fearlessLocked().size === 40 && A.seriesAudit().ok
  && A.recommendations().length > 0
  && A.recommendations().every(r => r.futureImpact.futureWeight === 0
    && r.futureImpact.weightedFutureCost === 0)
  && A.rolePoolHealth().currentMatching.openSlots === 4);
A.undo();
check("preset load is one Undo back to Game 3 preset",
  A.state.game === 2 && A.state.scoreUs === 1);
A.state.preserveBias = 80; A.render();
const payload55 = A.buildExportPayload();
check("export v55 carries slider, FDI, health and EXP76/77 basis",
  payload55.version === 96 && payload55.preserveBias === 80
  && payload55.model.futureDraftImpact.weights.join() === "0.4,0.3,0.2,0.1,0"
  && payload55.model.futureDraftImpact.basis.includes("EXP76")
  && payload55.model.rolePoolHealthModel.basis.includes("EXP77")
  && payload55.rolePoolHealth.rows.length === 5
  && payload55.recommendations.every(r => r.futureImpact
    && r.futureImpact.seriesValue === r.score));
A.state.preserveBias = 50;
check("v55 plan import restores slider; v54 plan still imports",
  A.importPlan(JSON.stringify(payload55), "plan55.json").ok
  && A.state.preserveBias === 80
  && (() => { const v54 = JSON.parse(JSON.stringify(payload55));
      v54.version = 54; delete v54.preserveBias;
      delete v54.rolePoolHealth;
      return A.importPlan(JSON.stringify(v54), "plan54.json").ok; })());
let stress55 = true, stressGames55 = 0;
for (const bias of [0, 100]) {
  A.state.preserveBias = bias;
  for (let seed = 1; seed <= 10; seed++) {
    const sim = A.runSeries({ seed: seed * 41 + bias, draftAll: true,
      startGame: 0, sides: ["blue","red","blue","red","blue"] });
    const locked55 = new Set();
    sim.games.forEach(g => { stressGames55++;
      const picks = g.ours.concat(g.opp);
      if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
        || new Set(picks.concat(g.bans)).size !== 20
        || picks.some(n => locked55.has(n))) stress55 = false;
      picks.forEach(n => locked55.add(n)); }); } }
check("slider extremes simulation stress: 20 series / 100 games legal",
  stress55 && stressGames55 === 100);
A.state.preserveBias = 50;
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0; A.render();


/* ---- v56 FDI exact equation + scarcity discount + ban-leak fixes (EXP78) ---- */
els.resetDataBtn.handlers.click();
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();
let fdiExact56 = true, fdiCases56 = 0;
for (const strat of Object.keys(A.STRATEGIES))
  for (let gi = 0; gi < 5; gi++)
    for (const bias of [0, 25, 50, 75, 100])
      for (const c of A.CHAMPS) {
        const r = A.scoreChampion(c, { ours: [null,null,null,null,null],
          opp: [null,null,null,null,null], comfort: {},
          gameIdx: gi, ourWins: 0, oppWins: 0, strategy: strat,
          preserveBias: bias, side: "blue", scarcity: A.boardScarcity() });
        const f = r.futureImpact; fdiCases56++;
        if (f.currentValue - f.weightedFutureCost + f.seriesBurnBenefit !== f.seriesValue
          || f.seriesValue !== r.score
          || Math.abs(f.rawFutureCost - f.futureWeight
            * f.futurePoolCost * f.strategyFuture
            * f.scarcityFactor) > 0.02
          || !f.summary.includes("weighted future cost "
            + f.weightedFutureCost)) fdiExact56 = false;
      }
check("FDI displayed equation exact on strategy/game/slider grid (v55 false in 31% of elite cases)",
  fdiExact56 && fdiCases56 === 7500);
check("scarcity factor discount-only: abundant alternatives discount, scarce never surcharges",
  A.scarcityFactor(6, 4) === 0.85 && A.scarcityFactor(5, 4) === 0.925
  && A.scarcityFactor(4, 4) === 1 && A.scarcityFactor(0, 4) === 1
  && A.scarcityFactor(6, 4, 0) === 1 && A.SCARCITY_STRENGTH === 0.5);
const kaisa56 = A.champByName("Kai'Sa"), ahri56 = A.champByName("Ahri");
const ctx56 = extra => Object.assign({ ours: [null,null,null,null,null],
  opp: [null,null,null,null,null], comfort: A.OPPONENTS[0].comfort,
  strategy: "balanced", gameIdx: 0, ourWins: 0, oppWins: 0,
  preserveBias: 50, scarcity: A.boardScarcity() }, extra || {});
check("scarcity discount: Kai'Sa (5 elite ADC alternatives, 4 future slots) save -3 -> -2, Ahri (4/4) unchanged",
  A.fearlessSaveCost(kaisa56, 87, ctx56({ scarcityStrength: 0 }),
    { future: 1 }, "ADC") === -3
  && A.fearlessSaveCost(kaisa56, 87, ctx56(), { future: 1 }, "ADC") === -2
  && A.fearlessSaveCost(ahri56, 93, ctx56(), { future: 1 }, "Mid") === -3
  && A.saveCostDetail(kaisa56, 87, ctx56(), { future: 1 }, "ADC")
    .eliteAlternatives === 5);
A.render();
check("FDI render/report show exact weighted-cost identity with scarcity",
  els.recs.innerHTML.includes("weighted future cost")
  && els.recs.innerHTML.includes("× scarcity")
  && A.buildReport().includes("- weighted future cost"));
/* Ban-leak regression: Game 5, only ADC open, every ADC banned/locked */
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 4; A.state.scoreUs = 2; A.state.scoreThem = 2;
const g56 = A.state.games[4];
const nonAdc56 = A.CHAMPS.filter(c => c.role !== "ADC");
g56.ours = [nonAdc56[0].name, nonAdc56[1].name, nonAdc56[2].name, null,
  nonAdc56[3].name];
g56.opp = [nonAdc56[4].name, nonAdc56[5].name, nonAdc56[6].name,
  nonAdc56[7].name, nonAdc56[8].name];
const adcs56 = A.CHAMPS.filter(c => c.role === "ADC");
adcs56.slice(10).forEach((c, i) => {
  A.state.games[Math.floor(i / 5)].ours[i % 5] = c.name; });
g56.bans = adcs56.slice(0, 10).map(c => c.name);
g56.banSlots = g56.bans.map((_, i) => i);
const health56 = A.rolePoolHealth();
const adcRow56 = health56.rows.find(r => r.role === "ADC");
const adcRunway56 = A.fearlessRunway().rows.find(r => r.role === "ADC");
check("series matching respects current bans (v55 claimed feasible with zero legal ADC)",
  health56.currentMatching.feasible === false
  && health56.currentMatching.unmatched.join() === "ADC"
  && health56.seriesMatching.feasible === false
  && health56.seriesMatching.matched === 0
  && adcRow56.health <= 49 && adcRow56.grade === "critical"
  && adcRow56.options === 0);
check("runway cushion effective in Game 5: banned ADCs do not return (v55 surplus +9)",
  adcRunway56.surplus === -1 && adcRunway56.bannedReturning === 0
  && adcRunway56.risk === "critical");
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0; A.render();
check("runway empty Game 1 cushion unchanged at 5 (effective = v55 when nothing banned)",
  A.fearlessRunway().rows.every(r => r.surplus === 5));
const payload56 = A.buildExportPayload();
check("export carries EXP78 scarcity + ban-leak basis; v55 plan still imports",
  payload56.version === 96
  && payload56.model.futureDraftImpact.basis.includes("EXP78")
  && payload56.model.rolePoolHealthModel.basis.includes("22/24")
  && payload56.recommendations.every(r => r.futureImpact
    && r.futureImpact.currentValue
      - r.futureImpact.weightedFutureCost
      + r.futureImpact.seriesBurnBenefit === r.score)
  && (() => { const v55 = JSON.parse(JSON.stringify(payload56));
      v55.version = 55;
      return A.importPlan(JSON.stringify(v55), "plan55.json").ok; })()
  && (() => { const v59 = JSON.parse(JSON.stringify(payload56));
      v59.version = 97;
      return A.importPlan(JSON.stringify(v59), "plan60.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress56 = true, stressGames56 = 0;
for (const strength of [undefined, 0]) {
  for (let seed = 1; seed <= 10; seed++) {
    const sim = A.runSeries({ seed: seed * 53, draftAll: true,
      startGame: 0, sides: ["blue","red","blue","red","blue"],
      scarcityStrength: strength });
    const locked56 = new Set();
    sim.games.forEach(g => { stressGames56++;
      const picks = g.ours.concat(g.opp);
      if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
        || new Set(picks.concat(g.bans)).size !== 20
        || picks.some(n => locked56.has(n))) stress56 = false;
      picks.forEach(n => locked56.add(n)); }); } }
check("scarcity simulation stress: 20 series / 100 games legal (default + strength 0)",
  stress56 && stressGames56 === 100);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

/* ---- v57 return-bans scarcity (EXP79) + matching/runway/health/FDI fixes ---- */
els.resetDataBtn.handlers.click();
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.games[0].bans = ["Ashe", "Jinx"];
A.state.games[0].banSlots = [0, 1];
const ctx57 = () => ({ ours: [null,null,null,null,null],
  opp: [null,null,null,null,null], comfort: A.OPPONENTS[0].comfort,
  strategy: "balanced", gameIdx: 0, ourWins: 0, oppWins: 0,
  preserveBias: 50, scarcity: A.boardScarcity() });
check("scarcity alternatives banned this game still count (they return; v56 Kai'Sa save -3)",
  A.boardScarcity().ADC.alternatives.includes("Ashe")
  && A.boardScarcity().ADC.alternatives.includes("Jinx")
  && A.saveCostDetail(kaisa56, 87, ctx57(), { future: 1 }, "ADC")
    .eliteAlternatives === 5
  && A.fearlessSaveCost(kaisa56, 87, ctx57(), { future: 1 }, "ADC") === -2);
for (let gi = 1; gi < 5; gi++) {
  A.state.games[gi].bans = ["Ashe"]; A.state.games[gi].banSlots = [0]; }
check("alternative banned in every future slot game is excluded for that role",
  !A.boardScarcity().ADC.alternatives.includes("Ashe")
  && A.boardScarcity().ADC.alternatives.includes("Jinx"));
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
/* FDI fractional-meta precision + legacy modes */
let fdi57 = true, fdiCases57 = 0;
for (const strat of Object.keys(A.STRATEGIES))
  for (let gi = 0; gi < 4; gi++)
    for (const bias of [0, 33, 50, 99, 100])
      for (let meta = 80.1; meta <= 90.05; meta += 0.1) {
        const c = { name: "Probe57", role: "Mid",
          meta: Math.round(meta * 10) / 10, early: 70, mid: 80,
          late: 80, tags: [], dmg: "AP" };
        const r = A.scoreChampion(c, { ours: [null,null,null,null,null],
          opp: [null,null,null,null,null], comfort: {}, gameIdx: gi,
          ourWins: 0, oppWins: 0, strategy: strat, preserveBias: bias,
          side: "blue",
          scarcity: { Mid: { futureSlots: 4 - gi,
            alternatives: ["A","B","C","D","E","F"] } } });
        const f = r.futureImpact; fdiCases57++;
        if (Math.abs(f.rawFutureCost - f.futureWeight
              * f.futurePoolCost * f.strategyFuture
              * f.scarcityFactor) > 0.001
          || f.currentValue - f.weightedFutureCost
              + f.seriesBurnBenefit !== f.seriesValue) fdi57 = false;
      }
check("FDI printed product exact at 4 decimals on fractional-meta grid (v56 miss up to 0.0091)",
  fdi57 && fdiCases57 === 8000);
check("legacy saveModes label their charge instead of claiming raw 0 product",
  ["v4", "mustwin"].every(mode => {
    const r = A.scoreChampion(ahri56, { ours: [null,null,null,null,null],
      opp: [null,null,null,null,null], comfort: {}, gameIdx: 0,
      ourWins: 0, oppWins: 0, strategy: "balanced", preserveBias: 50,
      saveMode: mode });
    return r.futureImpact.summary.includes("legacy saveMode " + mode)
      && r.futureImpact.rawFutureCost
        === r.futureImpact.weightedFutureCost
      && r.futureImpact.weightedFutureCost > 0; }));
/* Matching priority + at-risk attribution */
const match57 = A.maxBipartiteMatching([["X","Y"],["X"],["Y"]]);
check("matching priority: earlier slot matched, later slot short (v56 left slot 0 unmatched)",
  match57.size === 2 && match57.assignment[0] === "Y"
  && match57.assignment[1] === "X" && match57.assignment[2] === null
  && A.matchingAtRisk([["X","Y"],["X"],["Y"]], 2).join() === "0,1,2"
  && A.matchingAtRisk([["X"],["Y"]], 2).length === 0);
/* Health overall cap + at-risk on zero-legal-ADC board */
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 4; A.state.scoreUs = 2; A.state.scoreThem = 2;
A.state.games[4].ours = [nonAdc56[0].name, nonAdc56[1].name,
  nonAdc56[2].name, null, nonAdc56[3].name];
A.state.games[4].opp = [nonAdc56[4].name, nonAdc56[5].name,
  nonAdc56[6].name, nonAdc56[7].name, nonAdc56[8].name];
adcs56.slice(10).forEach((c, i) => {
  A.state.games[Math.floor(i / 5)].ours[i % 5] = c.name; });
A.state.games[4].bans = adcs56.slice(0, 10).map(c => c.name);
A.state.games[4].banSlots = A.state.games[4].bans.map((_, i) => i);
const health57 = A.rolePoolHealth();
A.render();
check("health overall capped critical when current draft infeasible (v56 read 84 healthy)",
  health57.overall <= 49 && health57.grade === "critical"
  && health57.currentMatching.atRiskRoles.includes("ADC")
  && health57.seriesMatching.atRisk.includes("Game 5 ADC")
  && els.rolePoolHealth.innerHTML.includes("at-risk")
  && A.buildReport().includes("at-risk Game 5 ADC"));
/* Runway Hall cushion respects planned future bans */
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
for (let gi = 0; gi < 4; gi++) A.state.games[gi].opp[3] = adcs56[gi].name;
A.state.games[4].bans = adcs56.slice(4, 14).map(c => c.name);
A.state.games[4].banSlots = A.state.games[4].bans.map((_, i) => i);
A.state.games[0].bans = [adcs56[14].name];
A.state.games[0].banSlots = [0];
const adcRunway57 = A.fearlessRunway().rows.find(r => r.role === "ADC");
check("runway Hall cushion: 1 legal ADC for 2 planned Game-5 slots is critical (v56 surplus +5)",
  adcRunway57.surplus === -1
  && adcRunway57.cushionBinding.join() === "5"
  && adcRunway57.risk === "critical");
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0;
const eliteMid57 = ["Ahri", "Taliyah", "Orianna", "Syndra", "Viktor"];
for (let gi = 1; gi < 5; gi++) {
  A.state.games[gi].bans = eliteMid57.slice();
  A.state.games[gi].banSlots = eliteMid57.map((_, i) => i); }
check("comfort coverage matching respects planned future bans (elite Mid covers Game 1 only)",
  A.fearlessRunway().rows.find(r => r.role === "Mid")
    .ourComfortLeft === 1);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0; A.render();
check("runway empty Game 1 cushion still 5 per role under Hall formula",
  A.fearlessRunway().rows.every(r => r.surplus === 5));
const payload57 = A.buildExportPayload();
check("export carries EXP79 basis; v56/v55 plans import, v64 warns",
  payload57.version === 96
  && payload57.model.futureDraftImpact.basis.includes("EXP79")
  && payload57.model.rolePoolHealthModel.basis.includes("Hall cushion")
  && payload57.rolePoolHealth.seriesMatching.atRisk !== undefined
  && (() => { const v56 = JSON.parse(JSON.stringify(payload57));
      v56.version = 56;
      return A.importPlan(JSON.stringify(v56), "plan56.json").ok; })()
  && (() => { const v55 = JSON.parse(JSON.stringify(payload57));
      v55.version = 55;
      return A.importPlan(JSON.stringify(v55), "plan55.json").ok; })()
  && (() => { const v59 = JSON.parse(JSON.stringify(payload57));
      v59.version = 97;
      return A.importPlan(JSON.stringify(v59), "plan60.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress57 = true, stressGames57 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 61, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked57 = new Set();
  sim.games.forEach(g => { stressGames57++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked57.has(n))) stress57 = false;
    picks.forEach(n => locked57.add(n)); }); }
check("return-bans scarcity simulation stress: 10 series / 50 games legal",
  stress57 && stressGames57 === 50);
A.state.games = [A.emptyGame(), A.emptyGame(), A.emptyGame(),
  A.emptyGame(), A.emptyGame()];
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

/* ---- v58 Hall-effective scarcity (EXP80) + health/runway audit ---- */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 2; A.state.scoreUs = 1; A.state.scoreThem = 1;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.side = "blue";
A.state.sides = ["blue","red","blue","red","blue"];
const ctx58 = () => ({ ours: [null,null,null,null,null],
  opp: [null,null,null,null,null], comfort: {},
  strategy: "balanced", gameIdx: 2, ourWins: 1, oppWins: 1,
  preserveBias: 50, scarcity: A.boardScarcity() });
const saveOpen58 = A.saveCostDetail(kaisa56, 87, ctx58(),
  { future: 1 }, "ADC");
A.state.games[3].bans = ["Ashe","Jinx","Varus","Caitlyn","Xayah"];
A.state.games[3].banSlots = [0,1,2,3,4];
const saveHall58 = A.saveCostDetail(kaisa56, 87, ctx58(),
  { future: 1 }, "ADC");
const fdiHall58 = A.scoreChampion(kaisa56, ctx58()).futureImpact;
check("Hall-effective scarcity: alternatives all planned-banned in Game 4 of 2 future slots get no discount (v57 x0.85, coverage 1/2)",
  saveOpen58.eliteAlternatives === 5
  && saveOpen58.effectiveAlternatives === 5
  && saveOpen58.scarcityFactor === 0.85
  && saveHall58.eliteAlternatives === 5
  && saveHall58.effectiveAlternatives === 1
  && saveHall58.hallSurplus === -1
  && saveHall58.scarcityFactor === 1
  && fdiHall58.effectiveAlternatives === 1
  && fdiHall58.verdict.includes("Hall, EXP80")
  && A.scarcityHallSurplus(["A","B"], [["A"],["A","B"]]) === 0
  && A.scarcityHallSurplus(["A","B"], null) === null);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0;
/* Side eligibility: Sylas red-only elite (pooled 84, blue 76, red 90,
   meta 78) counts only when a future slot is red, whatever the
   current colour is (v57 read the current colour for all slots). */
let hist58 = "match_id,team,side,champion,role,player,result\n";
let ri58 = 0, bi58 = 0;
for (let m = 1; m <= 40; m++) {
  const red = m % 2 === 1; let win;
  if (red) { win = ri58 % 4 !== 3; ri58++; }
  else { win = bi58 % 2 === 0; bi58++; }
  hist58 += "m" + m + ",us," + (red ? "red" : "blue") + ","
    + (red ? "Sylas" : "Syndra") + ",Mid,OurMid,"
    + (win ? "win" : "loss") + "\n";
  hist58 += "m" + m + ",opponent," + (red ? "blue" : "red")
    + ",Vi,Jungle,OppJg," + (win ? "loss" : "win") + "\n"; }
A.importCsv(hist58, "side58.csv");
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.side = "blue";
A.state.sides = ["blue","red","blue","red","blue"];
const sylasAlt58 = A.boardScarcity().Mid.alternatives.includes("Sylas");
A.state.sides = ["blue","blue","blue","blue","blue"];
const sylasBlue58 = A.boardScarcity().Mid.alternatives.includes("Sylas");
A.state.side = "red";
const sylasRedCurrent58 = A.boardScarcity().Mid.alternatives
  .includes("Sylas");
check("scarcity eligibility follows each future game's colour, not the current colour",
  sylasAlt58 && !sylasBlue58 && !sylasRedCurrent58
  && A.profOf("Sylas", "Mid", "pooled") === 84);
els.resetDataBtn.handlers.click();
/* Series flex edge colour: Mid starter's Rumble (natural Top) is a
   red-only flex comfort (red >=75, blue <75); the Game 5 Mid slot
   is series-feasible only when Game 5 is red. */
let histFlex58 = "match_id,team,side,champion,role,player,result\n";
let riF58 = 0, biF58 = 0;
for (let m = 1; m <= 40; m++) {
  const red = m % 2 === 1; let win;
  if (red) { win = riF58 % 5 < 3; riF58++; }
  else { win = biF58 % 2 === 0; biF58++; }
  histFlex58 += "m" + m + ",us," + (red ? "red" : "blue") + ","
    + (red ? "Rumble" : "Syndra") + ",Mid,OurMid,"
    + (win ? "win" : "loss") + "\n";
  histFlex58 += "m" + m + ",opponent," + (red ? "blue" : "red")
    + ",Vi,Jungle,OppJg," + (win ? "loss" : "win") + "\n"; }
A.importCsv(histFlex58, "flex58.csv");
const flexBoard58 = side5 => {
  A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
  A.state.game = 3; A.state.scoreUs = 1; A.state.scoreThem = 2;
  A.state.side = "blue";
  A.state.sides = ["blue","red","blue","blue",side5];
  const mids = A.CHAMPS.filter(c => c.role === "Mid");
  let mi = 0;
  for (let gi = 0; gi < 3 && mi < 14; gi++)
    for (let sl = 0; sl < 5 && mi < 14; sl++)
      A.state.games[gi].opp[sl] = mids[mi++].name;
  A.state.games[3].ours[2] = "Vi";
  A.state.games[4].bans = [mids[14].name];
  A.state.games[4].banSlots = [0];
  return A.rolePoolHealth(); };
const flexRed58 = flexBoard58("red"), flexBlue58 = flexBoard58("blue");
check("series flex edges price that game's colour (red-only Rumble flex covers Game 5 Mid only on red)",
  A.profOf("Rumble", "Mid", "red") >= 75
  && A.profOf("Rumble", "Mid", "blue") < 75
  && flexRed58.seriesMatching.feasible
  && !flexBlue58.seriesMatching.feasible
  && flexBlue58.seriesMatching.unmatched.includes("Game 5 Mid"));
els.resetDataBtn.handlers.click();
/* Critical-row overall cap: feasible 1-legal-ADC board. */
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 4; A.state.scoreUs = 2; A.state.scoreThem = 2;
A.state.side = "blue";
let ai58 = 0;
for (let gi = 0; gi < 4 && ai58 < 13; gi++)
  for (let sl = 0; sl < 5 && ai58 < 13; sl++)
    A.state.games[gi].opp[sl] = adcs56[ai58++].name;
A.state.games[4].bans = [adcs56[13].name];
A.state.games[4].banSlots = [0];
const health58 = A.rolePoolHealth();
A.render();
check("overall health capped at watch by any critical role (v57 read 89 healthy, ADC health 44, matching feasible)",
  health58.currentMatching.feasible
  && health58.rows.find(r => r.role === "ADC").health === 44
  && health58.overall <= 74 && health58.grade === "watch"
  && els.runway.innerHTML.includes("binds G5")
  && A.buildReport().includes("binds G5"));
/* cushionBinding names the full set when it binds. */
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
check("cushionBinding names binding games incl. full set (v57 exported [] on empty board)",
  A.fearlessRunway().rows.every(r => r.surplus === 5
    && r.cushionBinding.join() === "1,2,3,4,5"));
/* Opponent comfort coverage elite bar. */
A.importCsv("champion,games,wins\nSylas,1,0\nAhri,16,12\n", "opp58.csv");
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0;
check("opponent comfort coverage uses proficiency>=80 elite bar (v57 counted a 1-game 0-win entry)",
  A.fearlessRunway().rows.find(r => r.role === "Mid")
    .oppComfortLeft === 1);
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.side = "blue";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const payload58 = A.buildExportPayload();
check("export v63 carries EXP83 basis; v60/v59 plans import, v64 warns",
  payload58.version === 96
  && payload58.model.futureDraftImpact.basis.includes("EXP83")
  && payload58.model.rolePoolHealthModel.basis.includes("opponent-reserved")
  && payload58.recommendations.every(r => r.futureImpact
    && r.futureImpact.effectiveAlternatives !== undefined
    && r.futureImpact.demandRole !== undefined
    && r.futureImpact.noFutureDemand !== undefined
    && r.futureImpact.eligibleFutureSlot !== undefined
    && r.futureImpact.eligibleSlots !== undefined
    && r.futureImpact.demandDiscount !== undefined)
  && payload58.rolePoolHealth.opponentReserved.feasible
  && (() => { const v60 = JSON.parse(JSON.stringify(payload58));
      v60.version = 60;
      return A.importPlan(JSON.stringify(v60), "plan60.json").ok; })()
  && (() => { const v59 = JSON.parse(JSON.stringify(payload58));
      v59.version = 59;
      return A.importPlan(JSON.stringify(v59), "plan59.json").ok; })()
  && (() => { const v63 = JSON.parse(JSON.stringify(payload58));
      v63.version = 97;
      return A.importPlan(JSON.stringify(v63), "plan63.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress58 = true, stressGames58 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 67, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked58 = new Set();
  sim.games.forEach(g => { stressGames58++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked58.has(n))) stress58 = false;
    picks.forEach(n => locked58.add(n)); }); }
check("Hall-scarcity simulation stress: 10 series / 50 games legal",
  stress58 && stressGames58 === 50);
/* v59: no future demand => no save charge (v58 charged -3). */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
["Ashe","Varus","Xayah","Caitlyn"].forEach((n, i) =>
  A.state.games[i + 1].ours[3] = n);
const noDemand59 = A.saveCostDetail(A.champByName("Kai'Sa"),
  A.profOf("Kai'Sa", "ADC"),
  { gameIdx: 0, ourWins: 0, oppWins: 0, scarcity: A.boardScarcity(),
    preserveBias: 50 }, { future: 1 }, "ADC");
const noDemandFdi59 = A.futureDraftImpact(A.champByName("Kai'Sa"),
  A.profOf("Kai'Sa", "ADC"),
  { gameIdx: 0, ourWins: 0, oppWins: 0, preserveBias: 50 },
  { future: 1 }, 50, noDemand59.save, noDemand59, 0);
check("no future slot in any served role charges no save cost (v58 save -3 with Games 2-5 ADC prefilled)",
  noDemand59.save === 0 && noDemand59.raw === 0
  && noDemand59.noFutureDemand && noDemandFdi59.noFutureDemand
  && noDemandFdi59.summary.includes("no future demand")
  && noDemandFdi59.verdict.includes("spend now"));
/* v59: flex elite alternative counts in scarcity. */
let histFlex59 = "match_id,team,side,champion,role,player,result\n";
for (let m = 1; m <= 20; m++) {
  histFlex59 += "m" + m + ",us," + (m % 2 ? "blue" : "red")
    + ",Rumble,Mid,OurMid," + (m % 4 ? "win" : "loss") + "\n";
  histFlex59 += "m" + m + ",opponent," + (m % 2 ? "red" : "blue")
    + ",Vi,Jungle,OppJg," + (m % 4 ? "loss" : "win") + "\n"; }
A.importCsv(histFlex59, "flex59.csv");
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
const flexAlt59 = A.boardScarcity().Mid.alternatives.includes("Rumble");
const flexSave59 = A.saveCostDetail(A.champByName("Ahri"), null,
  { gameIdx: 0, ourWins: 0, oppWins: 0, scarcity: A.boardScarcity(),
    preserveBias: 50 }, { future: 1 }, "Mid");
check("flex elite alternative counts in scarcity (v58 natural-only: Rumble Mid prof 87 invisible)",
  A.profOf("Rumble", "Mid", "pooled") >= 80 && flexAlt59
  && flexSave59.demandRole === "Mid"
  && flexSave59.flexAlternatives >= 1);
els.resetDataBtn.handlers.click();
/* v59: demand role is the role that needs the candidate, not the
   slot role — Vi (meta 80 Jungle) imported as Mid flex elite,
   future Jungle filled, future Mid open. */
let histDemand59 = "match_id,team,side,champion,role,player,result\n";
for (let m = 1; m <= 20; m++) {
  histDemand59 += "m" + m + ",us," + (m % 2 ? "blue" : "red")
    + ",Vi,Mid,OurMid," + (m % 4 ? "win" : "loss") + "\n";
  histDemand59 += "m" + m + ",opponent," + (m % 2 ? "red" : "blue")
    + ",Sejuani,Jungle,OppJg," + (m % 4 ? "loss" : "win") + "\n"; }
A.importCsv(histDemand59, "demand59.csv");
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
["Sejuani","Nocturne","Graves","Viego"].forEach((n, i) =>
  A.state.games[i + 1].ours[1] = n);
const demand59 = A.saveCostDetail(A.champByName("Vi"), null,
  { gameIdx: 0, ourWins: 0, oppWins: 0, scarcity: A.boardScarcity(),
    preserveBias: 50 }, { future: 1 }, "Jungle");
check("save cost priced by scarcest served demand role (Vi flex Mid, future Jungle filled)",
  A.profOf("Vi", "Mid", "pooled") >= 80
  && demand59.demandRole === "Mid" && demand59.save < 0
  && !demand59.noFutureDemand);
els.resetDataBtn.handlers.click();
/* v59: opponent-reserved joint stress matching. */
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 4; A.state.scoreUs = 2; A.state.scoreThem = 2;
let ai59 = 0;
for (let gi = 0; gi < 4 && ai59 < 13; gi++)
  for (let sl = 0; sl < 5 && ai59 < 13; sl++)
    A.state.games[gi].opp[sl] = adcs56[ai59++].name;
A.state.games[4].bans = [adcs56[13].name];
A.state.games[4].banSlots = [0];
A.state.games[4].ours = ["Aatrox","Vi","Ahri",null,"Nautilus"];
A.state.games[4].opp = ["Rumble","Sejuani","Taliyah",null,"Rakan"];
const joint59 = A.rolePoolHealth();
A.render();
check("opponent-reserved joint stress infeasible while our series matching feasible (1 ADC, 2 ADC slots)",
  joint59.seriesMatching.feasible
  && !joint59.opponentReserved.feasible
  && joint59.opponentReserved.atRiskOur.includes("Game 5 ADC")
  && joint59.overall <= 74
  && els.rolePoolHealth.innerHTML.includes("joint stress infeasible")
  && A.buildReport().includes("opponent-reserved stress"));
let stress59 = true, stressGames59 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 71, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked59 = new Set();
  sim.games.forEach(g => { stressGames59++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked59.has(n))) stress59 = false;
    picks.forEach(n => locked59.add(n)); }); }
check("flex-scarcity simulation stress: 10 series / 50 games legal",
  stress59 && stressGames59 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();


/* ---- v60 eligible future slot (EXP82) + per-slot colour coverage ---- */
els.resetDataBtn.handlers.click();
let hist60 = "match_id,team,side,champion,role,player,result\n";
let ri60 = 0, bi60 = 0;
for (let m = 1; m <= 40; m++) {
  const red = m % 2 === 1; let win;
  if (red) { win = ri60 % 4 !== 3; ri60++; }
  else { win = bi60 % 2 === 0; bi60++; }
  hist60 += "m" + m + ",us," + (red ? "red" : "blue") + ","
    + (red ? "Sylas" : "Syndra") + ",Mid,OurMid,"
    + (win ? "win" : "loss") + "\n";
  hist60 += "m" + m + ",opponent," + (red ? "blue" : "red")
    + ",Vi,Jungle,OppJg," + (win ? "loss" : "win") + "\n"; }
A.importCsv(hist60, "side60.csv");
const sylas60 = sides => {
  A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
  A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
  A.state.sides = sides; A.state.side = sides[0];
  return A.saveCostDetail(A.champByName("Sylas"),
    A.profOf("Sylas", "Mid", "red"),
    { gameIdx: 0, ourWins: 0, oppWins: 0, scarcity: A.boardScarcity(),
      preserveBias: 50 }, { future: 1 }, "Mid"); };
const sylasBlue60 = sylas60(["red","blue","blue","blue","blue"]);
const sylasRed60 = sylas60(["red","blue","blue","blue","red"]);
check("red-only elite with all-blue future slots charges quarter hedge, not full (v59 save -2, prof blue 76/red 90)",
  A.profOf("Sylas", "Mid", "blue") === 76
  && A.profOf("Sylas", "Mid", "red") === 90
  && sylasBlue60.save === -1 && !sylasBlue60.eligibleFutureSlot
  && sylasBlue60.demandDiscount === 0.25
  && sylasRed60.save === -2 && sylasRed60.eligibleFutureSlot
  && sylasRed60.demandDiscount === 1);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.sides = ["blue","blue","blue","blue","blue"];
A.state.side = "blue";
check("runway our elite coverage prices slot-game colour (v59 pooled Sylas 84 covered all-blue Mid runway)",
  A.fearlessRunway().rows.find(r => r.role === "Mid")
    .ourComfortLeft === 0);
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
for (let gi = 1; gi < 5; gi++) {
  A.state.games[gi].bans = ["Kai'Sa"]; A.state.games[gi].banSlots = [0]; }
const banned60 = A.saveCostDetail(A.champByName("Kai'Sa"), 87,
  { gameIdx: 0, ourWins: 0, oppWins: 0, scarcity: A.boardScarcity(),
    preserveBias: 50 }, { future: 1 }, "ADC");
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
["Ashe","Varus","Xayah","Caitlyn"].forEach((n, i) =>
  A.state.games[i + 1].ours[3] = n);
const flexMeta60 = A.saveCostDetail(A.champByName("Kai'Sa"),
  A.profOf("Kai'Sa", "Mid"),
  { gameIdx: 0, ourWins: 0, oppWins: 0, scarcity: A.boardScarcity(),
    preserveBias: 50 }, { future: 1 }, "Mid");
check("planned-banned-every-future and meta-elite flex slot charge quarter hedge (v59 both save -2 full)",
  banned60.save === -1 && !banned60.eligibleFutureSlot
  && banned60.demandDiscount === 0.25
  && flexMeta60.save === -1 && !flexMeta60.eligibleFutureSlot
  && flexMeta60.demandRole === "Mid");
let histOpp60 = "match_id,team,side,champion,role,player,result\n";
ri60 = 0; bi60 = 0;
for (let m = 1; m <= 40; m++) {
  const oppRed = m % 2 === 1; let oppWin;
  if (oppRed) { oppWin = ri60 % 4 !== 3; ri60++; }
  else { oppWin = bi60 % 2 === 0; bi60++; }
  histOpp60 += "m" + m + ",opponent," + (oppRed ? "red" : "blue") + ","
    + (oppRed ? "Ahri" : "Syndra") + ",Mid,OppMid,"
    + (oppWin ? "win" : "loss") + "\n";
  histOpp60 += "m" + m + ",us," + (oppRed ? "blue" : "red")
    + ",Vi,Jungle,OurJg," + (oppWin ? "loss" : "win") + "\n"; }
A.importCsv(histOpp60, "opp60.csv");
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.sides = ["blue","blue","blue","blue","blue"];
A.state.side = "blue";
const oppRedRunway60 = A.fearlessRunway().rows
  .find(r => r.role === "Mid").oppComfortLeft;
A.state.sides = ["red","red","red","red","red"]; A.state.side = "red";
const oppBlueRunway60 = A.fearlessRunway().rows
  .find(r => r.role === "Mid").oppComfortLeft;
check("runway opponent elite coverage prices opponent colour per slot game (v59 Ahri 72 blue/92 red covered either)",
  oppRedRunway60 === 1 && oppBlueRunway60 === 0);
els.resetDataBtn.handlers.click();
let histJoint60 = "match_id,team,side,champion,role,player,result\n";
ri60 = 0; bi60 = 0;
for (let m = 1; m <= 40; m++) {
  const oppRed = m % 2 === 1; let oppWin;
  if (oppRed) { oppWin = ri60 % 5 < 3; ri60++; }
  else { oppWin = bi60 % 2 === 0; bi60++; }
  histJoint60 += "m" + m + ",opponent," + (oppRed ? "red" : "blue") + ","
    + (oppRed ? "Rumble" : "Syndra") + ",Mid,OppMid,"
    + (oppWin ? "win" : "loss") + "\n";
  histJoint60 += "m" + m + ",us," + (oppRed ? "blue" : "red")
    + ",Vi,Jungle,OurJg," + (oppWin ? "loss" : "win") + "\n"; }
A.importCsv(histJoint60, "joint60.csv");
const jointBoard60 = side5 => {
  A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
  A.state.game = 4; A.state.scoreUs = 2; A.state.scoreThem = 2;
  A.state.sides = ["blue","red","blue","red",side5];
  A.state.side = side5;
  const mids = A.CHAMPS.filter(c => c.role === "Mid");
  let mi = 0;
  for (let gi = 0; gi < 3 && mi < 14; gi++)
    for (let sl = 0; sl < 5 && mi < 14; sl++)
      A.state.games[gi].opp[sl] = mids[mi++].name;
  A.state.games[4].bans = [mids[14].name];
  A.state.games[4].banSlots = [0];
  A.state.games[4].ours = ["Aatrox","Vi","Ahri","Ashe","Nautilus"];
  A.state.games[4].opp = ["Jax","Sejuani",null,"Varus","Rakan"];
  return A.rolePoolHealth(); };
check("joint opponent flex edge prices opponent colour that game (v59 pooled Rumble edge feasible on blue too)",
  jointBoard60("blue").opponentReserved.feasible
  && !jointBoard60("red").opponentReserved.feasible);
els.resetDataBtn.handlers.click();
let stress60 = true, stressGames60 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 73, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked60 = new Set();
  sim.games.forEach(g => { stressGames60++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked60.has(n))) stress60 = false;
    picks.forEach(n => locked60.add(n)); }); }
check("eligible-slot scarcity simulation stress: 10 series / 50 games legal",
  stress60 && stressGames60 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

/* ---- v61 partial eligible demand scarcity (EXP83) ---- */
els.resetDataBtn.handlers.click();
const partial61 = g5bans => {
  A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
  A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
  A.state.sides = ["blue","red","blue","red","blue"];
  A.state.side = "blue";
  for (let gi = 1; gi < 4; gi++) {
    A.state.games[gi].bans =
      ["Ahri","Taliyah","Orianna","Syndra","Viktor"];
    A.state.games[gi].banSlots = [0,1,2,3,4]; }
  A.state.games[4].bans = g5bans;
  A.state.games[4].banSlots = g5bans.map((_, i) => i);
  const ctx = { ours: [null,null,null,null,null],
    opp: [null,null,null,null,null], comfort: {},
    strategy: "balanced", gameIdx: 0, ourWins: 0, oppWins: 0,
    preserveBias: 100, scarcity: A.boardScarcity() };
  return { ctx,
    detail: A.saveCostDetail(A.champByName("Ahri"),
      A.profOf("Ahri", "Mid", "blue"), ctx, { future: 1 }, "Mid") }; };
const plenty61 = partial61([]);
const fdi61 = A.scoreChampion(A.champByName("Ahri"),
  plenty61.ctx).futureImpact;
check("partial eligible demand prices eligible slots only (v60 hallSurplus -3 factor 1 save -6; Ahri+alternatives eligible only Game 5, surplus +3)",
  plenty61.detail.save === -5
  && plenty61.detail.scarcityFactor === 0.85
  && plenty61.detail.hallSurplus === 3
  && plenty61.detail.eligibleSlots === 1
  && plenty61.detail.futureSlots === 1
  && plenty61.detail.effectiveAlternatives === 4
  && fdi61.eligibleSlots === 1
  && fdi61.verdict.includes("1 eligible future slot"));
const scarce61 = partial61(["Taliyah","Orianna","Syndra"]);
check("partial eligible demand still charges when eligible slot is scarce (only Viktor alternative in Game 5, surplus 0, no discount)",
  scarce61.detail.save === -6
  && scarce61.detail.scarcityFactor === 1
  && scarce61.detail.hallSurplus === 0
  && scarce61.detail.eligibleSlots === 1
  && scarce61.detail.effectiveAlternatives === 1);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"];
A.state.side = "blue";
for (let gi = 1; gi < 5; gi++) {
  A.state.games[gi].bans = ["Kai'Sa"];
  A.state.games[gi].banSlots = [0]; }
const quarter61 = A.saveCostDetail(A.champByName("Kai'Sa"), 87,
  { gameIdx: 0, ourWins: 0, oppWins: 0,
    scarcity: A.boardScarcity(), preserveBias: 50 },
  { future: 1 }, "ADC");
check("no eligible slot keeps v60 quarter hedge over all future slots (eligibleSlots 0, futureSlots 4, save -1)",
  quarter61.save === -1 && quarter61.eligibleSlots === 0
  && quarter61.futureSlots === 4
  && quarter61.demandDiscount === 0.25
  && !quarter61.eligibleFutureSlot);
els.resetDataBtn.handlers.click();
let stress61 = true, stressGames61 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 79, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked61 = new Set();
  sim.games.forEach(g => { stressGames61++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked61.has(n))) stress61 = false;
    picks.forEach(n => locked61.add(n)); }); }
check("partial-eligible scarcity simulation stress: 10 series / 50 games legal",
  stress61 && stressGames61 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

/* ---- v62 relevant-row health overall (EXP84) + eligible
   eliteAlternatives denominator ---- */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 4; A.state.scoreUs = 2; A.state.scoreThem = 2;
A.state.sides = ["blue","red","blue","red","blue"];
A.state.side = "blue";
const byRole62 = r => A.CHAMPS.filter(c => c.role === r).map(c => c.name);
["Top","Jungle","Mid","ADC","Support"].forEach((r, i) => {
  if (r !== "ADC") A.state.games[4].ours[i] = byRole62(r)[0]; });
const adcs62 = byRole62("ADC");
for (let gi = 0; gi < 4; gi++) {
  A.state.games[gi].ours[3] = adcs62[gi];
  A.state.games[gi].opp[3] = adcs62[4 + gi]; }
A.state.games[4].bans = adcs62.slice(8, 13);
A.state.games[4].banSlots = [0,1,2,3,4];
const filled62 = A.rolePoolHealth();
check("filled roles do not dilute health overall (v61 read 90 healthy; only ADC open at health 50)",
  filled62.overall === 50 && filled62.grade === "watch"
  && filled62.relevantRoles.join() === "ADC"
  && filled62.weakestRole === "ADC"
  && filled62.rows.filter(r => r.ourSlotsRemaining === 0)
    .every(r => r.health === 100));
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.side = "blue"; A.render();
const empty62 = A.rolePoolHealth();
check("health overall is 0.75 relevant mean + 0.25 weakest relevant (EXP84 blend25)",
  empty62.relevantRoles.length === 5
  && empty62.overall === Math.min(74, Math.round(
    0.75 * (empty62.rows.reduce((x, r) => x + r.health, 0) / 5)
    + 0.25 * Math.min(...empty62.rows.map(r => r.health))))
  || empty62.overall === Math.round(
    0.75 * (empty62.rows.reduce((x, r) => x + r.health, 0) / 5)
    + 0.25 * Math.min(...empty62.rows.map(r => r.health))));
for (let gi = 1; gi < 4; gi++) {
  A.state.games[gi].bans = ["Ahri","Taliyah","Orianna","Syndra","Viktor"];
  A.state.games[gi].banSlots = [0,1,2,3,4]; }
const denom62 = A.saveCostDetail(A.champByName("Ahri"),
  A.profOf("Ahri", "Mid", "blue"),
  { gameIdx: 0, ourWins: 0, oppWins: 0,
    scarcity: A.boardScarcity(), preserveBias: 100 },
  { future: 1 }, "Mid");
check("eliteAlternatives reads against candidate-eligible slots (v61 all-slot union overstated denominator)",
  denom62.eligibleSlots === 1
  && denom62.eliteAlternatives === denom62.effectiveAlternatives
  && denom62.eliteAlternatives === 4);
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.side = "blue";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const payload62 = A.buildExportPayload();
check("export v63 carries EXP84 basis; v61/v60 plans import, v64 warns",
  payload62.version === 96
  && payload62.model.rolePoolHealthModel.basis.includes("EXP84")
  && payload62.model.futureDraftImpact.basis.includes("v62")
  && payload62.rolePoolHealth.relevantRoles.length === 5
  && payload62.rolePoolHealth.weakestRole !== null
  && (() => { const v61 = JSON.parse(JSON.stringify(payload62));
      v61.version = 61;
      return A.importPlan(JSON.stringify(v61), "plan61.json").ok; })()
  && (() => { const v60 = JSON.parse(JSON.stringify(payload62));
      v60.version = 60;
      return A.importPlan(JSON.stringify(v60), "plan60.json").ok; })()
  && (() => { const v63 = JSON.parse(JSON.stringify(payload62));
      v63.version = 97;
      return A.importPlan(JSON.stringify(v63), "plan63.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress62 = true, stressGames62 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 83, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked62 = new Set();
  sim.games.forEach(g => { stressGames62++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked62.has(n))) stress62 = false;
    picks.forEach(n => locked62.add(n)); }); }
check("relevant-health simulation stress: 10 series / 50 games legal",
  stress62 && stressGames62 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

/* v63: elite-coverage contention disclosure (EXP85). Independent
   per-role coverage stays headline per the pre-registered rule;
   joint total / per-role joint / shared elites ride beside it. */
A.importCsv("champion,games,wins,team,player,role\n"
  + "Ahri,20,16,us,Mid starter,Mid\nAhri,20,16,us,Top starter,Top\n"
  + "Vi,20,16,us,Jungle starter,Jungle\nAshe,20,16,us,ADC starter,ADC\n"
  + "Nautilus,20,16,us,Support starter,Support\n");
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 4; A.state.scoreUs = 2; A.state.scoreThem = 2;
A.state.games[4].ours = [null,"Vi",null,"Ashe","Nautilus"];
A.state.games[4].opp = ["Jax","Sejuani","Syndra","Jinx","Rakan"];
A.render();
const rw63 = A.fearlessRunway();
const top63 = rw63.rows.find(r => r.role === "Top");
const mid63 = rw63.rows.find(r => r.role === "Mid");
check("shared flex elite double count disclosed (v62 read Top 1/1 + Mid 1/1 silently; joint total 1)",
  top63.ourComfortLeft === 1 && mid63.ourComfortLeft === 1
  && top63.ourComfortJoint === 1 && mid63.ourComfortJoint === 0
  && rw63.eliteCoverageContention.ours.independentTotal === 2
  && rw63.eliteCoverageContention.ours.jointTotal === 1
  && rw63.eliteCoverageContention.ours.sharedElites.join() === "Ahri"
  && mid63.flags.some(f => f.includes("elite coverage contention"))
  && A.rolePoolHealth().rows.find(r => r.role === "Mid")
    .ourComfortJoint === 0
  && A.buildReport().includes("Elite coverage contention (EXP85)")
  && A.buildReport().includes("shared elite: Ahri"));
A.importCsv("champion,games,wins,role\nAhri,20,16,Mid\nAhri,20,16,Top\n");
A.state.games[4].ours = ["Jax","Vi","Syndra","Ashe","Nautilus"];
A.state.games[4].opp = [null,"Sejuani",null,"Jinx","Rakan"];
A.render();
const rwOpp63 = A.fearlessRunway();
check("opponent shared elite contention disclosed on their side too",
  rwOpp63.eliteCoverageContention.opp.independentTotal === 2
  && rwOpp63.eliteCoverageContention.opp.jointTotal === 1
  && rwOpp63.eliteCoverageContention.opp.sharedElites.join() === "Ahri"
  && rwOpp63.rows.find(r => r.role === "Mid").oppComfortJoint === 0);
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.side = "blue";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const rwEmpty63 = A.fearlessRunway();
check("no contention on synthetic empty board (independent equals joint)",
  rwEmpty63.eliteCoverageContention.ours.independentTotal
    === rwEmpty63.eliteCoverageContention.ours.jointTotal
  && rwEmpty63.eliteCoverageContention.ours.sharedElites.length === 0
  && rwEmpty63.rows.every(r => r.ourComfortJoint === r.ourComfortLeft));
const payload63 = A.buildExportPayload();
check("export v63 carries EXP85 basis; v62/v61 plans import, v64 warns",
  payload63.version === 96
  && payload63.model.rolePoolHealthModel.basis.includes("EXP85")
  && payload63.fearlessRunway.eliteCoverageContention.ours.jointTotal
    === payload63.fearlessRunway.eliteCoverageContention.ours.independentTotal
  && payload63.rolePoolHealth.eliteCoverageContention !== undefined
  && (() => { const v62 = JSON.parse(JSON.stringify(payload63));
      v62.version = 62;
      return A.importPlan(JSON.stringify(v62), "plan62.json").ok; })()
  && (() => { const v61 = JSON.parse(JSON.stringify(payload63));
      v61.version = 61;
      return A.importPlan(JSON.stringify(v61), "plan61.json").ok; })()
  && (() => { const v64 = JSON.parse(JSON.stringify(payload63));
      v64.version = 97;
      return A.importPlan(JSON.stringify(v64), "plan64.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress63 = true, stressGames63 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 89, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked63 = new Set();
  sim.games.forEach(g => { stressGames63++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked63.has(n))) stress63 = false;
    picks.forEach(n => locked63.add(n)); }); }
check("contention-disclosure simulation stress: 10 series / 50 games legal",
  stress63 && stressGames63 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

/* v64: cross-role scarcity contention (EXP86). A shared flex
   alternative that other future slots must use is not spare. */
A.importCsv("champion,games,wins,team,player,role\n"
  + "Ahri,20,16,us,Mid starter,Mid\nViktor,20,16,us,Mid starter,Mid\n"
  + "Syndra,20,16,us,Mid starter,Mid\nRumble,20,16,us,Mid starter,Mid\n"
  + "Rumble,20,16,us,Top starter,Top\nJax,20,16,us,Top starter,Top\n"
  + "Vi,20,16,us,Jungle starter,Jungle\nAshe,20,16,us,ADC starter,ADC\n"
  + "Nautilus,20,16,us,Support starter,Support\n");
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 100; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.state.games[1].ours = [null,"Vi",null,"Jinx","Rakan"];
A.state.games[2].ours = [null,"Sejuani",null,"Kai'Sa","Leona"];
A.state.games[3].ours = ["Aatrox","Nocturne","Orianna","Ezreal","Karma"];
A.state.games[4].ours = ["Renekton","Xin Zhao","Azir","Varus","Lulu"];
A.render();
const ctx64 = { gameIdx: 0, ourWins: 0, oppWins: 0, preserveBias: 100,
  scarcity: A.boardScarcity() };
const det64 = A.saveCostDetail(A.champByName("Ahri"), 94, ctx64,
  A.STRATEGIES.balanced, "Mid");
const fdi64 = A.futureDraftImpact(A.champByName("Ahri"), 94, ctx64,
  A.STRATEGIES.balanced, 50, det64.save, det64, 0);
check("shared flex alternative not spare for two roles (v63 factor 0.925 raw 5.55; joint surplus 0)",
  det64.roleHallSurplus === 1 && det64.jointHallSurplus === 0
  && det64.hallSurplus === 0 && det64.scarcityFactor === 1
  && det64.raw === 6 && det64.effectiveAlternatives === 2
  && det64.sharedAlternatives.join() === "Rumble"
  && fdi64.jointHallSurplus === 0 && fdi64.roleHallSurplus === 1
  && fdi64.sharedAlternatives.join() === "Rumble"
  && fdi64.verdict.includes("cross-role contention")
  && fdi64.verdict.includes("EXP86"));
A.state.games[2].ours[0] = "K'Sante";
A.render();
const det64b = A.saveCostDetail(A.champByName("Ahri"), 94,
  { gameIdx: 0, ourWins: 0, oppWins: 0, preserveBias: 100,
    scarcity: A.boardScarcity() }, A.STRATEGIES.balanced, "Mid");
check("shared alternative with own-role cover stays spare (exact residual, not naive reservation)",
  det64b.roleHallSurplus === 1 && det64b.jointHallSurplus === 1
  && det64b.scarcityFactor === 0.925
  && det64b.sharedAlternatives.join() === "Rumble");
const jointDirect64 = A.scarcityJointResidual({
  Top: { futureSlots: 1, slotEligible: [["Jax"]] },
  Jungle: { futureSlots: 0, slotEligible: [] },
  Mid: { futureSlots: 2,
    slotEligible: [["Rumble"], ["Ahri","Viktor","Rumble"]] },
  ADC: { futureSlots: 1, slotEligible: [[]] },
  Support: { futureSlots: 0, slotEligible: [] } },
  "Ahri", "Mid", [1]);
const jointUnrelated64 = A.scarcityJointResidual({
  Top: { futureSlots: 0, slotEligible: [] },
  Jungle: { futureSlots: 0, slotEligible: [] },
  Mid: { futureSlots: 2, slotEligible: [
    ["Ahri","Viktor","Syndra"], ["Ahri","Viktor","Syndra"]] },
  ADC: { futureSlots: 1, slotEligible: [[]] },
  Support: { futureSlots: 0, slotEligible: [] } },
  "Ahri", "Mid", [0,1]);
check("joint residual covers same-role cross-slot contention; unrelated empty slot does not tax",
  jointDirect64.surplus === 0
  && jointDirect64.sharedAlternatives.join() === "Rumble"
  && jointUnrelated64.surplus === null
  && jointUnrelated64.sharedAlternatives.length === 0);
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const payload64 = A.buildExportPayload();
check("export v64 carries EXP86 basis and FDI joint fields; v63/v62 plans import, v65 warns",
  payload64.version === 96
  && payload64.model.futureDraftImpact.basis.includes("EXP86")
  && payload64.recommendations.every(r => r.futureImpact
    && "jointHallSurplus" in r.futureImpact
    && "sharedAlternatives" in r.futureImpact)
  && (() => { const v63 = JSON.parse(JSON.stringify(payload64));
      v63.version = 63;
      return A.importPlan(JSON.stringify(v63), "plan63.json").ok; })()
  && (() => { const v62 = JSON.parse(JSON.stringify(payload64));
      v62.version = 62;
      return A.importPlan(JSON.stringify(v62), "plan62.json").ok; })()
  && (() => { const v65 = JSON.parse(JSON.stringify(payload64));
      v65.version = 97;
      return A.importPlan(JSON.stringify(v65), "plan65.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress64 = true, stressGames64 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 97, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked64 = new Set();
  sim.games.forEach(g => { stressGames64++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked64.has(n))) stress64 = false;
    picks.forEach(n => locked64.add(n)); }); }
check("cross-role-scarcity simulation stress: 10 series / 50 games legal",
  stress64 && stressGames64 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();


/* v65: quarter-hedge cross-role contention (EXP87). Hedge demand
   prices shared alternatives by other-slot-first reservation. */
A.importCsv("champion,games,wins,team,player,role\n"
  + "Ahri,20,16,us,Mid starter,Mid\nViktor,20,16,us,Mid starter,Mid\n"
  + "Syndra,20,16,us,Mid starter,Mid\nRumble,20,16,us,Mid starter,Mid\n"
  + "Rumble,20,16,us,Top starter,Top\nJax,20,16,us,Top starter,Top\n"
  + "Vi,20,16,us,Jungle starter,Jungle\nAshe,20,16,us,ADC starter,ADC\n"
  + "Nautilus,20,16,us,Support starter,Support\n");
const hedgeBoard65 = topCover => {
  A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
  A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
  A.state.preserveBias = 100; A.state.strategy = "balanced";
  A.state.sides = ["blue","red","blue","red","blue"];
  A.state.games[1].ours = [null,"Vi",null,"Jinx","Rakan"];
  A.state.games[2].ours = [topCover ? "K'Sante" : null,
    "Sejuani",null,"Kai'Sa","Leona"];
  A.state.games[3].ours = ["Aatrox","Nocturne","Orianna","Ezreal","Karma"];
  A.state.games[4].ours = ["Renekton","Xin Zhao","Azir","Varus","Lulu"];
  A.state.games[1].bans = ["Ahri"]; A.state.games[1].banSlots = [0];
  A.state.games[2].bans = ["Ahri"]; A.state.games[2].banSlots = [0];
  A.render();
  const ctx = { gameIdx: 0, ourWins: 0, oppWins: 0,
    preserveBias: 100, scarcity: A.boardScarcity() };
  const det = A.saveCostDetail(A.champByName("Ahri"), 94, ctx,
    A.STRATEGIES.balanced, "Mid");
  return { ctx, det,
    fdi: A.futureDraftImpact(A.champByName("Ahri"), 94, ctx,
      A.STRATEGIES.balanced, 50, det.save, det, 0) }; };
const hedge65 = hedgeBoard65(false);
check("quarter hedge prices cross-role contention (v64 factor 0.925 raw 1.3875 joint null; hedge surplus 0 raw 1.5)",
  hedge65.det.demandDiscount === 0.25
  && !hedge65.det.eligibleFutureSlot
  && hedge65.det.roleHallSurplus === 1
  && hedge65.det.hedgeHallSurplus === 0
  && hedge65.det.hallSurplus === 0
  && hedge65.det.scarcityFactor === 1
  && hedge65.det.raw === 1.5
  && hedge65.det.effectiveAlternatives === 2
  && hedge65.det.sharedAlternatives.join() === "Rumble"
  && hedge65.fdi.hedgeHallSurplus === 0
  && hedge65.fdi.verdict.includes("quarter hedge")
  && hedge65.fdi.verdict.includes("cross-role contention")
  && hedge65.fdi.verdict.includes("EXP87"));
const hedgeCover65 = hedgeBoard65(true);
check("hedge shared alternative with own-role cover stays spare (other matching takes Jax, Rumble remains; order-dependent reservation)",
  hedgeCover65.det.roleHallSurplus === 1
  && hedgeCover65.det.hedgeHallSurplus === 1
  && hedgeCover65.det.scarcityFactor === 0.925
  && hedgeCover65.det.sharedAlternatives.join() === "Rumble");
const hedgeDirect65 = A.scarcityHedgeResidual({
  Top: { futureSlots: 2, slotEligible: [["Jax","Rumble"],["Jax","Rumble"]] },
  Jungle: { futureSlots: 0, slotEligible: [] },
  Mid: { futureSlots: 2,
    slotEligible: [["Viktor","Syndra","Rumble"],["Viktor","Syndra","Rumble"]] },
  ADC: { futureSlots: 1, slotEligible: [[]] },
  Support: { futureSlots: 0, slotEligible: [] } },
  "Ahri", "Mid");
const hedgeUnrelated65 = A.scarcityHedgeResidual({
  Top: { futureSlots: 0, slotEligible: [] },
  Jungle: { futureSlots: 0, slotEligible: [] },
  Mid: { futureSlots: 2, slotEligible: [
    ["Viktor","Syndra","Rumble"],["Viktor","Syndra","Rumble"]] },
  ADC: { futureSlots: 1, slotEligible: [[]] },
  Support: { futureSlots: 0, slotEligible: [] } },
  "Ahri", "Mid");
check("hedge residual reserves shared alternative; unrelated empty slot does not tax",
  hedgeDirect65.surplus === 0
  && hedgeDirect65.sharedAlternatives.join() === "Rumble"
  && hedgeUnrelated65.surplus === null
  && hedgeUnrelated65.sharedAlternatives.length === 0);
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const payload65 = A.buildExportPayload();
check("export v65 fields still exported at v69; v64/v63 plans import, v82 warns",
  payload65.version === 96
  && payload65.model.futureDraftImpact.basis.includes("EXP87")
  && payload65.recommendations.every(r => r.futureImpact
    && "hedgeHallSurplus" in r.futureImpact
    && "jointHallSurplus" in r.futureImpact
    && "sharedAlternatives" in r.futureImpact)
  && (() => { const v64 = JSON.parse(JSON.stringify(payload65));
      v64.version = 64;
      return A.importPlan(JSON.stringify(v64), "plan64.json").ok; })()
  && (() => { const v63 = JSON.parse(JSON.stringify(payload65));
      v63.version = 63;
      return A.importPlan(JSON.stringify(v63), "plan63.json").ok; })()
  && (() => { const v66 = JSON.parse(JSON.stringify(payload65));
      v66.version = 97;
      return A.importPlan(JSON.stringify(v66), "plan66.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress65 = true, stressGames65 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 101, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked65 = new Set();
  sim.games.forEach(g => { stressGames65++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked65.has(n))) stress65 = false;
    picks.forEach(n => locked65.add(n)); }); }
check("quarter-hedge-contention simulation stress: 10 series / 50 games legal",
  stress65 && stressGames65 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();


/* v66: cross-role option value (EXP88). A candidate serving a
   second role elite is priced min(1,f1+0.25(1-f1)f2), not by the
   scarcest served role alone. */
A.importCsv("champion,games,wins,team,player,role\n"
  + "Rumble,20,16,us,Mid starter,Mid\nRumble,20,16,us,Top starter,Top\n"
  + "Ahri,20,16,us,Mid starter,Mid\nViktor,20,16,us,Mid starter,Mid\n"
  + "Syndra,20,16,us,Mid starter,Mid\nOrianna,20,16,us,Mid starter,Mid\n"
  + "Jax,20,16,us,Top starter,Top\nAatrox,20,16,us,Top starter,Top\n"
  + "Renekton,20,16,us,Top starter,Top\nK'Sante,20,16,us,Top starter,Top\n"
  + "Vi,20,16,us,Jungle starter,Jungle\nAshe,20,16,us,ADC starter,ADC\n"
  + "Nautilus,20,16,us,Support starter,Support\n");
const optionBoard66 = topScarce => {
  A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
  A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
  A.state.preserveBias = 100; A.state.strategy = "balanced";
  A.state.sides = ["blue","red","blue","red","blue"];
  A.state.games[1].ours = [null,"Vi",null,"Jinx","Rakan"];
  A.state.games[2].ours = [null,"Sejuani",null,"Kai'Sa","Leona"];
  A.state.games[3].ours = ["Camille","Nocturne","Azir","Ezreal","Karma"];
  A.state.games[4].ours = ["Gnar","Xin Zhao","Taliyah","Varus","Lulu"];
  if (topScarce) { A.state.games[3].opp[0] = "Aatrox";
    A.state.games[4].opp[0] = "Renekton"; }
  A.render();
  const ctx = { gameIdx: 0, ourWins: 0, oppWins: 0,
    preserveBias: 100, scarcity: A.boardScarcity() };
  const det = A.saveCostDetail(A.champByName("Rumble"), 94, ctx,
    A.STRATEGIES.balanced, "Mid");
  return { ctx, det,
    fdi: A.futureDraftImpact(A.champByName("Rumble"), 94, ctx,
      A.STRATEGIES.balanced, 50, det.save, det, 0) }; };
const option66 = optionBoard66(false);
check("cross-role option prices second served role (v65 factor 0.85 raw 3.4; option factor 0.881875 raw 3.5275)",
  option66.det.baseScarcityFactor === 0.85
  && option66.det.secondDemandRole === "Top"
  && option66.det.secondScarcityFactor === 0.85
  && option66.det.scarcityFactor === 0.881875
  && option66.det.raw === 3.5275
  && option66.fdi.secondDemandRole === "Top"
  && option66.fdi.verdict.includes("cross-role option")
  && option66.fdi.verdict.includes("EXP88"));
const single66 = A.saveCostDetail(A.champByName("Ahri"), 94,
  option66.ctx, A.STRATEGIES.balanced, "Mid");
check("single-role candidate unchanged by option pricing (factor 0.85, no second role)",
  single66.scarcityFactor === 0.85
  && single66.baseScarcityFactor === 0.85
  && single66.secondDemandRole === null
  && single66.secondScarcityFactor === null);
const optionCap66 = optionBoard66(true);
check("option pricing capped at 1 when scarcest served role has no discount",
  optionCap66.det.demandRole === "Top"
  && optionCap66.det.baseScarcityFactor === 1
  && optionCap66.det.secondDemandRole === "Mid"
  && optionCap66.det.scarcityFactor === 1);
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const payload66 = A.buildExportPayload();
check("export v66 fields still exported at v69; v65/v64 plans import, v82 warns",
  payload66.version === 96
  && payload66.model.futureDraftImpact.basis.includes("EXP88")
  && payload66.recommendations.every(r => r.futureImpact
    && "secondDemandRole" in r.futureImpact
    && "secondScarcityFactor" in r.futureImpact
    && "baseScarcityFactor" in r.futureImpact)
  && (() => { const v65 = JSON.parse(JSON.stringify(payload66));
      v65.version = 65;
      return A.importPlan(JSON.stringify(v65), "plan65.json").ok; })()
  && (() => { const v64 = JSON.parse(JSON.stringify(payload66));
      v64.version = 64;
      return A.importPlan(JSON.stringify(v64), "plan64.json").ok; })()
  && (() => { const v67 = JSON.parse(JSON.stringify(payload66));
      v67.version = 97;
      return A.importPlan(JSON.stringify(v67), "plan67.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress66 = true, stressGames66 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 103, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked66 = new Set();
  sim.games.forEach(g => { stressGames66++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked66.has(n))) stress66 = false;
    picks.forEach(n => locked66.add(n)); }); }
check("cross-role-option simulation stress: 10 series / 50 games legal",
  stress66 && stressGames66 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

/* v67: third served role in cross-role option pricing (EXP89).
   v66 priced only the two scarcest served roles, so a three-role
   elite candidate read identical to a two-role candidate. */
A.importCsv("champion,games,wins,team,player,role\n"
  + "Rumble,20,16,us,Mid starter,Mid\nRumble,20,16,us,Top starter,Top\n"
  + "Rumble,20,16,us,Jungle starter,Jungle\n"
  + "Ahri,20,16,us,Mid starter,Mid\nViktor,20,16,us,Mid starter,Mid\n"
  + "Syndra,20,16,us,Mid starter,Mid\nOrianna,20,16,us,Mid starter,Mid\n"
  + "Jax,20,16,us,Top starter,Top\nAatrox,20,16,us,Top starter,Top\n"
  + "Renekton,20,16,us,Top starter,Top\nK'Sante,20,16,us,Top starter,Top\n"
  + "Vi,20,16,us,Jungle starter,Jungle\n"
  + "Lee Sin,20,16,us,Jungle starter,Jungle\n"
  + "Xin Zhao,20,16,us,Jungle starter,Jungle\n"
  + "Nocturne,20,16,us,Jungle starter,Jungle\n"
  + "Ashe,20,16,us,ADC starter,ADC\n"
  + "Nautilus,20,16,us,Support starter,Support\n");
const optionBoard67 = (jungleOpen, topScarce) => {
  A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
  A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
  A.state.preserveBias = 100; A.state.strategy = "balanced";
  A.state.sides = ["blue","red","blue","red","blue"];
  A.state.games[1].ours = [null, jungleOpen ? null : "Sejuani",
    null, "Jinx", "Rakan"];
  A.state.games[2].ours = [null, jungleOpen ? null : "Maokai",
    null, "Kai'Sa", "Leona"];
  A.state.games[3].ours = ["Camille","Graves","Azir","Ezreal","Karma"];
  A.state.games[4].ours = ["Gnar","Kindred","Taliyah","Varus","Lulu"];
  if (topScarce) { A.state.games[3].opp[0] = "Aatrox";
    A.state.games[4].opp[0] = "Renekton"; }
  A.render();
  const ctx = { gameIdx: 0, ourWins: 0, oppWins: 0,
    preserveBias: 100, scarcity: A.boardScarcity() };
  const det = A.saveCostDetail(A.champByName("Rumble"), 94, ctx,
    A.STRATEGIES.balanced, "Mid");
  return { ctx, det,
    fdi: A.futureDraftImpact(A.champByName("Rumble"), 94, ctx,
      A.STRATEGIES.balanced, 50, det.save, det, 0) }; };
const option67 = optionBoard67(true, false);
check("third served role prices option value (v66 factor 0.881875 raw 3.5275; third-role factor 0.888150390625 raw 3.5526015625)",
  option67.det.baseScarcityFactor === 0.85
  && option67.det.secondDemandRole === "Top"
  && option67.det.thirdDemandRole === "Jungle"
  && option67.det.thirdScarcityFactor === 0.85
  && option67.det.optionDemandRoles.join() === "Top,Jungle"
  && option67.det.scarcityFactor === 0.888150390625
  && option67.det.raw === 3.5526015625
  && option67.fdi.thirdDemandRole === "Jungle"
  && option67.fdi.verdict.includes("third-role option EXP89"));
const twoRole67 = optionBoard67(false, false);
check("two-role candidate unchanged by third-role pricing (factor 0.881875, no third role)",
  twoRole67.det.scarcityFactor === 0.881875
  && twoRole67.det.raw === 3.5275
  && twoRole67.det.thirdDemandRole === null
  && twoRole67.det.thirdScarcityFactor === null
  && twoRole67.det.optionDemandRoles.join() === "Top");
const optionCap67 = optionBoard67(true, true);
check("third-role option capped at 1 when scarcest served role has no discount",
  optionCap67.det.demandRole === "Top"
  && optionCap67.det.baseScarcityFactor === 1
  && optionCap67.det.thirdDemandRole !== null
  && optionCap67.det.scarcityFactor === 1);
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const payload67 = A.buildExportPayload();
check("export carries EXP89 basis and FDI third-role fields; v66/v65 plans import, v82 warns",
  payload67.version === 96
  && payload67.model.futureDraftImpact.basis.includes("EXP89")
  && payload67.recommendations.every(r => r.futureImpact
    && "thirdDemandRole" in r.futureImpact
    && "thirdScarcityFactor" in r.futureImpact
    && "optionDemandRoles" in r.futureImpact)
  && (() => { const v66 = JSON.parse(JSON.stringify(payload67));
      v66.version = 66;
      return A.importPlan(JSON.stringify(v66), "plan66.json").ok; })()
  && (() => { const v65 = JSON.parse(JSON.stringify(payload67));
      v65.version = 65;
      return A.importPlan(JSON.stringify(v65), "plan65.json").ok; })()
  && (() => { const v70 = JSON.parse(JSON.stringify(payload67));
      v70.version = 97;
      return A.importPlan(JSON.stringify(v70), "plan70.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress67 = true, stressGames67 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 107, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked67 = new Set();
  sim.games.forEach(g => { stressGames67++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked67.has(n))) stress67 = false;
    picks.forEach(n => locked67.add(n)); }); }
check("third-role-option simulation stress: 10 series / 50 games legal",
  stress67 && stressGames67 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();


/* v68: imported free-text safety. v67 rendered an imported player
   name unescaped into poolDepth (stored XSS, autosave-persisted),
   a crafted plan lastImport injected via ok/line and crashed
   render() when skipped/notes/syntheticRemainder were not arrays,
   and a newline in a source label injected a Markdown heading
   into the report. */
const xss68 = '<img src=x onerror=alert(1)>';
A.importCsv('champion,games,wins,team,player,role\nAhri,20,16,us,"'
  + xss68 + '",Mid\n');
check("imported player name renders escaped, not as markup (v67 stored XSS)",
  A.ourPool()[0].player === xss68
  && !els.poolDepth.innerHTML.includes(xss68)
  && els.poolDepth.innerHTML.includes("&lt;img src=x onerror=alert(1)&gt;"));
const base68 = A.buildExportPayload();
const crafted68 = mut => { const pl = JSON.parse(JSON.stringify(base68));
  mut(pl); return A.importPlan(JSON.stringify(pl), "crafted.json"); };
let craftedOk68 = true;
try {
  crafted68(pl => { pl.lastImport = { ok: xss68, kind: "comfort",
    source: "x", oppOk: 1, ourOk: 1, skipped: [] }; });
  craftedOk68 = craftedOk68 && A.lastImport.ok === 0
    && !els.importPreview.innerHTML.includes(xss68);
  crafted68(pl => { pl.lastImport = { ok: 1, source: "x", skipped: "nope" }; });
  craftedOk68 = craftedOk68 && Array.isArray(A.lastImport.skipped)
    && A.lastImport.skipped.length === 0;
  crafted68(pl => { pl.lastImport = { ok: 1, source: "x" }; });
  crafted68(pl => { pl.lastImport = { ok: 1, source: "x",
    notes: "hello", syntheticRemainder: "y", skipped: [] }; });
  craftedOk68 = craftedOk68 && A.lastImport.notes.length === 0
    && A.lastImport.syntheticRemainder.length === 0;
  crafted68(pl => { pl.lastImport = { ok: 1, source: "x",
    skipped: [{ line: xss68, row: "r", reason: "z" }] }; });
  craftedOk68 = craftedOk68 && A.lastImport.skipped[0].line === 0
    && !els.importPreview.innerHTML.includes(xss68);
  crafted68(pl => { pl.ourPoolOverride = [{ role: "Mid",
    player: xss68, picks: [["Ahri", 90]] }]; });
  craftedOk68 = craftedOk68
    && !els.poolDepth.innerHTML.includes(xss68);
} catch (e) { craftedOk68 = false; }
check("crafted plan lastImport/player cannot inject or crash render (4 crash shapes + 3 injections in v67)",
  craftedOk68);
const legit68 = A.sanitizeLastImport({ ok: 8, oppOk: 5, ourOk: 3,
  kind: "match", matches: 4, source: "grid.csv",
  notes: ["note one"], syntheticRemainder: ["macro obj"],
  mapping: { champion: "champion" },
  skipped: [{ line: 3, row: "Bad,1,2", reason: "unknown" }] });
check("legitimate lastImport provenance survives sanitising intact",
  legit68.ok === 8 && legit68.kind === "match" && legit68.matches === 4
  && legit68.source === "grid.csv" && legit68.notes[0] === "note one"
  && legit68.syntheticRemainder[0] === "macro obj"
  && legit68.mapping.champion === "champion"
  && legit68.skipped[0].line === 3
  && legit68.skipped[0].reason === "unknown"
  && A.sanitizeLastImport(null) === null
  && A.sanitizeLastImport("x") === null);
crafted68(pl => { pl.comfortOverride = { Ahri: [10, 6] };
  pl.dataSource = "x\n# INJECTED68"; });
A.importCsv('champion,games,wins,team,player,role\n'
  + 'Ahri,20,16,us,"Evil\nPlayer",Mid\n');
check("control characters stripped from source labels and player names (no report heading injection)",
  !A.buildReport().split("\n").some(l => l.trim() === "# INJECTED68")
  && A.ourPool()[0].player === "Evil Player"
  && A.cleanTextLabel(" a\t b\nc ", 60) === "a b c");
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const payload68 = A.buildExportPayload();
check("export v81 carries importSafety basis; v67/v66 plans import, v82 warns",
  payload68.version === 96
  && payload68.model.importSafety.includes("stored XSS")
  && (() => { const v67 = JSON.parse(JSON.stringify(payload68));
      v67.version = 67;
      return A.importPlan(JSON.stringify(v67), "plan67.json").ok; })()
  && (() => { const v66 = JSON.parse(JSON.stringify(payload68));
      v66.version = 66;
      return A.importPlan(JSON.stringify(v66), "plan66.json").ok; })()
  && (() => { const v70 = JSON.parse(JSON.stringify(payload68));
      v70.version = 97;
      return A.importPlan(JSON.stringify(v70), "plan70.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress68 = true, stressGames68 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 109, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked68 = new Set();
  sim.games.forEach(g => { stressGames68++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked68.has(n))) stress68 = false;
    picks.forEach(n => locked68.add(n)); }); }
check("import-safety simulation stress: 10 series / 50 games legal",
  stress68 && stressGames68 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();


/* v69: bounded skipped-row provenance + bidi/format label cleaning.
   v68 kept every rejected CSV row verbatim in lastImport: 20,000
   unknown-champion rows in a 180 KB file amplified to a 3.79 MB
   autosave / 3.91 MB export (~26k rows exceeds the typical 5 MB
   localStorage quota, autosave then fails silently), one 200 KB
   rejected row rendered a 401 KB preview, and U+202E bidi controls
   survived cleanTextLabel into the pool table/report. */
const bigCsv69 = "champion,games,wins\n"
  + "Nope,1,1\n".repeat(20000) + "Ahri,10,6\n";
A.importCsv(bigCsv69, "big69.csv");
check("skipped provenance capped at 50 retained with true skippedTotal (v68: 20000 retained, 3.79 MB autosave)",
  A.lastImport.ok === 1
  && A.lastImport.skipped.length === A.MAX_SKIPPED_RETAINED
  && A.lastImport.skippedTotal === 20000
  && els.importPreview.innerHTML.includes("20000 rows skipped (first 50 retained)")
  && A.buildReport().includes("20000 rows skipped/clamped")
  && JSON.stringify(A.buildExportPayload()).length < 200000);
A.importCsv("champion,games,wins\n" + "X".repeat(200000)
  + ",1,1\nAhri,10,6\n", "huge-row69.csv");
check("single huge rejected row truncated in retained provenance and preview (v68: 200004-char row, 401 KB preview)",
  A.lastImport.skipped.length === 1
  && A.lastImport.skipped[0].row.length <= 200
  && els.importPreview.innerHTML.length < 10000);
const legit69 = A.sanitizeLastImport({ ok: 3, kind: "match",
  source: "grid.csv", skippedTotal: 20000,
  comfortSideMatches: 7, macroObjPoints: 4, lanePairs: 2,
  halfLife: 30, recencyBasis: "date",
  skipped: [{ line: 3, row: "Bad,1,2", reason: "unknown" }] });
check("sanitizeLastImport keeps skippedTotal and match provenance fields (v68 whitelist dropped them)",
  legit69.skippedTotal === 20000
  && legit69.comfortSideMatches === 7
  && legit69.macroObjPoints === 4 && legit69.lanePairs === 2
  && legit69.halfLife === 30 && legit69.recencyBasis === "date"
  && A.sanitizeLastImport({ skipped: [{ line: 1, row: "r",
      reason: "x" }], skippedTotal: 0 }).skippedTotal === 1);
A.importCsv('champion,games,wins,team,player,role\n'
  + 'Ahri,20,16,us,"A\u202Eevil\u2066B",Mid\n');
check("bidi/format controls stripped from player labels, ZWJ kept (v68 kept U+202E)",
  A.ourPool()[0].player === "A evil B"
  && !A.buildReport().includes("\u202E")
  && A.cleanTextLabel("a\u200Db", 60) === "a\u200Db"
  && A.cleanTextLabel("x\uFEFFy\u00ADz", 60) === "x y z");
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const payload69 = A.buildExportPayload();
check("export v81 carries bounded-provenance importSafety; v68/v67 plans import, v82 warns",
  payload69.version === 96
  && payload69.model.importSafety.includes("skippedTotal")
  && (() => { const v68 = JSON.parse(JSON.stringify(payload69));
      v68.version = 68;
      return A.importPlan(JSON.stringify(v68), "plan68.json").ok; })()
  && (() => { const v67 = JSON.parse(JSON.stringify(payload69));
      v67.version = 67;
      return A.importPlan(JSON.stringify(v67), "plan67.json").ok; })()
  && (() => { const v70 = JSON.parse(JSON.stringify(payload69));
      v70.version = 97;
      return A.importPlan(JSON.stringify(v70), "plan70.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress69 = true, stressGames69 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 113, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked69 = new Set();
  sim.games.forEach(g => { stressGames69++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked69.has(n))) stress69 = false;
    picks.forEach(n => locked69.add(n)); }); }
check("bounded-provenance simulation stress: 10 series / 50 games legal",
  stress69 && stressGames69 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

/* v70: bounded notes/mapping provenance. v69 capped skipped rows
   but notes were pushed per row and kept whole: 20,000 duplicate
   flex-comfort rows (460 KB) produced 20,000 identical notes,
   2.37 MB autosave / 4.82 MB export; 20,000 duplicate macro rate
   rows (320 KB) 1.67 MB autosave; a 200 KB metric label that
   normalises to first_dragon and a 200 KB header alias entered
   notes/mapping verbatim. */
A.importCsv("champion,games,wins,team,role\n"
  + "Ahri,10,5,opponent,Top\n".repeat(20000), "flex70.csv");
check("duplicate flex notes deduplicated (v69: 20000 notes, 2.37 MB autosave, 4.82 MB export)",
  A.lastImport.notes.length === 1 && A.lastImport.notesTotal === 1
  && A.lastImport.notes[0].includes("credited in their Top slot")
  && els.importPreview.innerHTML.length < 10000
  && (store["draftlens-v2"] || "").length < 50000
  && JSON.stringify(A.buildExportPayload()).length < 200000);
A.importCsv("metric,value\n" + "first_dragon,55\n".repeat(20000),
  "macro70.csv");
const macroDup70 = A.lastImport.notes.length === 1
  && A.lastImport.notesTotal === 1
  && els.importPreview.innerHTML.length < 10000;
A.importCsv("metric,value\nfirst_dragon" + " _".repeat(100000)
  + ",55\n", "macro-huge70.csv");
check("duplicate macro rate notes deduplicated, metric label canonicalised (v69: 20000 notes; 200080-char note)",
  macroDup70 && A.lastImport.notes.length === 1
  && A.lastImport.notes[0].startsWith("firstDragon imported as a rate")
  && A.lastImport.notes[0].length < 200
  && els.importPreview.innerHTML.length < 10000);
A.importCsv("champion" + " _".repeat(100000)
  + ",games,wins\nAhri,10,5\n", "header70.csv");
check("mapping header labels truncated to 80 (v69: 200053-char mapping, 202 KB autosave)",
  A.lastImport.mapping.champion.length <= 80
  && els.importPreview.innerHTML.length < 10000
  && (store["draftlens-v2"] || "").length < 50000);
const champs70 = ["Ahri","Akali","Alistar","Amumu","Anivia","Annie",
  "Aphelios","Ashe","Azir","Bard","Blitzcrank","Brand","Braum",
  "Caitlyn","Camille","Cassiopeia","Darius","Diana","Draven","Ekko"];
const rows70 = [];
champs70.forEach(c => ["Top","Jungle","Mid","ADC","Support"]
  .forEach(r => rows70.push(c + ",10,5,opponent," + r)));
A.importCsv("champion,games,wins,team,role\n" + rows70.join("\n")
  + "\n", "distinct70.csv");
check("distinct notes capped at 50 retained with true notesTotal, sanitize keeps it",
  A.lastImport.notes.length === A.MAX_NOTES_RETAINED
  && A.lastImport.notesTotal === 81
  && els.importPreview.innerHTML.includes(
    "first 50 of 81 distinct notes retained")
  && A.buildReport().includes(
    "first 50 of 81 distinct notes retained")
  && A.sanitizeLastImport({ ok: 1, source: "x", notesTotal: 81,
      notes: A.lastImport.notes }).notesTotal === 81
  && A.boundedNotes(["a", "a", "b"]).notesTotal === 2);
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const payload70 = A.buildExportPayload();
check("export v81 carries bounded-notes importSafety; v69/v68 plans import, v82 warns",
  payload70.version === 96
  && payload70.model.importSafety.includes("notesTotal")
  && (() => { const v69 = JSON.parse(JSON.stringify(payload70));
      v69.version = 69;
      return A.importPlan(JSON.stringify(v69), "plan69.json").ok; })()
  && (() => { const v68 = JSON.parse(JSON.stringify(payload70));
      v68.version = 68;
      return A.importPlan(JSON.stringify(v68), "plan68.json").ok; })()
  && (() => { const v71 = JSON.parse(JSON.stringify(payload70));
      v71.version = 97;
      return A.importPlan(JSON.stringify(v71), "plan71.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress70 = true, stressGames70 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 127, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked70 = new Set();
  sim.games.forEach(g => { stressGames70++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked70.has(n))) stress70 = false;
    picks.forEach(n => locked70.add(n)); }); }
check("bounded-notes simulation stress: 10 series / 50 games legal",
  stress70 && stressGames70 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();


/* v71: disclosed truncation. v70 silently capped the imported
   starter pool at 12 player-role rows x 12 picks (20 distinct our
   players reported as "20 imported picks", 12 retained; one player
   with 30 picks kept 12, no note), sliced the raw prefix before
   filtering (12 invalid plan rows ahead of valid ones discarded
   the valid rows and silently restored synthetic starters), and
   capped lane history at 600 pairs (700-pair plan imported with
   dropped=0, no warning). Caps now bind valid rows/entries only
   and every import path discloses retained/total. */
const players71 = ["champion,games,wins,team,player,role"];
for (let i = 1; i <= 20; i++)
  players71.push("Ahri,10,6,us,Player" + i + ",Mid");
A.importCsv(players71.join("\n"), "players71.csv");
check("pool row truncation disclosed in notes/preview/report (v70: 20 reported, 12 kept, silent)",
  A.ourPool().length === A.MAX_OUR_POOL_ROWS
  && A.lastImport.notes.some(n => n.includes("retained 12/20 rows")
    && n.includes("8 row(s) and 8 pick(s) not retained"))
  && els.importPreview.innerHTML.includes("retained 12/20 rows")
  && A.buildReport().includes("retained 12/20 rows")
  && els.msg.textContent.includes("starter pool truncated"));
const solo71 = ["champion,games,wins,team,player,role"];
A.CHAMPS.slice(0, 30).forEach((c, i) =>
  solo71.push(c.name + "," + (10 + i) + "," + (5 + i) + ",us,Solo,Mid"));
A.importCsv(solo71.join("\n"), "solo71.csv");
check("pool pick truncation disclosed, highest-proficiency picks retained (v70: 30 reported, 12 kept, silent)",
  A.ourPool().length === 1
  && A.ourPool()[0].picks.length === A.MAX_OUR_POOL_PICKS
  && A.lastImport.notes.some(n => n.includes("retained 1/1 rows")
    && n.includes("12/30 picks")
    && n.includes("18 pick(s) not retained")));
const plan71 = A.buildExportPayload();
plan71.ourPoolOverride = [
  ...Array.from({ length: 12 }, () =>
    ({ role: "Mid", player: "Bad", picks: [["Nope", 90]] })),
  { role: "Mid", player: "RealMid", picks: [["Ahri", 90]] },
  { role: "Top", player: "RealTop", picks: [["Aatrox", 88]] }];
const imp71a = A.importPlan(JSON.stringify(plan71), "plan71a.json");
check("invalid pool rows no longer crowd out valid rows (v70: synthetic starters silently restored)",
  imp71a.ok && A.ourPool().length === 2
  && A.ourPool().map(r => r.player).join() === "RealMid,RealTop"
  && !imp71a.warnings.some(w => w.includes("truncated")));
const plan71b = A.buildExportPayload();
plan71b.ourPoolOverride = Array.from({ length: 20 }, (_, i) =>
  ({ role: "Mid", player: "PlanP" + (i + 1), picks: [["Ahri", 90]] }));
const laneEntries71 = [];
outer71: for (const role of ["Top","Jungle","Mid","ADC","Support"]) {
  const pool71 = A.CHAMPS.filter(c => c.role === role);
  for (const a of pool71) for (const b of pool71) {
    if (a.name === b.name) continue;
    laneEntries71.push({ role: role, ours: a.name, theirs: b.name,
      games: 5, wins: 3, rawGames: 5, rawWins: 3 });
    if (laneEntries71.length >= 700) break outer71; } }
plan71b.laneHistory = { baseline: 0.5, matches: 700,
  entries: laneEntries71 };
const imp71b = A.importPlan(JSON.stringify(plan71b), "plan71b.json");
check("plan import warns on pool and lane truncation with retained/total (v70: dropped=0, no warning)",
  imp71b.ok && A.ourPool().length === 12
  && A.laneHistory.entries.length === 600
  && imp71b.warnings.some(w => w.includes("retained 12/20 rows"))
  && imp71b.warnings.some(w => w.includes("retained 600/700 pairs")
    && w.includes("100 lowest-games pair(s) not retained"))
  && els.msg.textContent.includes("lane history truncated"));
const prof71 = A.derivedProficiency(10, 6);
const pool71 = [{ role: "Mid", player: "RealMid",
  picks: [["Ahri", prof71]] }];
const junk71 = Array.from({ length: 240 }, () =>
  ({ player: "Junk", role: "Mid", name: "Nope",
     pooled: [10, 6], blue: [6, 4], red: [4, 2], unknown: [0, 0],
     phase1: 6, phase2: 4 }));
const side71 = A.sanitizeOurPoolSide({ matches: { blue: 10, red: 10,
    unknown: 0 }, rawMatches: { blue: 10, red: 10, unknown: 0 },
  entries: junk71.concat([{ player: "RealMid", role: "Mid",
    name: "Ahri", pooled: [10, 6], blue: [6, 4], red: [4, 2],
    unknown: [0, 0] }]) }, pool71);
const phase71 = A.sanitizeOurPoolPhase({ entries: junk71.concat([
  { player: "RealMid", role: "Mid", name: "Ahri", pooled: [10, 6],
    phase1: 6, phase2: 4 }]) }, pool71);
check("side/phase split caps bind valid entries, not raw prefix (v70: 240 invalid entries hid the valid one)",
  side71 && side71.entries.length === 1
  && side71.entries[0].name === "Ahri"
  && phase71 && phase71.entries.length === 1
  && A.sanitizeOurPoolDetail(plan71b.ourPoolOverride).droppedRows === 8
  && A.sanitizeLaneHistoryDetail(plan71b.laneHistory).droppedPairs === 100);
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const payload71 = A.buildExportPayload();
check("export v81 carries disclosed-truncation importSafety; v70/v69 plans import, v82 warns",
  payload71.version === 96
  && payload71.model.importSafety.includes("retention caps disclosed")
  && (() => { const v70 = JSON.parse(JSON.stringify(payload71));
      v70.version = 70;
      return A.importPlan(JSON.stringify(v70), "plan70.json").ok; })()
  && (() => { const v69 = JSON.parse(JSON.stringify(payload71));
      v69.version = 69;
      return A.importPlan(JSON.stringify(v69), "plan69.json").ok; })()
  && (() => { const v72 = JSON.parse(JSON.stringify(payload71));
      v72.version = 97;
      return A.importPlan(JSON.stringify(v72), "plan72.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress71 = true, stressGames71 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 131, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked71 = new Set();
  sim.games.forEach(g => { stressGames71++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked71.has(n))) stress71 = false;
    picks.forEach(n => locked71.add(n)); }); }
check("disclosed-truncation simulation stress: 10 series / 50 games legal",
  stress71 && stressGames71 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

/* v72: plan-import drop disclosure beyond pool/lane. v71 silently
   truncated a shared plan to 40 added champions (50 valid added
   champions imported dropped=0, warnings=[], and a board pick
   naming the 50th quietly emptied), dropped unknown/invalid
   comfortOverride/champOverride/macro entries uncounted, and
   discarded whole inconsistent split/prior datasets with no
   warning, so synthetic/pooled pricing was kept invisibly. */
const added72 = [];
for (let i = 0; i < 50; i++)
  added72.push({ name: "Newchamp" + String.fromCharCode(65 + (i % 26))
      + String.fromCharCode(97 + Math.floor(i / 26)),
    role: ["Top","Jungle","Mid","ADC","Support"][i % 5],
    meta: 80, early: 70, mid: 78, late: 76, dmg: "AD", tags: [],
    supplied: ["meta"] });
const plan72a = A.buildExportPayload();
plan72a.addedChamps = added72;
plan72a.games[0].ours[0] = added72[49].name;
const imp72a = A.importPlan(JSON.stringify(plan72a), "added72.json");
check("added-champion cap truncation disclosed with retained/total (v71: 50 valid, 40 kept, dropped=0, no warning)",
  imp72a.ok && A.addedChamps.length === A.MAX_ADDED_CHAMPS
  && A.state.games[0].ours[0] === null && imp72a.dropped === 1
  && imp72a.warnings.some(w => w.includes("retained 40/50 valid added champions")
    && w.includes("10 over the cap"))
  && els.msg.textContent.includes("added champions not fully retained")
  && A.sanitizeAddedChampsDetail(added72).droppedCap === 10);
const plan72b = A.buildExportPayload();
plan72b.addedChamps = [
  { name: "Dupone", role: "Mid", meta: 80, supplied: ["meta"] },
  { name: "Dup One", role: "Top", meta: 90, supplied: ["meta"] },
  { name: "Ahri", role: "Mid", meta: 90, supplied: ["meta"] },
  { name: "!!", role: "Mid" }];
const imp72b = A.importPlan(JSON.stringify(plan72b), "dup72.json");
check("invalid/duplicate/bundled added champions counted and disclosed (v71: silent)",
  imp72b.ok && A.addedChamps.length === 1
  && imp72b.warnings.some(w => w.includes("retained 1/1 valid added champions")
    && w.includes("3 invalid/duplicate/bundled entries dropped")));
const plan72c = A.buildExportPayload();
plan72c.addedChamps = [];
plan72c.comfortOverride = { Ahri: [10, 6], NopeChamp: [20, 20],
  Syndra: "junk", Orianna: [0, 0] };
plan72c.champOverride = { Ahri: { meta: 88 },
  NopeChamp: { meta: 99 }, Syndra: { meta: 999 } };
plan72c.macroOverride = { metrics: { firstDragon: { games: 10, wins: 8 },
    firstHerald: { games: -3, wins: 9 } },
  gold15: { value: 99999, games: 10 }, obj: [], heat: null };
const imp72c = A.importPlan(JSON.stringify(plan72c), "drops72.json");
check("comfort/champ/macro entry drops disclosed with retained/total (v71: dropped=0, warnings=[])",
  imp72c.ok
  && imp72c.warnings.some(w => w.includes("comfortOverride: retained 1/4 entries"))
  && imp72c.warnings.some(w => w.includes("champOverride: retained 1/3 entries"))
  && imp72c.warnings.some(w => w.includes(
    "macroOverride metric/gold entries: retained 1/3")));
const plan72d = A.buildExportPayload();
plan72d.addedChamps = [];
plan72d.comfortOverride = { Ahri: [10, 6] };
plan72d.comfortSide = { matches: { blue: 10, red: 10, unknown: 0 },
  rawMatches: { blue: 10, red: 10, unknown: 0 },
  entries: { Ahri: { Mid: { blue: [9, 9], red: [9, 9],
    unknown: [0, 0] } } } };
plan72d.banPrior = { matches: 10,
  counts: { Ahri: 10, Syndra: 10, Orianna: 10, Viktor: 10,
    Azir: 10, Jinx: 10 } };
const imp72d = A.importPlan(JSON.stringify(plan72d), "whole72.json");
check("whole inconsistent split/prior datasets named when discarded (v71: comfortSide/banPrior silently null)",
  imp72d.ok && A.comfortSide === null && A.banPrior === null
  && imp72d.warnings.some(w => w.includes("comfortSide discarded whole"))
  && imp72d.warnings.some(w => w.includes("banPrior discarded whole")));
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const legit72 = A.importPlan(
  JSON.stringify(A.buildExportPayload()), "legit72.json");
check("legitimate export round-trips with no drop warnings (empty/absent fields stay silent)",
  legit72.ok && legit72.warnings.length === 0
  && A.planEntryDropNote("comfortOverride", {}, null) === ""
  && A.planDatasetDiscardedNote("comfortSide", null, null) === ""
  && A.addedChampsDropNote(A.sanitizeAddedChampsDetail([])) === "");
const payload72 = A.buildExportPayload();
check("export v81 carries plan-drop importSafety; v71/v70 plans import, v82 warns",
  payload72.version === 96
  && payload72.model.importSafety.includes("plan-import drops disclosed")
  && (() => { const v71 = JSON.parse(JSON.stringify(payload72));
      v71.version = 71;
      return A.importPlan(JSON.stringify(v71), "plan71.json").ok; })()
  && (() => { const v70 = JSON.parse(JSON.stringify(payload72));
      v70.version = 70;
      return A.importPlan(JSON.stringify(v70), "plan70.json").ok; })()
  && (() => { const v73 = JSON.parse(JSON.stringify(payload72));
      v73.version = 97;
      return A.importPlan(JSON.stringify(v73), "plan73.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress72 = true, stressGames72 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 139, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked72 = new Set();
  sim.games.forEach(g => { stressGames72++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked72.has(n))) stress72 = false;
    picks.forEach(n => locked72.add(n)); }); }
check("plan-drop-disclosure simulation stress: 10 series / 50 games legal",
  stress72 && stressGames72 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

/* v73: nested/partial plan-import drop disclosure. v72 counted
   keyed entries and whole datasets, but drops inside a retained
   entry/dataset imported with warnings=[] (probe: comfort role
   entries 2/5, champ fields 3/5 + tags 6/9, macro cells 6/12,
   banPrior counts 1/4 with bySide/byPhase discarded under a
   retained pooled prior, split role/entry lists partial,
   invalid pool/lane entries beside valid ones). */
const plan73a = A.buildExportPayload();
plan73a.addedChamps = [];
plan73a.comfortOverride = { Ahri: { Mid: [10, 6], Top: [0, 0],
    Coach: [5, 5] }, Syndra: { Mid: [8, 4], Jungle: "junk" } };
plan73a.champOverride = { Ahri: { meta: 999, early: 70, dmg: "XX",
    tags: ["dive", "bogus", "dive", "pick", "poke", "engage",
      "peel", "carry", "burst"] }, Syndra: { meta: 88 } };
const imp73a = A.importPlan(JSON.stringify(plan73a), "nested73.json");
check("comfort role-entry and champ field/tag drops disclosed (v72: retained 2/5, 3/5, 6/9, warnings=[])",
  imp73a.ok
  && imp73a.warnings.some(w => w.includes(
    "comfortOverride: retained 2/5 role entries"))
  && imp73a.warnings.some(w => w.includes(
    "champOverride: retained 3/5 supplied fields"))
  && imp73a.warnings.some(w => w.includes(
    "champOverride tags: retained 6/9 tags")));
const plan73b = A.buildExportPayload();
plan73b.addedChamps = [];
plan73b.macroOverride = { metrics: { firstDragon: { games: 10,
      wins: 8 } }, gold15: null,
  obj: [{ games: 10, sum: 500 }, { games: -1, sum: 9 }, "junk",
    null, { games: 10, sum: 99999 }],
  heat: [[25, 25, 25, 25], [999, -5, "x", 10]] };
const imp73b = A.importPlan(JSON.stringify(plan73b), "cells73.json");
check("macro objective/heatmap cell drops disclosed (v72: retained 6/12 cells, warnings=[])",
  imp73b.ok && imp73b.warnings.some(w => w.includes(
    "macroOverride objective/heatmap: retained 6/12 cells")));
const plan73c = A.buildExportPayload();
plan73c.addedChamps = [];
plan73c.banPrior = { matches: 10,
  counts: { Ahri: 5, NopeChamp: 5, Syndra: 0, Orianna: -2 },
  bySide: { blue: { matches: 10, counts: { Ahri: 9 } },
    red: { matches: 10, counts: { Ahri: 9 } } },
  byPhase: { phase1: { counts: { Ahri: 9 } },
    phase2: { counts: { Ahri: 9 } } } };
const imp73c = A.importPlan(JSON.stringify(plan73c), "prior73.json");
check("banPrior count drops and discarded bySide/byPhase named under retained pooled prior (v72: warnings=[])",
  imp73c.ok && A.banPrior && A.banPrior.counts.Ahri === 5
  && !A.banPrior.bySide && !A.banPrior.byPhase
  && imp73c.warnings.some(w => w.includes(
    "banPrior counts: retained 1/4 count entries"))
  && imp73c.warnings.some(w => w.includes(
    "banPrior bySide discarded whole"))
  && imp73c.warnings.some(w => w.includes(
    "banPrior byPhase discarded whole")));
const plan73d = A.buildExportPayload();
plan73d.addedChamps = [];
plan73d.comfortOverride = { Ahri: [10, 6], Syndra: [10, 6] };
plan73d.comfortSide = { matches: { blue: 10, red: 10, unknown: 0 },
  rawMatches: { blue: 10, red: 10, unknown: 0 },
  entries: { Ahri: { Mid: { blue: [5, 3], red: [5, 3],
      unknown: [0, 0] } },
    Syndra: { Mid: { blue: [9, 9], red: [9, 9], unknown: [0, 0] } },
    NopeChamp: { Mid: { blue: [5, 3], red: [5, 3],
      unknown: [0, 0] } } } };
plan73d.comfortPhase = { entries: {
  Ahri: { Mid: { phase1: 5, phase2: 5 } },
  Syndra: { Mid: { phase1: 99, phase2: 99 } },
  NopeChamp: { Mid: { phase1: 1, phase2: 1 } } } };
const imp73d = A.importPlan(JSON.stringify(plan73d), "split73.json");
check("comfortSide/comfortPhase partial role-entry drops disclosed (v72: retained 1/3 each, warnings=[])",
  imp73d.ok
  && imp73d.warnings.some(w => w.includes(
    "comfortSide: retained 1/3 role entries"))
  && imp73d.warnings.some(w => w.includes(
    "comfortPhase: retained 1/3 role entries")));
const plan73e = A.buildExportPayload();
plan73e.addedChamps = [];
plan73e.macroOverride = { metrics: {
    firstDragon: { games: 10, wins: 8 },
    firstHerald: { games: 10, wins: 5 } },
  gold15: null, obj: [], heat: null };
plan73e.macroSide = { metrics: {
    firstDragon: { blue: { games: 5, wins: 4 },
      red: { games: 5, wins: 4 }, unknown: { games: 0, wins: 0 } },
    firstHerald: { blue: { games: 9, wins: 9 },
      red: { games: 9, wins: 0 }, unknown: { games: 0, wins: 0 } } },
  gold15: null, obj: [], heat: [] };
plan73e.ourPoolOverride = [{ role: "Mid", player: "Mid One",
  picks: [["Ahri", 77]] }];
plan73e.ourPoolSide = { matches: { blue: 10, red: 10, unknown: 0 },
  rawMatches: { blue: 10, red: 10, unknown: 0 },
  entries: [
    { player: "Mid One", role: "Mid", name: "Ahri", pooled: [10, 6],
      blue: [5, 3], red: [5, 3], unknown: [0, 0] },
    { player: "Mid One", role: "Mid", name: "Syndra",
      pooled: [10, 6], blue: [5, 3], red: [5, 3], unknown: [0, 0] },
    { player: "Mid One", role: "Mid", name: "NopeChamp",
      pooled: [10, 6], blue: [5, 3], red: [5, 3],
      unknown: [0, 0] }] };
plan73e.ourPoolPhase = { entries: [
  { player: "Mid One", role: "Mid", name: "Ahri", phase1: 5,
    phase2: 5, pooled: [10, 6] },
  { player: "Mid One", role: "Mid", name: "Syndra", phase1: 5,
    phase2: 5, pooled: [10, 6] }] };
const imp73e = A.importPlan(JSON.stringify(plan73e), "side73.json");
check("macroSide/ourPoolSide/ourPoolPhase partial drops disclosed (v72: retained 1/2, 1/3, 1/2, warnings=[])",
  imp73e.ok
  && imp73e.warnings.some(w => w.includes(
    "macroSide: retained 1/2 split entries/cells"))
  && imp73e.warnings.some(w => w.includes(
    "ourPoolSide: retained 1/3 entries"))
  && imp73e.warnings.some(w => w.includes(
    "ourPoolPhase: retained 1/2 entries")));
const plan73f = A.buildExportPayload();
plan73f.addedChamps = [];
plan73f.ourPoolOverride = [
  { role: "Mid", player: "Mid One",
    picks: [["Ahri", 77], ["NopeChamp", 90], ["Ahri", 88]] },
  { role: "Mid", player: "Ghost", picks: [["NopeChamp", 90]] },
  "junk"];
plan73f.laneHistory = { baseline: 0.5, matches: 20, entries: [
  { role: "Mid", ours: "Ahri", theirs: "Syndra", games: 10,
    wins: 6, rawGames: 10, rawWins: 6 },
  { role: "Mid", ours: "NopeChamp", theirs: "Syndra", games: 10,
    wins: 6 },
  { role: "Coach", ours: "Ahri", theirs: "Orianna", games: 10,
    wins: 6 },
  { role: "Mid", ours: "Ahri", theirs: "Orianna", games: 0,
    wins: 0 }] };
const imp73f = A.importPlan(JSON.stringify(plan73f), "pool73.json");
check("invalid starter-pool rows/picks and lane entries disclosed (v72: warnings=[])",
  imp73f.ok
  && imp73f.warnings.some(w => w.includes(
    "starter pool invalid entries dropped: valid 1/3 rows and 1/4 picks"))
  && imp73f.warnings.some(w => w.includes(
    "head-to-head lane history: 3 invalid entries dropped"))
  && A.sanitizeLaneHistoryDetail(plan73f.laneHistory)
    .invalidEntries === 3);
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const legit73 = A.importPlan(
  JSON.stringify(A.buildExportPayload()), "legit73.json");
check("legitimate export round-trips with no nested-drop warnings (empty/absent fields stay silent)",
  legit73.ok && legit73.warnings.length === 0
  && A.planComfortRoleDropNote({}, null) === ""
  && A.planChampFieldDropNote(null, null) === ""
  && A.planMacroCellDropNote({ obj: [], heat: null }, null) === ""
  && A.planBanPriorDropNote({ counts: {} }, null) === ""
  && A.planPoolDropNote([], A.sanitizeOurPoolDetail([])) === ""
  && A.laneInvalidNote({ invalidEntries: 0 }) === "");
const payload73 = A.buildExportPayload();
check("export v81 carries nested-drop importSafety; v72/v71 plans import, v82 warns",
  payload73.version === 96
  && payload73.model.importSafety.includes(
    "nested/partial plan-import drops disclosed")
  && (() => { const v72 = JSON.parse(JSON.stringify(payload73));
      v72.version = 72;
      return A.importPlan(JSON.stringify(v72), "plan72.json").ok; })()
  && (() => { const v71 = JSON.parse(JSON.stringify(payload73));
      v71.version = 71;
      return A.importPlan(JSON.stringify(v71), "plan71.json").ok; })()
  && (() => { const v74 = JSON.parse(JSON.stringify(payload73));
      v74.version = 97;
      return A.importPlan(JSON.stringify(v74), "plan74.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress73 = true, stressGames73 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 149, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked73 = new Set();
  sim.games.forEach(g => { stressGames73++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked73.has(n))) stress73 = false;
    picks.forEach(n => locked73.add(n)); }); }
check("nested-drop-disclosure simulation stress: 10 series / 50 games legal",
  stress73 && stressGames73 === 50);

/* v74: plan-import type/clamp disclosure. v73 counted drops but
   wrong-type whole fields and values clamped inside retained
   datasets imported with warnings=[] (probe: comfort/champ as
   arrays, macro as a string, pool/lane wrong shape discarded
   whole; comfort [1000000,2000000]->[500,500], prof 500/1->
   99/40, banPrior 999/10->10, macro 9999/99999->500/500,
   settings adjusted silently; added-champion invalid fields
   fell back to placeholders yet counted as supplied/imported). */
const plan74a = A.buildExportPayload();
plan74a.addedChamps = [];
plan74a.comfortOverride = [["Ahri", [10, 6]]];
plan74a.champOverride = [{ Ahri: { meta: 90 } }];
plan74a.macroOverride = "firstDragon 70%";
plan74a.ourPoolOverride = { role: "Mid", player: "X",
  picks: [["Ahri", 90]] };
plan74a.laneHistory = { Ahri: { Syndra: [5, 3] } };
plan74a.comfortSide = "junk";
const imp74a = A.importPlan(JSON.stringify(plan74a), "types74.json");
check("wrong-type whole plan fields disclosed, synthetic kept (v73: warnings=[])",
  imp74a.ok
  && imp74a.warnings.some(w => w.includes(
    "comfortOverride discarded whole (wrong type"))
  && imp74a.warnings.some(w => w.includes(
    "champOverride discarded whole (wrong type"))
  && imp74a.warnings.some(w => w.includes(
    "macroOverride discarded whole (wrong type"))
  && imp74a.warnings.some(w => w.includes(
    "ourPoolOverride discarded whole (wrong type"))
  && imp74a.warnings.some(w => w.includes(
    "laneHistory discarded whole (expected an object with an entries array)"))
  && imp74a.warnings.some(w => w.includes(
    "comfortSide discarded whole")));
const plan74b = A.buildExportPayload();
plan74b.addedChamps = [];
plan74b.comfortOverride = { Ahri: [1000000, 2000000],
  Syndra: [10, 25] };
plan74b.ourPoolOverride = [{ role: "Mid", player: "X",
  picks: [["Ahri", 500], ["Syndra", 1]] }];
plan74b.banPrior = { matches: 10, counts: { Ahri: 999, Syndra: 3 } };
plan74b.macroOverride = { metrics: {
    firstDragon: { games: 9999, wins: 99999 } },
  gold15: { value: 1234.6, games: 9999 } };
const imp74b = A.importPlan(JSON.stringify(plan74b), "clamps74.json");
check("values clamped inside retained datasets disclosed (v73: warnings=[])",
  imp74b.ok
  && imp74b.warnings.some(w => w.includes(
    "comfortOverride values clamped: 2 pair(s)"))
  && imp74b.warnings.some(w => w.includes(
    "starter pool proficiencies clamped to 40-99: 2 pick(s)"))
  && imp74b.warnings.some(w => w.includes(
    "banPrior counts clamped to the match count: 1 count(s) over 10 matches"))
  && imp74b.warnings.some(w => w.includes(
    "macroOverride values clamped: 2 entries")));
const plan74c = A.buildExportPayload();
plan74c.addedChamps = [];
plan74c.preserveBias = 500; plan74c.seed = 0;
plan74c.scoreUs = 9; plan74c.scoreThem = -3;
plan74c.currentGame = 99; plan74c.strategy = "bogus";
plan74c.sides = ["purple", "red"];
A.state.strategy = "balanced";
const imp74c = A.importPlan(JSON.stringify(plan74c), "settings74.json");
check("adjusted plan settings disclosed (v73: warnings=[])",
  imp74c.ok && A.state.preserveBias === 100 && A.state.seed === 1
  && A.state.scoreUs === 2 && A.state.scoreThem === 0
  && A.state.game === 4 && A.state.strategy === "balanced"
  && imp74c.warnings.some(w => w.includes(
    "plan settings adjusted: preserveBias clamped to 0-100")
    && w.includes("seed clamped to 1-999999")
    && w.includes("scoreUs clamped to 0-2")
    && w.includes("currentGame clamped to 1-5")
    && w.includes("unknown strategy ignored (kept balanced)")
    && w.includes("1 invalid side entry repaired")));
const plan74d = A.buildExportPayload();
plan74d.addedChamps = [{ name: "Newchamp", role: "Mid",
  meta: 999, early: "x", dmg: "XX",
  tags: ["bogus", "dive", "dive"] }];
const imp74d = A.importPlan(JSON.stringify(plan74d), "added74.json");
const added74 = A.buildExportPayload().addedChamps
  .find(c => c.name === "Newchamp");
check("added-champion invalid fields use placeholders, not counted supplied/imported (v73: supplied meta/early/dmg/tags)",
  imp74d.ok && added74 && added74.meta === 75 && added74.dmg === "AP"
  && added74.supplied.join() === "tags"
  && imp74d.warnings.some(w => w.includes(
    "added champions: 3 invalid supplied field value(s)"))
  && imp74d.warnings.some(w => w.includes(
    "2 invalid/duplicate/over-cap tag(s) dropped")));
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const legit74 = A.importPlan(
  JSON.stringify(A.buildExportPayload()), "legit74.json");
check("legitimate export round-trips with no type/clamp warnings (empty/absent fields stay silent)",
  legit74.ok && legit74.warnings.length === 0
  && A.planFieldTypeNote("comfortOverride", null, "object") === ""
  && A.planFieldTypeNote("comfortOverride", [], "object") === ""
  && A.planFieldTypeNote("ourPoolOverride", {}, "array") === ""
  && A.planLaneShapeNote({ entries: [] }) === ""
  && A.planMacroShapeNote({}, null) === ""
  && A.planSettingsNote({}, "balanced") === ""
  && A.planSettingsNote({ sides: ["blue"] }, "balanced") === "");
const payload74 = A.buildExportPayload();
check("export v81 carries type/clamp importSafety; v73/v72 plans import, v82 warns",
  payload74.version === 96
  && payload74.model.importSafety.includes(
    "plan-import type/clamp disclosure")
  && (() => { const v73 = JSON.parse(JSON.stringify(payload74));
      v73.version = 73;
      return A.importPlan(JSON.stringify(v73), "plan73.json").ok; })()
  && (() => { const v72 = JSON.parse(JSON.stringify(payload74));
      v72.version = 72;
      return A.importPlan(JSON.stringify(v72), "plan72.json").ok; })()
  && (() => { const v75 = JSON.parse(JSON.stringify(payload74));
      v75.version = 97;
      return A.importPlan(JSON.stringify(v75), "plan75.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress74 = true, stressGames74 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 151, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked74 = new Set();
  sim.games.forEach(g => { stressGames74++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked74.has(n))) stress74 = false;
    picks.forEach(n => locked74.add(n)); }); }
check("type/clamp-disclosure simulation stress: 10 series / 50 games legal",
  stress74 && stressGames74 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

/* v75: board-shape repair disclosure. v74 disclosed dataset
   drops/clamps but the board itself was silently reshaped on
   plan import and autosave restore (probe: 7 games, 7-entry
   pick lists, banSlots [9,9,99,"x"], 4 phase-2 tags imported
   dropped=0, warnings=[]; extra games/picks vanished, ban
   slots repaired to [9,0,1,2] changing owner/phase, excess
   tags and malformed games uncounted). */
const plan75a = A.buildExportPayload();
plan75a.addedChamps = [];
plan75a.games = [0,1,2,3,4].map(() => A.emptyGame());
plan75a.games[0].ours = ["K'Sante","Vi","Ahri","Ashe","Nautilus",
  "Rumble","Sejuani"];
plan75a.games[0].opp = ["Taliyah","Kai'Sa","Rakan","Azir","Jinx",
  "LeBlanc"];
plan75a.games.push({ ours: ["Syndra",null,null,null,null], opp: [],
  bans: ["Orianna"], banSlots: [0] });
plan75a.games.push({ ours: ["Viktor",null,null,null,null], opp: [],
  bans: [], banSlots: [] });
const imp75a = A.importPlan(JSON.stringify(plan75a), "board75.json");
check("games/picks beyond Bo5 shape disclosed (v74: dropped=0, warnings=[])",
  imp75a.ok && imp75a.warnings.some(w => w.includes(
    "board not retained as written: 2 game(s) beyond Game 5 ignored")
    && w.includes("3 pick(s) beyond the 5 role slots ignored"))
  && A.state.games.length === 5
  && A.state.games[0].ours.join() ===
    "K'Sante,Vi,Ahri,Ashe,Nautilus");
const plan75b = A.buildExportPayload();
plan75b.addedChamps = [];
plan75b.games = [0,1,2,3,4].map(() => A.emptyGame());
plan75b.games[0].ours = ["K'Sante","Vi","Ahri","Ashe","Nautilus"];
plan75b.games[0].opp = ["Rumble","Sejuani","Taliyah","Kai'Sa","Rakan"];
plan75b.games[0].bans = ["Azir","Jinx","LeBlanc","Lee Sin"];
plan75b.games[0].banSlots = [9,9,99,"x"];
plan75b.games[0].pickPhases = { ours: [2,2,2,2,7],
  opp: [1,1,1,1,null] };
const imp75b = A.importPlan(JSON.stringify(plan75b), "slots75.json");
check("repaired ban slots and dropped pick-phase tags disclosed (v74: silent [9,0,1,2])",
  imp75b.ok && A.state.games[0].banSlots.join() === "9,0,1,2"
  && imp75b.warnings.some(w => w.includes(
    "3 ban slot(s) repaired to the smallest unused draft-order slot")
    && w.includes("4 pick-phase tag(s) dropped")));
const plan75c = A.buildExportPayload();
plan75c.addedChamps = [];
plan75c.games = ["junk", A.emptyGame()];
const imp75c = A.importPlan(JSON.stringify(plan75c), "junk75.json");
check("malformed game entry disclosed; short games array stays silent",
  imp75c.ok && imp75c.warnings.some(w => w.includes(
    "1 malformed game entry replaced with an empty game"))
  && A.boardRepairNote(A.sanitizeGames([A.emptyGame()])) === ""
  && A.boardRepairNote(A.sanitizeGames([{ ours: ["Ahri",null,null,
      null,null], opp: [], bans: ["Vi","Ashe"] }])) === "");
check("autosave restore reports board repair (v74: silent reshape on refresh)",
  html.includes("Autosave board repaired")
  && A.boardRepairNote(A.sanitizeGames(plan75a.games)).includes(
    "2 game(s) beyond Game 5"));
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const legit75 = A.importPlan(
  JSON.stringify(A.buildExportPayload()), "legit75.json");
check("legitimate export round-trips with no board-repair warnings",
  legit75.ok && legit75.warnings.length === 0
  && A.boardRepairNote(null) === ""
  && A.boardRepairNote({ board: { extraGames: 0, extraPicks: 0,
      malformedGames: 0, repairedBanSlots: 0,
      droppedPickPhases: 0 } }) === "");
const payload75 = A.buildExportPayload();
check("export v81 carries board-repair importSafety; v74/v73 plans import, v82 warns",
  payload75.version === 96
  && payload75.model.importSafety.includes(
    "board-shape repair disclosure")
  && (() => { const v74 = JSON.parse(JSON.stringify(payload75));
      v74.version = 74;
      return A.importPlan(JSON.stringify(v74), "plan74.json").ok; })()
  && (() => { const v73 = JSON.parse(JSON.stringify(payload75));
      v73.version = 73;
      return A.importPlan(JSON.stringify(v73), "plan73.json").ok; })()
  && (() => { const v76 = JSON.parse(JSON.stringify(payload75));
      v76.version = 97;
      return A.importPlan(JSON.stringify(v76), "plan78.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress75 = true, stressGames75 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 157, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked75 = new Set();
  sim.games.forEach(g => { stressGames75++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked75.has(n))) stress75 = false;
    picks.forEach(n => locked75.add(n)); }); }
check("board-repair-disclosure simulation stress: 10 series / 50 games legal",
  stress75 && stressGames75 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();


/* v76: autosave failure disclosure + non-destructive corrupt
   autosave. v75 loadState returned false on corrupt/wrong-shape
   JSON and the first render autosaved the empty board over it
   with no message (probe: truncated save holding an Ahri pick
   replaced by an empty board, msg empty); saveState swallowed
   quota/blocked errors while the banner kept claiming "board
   autosaves locally in your browser". */
const fakeStorage76 = (init, opts) => {
  const data = Object.assign({}, init);
  return { data,
    getItem: k => { if (opts && opts.getThrows)
        throw new Error("blocked");
      return k in data ? data[k] : null; },
    setItem: (k, v) => { if (opts && (opts.setThrows
        || (opts.backupThrows && k === A.AUTOSAVE_BACKUP_KEY)))
        throw new Error("QuotaExceededError");
      data[k] = String(v); },
    removeItem: k => { delete data[k]; } }; };
const corrupt76 = '{"games":[{"ours":["Ahri",null,null,null,null],'
  + '"opp":[],"bans":["Vi"]}],"scoreUs":1';
const store76a = fakeStorage76({ "draftlens-v2": corrupt76 });
check("corrupt autosave preserved to backup key before any overwrite (v75: silently replaced by empty board)",
  A.loadState(store76a) === false
  && store76a.data[A.AUTOSAVE_BACKUP_KEY] === corrupt76
  && store76a.data["draftlens-v2"] === corrupt76
  && A.autosaveStatus().loadNote.includes(
    "preserved under localStorage key")
  && A.saveState(store76a) === true
  && JSON.parse(store76a.data["draftlens-v2"]).games.length === 5
  && store76a.data[A.AUTOSAVE_BACKUP_KEY] === corrupt76);
const wrong76 = JSON.stringify({ games: "junk", scoreUs: 1 });
const store76b = fakeStorage76({ "draftlens-v2": wrong76 });
check("wrong-shape autosave preserved and disclosed, not silently discarded",
  A.loadState(store76b) === false
  && store76b.data[A.AUTOSAVE_BACKUP_KEY] === wrong76
  && store76b.data["draftlens-v2"] === wrong76
  && A.autosaveStatus().loadNote.includes("unexpected shape"));
const store76c = fakeStorage76({ "draftlens-v2": corrupt76 },
  { backupThrows: true });
check("unbackable corrupt autosave left untouched with autosaving paused; explicit discard resumes (v75: overwritten)",
  A.loadState(store76c) === false
  && A.autosaveStatus().blocked
  && A.saveState(store76c) === false
  && store76c.data["draftlens-v2"] === corrupt76
  && A.autosaveStatus().loadNote.includes("left untouched")
  && A.discardUnreadableAutosave(store76c) === true
  && !A.autosaveStatus().blocked
  && A.saveState(store76c) === true
  && JSON.parse(store76c.data["draftlens-v2"]).games.length === 5);
const store76d = fakeStorage76(
  { "draftlens-v2": '{"games":[]}' }, { getThrows: true });
check("unreadable storage pauses autosaving so an existing save is not overwritten",
  A.loadState(store76d) === false
  && A.autosaveStatus().blocked
  && A.saveState(store76d) === false
  && store76d.data["draftlens-v2"] === '{"games":[]}'
  && A.autosaveStatus().loadNote.includes("could not be read")
  && A.discardUnreadableAutosave(store76d) === true);
const store76e = fakeStorage76({}, { setThrows: true });
els.msg.textContent = "";
const quotaWarned76 = A.saveState(store76e) === false
  && els.msg.textContent.includes("Autosave failed")
  && els.msg.textContent.includes("NOT being saved");
els.msg.textContent = "sentinel";
A.saveState(store76e);
const noRewarn76 = els.msg.textContent === "sentinel";
A.render();
check("quota autosave failure warns once per episode, banner stops claiming autosave, recovery disclosed (v75: silent + claim)",
  quotaWarned76 && noRewarn76
  && els.phaseBanner.innerHTML.includes("autosave unavailable")
  && !els.phaseBanner.innerHTML.includes(
    "board autosaves locally")
  && A.autosaveStatus().ok
  && els.msg.textContent.includes("Autosave is working again"));
function freshStart76(init, throwSet) {
  const data = Object.assign({}, init), els76 = {};
  const sb = { console, setTimeout, clearTimeout,
    TextDecoder, TextEncoder,
    document: { getElementById: id =>
        (els76[id] = els76[id] || makeEl()),
      querySelectorAll: () => [], createElement: () => makeEl() },
    localStorage: { getItem: k => k in data ? data[k] : null,
      setItem: (k, v) => { if (throwSet)
          throw new Error("QuotaExceededError");
        data[k] = String(v); },
      removeItem: k => { delete data[k]; } },
    navigator: {}, window: {}, Blob: class {},
    URL: { createObjectURL: () => "blob:x",
      revokeObjectURL() {} } };
  sb.window = sb; vm.createContext(sb);
  vm.runInContext(script, sb);
  return { data, els: els76 }; }
const freshCorrupt76 = freshStart76(
  { "draftlens-v2": corrupt76 }, false);
check("fresh startup with corrupt autosave warns and preserves it before starting fresh (v75: overwritten, msg empty)",
  freshCorrupt76.els.msg.textContent.includes(
    "Autosave could not be restored (corrupt JSON)")
  && freshCorrupt76.data[A.AUTOSAVE_BACKUP_KEY] === corrupt76
  && JSON.parse(freshCorrupt76.data["draftlens-v2"])
    .games.length === 5);
const freshQuota76 = freshStart76({}, true);
check("fresh startup with full/blocked storage warns and banner does not claim autosave (v75: silent + claim)",
  freshQuota76.els.msg.textContent.includes("Autosave failed")
  && freshQuota76.els.phaseBanner.innerHTML.includes(
    "autosave unavailable")
  && !freshQuota76.els.phaseBanner.innerHTML.includes(
    "board autosaves locally"));
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const legit76 = A.importPlan(
  JSON.stringify(A.buildExportPayload()), "legit76.json");
check("no autosave stays silent; legitimate export round-trips warning-free",
  A.loadState(fakeStorage76({})) === false
  && A.autosaveStatus().loadNote === ""
  && legit76.ok && legit76.warnings.length === 0
  && A.autosaveStatus().ok);
const payload76 = A.buildExportPayload();
check("export v81 carries autosave importSafety; v75/v74 plans import, v82 warns",
  payload76.version === 96
  && payload76.model.importSafety.includes(
    "v76: autosave failure disclosure")
  && (() => { const v75 = JSON.parse(JSON.stringify(payload76));
      v75.version = 75;
      return A.importPlan(JSON.stringify(v75), "plan75.json").ok; })()
  && (() => { const v74 = JSON.parse(JSON.stringify(payload76));
      v74.version = 74;
      return A.importPlan(JSON.stringify(v74), "plan74.json").ok; })()
  && (() => { const v77 = JSON.parse(JSON.stringify(payload76));
      v77.version = 97;
      return A.importPlan(JSON.stringify(v77), "plan78.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress76 = true, stressGames76 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 163, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked76 = new Set();
  sim.games.forEach(g => { stressGames76++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked76.has(n))) stress76 = false;
    picks.forEach(n => locked76.add(n)); }); }
check("autosave-disclosure simulation stress: 10 series / 50 games legal",
  stress76 && stressGames76 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();


/* v77: source-label provenance repair. v76 retained imported
   comfort/macro/champion/pool/ban-history datasets yet labelled
   them synthetic/no-import/empty when plan/autosave label fields
   were missing, wrong-typed, empty after cleaning or claiming
   the synthetic default (probe: all five retained, warnings=[]),
   and autosave restore kept the previous board's comfort label
   when the save carried none. */
const plan77base = () => ({ version: 78,
  games: [0,1,2,3,4].map(() => A.emptyGame()),
  comfortOverride: { Ahri: [10, 6] },
  macroOverride: { metrics: { firstDragon: { games: 10, wins: 6 } } },
  champOverride: { Jinx: { meta: 88 } },
  ourPoolOverride: [{ role: "Mid", player: "P1",
    picks: [["Ahri", 90]] }],
  banPrior: { matches: 10, counts: { Ahri: 3 } } });
const plan77a = plan77base();
plan77a.macroSource = 123; plan77a.champSource = "\u0001\u202e";
plan77a.banPriorSource = {};
const imp77a = A.importPlan(JSON.stringify(plan77a), "labels77.json");
const pay77a = A.buildExportPayload();
check("retained imported datasets with missing/wrong-type/empty labels labelled imported-unknown, not synthetic (v76: synthetic/empty, warnings=[])",
  imp77a.ok && imp77a.warnings.some(w =>
    w.includes("source label missing/invalid")
    && w.includes("comfortOverride") && w.includes("banPrior"))
  && pay77a.comfortOverride && pay77a.macroOverride
  && pay77a.champOverride && pay77a.ourPoolOverride
  && pay77a.banPrior
  && pay77a.dataSource.startsWith("imported comfort data")
  && pay77a.macroSource.startsWith("imported macro data")
  && pay77a.champSource.startsWith("imported champion data")
  && pay77a.ourPoolSource.startsWith("imported starter pool")
  && pay77a.banPriorSource.startsWith("imported ban history")
  && !els.dataSource.textContent.includes(
    "Current comfort data: synthetic"));
const plan77b = plan77base();
plan77b.dataSource = "synthetic demo profile";
plan77b.macroSource = "synthetic demo macro profile";
plan77b.champSource = "synthetic coaching labels";
plan77b.ourPoolSource = "synthetic demo starters";
plan77b.banPriorSource = "no imported ban history";
const imp77b = A.importPlan(JSON.stringify(plan77b), "labels77b.json");
const pay77b = A.buildExportPayload();
check("synthetic-claiming labels beside retained imported data repaired and disclosed",
  imp77b.warnings.some(w => w.includes("claiming synthetic"))
  && pay77b.dataSource.startsWith("imported comfort data")
  && pay77b.banPriorSource.startsWith("imported ban history"));
const plan77c = plan77base();
plan77c.dataSource = "x".repeat(500);
plan77c.macroSource = "GRID macro export 2026";
plan77c.champSource = "analyst champion sheet";
plan77c.ourPoolSource = "our scrim pool";
plan77c.banPriorSource = "their ban history";
const imp77c = A.importPlan(JSON.stringify(plan77c), "labels77c.json");
const pay77c = A.buildExportPayload();
check("overlong source label truncated with disclosure; valid labels preserved verbatim",
  imp77c.warnings.some(w =>
    w.includes("source label truncated to 120")
    && w.includes("comfortOverride"))
  && pay77c.dataSource.length === 120
  && pay77c.macroSource === "GRID macro export 2026"
  && pay77c.champSource === "analyst champion sheet"
  && pay77c.ourPoolSource === "our scrim pool"
  && pay77c.banPriorSource === "their ban history"
  && A.planSourceLabelNote([]) === ""
  && A.sourceLabelFor(null, "imported CSV (x)",
       "imported comfort data (source label missing/invalid)",
       "synthetic demo profile") === "synthetic demo profile");
/* Autosave: missing labels repaired + disclosed; the previous
   board's comfort label must not leak onto restored data (or
   over synthetic data when no comfort is restored). */
const store77a = fakeStorage76({ "draftlens-v2": JSON.stringify({
  games: [0,1,2,3,4].map(() => A.emptyGame()),
  comfortOverride: { Ahri: [10, 6] },
  macroOverride: { metrics: { firstDragon: { games: 10, wins: 6 } } } }) });
check("autosave restore repairs missing source labels and discloses (v76: synthetic + stale previous label)",
  A.loadState(store77a) === true
  && A.autosaveStatus().labelNote.includes("comfortOverride")
  && A.autosaveStatus().labelNote.includes("macroOverride")
  && A.buildExportPayload().dataSource.startsWith(
       "imported comfort data")
  && A.buildExportPayload().macroSource.startsWith(
       "imported macro data"));
const store77b = fakeStorage76({ "draftlens-v2": JSON.stringify({
  games: [0,1,2,3,4].map(() => A.emptyGame()) }) });
check("autosave without comfort data restores synthetic label, not the previous board's imported label",
  A.loadState(store77b) === true
  && A.autosaveStatus().labelNote === ""
  && A.buildExportPayload().dataSource
       === "synthetic demo profile");
const fresh77 = freshStart76({ "draftlens-v2": JSON.stringify({
  games: [0,1,2,3,4].map(() => A.emptyGame()),
  comfortOverride: { Ahri: [10, 6] } }) }, false);
check("fresh startup with unlabelled imported autosave data warns and does not claim synthetic comfort",
  fresh77.els.msg.textContent.includes(
    "Autosave source labels repaired")
  && fresh77.els.dataSource.textContent.includes(
       "imported comfort data")
  && !fresh77.els.dataSource.textContent.includes(
       "Current comfort data: synthetic"));
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const legit77 = A.importPlan(
  JSON.stringify(A.buildExportPayload()), "legit77.json");
check("legitimate export round-trips warning-free after source-label repair",
  legit77.ok && legit77.warnings.length === 0);
const payload77 = A.buildExportPayload();
check("export v81 carries source-label importSafety; v76/v75 plans import, v82 warns",
  payload77.version === 96
  && payload77.model.importSafety.includes(
    "v77: source-label provenance repair")
  && (() => { const v76 = JSON.parse(JSON.stringify(payload77));
      v76.version = 76;
      return A.importPlan(JSON.stringify(v76), "plan76.json").ok; })()
  && (() => { const v75 = JSON.parse(JSON.stringify(payload77));
      v75.version = 75;
      return A.importPlan(JSON.stringify(v75), "plan75.json").ok; })()
  && (() => { const v78 = JSON.parse(JSON.stringify(payload77));
      v78.version = 97;
      return A.importPlan(JSON.stringify(v78), "plan78.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress77 = true, stressGames77 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 167, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked77 = new Set();
  sim.games.forEach(g => { stressGames77++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked77.has(n))) stress77 = false;
    picks.forEach(n => locked77.add(n)); }); }
check("source-label-disclosure simulation stress: 10 series / 50 games legal",
  stress77 && stressGames77 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

/* v78: identity/settings repair disclosure. v77 repaired plan
   identity fields silently (opponent number/object/empty kept the
   previous synthetic profile, warnings=[], imported comfort applied
   against it; invalid side defaulted blue-alternating; fractional
   settings rounded/truncated; empty strategy kept) and autosave
   restore clamped oppIdx/game/score/bias/seed silently. */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 1; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.seed = 42;
A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.state.oppIdx = 2; A.render();
const base78 = () => JSON.parse(JSON.stringify(A.buildExportPayload()));
const plan78a = base78(); plan78a.opponent = 123;
plan78a.comfortOverride = { Ahri: [10, 6] };
const imp78a = A.importPlan(JSON.stringify(plan78a), "id78a.json");
const plan78b = base78(); plan78b.opponent = "";
const imp78b = A.importPlan(JSON.stringify(plan78b), "id78b.json");
check("wrong-type/empty plan opponent disclosed, previous profile kept (v77: warnings=[])",
  imp78a.warnings.some(w => w.includes("opponent ignored")
    && w.includes(A.OPPONENTS[2].name))
  && imp78b.warnings.some(w => w.includes("opponent ignored"))
  && A.state.oppIdx === 2
  && A.buildExportPayload().comfortOverride.Ahri[0] === 10);
const plan78c = base78(); plan78c.side = "green"; delete plan78c.sides;
plan78c.preserveBias = 50.6; plan78c.seed = 42.9;
plan78c.scoreUs = 1.9; plan78c.currentGame = 2.9;
plan78c.strategy = "";
const imp78c = A.importPlan(JSON.stringify(plan78c), "id78c.json");
check("invalid side, fractional settings and empty strategy disclosed on plan import",
  imp78c.warnings.some(w => w.includes("side ignored"))
  && imp78c.warnings.some(w =>
    w.includes("preserveBias rounded/truncated")
    && w.includes("seed rounded/truncated")
    && w.includes("scoreUs rounded/truncated")
    && w.includes("currentGame rounded/truncated")
    && w.includes("unknown strategy ignored"))
  && A.state.preserveBias === 51 && A.state.scoreUs === 1
  && A.state.game === 1 && A.state.strategy === "balanced");
A.state.game = 0; A.state.scoreUs = 1; A.state.preserveBias = 50;
A.state.seed = 42; A.render();
const plan78d = base78(); plan78d.scoreUs = "2";
plan78d.preserveBias = "80"; plan78d.seed = "9";
plan78d.currentGame = "3";
const imp78d = A.importPlan(JSON.stringify(plan78d), "id78d.json");
check("wrong-type plan numerics truly ignored, not coerced/reset, and disclosed",
  imp78d.warnings.some(w => w.includes("scoreUs ignored")
    && w.includes("preserveBias ignored")
    && w.includes("seed ignored")
    && w.includes("currentGame ignored"))
  && A.state.scoreUs === 1 && A.state.preserveBias === 50
  && A.state.seed === 42 && A.state.game === 0);
const store78a = fakeStorage76({ "draftlens-v2": JSON.stringify({
  games: [0,1,2,3,4].map(() => A.emptyGame()), oppIdx: 99,
  game: 99, strategy: "bogus", preserveBias: 500, seed: 0,
  scoreUs: 9, scoreThem: -3, sides: ["green", "red"] }) });
check("autosave settings clamped/repaired with disclosure (v77: silent)",
  A.loadState(store78a) === true
  && A.autosaveStatus().settingsNote.includes(
    "opponent index clamped")
  && A.autosaveStatus().settingsNote.includes(
    "current game index clamped")
  && A.autosaveStatus().settingsNote.includes(
    "unknown strategy ignored")
  && A.autosaveStatus().settingsNote.includes(
    "invalid side entry repaired")
  && A.state.oppIdx === 2 && A.state.game === 4
  && A.state.preserveBias === 100 && A.state.seed === 1
  && A.state.scoreUs === 2 && A.state.scoreThem === 0);
A.state.oppIdx = 2; A.state.game = 1; A.state.scoreUs = 1;
const store78b = fakeStorage76({ "draftlens-v2": JSON.stringify({
  games: [0,1,2,3,4].map(() => A.emptyGame()), oppIdx: "x",
  game: "y", scoreUs: "2" }) });
check("wrong-type autosave identity fields kept previous values and disclosed; absent legacy fields silent",
  A.loadState(store78b) === true
  && A.autosaveStatus().settingsNote.includes(
    "opponent index ignored")
  && A.state.oppIdx === 2 && A.state.game === 1
  && A.state.scoreUs === 1
  && A.autosaveSettingsNote({}, "balanced") === ""
  && A.planSettingsNote({}, "balanced") === "");
const fresh78 = freshStart76({ "draftlens-v2": JSON.stringify({
  games: [0,1,2,3,4].map(() => A.emptyGame()), oppIdx: 99,
  preserveBias: 500 }) }, false);
check("fresh startup with repaired autosave settings warns in the restored message",
  fresh78.els.msg.textContent.includes(
    "Autosave settings repaired")
  && fresh78.els.msg.textContent.includes(
    "opponent index clamped"));
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const legit78 = A.importPlan(
  JSON.stringify(A.buildExportPayload()), "legit78.json");
check("legitimate export round-trips warning-free after identity/settings disclosure",
  legit78.ok && legit78.warnings.length === 0);
const payload78 = A.buildExportPayload();
check("export v81 carries identity/settings importSafety; v77/v76 plans import, v82 warns",
  payload78.version === 96
  && payload78.model.importSafety.includes(
    "v78: identity/settings repair disclosure")
  && (() => { const v77 = JSON.parse(JSON.stringify(payload78));
      v77.version = 77;
      return A.importPlan(JSON.stringify(v77), "plan77.json").ok; })()
  && (() => { const v76 = JSON.parse(JSON.stringify(payload78));
      v76.version = 76;
      return A.importPlan(JSON.stringify(v76), "plan76.json").ok; })()
  && (() => { const v80 = JSON.parse(JSON.stringify(payload78));
      v80.version = 97;
      return A.importPlan(JSON.stringify(v80), "plan80.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress78 = true, stressGames78 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 173, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked78 = new Set();
  sim.games.forEach(g => { stressGames78++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked78.has(n))) stress78 = false;
    picks.forEach(n => locked78.add(n)); }); }
check("identity/settings-disclosure simulation stress: 10 series / 50 games legal",
  stress78 && stressGames78 === 50);
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

/* v79: lastImport provenance repair disclosure. v78 rebuilt the
   provenance record silently (ok "999" coerced, oppOk -5 zeroed,
   numeric source replaced, bogus kind dropped, 82 notes/skipped
   retained 50/50 with totals understated at 1/2, unknown fields
   ignored, wrong-type lastImport discarded whole) and its caps
   sliced the raw prefix so junk crowded valid provenance out. */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const base79 = () => JSON.parse(JSON.stringify(A.buildExportPayload()));
const plan79a = base79();
plan79a.lastImport = { ok: "999", oppOk: -5, ourOk: 3.9, source: 123,
  kind: "bogus",
  notes: Array.from({length: 80}, (_, i) => "note " + i)
    .concat([42, "x".repeat(2000)]),
  skipped: Array.from({length: 80}, (_, i) =>
    ({ line: i, row: "r" + i, reason: "bad" }))
    .concat(["junk", { line: "7", row: 9 }]),
  skippedTotal: 2, notesTotal: 1,
  syntheticRemainder: Array.from({length: 30}, (_, i) => "s" + i),
  addedChampions: Array.from({length: 50}, (_, i) => "Champ" + i),
  mapping: Object.fromEntries(
    Array.from({length: 30}, (_, i) => ["f" + i, "label" + i])
      .concat([["bad", 123]])),
  halfLife: -3, recencyBasis: 42, delimiter: 9,
  unknownField: "zzz", matches: 2000000, headerLine: "4" };
const imp79a = A.importPlan(JSON.stringify(plan79a), "prov79a.json");
check("mangled lastImport provenance disclosed with corrected totals (v78: warnings=[])",
  imp79a.warnings.some(w =>
    w.includes("lastImport provenance repaired")
    && w.includes("1 unknown field(s) ignored")
    && w.includes("5 count field(s) coerced/clamped/zeroed")
    && w.includes("source missing/invalid")
    && w.includes("kind dropped")
    && w.includes("notes retained 50/81")
    && w.includes("skipped retained 50/81")
    && w.includes("notesTotal corrected to 81")
    && w.includes("skippedTotal corrected to 81")
    && w.includes("halfLife dropped"))
  && A.lastImport.notes.length === 50
  && A.lastImport.notesTotal === 81
  && A.lastImport.skipped.length === 50
  && A.lastImport.skippedTotal === 81);
const plan79b = base79(); plan79b.lastImport = "junk string";
const imp79b = A.importPlan(JSON.stringify(plan79b), "prov79b.json");
const plan79c = base79(); delete plan79c.lastImport;
const imp79c = A.importPlan(JSON.stringify(plan79c), "prov79c.json");
check("wrong-type lastImport discarded whole with disclosure; absent lastImport silent",
  imp79b.warnings.some(w =>
    w.includes("lastImport provenance discarded whole"))
  && A.lastImport === null
  && !imp79c.warnings.some(w => w.includes("lastImport"))
  && A.planLastImportNote(null, null) === ""
  && A.planLastImportNote(undefined, null) === "");
const junk79 = A.sanitizeLastImport({ ok: 1, source: "x",
  notes: Array.from({length: 60}, () => 42)
    .concat(Array.from({length: 50}, (_, i) => "valid " + i)),
  skipped: Array.from({length: 60}, () => "junk")
    .concat(Array.from({length: 50}, (_, i) =>
      ({ line: i, row: "r", reason: "bad" }))),
  mapping: Object.fromEntries(
    Array.from({length: 30}, (_, i) => ["bad" + i, 123])
      .concat(Array.from({length: 24}, (_, i) =>
        ["f" + i, "label" + i]))) });
check("provenance caps bind valid entries only, junk does not crowd them out (v78: raw-prefix slice)",
  junk79.notes.length === 50 && junk79.notes[49] === "valid 49"
  && junk79.notesTotal === 50
  && junk79.skipped.length === 50 && junk79.skippedTotal === 50
  && Object.keys(junk79.mapping).length === 24);
const dup79raw = { ok: 1, source: "x",
  notes: ["same", "same", "other"], skipped: [] };
const dup79 = A.sanitizeLastImport(dup79raw);
check("duplicate provenance notes deduplicated, distinct total, and disclosed",
  dup79.notes.join() === "same,other" && dup79.notesTotal === 2
  && A.planLastImportNote(dup79raw, dup79)
    .includes("notes: 1 invalid/duplicate entry dropped"));
const store79 = fakeStorage76({ "draftlens-v2": JSON.stringify({
  games: [0,1,2,3,4].map(() => A.emptyGame()),
  lastImport: { ok: 2000000, source: "", kind: "bogus",
    notes: Array.from({length: 80}, (_, i) => "n" + i),
    skipped: "junk" } }) });
check("autosave lastImport repairs disclosed in autosaveStatus().importNote (v78: silent)",
  A.loadState(store79) === true
  && A.autosaveStatus().importNote.includes(
    "lastImport provenance repaired")
  && A.autosaveStatus().importNote.includes("notes retained 50/80")
  && A.autosaveStatus().importNote.includes(
    "skipped discarded (not a list)")
  && A.lastImport.notesTotal === 80);
const fresh79 = freshStart76({ "draftlens-v2": JSON.stringify({
  games: [0,1,2,3,4].map(() => A.emptyGame()),
  lastImport: { ok: "9", source: 7, notes: [], skipped: [] } }) },
  false);
check("fresh startup with repaired autosave provenance warns in the restored message",
  fresh79.els.msg.textContent.includes(
    "Autosave lastImport provenance repaired"));
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.importCsv("champion,games,wins\nAhri,16,12\nVi,14,10\nNotAChamp,9,9\n",
  "prov79.csv");
A.render();
const legit79 = A.importPlan(
  JSON.stringify(A.buildExportPayload()), "legit79.json");
check("legitimate export with real lastImport round-trips warning-free after provenance disclosure",
  legit79.ok && legit79.warnings.length === 0
  && A.lastImport !== null && A.lastImport.ok === 2);
const payload79 = A.buildExportPayload();
check("export v81 carries lastImport-provenance importSafety; v78/v77 plans import, v82 warns",
  payload79.version === 96
  && payload79.model.importSafety.includes(
    "v79: lastImport provenance repair disclosure")
  && (() => { const v78 = JSON.parse(JSON.stringify(payload79));
      v78.version = 78;
      return A.importPlan(JSON.stringify(v78), "plan78.json").ok; })()
  && (() => { const v77 = JSON.parse(JSON.stringify(payload79));
      v77.version = 77;
      return A.importPlan(JSON.stringify(v77), "plan77.json").ok; })()
  && (() => { const v80 = JSON.parse(JSON.stringify(payload79));
      v80.version = 97;
      return A.importPlan(JSON.stringify(v80), "plan80.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress79 = true, stressGames79 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 173, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked79 = new Set();
  sim.games.forEach(g => { stressGames79++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked79.has(n))) stress79 = false;
    picks.forEach(n => locked79.add(n)); }); }
check("lastImport-provenance-disclosure simulation stress: 10 series / 50 games legal",
  stress79 && stressGames79 === 50);
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();


/* v80: dataset rounding / split-internal clamp disclosure. v79
   rounded/truncated/coerced values inside retained datasets
   silently (comfort [10.123,6.789] -> [10.12,6.79], champ meta
   88.88 -> 88.9, macro 10.6/6.4 -> 11/6, pool 88.6/70.4 -> 89/70,
   banPrior matches 10.9/count 3.9 -> 10/3, warnings=[]) and
   clamped inside retained splits (banPrior bySide count 9 over
   6 blue matches -> 6, lane games/wins/baseline clamped). */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const base80 = () => JSON.parse(JSON.stringify(A.buildExportPayload()));
const plan80a = base80();
plan80a.comfortOverride = { Ahri: [10.123, 6.789] };
plan80a.dataSource = "probe comfort";
plan80a.champOverride = { Ahri: { meta: 88.88, early: 70.04 } };
plan80a.champSource = "probe champ";
plan80a.macroOverride = { metrics: {
    firstDragon: { games: 10.6, wins: 6.4 },
    firstHerald: { rate: 61.25 } },
  gold15: { value: 123.7, games: 9.6 },
  obj: [{ games: 10.4, sum: 612.34 }],
  heat: [[25.04, 25, 25, 25]] };
plan80a.macroSource = "probe macro";
plan80a.ourPoolOverride = [{ role: "Mid", player: "P",
  picks: [["Ahri", 88.6], ["Vi", 70.4]] }];
plan80a.ourPoolSource = "probe pool";
plan80a.banPrior = { matches: 10.9, counts: { Ahri: 3.9, Vi: 2 },
  byPhase: { phase1: { counts: { Ahri: 2.9 } },
    phase2: { counts: { Ahri: 1 } } } };
plan80a.banPriorSource = "probe bans";
const imp80a = A.importPlan(JSON.stringify(plan80a), "round80a.json");
const pay80a = A.buildExportPayload();
check("fractional dataset values rounded with per-dataset disclosure (v79: warnings=[])",
  imp80a.warnings.some(w =>
    w.includes("dataset values rounded/truncated/coerced")
    && w.includes("comfortOverride 2 value(s)")
    && w.includes("champOverride 2 value(s)")
    && w.includes("macroOverride 8 value(s)")
    && w.includes("ourPoolOverride 2 value(s)")
    && w.includes("banPrior 3 value(s)"))
  && pay80a.comfortOverride.Ahri.join() === "10.12,6.79"
  && pay80a.champOverride.Ahri.meta === 88.9
  && pay80a.macroOverride.metrics.firstDragon.games === 11
  && pay80a.ourPoolOverride[0].picks[0][1] === 89
  && pay80a.banPrior.matches === 10
  && pay80a.banPrior.counts.Ahri === 3);
const plan80b = base80();
plan80b.comfortOverride = { Ahri: [10, 6] };
plan80b.dataSource = "x";
plan80b.comfortSide = { matches: { blue: 6.123, red: 4, unknown: 0 },
  rawMatches: { blue: 6.9, red: 4, unknown: 0 },
  entries: { Ahri: { Mid: { blue: [6.123, 4.456],
    red: [3.877, 1.544], unknown: [0, 0] } } } };
plan80b.banPrior = { matches: 10, counts: { Ahri: 10, Vi: 2 },
  bySide: { blue: { matches: 6, counts: { Ahri: 9 } },
    red: { matches: 4, counts: { Ahri: 4 } } } };
plan80b.banPriorSource = "x";
plan80b.laneHistory = { baseline: 0.99, matches: 12.7,
  entries: [{ role: "Mid", ours: "Ahri", theirs: "Syndra",
    games: 600, wins: 700, rawGames: 12.6, rawWins: 20 }] };
const imp80b = A.importPlan(JSON.stringify(plan80b), "round80b.json");
check("split-internal rounding/clamps disclosed: comfortSide, banPrior bySide clamp, laneHistory",
  imp80b.warnings.some(w =>
    w.includes("banPrior 1 value(s)")
    && w.includes("comfortSide 6 value(s)")
    && w.includes("laneHistory 6 value(s)"))
  && A.buildExportPayload().banPrior.bySide.blue.counts.Ahri === 6);
const plan80c = base80();
plan80c.comfortOverride = { Ahri: ["10.5", "6"] };
plan80c.dataSource = "x";
const imp80c = A.importPlan(JSON.stringify(plan80c), "round80c.json");
check("string-coerced dataset values disclosed, not silently accepted as numbers",
  imp80c.warnings.some(w => w.includes("comfortOverride 2 value(s)"))
  && A.buildExportPayload().comfortOverride.Ahri.join() === "10.5,6"
  && A.datasetRoundingNote({}, {}) === ""
  && A.datasetRoundingNote(null, null) === "");
const plan80d = base80();
plan80d.comfortOverride = { Ahri: [1000000.5, 2000000.5] };
plan80d.dataSource = "x";
plan80d.ourPoolOverride = [{ role: "Mid", player: "P",
  picks: [["Ahri", 500.6]] }];
plan80d.ourPoolSource = "x";
const imp80d = A.importPlan(JSON.stringify(plan80d), "round80d.json");
check("outer-cap clamps stay with the v74 notes, not double-counted as rounding",
  imp80d.warnings.some(w => w.includes("comfortOverride values clamped"))
  && imp80d.warnings.some(w =>
    w.includes("starter pool proficiencies clamped"))
  && !imp80d.warnings.some(w =>
    w.includes("dataset values rounded")));
const store80 = fakeStorage76({ "draftlens-v2": JSON.stringify({
  games: [0,1,2,3,4].map(() => A.emptyGame()),
  comfortOverride: { Ahri: [10.123, 6.789] },
  dataSourceLabel: "x",
  champOverride: { Ahri: { meta: 88.88 } },
  champSourceLabel: "y" }) });
check("autosave dataset rounding disclosed in autosaveStatus().roundingNote (v79: silent)",
  A.loadState(store80) === true
  && A.autosaveStatus().roundingNote.includes(
    "comfortOverride 2 value(s)")
  && A.autosaveStatus().roundingNote.includes(
    "champOverride 1 value(s)"));
const fresh80 = freshStart76({ "draftlens-v2": JSON.stringify({
  games: [0,1,2,3,4].map(() => A.emptyGame()),
  comfortOverride: { Ahri: [10.123, 6.789] },
  dataSourceLabel: "x" }) }, false);
check("fresh startup with rounded autosave datasets warns in the restored message",
  fresh80.els.msg.textContent.includes(
    "Autosave dataset values repaired"));
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.importCsv("champion,games,wins\nAhri,16,12\nVi,14,10\n",
  "round80.csv");
A.render();
const legit80 = A.importPlan(
  JSON.stringify(A.buildExportPayload()), "legit80.json");
check("legitimate export round-trips warning-free after rounding disclosure",
  legit80.ok && legit80.warnings.length === 0);
const payload80 = A.buildExportPayload();
check("export v81 carries dataset-rounding importSafety; v79/v78 plans import, v82 warns",
  payload80.version === 96
  && payload80.model.importSafety.includes(
    "v80: dataset rounding / split-internal clamp disclosure")
  && (() => { const v79 = JSON.parse(JSON.stringify(payload80));
      v79.version = 79;
      return A.importPlan(JSON.stringify(v79), "plan79.json").ok; })()
  && (() => { const v78 = JSON.parse(JSON.stringify(payload80));
      v78.version = 78;
      return A.importPlan(JSON.stringify(v78), "plan78.json").ok; })()
  && (() => { const v81 = JSON.parse(JSON.stringify(payload80));
      v81.version = 97;
      return A.importPlan(JSON.stringify(v81), "plan81.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress80 = true, stressGames80 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 179, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked80 = new Set();
  sim.games.forEach(g => { stressGames80++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked80.has(n))) stress80 = false;
    picks.forEach(n => locked80.add(n)); }); }
check("dataset-rounding-disclosure simulation stress: 10 series / 50 games legal",
  stress80 && stressGames80 === 50);

/* v81: derived-value rewrite disclosure. v80 counted rounded/
   clamped values, but derived values were rewritten silently:
   duplicate lane pairs merged, side buckets proportionally
   rescaled / remainder assigned to side-unrecorded, merged sums
   capped, banPrior/comfortPhase/ourPoolPhase totals re-derived,
   lane sideBaseline clamped/discarded (warnings=[] throughout,
   autosave restore likewise). */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.state.strategy = "balanced";
A.state.sides = ["blue","red","blue","red","blue"];
A.render();
const base81 = () => JSON.parse(JSON.stringify(A.buildExportPayload()));
const plan81a = base81();
plan81a.laneHistory = { baseline: 0.5, matches: 20, entries: [
  { role: "Mid", ours: "Ahri", theirs: "Syndra", games: 8, wins: 6,
    rawGames: 8, rawWins: 6,
    side: { blue: [8,6], red: [8,6], unknown: [0,0] } },
  { role: "Mid", ours: "Ahri", theirs: "Syndra", games: 8, wins: 2,
    rawGames: 8, rawWins: 2,
    side: { blue: [4,1], red: [4,1], unknown: [0,0] } }] };
const imp81a = A.importPlan(JSON.stringify(plan81a), "derived81a.json");
check("duplicate lane entries merged with disclosure (v80: warnings=[])",
  imp81a.warnings.some(w =>
    w.includes("1 duplicate entry merged into 1 retained pair(s)"))
  && A.buildExportPayload().laneHistory.entries.length === 1
  && A.buildExportPayload().laneHistory.entries[0].games === 16
  && A.sanitizeLaneHistoryDetail(plan81a.laneHistory)
    .mergedEntries === 1);
const plan81b = base81();
plan81b.laneHistory = { baseline: 0.5, matches: 10, entries: [
  { role: "Mid", ours: "Ahri", theirs: "Syndra", games: 10, wins: 8,
    rawGames: 10, rawWins: 8,
    side: { blue: [8,6], red: [8,6], unknown: [0,0] } },
  { role: "Top", ours: "Camille", theirs: "Fiora", games: 10, wins: 8,
    rawGames: 10, rawWins: 8,
    side: { blue: [4,3], red: [0,0], unknown: [0,0] } }] };
const imp81b = A.importPlan(JSON.stringify(plan81b), "derived81b.json");
const lane81b = A.buildExportPayload().laneHistory.entries;
check("side buckets rescaled / remainder to side-unrecorded disclosed",
  imp81b.warnings.some(w =>
    w.includes("side buckets of 2 retained pair(s)"))
  && lane81b[0].side.blue.join() === "5,3.75"
  && lane81b[1].side.unknown.join() === "6,5");
const plan81c = base81();
plan81c.laneHistory = { baseline: 0.5, matches: 800, entries: [
  { role: "Mid", ours: "Ahri", theirs: "Syndra", games: 400, wins: 300,
    rawGames: 400, rawWins: 300 },
  { role: "Mid", ours: "Ahri", theirs: "Syndra", games: 400, wins: 300,
    rawGames: 400, rawWins: 300 }] };
const imp81c = A.importPlan(JSON.stringify(plan81c), "derived81c.json");
check("merged lane sums capped at 500 games disclosed",
  imp81c.warnings.some(w =>
    w.includes("1 pair(s) capped at 500 games"))
  && A.buildExportPayload().laneHistory.entries[0].games === 500
  && A.buildExportPayload().laneHistory.entries[0].wins === 500);
const plan81d = base81();
plan81d.comfortOverride = { Ahri: [10, 6] };
plan81d.dataSource = "x";
plan81d.comfortPhase = { entries: { Ahri: { Mid:
  { phase1: 4, phase2: 3 } } }, totalPhase1: 999, totalPhase2: 888 };
plan81d.banPrior = { matches: 10, totalBans: 999,
  counts: { Ahri: 3, Vi: 2 },
  bySide: { blue: { matches: 6, totalBans: 77, counts: { Ahri: 2 } },
    red: { matches: 4, totalBans: 66, counts: { Ahri: 1 } } },
  byPhase: { phase1: { totalBans: 55, counts: { Ahri: 2 } },
    phase2: { totalBans: 44, counts: { Ahri: 1 } } } };
plan81d.banPriorSource = "x";
plan81d.ourPoolOverride = [{ role: "Mid", player: "P",
  picks: [["Ahri", 88]] }];
plan81d.ourPoolSource = "x";
plan81d.ourPoolPhase = { entries: [{ player: "P", role: "Mid",
  name: "Ahri", phase1: 5, phase2: 5, pooled: [16, 12] }],
  totalPhase1: 777, totalPhase2: 666 };
plan81d.laneHistory = { baseline: 0.5, matches: 10,
  sideBaseline: { blue: [100,55], red: [90,40], unknown: [10,5] },
  entries: [{ role: "Mid", ours: "Ahri", theirs: "Syndra",
    games: 10, wins: 8, rawGames: 10, rawWins: 8,
    side: { blue: [6,5], red: [4,3], unknown: [0,0] } }] };
const imp81d = A.importPlan(JSON.stringify(plan81d), "derived81d.json");
check("re-derived totals disclosed per dataset (banPrior/comfortPhase/ourPoolPhase)",
  imp81d.warnings.some(w =>
    w.includes("derived values re-derived/rewritten")
    && w.includes("banPrior 5 total field(s)")
    && w.includes("comfortPhase 2 total field(s)")
    && w.includes("ourPoolPhase 2 total field(s)"))
  && A.buildExportPayload().banPrior.totalBans === 5
  && A.buildExportPayload().comfortPhase.totalPhase1 === 4
  && A.buildExportPayload().ourPoolPhase.totalPhase2 === 5);
const plan81e = base81();
plan81e.laneHistory = { baseline: 0.5, matches: 10,
  sideBaseline: { blue: [200000,300000], red: [10,20],
    unknown: [-5,-1] },
  entries: [{ role: "Mid", ours: "Ahri", theirs: "Syndra",
    games: 10, wins: 8, rawGames: 10, rawWins: 8,
    side: { blue: [10,8], red: [0,0], unknown: [0,0] } }] };
const imp81e = A.importPlan(JSON.stringify(plan81e), "derived81e.json");
const base81e = A.buildExportPayload().laneHistory.sideBaseline;
const plan81f = base81();
plan81f.laneHistory = { baseline: 0.5, matches: 10,
  sideBaseline: { blue: [0,5], red: [0,0], unknown: [0,0] },
  entries: [{ role: "Mid", ours: "Ahri", theirs: "Syndra",
    games: 10, wins: 8, rawGames: 10, rawWins: 8,
    side: { blue: [10,8], red: [0,0], unknown: [0,0] } }] };
const imp81f = A.importPlan(JSON.stringify(plan81f), "derived81f.json");
check("lane sideBaseline clamped values and whole discard disclosed",
  imp81e.warnings.some(w =>
    w.includes("laneHistory sideBaseline 5 value(s) clamped"))
  && base81e.blue.join() === "100000,100000"
  && A.buildExportPayload().laneHistory.sideBaseline === null
  && imp81f.warnings.some(w =>
    w.includes("sideBaseline discarded whole")));
const plan81g = base81();
plan81g.comfortOverride = { Ahri: [10, 6] };
plan81g.dataSource = "x";
plan81g.comfortPhase = { entries: { Ahri: { Mid:
  { phase1: 4, phase2: 3 } } } };
plan81g.banPrior = { matches: 10, counts: { Ahri: 3 } };
plan81g.banPriorSource = "x";
plan81g.laneHistory = { baseline: 0.5, matches: 10, entries: [
  { role: "Mid", ours: "Ahri", theirs: "Syndra", games: 10, wins: 8,
    rawGames: 10, rawWins: 8 }] };
const imp81g = A.importPlan(JSON.stringify(plan81g), "derived81g.json");
check("absent totals and missing side object (legacy shapes) stay silent",
  imp81g.ok && imp81g.warnings.length === 0
  && A.datasetDerivedNote({}, {}) === ""
  && A.datasetDerivedNote(null, null) === ""
  && A.laneDerivedNote(null) === ""
  && A.laneDerivedNote({ mergedEntries: 0,
    sideRewritePairs: 0 }) === "");
const store81 = fakeStorage76({ "draftlens-v2": JSON.stringify({
  games: [0,1,2,3,4].map(() => A.emptyGame()),
  laneHistory: { baseline: 0.5, matches: 10, entries: [
    { role: "Mid", ours: "Ahri", theirs: "Syndra", games: 10, wins: 8,
      rawGames: 10, rawWins: 8,
      side: { blue: [8,6], red: [8,6], unknown: [0,0] } },
    { role: "Mid", ours: "Ahri", theirs: "Syndra", games: 10, wins: 8,
      rawGames: 10, rawWins: 8,
      side: { blue: [8,6], red: [8,6], unknown: [0,0] } }] },
  banPrior: { matches: 10, totalBans: 999, counts: { Ahri: 3 } },
  banPriorSourceLabel: "x" }) });
check("autosave derived rewrites disclosed in autosaveStatus().derivedNote (v80: silent)",
  A.loadState(store81) === true
  && A.autosaveStatus().derivedNote.includes(
    "1 duplicate entry merged")
  && A.autosaveStatus().derivedNote.includes(
    "banPrior 1 total field(s)"));
const fresh81 = freshStart76({ "draftlens-v2": JSON.stringify({
  games: [0,1,2,3,4].map(() => A.emptyGame()),
  banPrior: { matches: 10, totalBans: 999, counts: { Ahri: 3 } },
  banPriorSourceLabel: "x" }) }, false);
check("fresh startup with re-derived autosave totals warns in the restored message",
  fresh81.els.msg.textContent.includes(
    "Autosave derived values repaired"));
A.importPlan(JSON.stringify(plan81d), "derived81d2.json");
const legit81 = A.importPlan(
  JSON.stringify(A.buildExportPayload()), "legit81.json");
check("legitimate export round-trips warning-free after derived disclosure",
  legit81.ok && legit81.warnings.length === 0);
const payload81 = A.buildExportPayload();
check("export v82 carries derived-value importSafety; v81/v80 plans import, v83 warns",
  payload81.version === 96
  && payload81.model.importSafety.includes(
    "v81: derived-value rewrite disclosure")
  && (() => { const v81p = JSON.parse(JSON.stringify(payload81));
      v81p.version = 81;
      return A.importPlan(JSON.stringify(v81p), "plan81.json").ok; })()
  && (() => { const v80 = JSON.parse(JSON.stringify(payload81));
      v80.version = 80;
      return A.importPlan(JSON.stringify(v80), "plan80.json").ok; })()
  && (() => { const v83 = JSON.parse(JSON.stringify(payload81));
      v83.version = 97;
      return A.importPlan(JSON.stringify(v83), "plan83.json")
        .warnings.some(w => w.includes("build (96)")); })());
let stress81 = true, stressGames81 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 181, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked81 = new Set();
  sim.games.forEach(g => { stressGames81++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked81.has(n))) stress81 = false;
    picks.forEach(n => locked81.add(n)); }); }
check("derived-value-disclosure simulation stress: 10 series / 50 games legal",
  stress81 && stressGames81 === 50);


/* ---- v82: earlier-game completeness audit ----
   v81 audited a 1-1 Game 3 board with Game 1 blank and a Game 2 pick
   removed as consistent while Fearless locks dropped 20 -> 9. */
A.loadSeriesPreset("game3");
check("v82 audit: complete earlier games stay consistent",
  A.seriesAudit().ok === true
  && A.seriesAudit().earlierGames.completedImplied === 2
  && A.seriesAudit().earlierGames.incomplete.length === 0
  && A.seriesAudit().earlierGames.missingPicks === 0);
A.state.games[0] = A.emptyGame();
A.state.games[1].ours[0] = null;
const audit82 = A.seriesAudit();
check("v82 audit: incomplete completed games named with missing count (v81: consistent, locks 20->9)",
  audit82.ok === false
  && audit82.earlierGames.completedImplied === 2
  && audit82.earlierGames.incomplete.length === 2
  && audit82.earlierGames.incomplete[0].game === 1
  && audit82.earlierGames.incomplete[0].picks === 0
  && audit82.earlierGames.incomplete[1].game === 2
  && audit82.earlierGames.incomplete[1].picks === 9
  && audit82.earlierGames.missingPicks === 11
  && audit82.issues.some(i => i.level === "warn"
    && i.text.includes("Game 1 has only 0/10 picks entered")
    && i.text.includes("11 earlier pick(s) are missing")
    && i.text.includes("Fearless locks are unknown")));
A.render();
check("v82 audit: board UI and report carry the missing-locks warning",
  els.seriesAudit.innerHTML.includes("11 earlier pick")
  && A.buildReport().includes("11 earlier pick(s) are missing"));
const payload82 = A.buildExportPayload();
check("export v82 carries seriesAudit.earlierGames and importSafety note",
  payload82.version === 96
  && payload82.seriesAudit.earlierGames.missingPicks === 11
  && payload82.model.importSafety.includes(
    "v82: earlier-game completeness audit"));
A.loadSeriesPreset("game3");
A.state.game = 4;
check("v82 audit: planning ahead at 1-1 checks only Games 1-2, no earlier-game flag",
  A.seriesAudit().earlierGames.completedImplied === 2
  && A.seriesAudit().earlierGames.incomplete.length === 0
  && !A.seriesAudit().issues.some(i =>
    i.text.includes("earlier pick(s) are missing")));
A.state.scoreUs = 0; A.state.scoreThem = 0;
check("v82 audit: viewing Game 5 at 0-0 implies no completed games",
  A.seriesAudit().earlierGames.completedImplied === 0
  && A.seriesAudit().earlierGames.missingPicks === 0);
A.loadSeriesPreset("game3");
A.state.game = 1; A.state.games[0].ours[0] = null;
check("v82 audit: impossible score still flags the incomplete completed game",
  A.seriesAudit().earlierGames.completedImplied === 1
  && A.seriesAudit().earlierGames.missingPicks === 1
  && A.seriesAudit().issues.some(i => i.level === "error")
  && A.seriesAudit().issues.some(i =>
    i.text.includes("1 earlier pick(s) are missing")));
A.loadSeriesPreset("game5");
check("v82 audit: Game 5 preset (40 locked) remains consistent",
  A.seriesAudit().ok === true
  && A.seriesAudit().earlierGames.completedImplied === 4
  && A.seriesAudit().earlierGames.missingPicks === 0);
let stress82 = true, stressGames82 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 182, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked82 = new Set();
  sim.games.forEach(g => { stressGames82++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked82.has(n))) stress82 = false;
    picks.forEach(n => locked82.add(n)); }); }
check("earlier-game-audit simulation stress: 10 series / 50 games legal",
  stress82 && stressGames82 === 50);

/* ---- v83: simulation-load merge sanitized ----
   v82 merged a simulation over the manual board unsanitized: games an
   early-clinch run never reached kept their manual plan even when it
   duplicated a simulated pick or banned an already-picked champion
   (seed-1 3-0 over a Game 4/5 plan: Renekton and Ahri each picked in
   two games, Ornn banned in Game 5 after a Game 1 pick; audit silent,
   export/import round-trip dropped 3 and changed the saved board). */
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
const sim83 = A.simulateSeries({ draftAll: false, seed: 1, startGame: 0,
  sides: ["blue","red","blue","red","blue"] });
const simPicks83 = sim83.games.flatMap(g => g.ours.concat(g.opp));
const free83 = A.CHAMPS.map(c => c.name).find(n => !simPicks83.includes(n));
A.state.games[3].ours[2] = sim83.games[0].ours.find(Boolean);
A.state.games[3].ours[0] = sim83.games[0].bans[0];
A.state.games[3].bans = [sim83.games[0].bans[1]];
A.state.games[3].banSlots = [0];
A.state.games[4].bans = [sim83.games[0].opp.find(Boolean)];
A.state.games[4].banSlots = [0];
A.state.games[4].ours[0] = free83;
check("v83 load: clinch sim clears conflicting retained plan, keeps legal entries",
  sim83.games.length === 3
  && A.loadSimulation() === true
  && A.state.games[3].ours[2] === null
  && A.state.games[4].bans.length === 0
  && A.state.games[3].ours[0] === sim83.games[0].bans[0]
  && A.state.games[3].bans[0] === sim83.games[0].bans[1]
  && A.state.games[4].ours[0] === free83
  && els.msg.textContent.includes("2 board entries conflicted")
  && (() => { const ps = A.state.games.flatMap(g =>
      g.ours.concat(g.opp).filter(Boolean));
    return new Set(ps).size === ps.length; })());
check("v83 load: undo restores retained plan, redo reapplies the clearing",
  A.undo() && A.state.games[3].ours[2] === sim83.games[0].ours.find(Boolean)
  && A.state.games[4].bans.length === 1
  && A.redo() && A.state.games[3].ours[2] === null
  && A.state.games[4].bans.length === 0);
const payload83 = A.buildExportPayload();
const round83 = A.importPlan(JSON.stringify(payload83), "plan83.json");
check("export v83 round-trips the loaded board with no drops or warnings",
  payload83.version === 96
  && payload83.model.importSafety.includes(
    "v83: simulation-load merge sanitized")
  && round83.ok && round83.dropped === 0 && round83.warnings.length === 0);
A.simulateSeries({ draftAll: true, seed: 9,
  sides: ["blue","red","blue","red","blue"] });
check("v83 load: planning-mode load replaces all five games, no conflict note",
  A.loadSimulation() === true
  && A.state.games.every(g =>
    g.ours.concat(g.opp).filter(Boolean).length === 10)
  && !els.msg.textContent.includes("conflicted"));
A.loadSeriesPreset("game3");
const earlier83 = JSON.stringify(A.state.games.slice(0, 2)
  .map(g => ({ ours: g.ours, opp: g.opp, bans: g.bans })));
let cond83 = null;
for (let seed = 1; seed <= 60 && !cond83; seed++) {
  const s = A.simulateSeries({ draftAll: false, seed: seed,
    fromCurrent: true, startGame: 2, ourWins: 1, oppWins: 1,
    initialLocked: Array.from(A.fearlessLocked()),
    initialGame: { ours: A.state.games[2].ours.slice(),
      opp: A.state.games[2].opp.slice(),
      bans: A.state.games[2].bans.slice(),
      banSlots: A.state.games[2].banSlots.slice() },
    sides: ["blue","red","blue","red","blue"] });
  if (s.games.length < 3) cond83 = s; }
A.state.games[4].ours[2] = cond83.games[0].ours.find(Boolean);
check("v83 load: conditional clinch keeps earlier games, clears Game 5 duplicate",
  !!cond83 && A.loadSimulation() === true
  && JSON.stringify(A.state.games.slice(0, 2)
      .map(g => ({ ours: g.ours, opp: g.opp, bans: g.bans }))) === earlier83
  && A.state.games[4].ours[2] === null
  && els.msg.textContent.includes("1 board entry conflicted"));
const compat83 = JSON.parse(JSON.stringify(payload83));
compat83.version = 83;
const imp82in83 = A.importPlan(JSON.stringify(compat83), "plan82.json");
compat83.version = 82;
const imp81in83 = A.importPlan(JSON.stringify(compat83), "plan81.json");
compat83.version = 97;
check("v83/v82 plans import into v96, v97 plan warns against build (96)",
  imp82in83.ok && imp81in83.ok
  && !imp82in83.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat83), "plan84.json")
    .warnings.some(w => w.includes("build (96)")));
let stress83 = true, stressGames83 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 183, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked83 = new Set();
  sim.games.forEach(g => { stressGames83++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked83.has(n))) stress83 = false;
    picks.forEach(n => locked83.add(n)); }); }
check("simulation-load-merge simulation stress: 10 series / 50 games legal",
  stress83 && stressGames83 === 50);


/* ---- v84: Monte Carlo mid-run cancellation completed ---- */
els.simFromCurrent.checked = false;
const payload84 = A.buildExportPayload();
const round84 = A.importPlan(JSON.stringify(payload84), "plan84.json");
check("export v84 round-trips with Monte Carlo cancellation importSafety",
  payload84.version === 96
  && payload84.model.importSafety.includes(
    "v84: Monte Carlo mid-run cancellation completed")
  && round84.ok && round84.dropped === 0 && round84.warnings.length === 0);
const opp84 = A.state.oppIdx;
A.startMonteCarlo();
els.opponent.handlers.change({ target: { value: String(opp84 === 0 ? 1 : 0) } });
check("v84: opponent change cancels a live Monte Carlo run",
  A.mcRun === null && A.mcResult === null && els.mcBtn.disabled === false);
els.opponent.handlers.change({ target: { value: String(opp84) } });
A.startMonteCarlo();
A.importPlan(JSON.stringify(payload84), "plan84.json");
check("v84: plan import cancels a live Monte Carlo run",
  A.mcRun === null && A.mcResult === null);
A.startMonteCarlo();
A.loadSeriesPreset("game3");
check("v84: series preset cancels a live Monte Carlo run",
  A.mcRun === null && A.mcResult === null);
A.startMonteCarlo();
A.demoStep(1);
check("v84: guided-demo step cancels a live Monte Carlo run",
  A.mcRun === null && A.mcResult === null);
A.startMonteCarlo();
els.resetBtn.handlers.click();
const reset84 = A.mcRun === null;
A.startMonteCarlo();
els.demoBtn.handlers.click();
check("v84: reset and demo buttons cancel a live Monte Carlo run",
  reset84 && A.mcRun === null && A.mcResult === null);
A.startMonteCarlo();
A.undo();
const undo84 = A.mcRun === null;
A.startMonteCarlo();
A.redo();
check("v84: undo/redo cancel a live Monte Carlo run, snapshot results win",
  undo84 && A.mcRun === null);
els.simFromCurrent.checked = true;
A.startMonteCarlo();
const cond84 = !!A.mcRun && A.mcRun.fromCurrent;
A.simulateSeries({ draftAll: true, seed: 7, startGame: 0,
  sides: ["blue","red","blue","red","blue"] });
A.loadSimulation();
check("v84: loading a simulation clears conditional Monte Carlo, keeps sim",
  cond84 && A.mcRun === null && A.mcResult === null && !!A.simResult);
els.simFromCurrent.checked = false;
A.startMonteCarlo();
A.loadSimulation();
check("v84: loading a simulation keeps a fresh-series Monte Carlo run",
  !!A.mcRun && !A.mcRun.fromCurrent);
const sync84 = A.monteCarloSeries({ runs: 2, seedBase: 5 });
check("v84: synchronous Monte Carlo cancels a live async run",
  A.mcRun === null && sync84.runs === 2 && A.mcResult === sync84);
const compat84 = JSON.parse(JSON.stringify(payload84));
compat84.version = 83;
const imp83in84 = A.importPlan(JSON.stringify(compat84), "plan83.json");
compat84.version = 82;
const imp82in84 = A.importPlan(JSON.stringify(compat84), "plan82.json");
compat84.version = 97;
check("v83/v82 plans import into v96, v97 plan warns against build (96)",
  imp83in84.ok && imp82in84.ok
  && !imp83in84.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat84), "plan85.json")
    .warnings.some(w => w.includes("build (96)")));
let stress84 = true, stressGames84 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 184, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked84 = new Set();
  sim.games.forEach(g => { stressGames84++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked84.has(n))) stress84 = false;
    picks.forEach(n => locked84.add(n)); }); }
check("monte-carlo-cancellation simulation stress: 10 series / 50 games legal",
  stress84 && stressGames84 === 50);

/* ---- v85: ban advice ends when the ban decision ends ---- */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
A.state.strategy = "balanced"; A.state.preserveBias = 50; A.render();
const payload85 = A.buildExportPayload();
const round85 = A.importPlan(JSON.stringify(payload85), "plan85.json");
check("export v85 round-trips with ban-advice importSafety",
  payload85.version === 96
  && payload85.model.importSafety.includes(
    "v85: ban advice ends when the ban decision ends")
  && round85.ok && round85.dropped === 0 && round85.warnings.length === 0);
check("v85: ban advice still offered while bans remain",
  A.bansRemaining("ours") === 5 && A.bansRemaining("opp") === 5
  && A.banPriorities().length === 6
  && A.opponentBanForecast(5).length === 5);
/* Reachable board: ban phase 2 done, pick phase 2 to play. v84 still
   ranked six ban priorities (Karma 62.7) and five protect shares. */
A.state.games[0] = { ours: ["K'Sante","Vi","Ahri",null,null],
  opp: ["Rumble","Sejuani","Taliyah",null,null],
  bans: ["Azir","Jinx","LeBlanc","Lee Sin","Sylas","Varus","Camille",
    "Draven","Fiora","Gnar"], banSlots: [0,1,2,3,4,5,6,7,8,9] };
A.render();
const payload85b = A.buildExportPayload();
check("v85: all bans in \u2014 no ban priorities or protect shares anywhere",
  A.bansRemaining("ours") === 0 && A.bansRemaining("opp") === 0
  && A.banPriorities().length === 0
  && A.opponentBanForecast(5).length === 0
  && payload85b.banPriorities.length === 0
  && payload85b.opponentBanForecast.length === 0
  && els.banRecs.innerHTML.includes("no bans of ours remain")
  && els.banForecast.innerHTML.includes("no opponent bans remain")
  && A.buildReport().includes("(none \u2014 no bans of ours remain")
  && A.buildReport().includes("none (no opponent bans remain"));
const round85b = A.importPlan(JSON.stringify(payload85b), "plan85b.json");
check("v85: all-bans board export round-trips warning-free",
  round85b.ok && round85b.dropped === 0 && round85b.warnings.length === 0
  && A.banPriorities().length === 0);
/* Asymmetric recording: our five bans in, opponent has three left. */
A.state.games[0].bans = ["Azir","Jinx","LeBlanc","Lee Sin","Sylas",
  "Varus","Camille"];
A.state.games[0].banSlots = [0,1,2,3,4,7,9];
A.render();
check("v85: our bans exhausted, theirs remain \u2014 only protect list stays",
  A.bansRemaining("ours") === 0 && A.bansRemaining("opp") === 3
  && A.banPriorities().length === 0
  && A.opponentBanForecast(5).length === 5
  && A.banPhasePlan().applicable === false);
/* Mirror: opponent's five in, we have three left. v84 showed protect
   shares and a ban-risk share beside "0 opp bans in between". */
A.state.games[0].banSlots = [1,3,5,6,8,0,2];
A.render();
check("v85: opponent bans exhausted \u2014 no protect shares or ban risk",
  A.bansRemaining("opp") === 0 && A.bansRemaining("ours") === 3
  && A.opponentBanForecast(5).length === 0
  && A.banPriorities().length === 6
  && A.recommendations().every(r => r.banRiskProb === 0)
  && els.banForecast.innerHTML.includes("no opponent bans remain")
  && !els.banForecast.innerHTML.includes("top shares"));
/* Draft complete with bans unrecorded: no ban decision either. */
A.state.games[0] = { ours: ["Aatrox","Vi","Ahri","Ashe","Nautilus"],
  opp: ["Rumble","Sejuani","Taliyah","Kai'Sa","Rakan"],
  bans: [], banSlots: [] };
A.render();
check("v85: completed draft gets no ban advice even with bans unrecorded",
  A.bansRemaining("ours") === 0 && A.bansRemaining("opp") === 0
  && A.banPriorities().length === 0
  && A.opponentBanForecast(5).length === 0);
const compat85 = JSON.parse(JSON.stringify(payload85));
compat85.version = 84;
const imp84in85 = A.importPlan(JSON.stringify(compat85), "plan84.json");
compat85.version = 83;
const imp83in85 = A.importPlan(JSON.stringify(compat85), "plan83.json");
compat85.version = 97;
check("v84/v83 plans import into v96, v97 plan warns against build (96)",
  imp84in85.ok && imp83in85.ok
  && !imp84in85.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat85), "plan86.json")
    .warnings.some(w => w.includes("build (96)")));
let stress85 = true, stressGames85 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 185, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked85 = new Set();
  sim.games.forEach(g => { stressGames85++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked85.has(n))) stress85 = false;
    picks.forEach(n => locked85.add(n)); }); }
check("ban-advice-exhaustion simulation stress: 10 series / 50 games legal",
  stress85 && stressGames85 === 50);

/* ---- v86: settings edits clear Redo ---- */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
A.state.strategy = "balanced"; A.state.preserveBias = 50; A.state.seed = 42;
A.render();
const payload86 = A.buildExportPayload();
const round86 = A.importPlan(JSON.stringify(payload86), "plan86.json");
check("export v95 round-trips with settings-redo importSafety",
  payload86.version === 96
  && payload86.model.importSafety.includes(
    "v86: settings edits clear Redo")
  && round86.ok && round86.dropped === 0 && round86.warnings.length === 0);
/* v85 probe: assign Ahri, Undo, switch strategy, Redo silently
   reverted the strategy to Balanced while restoring Ahri. */
els.target.value = "ours";
els.target.value = "ours"; A.assign("Ahri"); A.undo();
els.strategy.handlers.change({ target: { value: "scaling" } });
check("v86: strategy change after Undo clears Redo and says so",
  A.state.redo.length === 0
  && els.msg.textContent.includes("Redo cleared")
  && A.redo() === false && A.state.strategy === "scaling"
  && !A.state.games[0].ours.includes("Ahri"));
/* A no-op re-entry is not a divergent edit: Redo survives it. */
els.target.value = "ours"; A.assign("Vi"); A.undo();
els.strategy.handlers.change({ target: { value: "scaling" } });
check("v86: no-op strategy re-entry keeps Redo, redo still reapplies",
  A.state.redo.length === 1 && A.redo() === true
  && A.state.games[0].ours.includes("Vi")
  && A.state.strategy === "scaling");
/* Side and score: v85 Redo reverted red/2-0 to blue/0-0. */
A.undo();
els.side.handlers.change({ target: { value: "red" } });
const side86 = A.state.redo.length === 0
  && els.msg.textContent.includes("Redo cleared");
els.scoreUs.handlers.change({ target: { value: "2" } });
els.scoreThem.handlers.change({ target: { value: "1" } });
check("v86: side change clears Redo, score edits survive a Redo attempt",
  side86 && A.redo() === false && A.state.side === "red"
  && A.state.scoreUs === 2 && A.state.scoreThem === 1
  && !A.state.games[0].ours.includes("Vi"));
/* Preserve slider and seed: v85 Redo reverted 90/777 to 50/42. */
els.target.value = "ours"; A.assign("Ahri"); A.undo();
els.preserveBias.handlers.input({ target: { value: "90" } });
const bias86 = A.state.redo.length === 0
  && els.msg.textContent.includes("Redo cleared");
els.simSeed.handlers.change({ target: { value: "777" } });
check("v86: preserve-bias change clears Redo, seed edit survives",
  bias86 && A.redo() === false && A.state.preserveBias === 90
  && A.state.seed === 777 && !A.state.games[0].ours.includes("Ahri"));
/* Seed and scoreThem each clear Redo on their own too. */
els.target.value = "ours"; A.assign("Vi"); A.undo();
els.simSeed.handlers.change({ target: { value: "123" } });
const seed86 = A.state.redo.length === 0
  && els.msg.textContent.includes("Redo cleared")
  && A.redo() === false && A.state.seed === 123;
els.target.value = "ours"; A.assign("Ahri"); A.undo();
els.scoreThem.handlers.change({ target: { value: "0" } });
check("v86: seed and opponent-score changes each clear Redo",
  seed86 && A.state.redo.length === 0
  && els.msg.textContent.includes("Redo cleared")
  && A.redo() === false && A.state.scoreThem === 0);
const compat86 = JSON.parse(JSON.stringify(payload86));
compat86.version = 85;
const imp85in86 = A.importPlan(JSON.stringify(compat86), "plan85.json");
compat86.version = 84;
const imp84in86 = A.importPlan(JSON.stringify(compat86), "plan84.json");
compat86.version = 97;
check("v85/v84 plans import into v96, v97 plan warns against build (96)",
  imp85in86.ok && imp84in86.ok
  && !imp85in86.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat86), "plan87.json")
    .warnings.some(w => w.includes("build (96)")));
let stress86 = true, stressGames86 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 186, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked86 = new Set();
  sim.games.forEach(g => { stressGames86++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked86.has(n))) stress86 = false;
    picks.forEach(n => locked86.add(n)); }); }
check("settings-redo simulation stress: 10 series / 50 games legal",
  stress86 && stressGames86 === 50);


/* ---- v87: ban advice ends when the target team is complete ---- */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
A.state.strategy = "balanced"; A.state.preserveBias = 50; A.state.seed = 42;
A.render();
const payload87 = A.buildExportPayload();
const round87 = A.importPlan(JSON.stringify(payload87), "plan87.json");
check("export v95 round-trips with target-complete importSafety",
  payload87.version === 96
  && payload87.model.importSafety.includes(
    "v87: ban advice ends when the target team is complete")
  && round87.ok && round87.dropped === 0 && round87.warnings.length === 0);
check("v87: advice unchanged while both teams have picks open",
  A.banPriorities().length === 6
  && A.opponentBanForecast(5).length === 5
  && A.banPhasePlan().applicable === true);
/* v86 probe: opponent five recorded, bans unrecorded — six ban
   priorities (Soraka 61.7) and a ban-now/reserve plan to deny picks
   the opponent cannot make. Protect list stays: their bans can
   still deny our three open slots. */
A.state.games[0] = { ours: ["Aatrox","Vi",null,null,null],
  opp: ["Rumble","Sejuani","Taliyah","Kai'Sa","Rakan"],
  bans: [], banSlots: [] };
A.render();
check("v87: opponent complete ends ban priorities and planner, protect kept",
  A.bansRemaining("ours") === 5
  && A.banPriorities().length === 0
  && A.banPhasePlan().applicable === false
  && A.banPhasePlan().reason.includes("opponent's five picks")
  && A.opponentBanForecast(5).length === 5);
const ex87a = A.buildExportPayload();
check("v87: opponent-complete panel/report/export agree",
  els.banRecs.innerHTML.includes("opponent's five picks are already recorded")
  && els.banPlan.innerHTML.includes("opponent's five picks")
  && A.buildReport().includes(
    "(none \u2014 the opponent's five picks are already recorded")
  && ex87a.banPriorities.length === 0
  && ex87a.banPhasePlan.applicable === false
  && ex87a.opponentBanForecast.length === 5);
/* Recording a late ban is board history and stays legal. */
els.target.value = "ban-ours"; A.assign("Soraka");
const lateBan87 = A.state.games[0].bans.includes("Soraka");
A.undo();
check("v87: recording a late ban on a complete-target board stays legal",
  lateBan87 && A.state.games[0].bans.length === 0);
/* Mirror: our five recorded — protect shares (K'Sante 3.2% in v86)
   priced bans that cannot hurt a completed comp; our ban list
   stays, the opponent still has three picks to deny. */
A.state.games[0] = { ours: ["Aatrox","Vi","Ahri","Ashe","Nautilus"],
  opp: ["Rumble","Sejuani",null,null,null], bans: [], banSlots: [] };
A.render();
check("v87: our comp complete ends protect list, ban priorities kept",
  A.opponentBanForecast(5).length === 0
  && A.banPriorities().length === 6);
const ex87b = A.buildExportPayload();
check("v87: our-complete panel/report/export agree",
  els.banForecast.innerHTML.includes("our five picks are already recorded")
  && A.buildReport().includes("none (our five picks are already recorded)")
  && ex87b.opponentBanForecast.length === 0
  && ex87b.banPriorities.length === 6);
const compat87 = JSON.parse(JSON.stringify(payload87));
compat87.version = 86;
const imp86in87 = A.importPlan(JSON.stringify(compat87), "plan86.json");
compat87.version = 85;
const imp85in87 = A.importPlan(JSON.stringify(compat87), "plan85.json");
compat87.version = 97;
check("v86/v85 plans import into v96, v97 plan warns against build (96)",
  imp86in87.ok && imp85in87.ok
  && !imp86in87.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat87), "plan89.json")
    .warnings.some(w => w.includes("build (96)")));
let stress87 = true, stressGames87 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 187, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked87 = new Set();
  sim.games.forEach(g => { stressGames87++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked87.has(n))) stress87 = false;
    picks.forEach(n => locked87.add(n)); }); }
check("ban-advice-target-complete simulation stress: 10 series / 50 games legal",
  stress87 && stressGames87 === 50);

/* ---- v88: result publishing clears Redo ---- */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
A.state.strategy = "balanced"; A.state.preserveBias = 50; A.state.seed = 42;
A.render();
const payload88 = A.buildExportPayload();
const round88 = A.importPlan(JSON.stringify(payload88), "plan88.json");
check("export v95 round-trips with result-publishing importSafety",
  payload88.version === 96
  && payload88.model.importSafety.includes(
    "v88: result publishing clears Redo")
  && round88.ok && round88.dropped === 0 && round88.warnings.length === 0);
/* v87 probe: assign Ahri, Undo, simulate seed 7 (3-2), Redo restored
   Ahri and silently nulled the simulation. */
els.target.value = "ours"; A.assign("Ahri"); A.undo();
const sim88 = A.simulateSeries({ draftAll: true, seed: 7 });
check("v88: publishing a simulation after Undo clears Redo, result kept",
  sim88.ourWins === 3 && sim88.oppWins === 2
  && A.state.redo.length === 0 && A.redo() === false
  && A.simResult === sim88
  && !A.state.games[0].ours.includes("Ahri"));
/* Re-publishing the identical result the redo snapshot already
   carries is not divergent: Redo survives and reapplies. */
els.target.value = "ours"; A.assign("Vi"); A.undo();
A.simulateSeries({ draftAll: true, seed: 7 });
check("v88: identical re-publish keeps Redo, redo reapplies board+result",
  A.state.redo.length === 1 && A.redo() === true
  && A.state.games[0].ours.includes("Vi")
  && A.simResult.seed === 7);
/* Synchronous Monte Carlo publishing likewise (v87 nulled it). */
els.target.value = "ours"; A.assign("Ahri"); A.undo();
const mc88 = A.monteCarloSeries({ runs: 3, seedBase: 5 });
check("v88: publishing Monte Carlo after Undo clears Redo, result kept",
  A.state.redo.length === 0 && A.redo() === false
  && A.mcResult === mc88
  && !A.state.games[0].ours.includes("Ahri"));
/* A cancelled chunked run publishes nothing, so Redo survives it. */
els.target.value = "ours"; A.assign("Ahri"); A.undo();
els.simFromCurrent.checked = false;
const started88 = A.startMonteCarlo();
A.cancelMonteCarlo(false);
check("v88: cancelled Monte Carlo keeps Redo, redo reapplies",
  started88 === true && A.mcRun === null
  && A.state.redo.length === 1 && A.redo() === true
  && A.state.games[0].ours.includes("Ahri"));
check("v88: async Monte Carlo completion publishes through the same guard",
  html.split('clearRedoOnResultPublish("mcResult",mcResult)').length - 1 === 2
  && html.split('clearRedoOnResultPublish("simResult",simResult)').length - 1 === 1);
/* The Simulate button completion message names the cleared Redo. */
A.undo();
/* simAll stub defaults checked when the handler first reads it */
els.simBtn.handlers.click();
check("v88: Simulate button says Redo cleared when publishing diverges",
  A.state.redo.length === 0
  && els.msg.textContent.includes("Redo cleared")
  && els.msg.textContent.includes("publishing a new result")
  && A.simResult.seed === 42);
const compat88 = JSON.parse(JSON.stringify(payload88));
compat88.version = 87;
const imp87in88 = A.importPlan(JSON.stringify(compat88), "plan87.json");
compat88.version = 86;
const imp86in88 = A.importPlan(JSON.stringify(compat88), "plan86.json");
compat88.version = 97;
check("v87/v86 plans import into v96, v97 plan warns against build (96)",
  imp87in88.ok && imp86in88.ok
  && !imp87in88.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat88), "plan89.json")
    .warnings.some(w => w.includes("build (96)")));
let stress88 = true, stressGames88 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 188, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked88 = new Set();
  sim.games.forEach(g => { stressGames88++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked88.has(n))) stress88 = false;
    picks.forEach(n => locked88.add(n)); }); }
check("result-publishing-redo simulation stress: 10 series / 50 games legal",
  stress88 && stressGames88 === 50);


/* ---- v89: failed-import provenance clears Redo ---- */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
A.state.strategy = "balanced"; A.state.preserveBias = 50; A.state.seed = 42;
A.render();
const payload89 = A.buildExportPayload();
const round89 = A.importPlan(JSON.stringify(payload89), "plan89.json");
check("export v95 round-trips with failed-import importSafety",
  payload89.version === 96
  && payload89.model.importSafety.includes(
    "v89: failed-import provenance clears Redo")
  && round89.ok && round89.dropped === 0 && round89.warnings.length === 0);
/* v88 probe: assign Ahri, Undo, failed CSV import, Redo restored
   Ahri and silently reverted the failure preview to null. */
els.target.value = "ours"; A.assign("Ahri"); A.undo();
const fail89 = A.importCsv(
  "champion,games,wins\nNotAChamp,9,9\n", "bad89.csv");
check("v89: failed comfort import after Undo clears Redo, record kept",
  fail89.ok === 0 && A.state.redo.length === 0
  && A.lastImport.source === "bad89.csv"
  && els.msg.textContent.includes("Redo cleared")
  && els.msg.textContent.includes("failed-import record")
  && A.redo() === false
  && !A.state.games[0].ours.includes("Ahri"));
/* The other importers' failed/refused paths publish through the
   same guard (macro, champion, match-history, duplicate columns). */
const failKinds89 = [
  ["metric,value\nbogus_metric,71%\n", "badmacro89.csv", "macro"],
  ["champion,meta\nAhri,101\n", "badchamp89.csv", "champion"],
  ["match_id,champion,result,games,wins\nm1,Ahri,win,10,6\n",
    "badmatch89.csv", "match"],
  ["champion,champion,games,wins\nAhri,Ahri,10,6\n", "dup89.csv", null]];
let kinds89 = true;
for (const [csv89, src89, kind89] of failKinds89) {
  els.target.value = "ours"; A.assign("Vi"); A.undo();
  const r89 = A.importCsv(csv89, src89);
  if (!(r89.ok === 0 && (kind89 === null || r89.kind === kind89)
    && A.state.redo.length === 0
    && A.lastImport.source === src89
    && els.msg.textContent.includes("Redo cleared")
    && A.redo() === false
    && !A.state.games[0].ours.includes("Vi"))) kinds89 = false;
}
check("v89: macro/champion/match/duplicate-column failures clear Redo",
  kinds89);
check("v89: all nine failed paths publish through the guard",
  html.split("publishFailedImport({").length - 1 === 9);
/* Re-publishing the identical record the redo snapshot carries is
   not divergent: Redo survives and reapplies board + record. */
els.target.value = "ours"; A.assign("Ahri");
A.importCsv("champion,games,wins\nNotAChamp,9,9\n", "bad89.csv");
A.undo();
A.importCsv("champion,games,wins\nNotAChamp,9,9\n", "bad89.csv");
check("v89: identical failed re-publish keeps Redo, redo reapplies",
  A.state.redo.length === 1 && A.redo() === true
  && A.state.games[0].ours.includes("Ahri")
  && A.lastImport.source === "bad89.csv");
/* An empty CSV and an invalid plan publish no provenance, so
   Redo survives both. */
els.target.value = "ours"; A.assign("Vi"); A.undo();
const empty89 = A.importCsv("", "empty89.csv");
const badPlan89 = A.importPlan("{nope", "bad89.json");
check("v89: empty CSV and invalid plan keep Redo, redo reapplies",
  empty89 === null && badPlan89 === null
  && A.state.redo.length === 1 && A.redo() === true
  && A.state.games[0].ours.includes("Vi"));
const compat89 = JSON.parse(JSON.stringify(payload89));
compat89.version = 88;
const imp88in89 = A.importPlan(JSON.stringify(compat89), "plan88.json");
compat89.version = 87;
const imp87in89 = A.importPlan(JSON.stringify(compat89), "plan87.json");
compat89.version = 97;
check("v88/v87 plans import into v96, v97 plan warns against build (96)",
  imp88in89.ok && imp87in89.ok
  && !imp88in89.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat89), "plan90.json")
    .warnings.some(w => w.includes("build (96)")));
let stress89 = true, stressGames89 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 189, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked89 = new Set();
  sim.games.forEach(g => { stressGames89++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked89.has(n))) stress89 = false;
    picks.forEach(n => locked89.add(n)); }); }
check("failed-import-redo simulation stress: 10 series / 50 games legal",
  stress89 && stressGames89 === 50);

/* ---- v90: guided-demo chrome exits with the scenario ---- */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
A.state.strategy = "balanced"; A.state.preserveBias = 50; A.state.seed = 42;
A.render();
const payload90 = A.buildExportPayload();
const round90 = A.importPlan(JSON.stringify(payload90), "plan90.json");
check("export v95 round-trips with guided-demo importSafety",
  payload90.version === 96
  && payload90.model.importSafety.includes(
    "v90: guided-demo chrome exits with the scenario")
  && round90.ok && round90.dropped === 0 && round90.warnings.length === 0);
/* v89 probe: demo step 5 (sample CSV imported), switch opponent —
   comfort data cleared and opponent changed, yet chrome/export still
   claimed step 5. Undo must restore the step with the board. */
A.demoStep(5);
els.opponent.handlers.change({ target: { value: "1" } });
check("v90: opponent change exits demo step 5, chrome+export agree",
  A.demoCurrent === 0 && A.state.oppIdx === 1
  && els.demoProgress.textContent === "Not started"
  && els.demoNextBtn.textContent.startsWith("Start demo")
  && !els.demoNarration.textContent.startsWith("Step")
  && A.buildExportPayload().demoCurrent === 0);
check("v90: Undo restores demo step 5, Redo exits it again",
  A.undo() === true && A.demoCurrent === 5 && A.state.oppIdx === 0
  && els.demoNarration.textContent.startsWith("Step 5/6")
  && A.redo() === true && A.demoCurrent === 0 && A.state.oppIdx === 1);
/* Loading a simulation replaces the board: not the demo scenario. */
A.demoStep(2);
A.simulateSeries({ draftAll: true, seed: 42 });
check("v90: publishing a simulation alone keeps the demo step",
  A.demoCurrent === 2
  && els.demoNarration.textContent.startsWith("Step 2/6"));
check("v90: loadSimulation exits the demo, Undo restores it",
  A.loadSimulation() === true && A.demoCurrent === 0
  && els.demoProgress.textContent === "Not started"
  && A.undo() === true && A.demoCurrent === 2);
/* Demo Game 1 preset and reset-data are not guided steps either. */
A.demoStep(4);
els.demoBtn.handlers.click();
const demoBtn90 = A.demoCurrent === 0 && A.state.game === 0;
A.demoStep(5);
els.resetDataBtn.handlers.click();
check("v90: Demo Game 1 preset and reset-data exit the demo",
  demoBtn90 && A.demoCurrent === 0
  && els.demoProgress.textContent === "Not started");
/* Pair drafting edits the board like assign does. */
A.demoStep(2);
const g90 = A.state.games[0];
g90.bans = ["Azir","Jinx","LeBlanc","Lee Sin","Sylas","Varus"];
g90.banSlots = [0,1,2,3,4,5];
g90.ours = [null,null,null,"Ashe",null];
g90.opp = [null,null,null,"Kai'Sa","Rakan"];
A.render();
check("v90: draftPair exits the demo",
  A.draftPair() === true && A.demoCurrent === 0
  && g90.ours.filter(Boolean).length === 3);
/* Narration syncs on every render: a manual pick already exited the
   demo in v89 but left "Step 2/6 ..." narration over the board. */
A.demoStep(2);
els.target.value = "ours"; A.assign("Ahri");
check("v90: manual pick exits demo and clears step narration",
  A.demoCurrent === 0
  && els.demoProgress.textContent === "Not started"
  && els.demoNarration.textContent.startsWith("Each step loads"));
const compat90 = JSON.parse(JSON.stringify(payload90));
compat90.version = 89;
const imp89in90 = A.importPlan(JSON.stringify(compat90), "plan89.json");
compat90.version = 88;
const imp88in90 = A.importPlan(JSON.stringify(compat90), "plan88.json");
compat90.version = 97;
check("v89/v88 plans import into v96, v97 plan warns against build (96)",
  imp89in90.ok && imp88in90.ok
  && !imp89in90.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat90), "plan91.json")
    .warnings.some(w => w.includes("build (96)")));
let stress90 = true, stressGames90 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 190, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked90 = new Set();
  sim.games.forEach(g => { stressGames90++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked90.has(n))) stress90 = false;
    picks.forEach(n => locked90.add(n)); }); }
check("guided-demo-exit simulation stress: 10 series / 50 games legal",
  stress90 && stressGames90 === 50);


/* ---- v91: rehearsal pick clock resets on board/data replacement ---- */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
A.state.strategy = "balanced"; A.state.preserveBias = 50; A.state.seed = 42;
A.render();
const payload91 = A.buildExportPayload();
const round91 = A.importPlan(JSON.stringify(payload91), "plan91.json");
check("export v95 round-trips with pick-clock importSafety",
  payload91.version === 96
  && payload91.model.importSafety.includes(
    "v91: rehearsal pick clock resets on every board/data replacement")
  && round91.ok && round91.dropped === 0 && round91.warnings.length === 0);
const lowClock91 = () => { A.resetClock();
  for (let i = 0; i < 25; i++) A.tickClock(); return A.clockSeconds; };
/* v90 probe: clock at 5s, Undo replaced the board and left 5s, so five
   ticks later the expiry message overwrote the Undo confirmation. */
els.target.value = "ours"; A.assign("Ahri");
const low91 = lowClock91(); A.undo();
const undoClock91 = A.clockSeconds;
for (let i = 0; i < 5; i++) A.tickClock();
check("v91: Undo resets the pick clock, expiry cannot clobber its message",
  low91 === 5 && undoClock91 === 30 && A.clockSeconds === 25
  && els.msg.textContent.includes("Undone"));
lowClock91(); A.redo();
check("v91: Redo resets the pick clock",
  A.clockSeconds === 30 && A.state.games[0].ours.includes("Ahri"));
A.simulateSeries({ draftAll: true, seed: 42 });
lowClock91(); const load91 = A.loadSimulation();
lowClock91(); A.demoStep(2);
const demoClock91 = A.clockSeconds;
lowClock91(); A.loadSeriesPreset("game3");
check("v91: loadSimulation, demo step and series preset reset the clock",
  load91 === true && demoClock91 === 30 && A.clockSeconds === 30);
lowClock91(); els.demoBtn.handlers.click();
const demoBtnClock91 = A.clockSeconds;
lowClock91(); els.opponent.handlers.change({ target: { value: "1" } });
const oppClock91 = A.clockSeconds;
lowClock91(); els.resetDataBtn.handlers.click();
const resetDataClock91 = A.clockSeconds;
lowClock91(); els.resetBtn.handlers.click();
check("v91: Demo preset, opponent change, reset-data and Reset reset it",
  demoBtnClock91 === 30 && oppClock91 === 30
  && resetDataClock91 === 30 && A.clockSeconds === 30);
lowClock91(); A.importPlan(JSON.stringify(payload91), "plan91.json");
const planClock91 = A.clockSeconds;
lowClock91();
const csv91 = A.importCsv("champion,games,wins\nAhri,10,6\n", "x91.csv");
check("v91: plan import and successful CSV import reset the clock",
  planClock91 === 30 && csv91.ok > 0 && A.clockSeconds === 30);
/* Board untouched: failed/refused imports, settings edits and result
   publishing keep the running rehearsal clock. */
lowClock91();
A.importCsv("champion,games,wins\nNotAChamp,9,9\n", "bad91.csv");
const failClock91 = A.clockSeconds;
lowClock91(); A.importPlan("{nope", "bad91.json");
const badPlanClock91 = A.clockSeconds;
lowClock91(); els.strategy.handlers.change({ target: { value: "scaling" } });
const stratClock91 = A.clockSeconds;
els.strategy.handlers.change({ target: { value: "balanced" } });
lowClock91(); A.simulateSeries({ draftAll: true, seed: 7 });
check("v91: failed import, invalid plan, settings and sim publish keep it",
  failClock91 === 5 && badPlanClock91 === 5 && stratClock91 === 5
  && A.clockSeconds === 5);
A.state.history = []; lowClock91();
const noopUndo91 = A.undo(); const noopUndoClock91 = A.clockSeconds;
A.state.redo = []; lowClock91();
const noopRedo91 = A.redo(); const noopRedoClock91 = A.clockSeconds;
lowClock91(); const badDemo91 = A.demoStep(99);
const badDemoClock91 = A.clockSeconds;
lowClock91(); const badPreset91 = A.loadSeriesPreset("bogus");
check("v91: no-op Undo/Redo and invalid demo/preset keep the clock",
  noopUndo91 === false && noopUndoClock91 === 5
  && noopRedo91 === false && noopRedoClock91 === 5
  && badDemo91 === false && badDemoClock91 === 5
  && badPreset91 === false && A.clockSeconds === 5);
const compat91 = JSON.parse(JSON.stringify(payload91));
compat91.version = 90;
const imp90in91 = A.importPlan(JSON.stringify(compat91), "plan90.json");
compat91.version = 89;
const imp89in91 = A.importPlan(JSON.stringify(compat91), "plan89.json");
compat91.version = 97;
check("v90/v89 plans import into v96, v97 plan warns against build (96)",
  imp90in91.ok && imp89in91.ok
  && !imp90in91.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat91), "plan92.json")
    .warnings.some(w => w.includes("build (96)")));
let stress91 = true, stressGames91 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 191, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked91 = new Set();
  sim.games.forEach(g => { stressGames91++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked91.has(n))) stress91 = false;
    picks.forEach(n => locked91.add(n)); }); }
check("pick-clock-reset simulation stress: 10 series / 50 games legal",
  stress91 && stressGames91 === 50);


/* ---- v92: auto-target follows clears ---- */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
A.state.strategy = "balanced"; A.state.preserveBias = 50; A.state.seed = 42;
els.autoTarget.checked = true;
A.render();
const payload92 = A.buildExportPayload();
const round92 = A.importPlan(JSON.stringify(payload92), "plan92.json");
check("export v95 round-trips with auto-target importSafety",
  payload92.version === 96
  && payload92.model.importSafety.includes(
    "v92: auto-target follows clears")
  && round92.ok && round92.dropped === 0 && round92.warnings.length === 0);
/* v91 probe: our ban auto-advanced the selector to ban-opp, clearing
   the ban reopened our ban step but left ban-opp, so the next click
   banned Syndra for the opponent (slot 1). */
A.state.games = [0,1,2,3,4].map(() => A.emptyGame()); A.state.game = 0;
A.render();
els.target.value = "ban-ours"; A.assign("Ahri");
const advanced92 = els.target.value;
A.clearBan(0);
const clearedBanTarget92 = els.target.value;
A.assign("Syndra");
check("v92: clearBan re-aims auto-target at the reopened ban step",
  advanced92 === "ban-opp" && clearedBanTarget92 === "ban-ours"
  && A.state.games[0].bans.join() === "Syndra"
  && A.state.games[0].banSlots.join() === "0"
  && els.msg.textContent.includes("banned by us"));
check("v92: Undo of the clear restores ban and selector together",
  A.undo() === true && A.state.games[0].bans.length === 0
  && els.target.value === "ban-ours"
  && A.undo() === true && A.state.games[0].bans.join() === "Ahri"
  && els.target.value === "ban-opp");
/* Same for picks: six bans + our Ahri (selector opp), clear the pick,
   next click landed in the opponent Mid slot on v91. */
A.state.games = [0,1,2,3,4].map(() => A.emptyGame()); A.state.game = 0;
A.render();
["Azir","Jinx","LeBlanc","Lee Sin","Sylas","Varus"].forEach((n, i) => {
  els.target.value = i % 2 ? "ban-opp" : "ban-ours"; A.assign(n); });
els.target.value = "ours"; A.assign("Ahri");
const pickAdvanced92 = els.target.value;
A.clearSlot("ours", 2);
const clearedPickTarget92 = els.target.value;
A.assign("Syndra");
check("v92: clearSlot re-aims auto-target at the reopened pick step",
  pickAdvanced92 === "opp" && clearedPickTarget92 === "ours"
  && A.state.games[0].ours[2] === "Syndra"
  && A.state.games[0].opp.every(n => n === null));
/* Reset-data clearing an added champion's board reference reopens the
   phase too; on v91 the selector stayed ban-opp over an empty board. */
A.state.games = [0,1,2,3,4].map(() => A.emptyGame()); A.state.game = 0;
A.render();
A.importCsv("champion,meta,early,mid,late,damage,tags,role\n"
  + "Newchamp,80,70,80,80,AP,pick,Mid\n", "x92.csv");
els.target.value = "ban-ours"; A.assign("Newchamp");
const addedBanTarget92 = els.target.value;
els.resetDataBtn.handlers.click();
check("v92: reset-data clearing board refs re-aims auto-target",
  addedBanTarget92 === "ban-opp" && A.state.games[0].bans.length === 0
  && els.target.value === "ban-ours");
/* Re-enabling the checkbox re-syncs immediately (it had no handler);
   while off, manual targeting survives clears and renders. */
els.autoTarget.checked = false;
els.autoTarget.handlers.change({ target: { checked: false } });
els.target.value = "opp"; A.render();
const manualKept92 = els.target.value;
els.autoTarget.checked = true;
els.autoTarget.handlers.change({ target: { checked: true } });
check("v92: re-enabling auto-target re-syncs the selector at once",
  manualKept92 === "opp" && els.target.value === "ban-ours");
els.autoTarget.checked = false;
els.target.value = "ban-ours"; A.assign("Ahri");
els.target.value = "opp";
const noopSlot92 = A.clearSlot("ours", 0);
const noopBan92 = A.clearBan(9);
const manualAfterNoop92 = els.target.value;
A.clearBan(0);
check("v92: no-op clears and auto-target-off keep manual selector",
  noopSlot92 === false && noopBan92 === false
  && manualAfterNoop92 === "opp" && els.target.value === "opp"
  && A.state.games[0].bans.length === 0);
els.autoTarget.checked = true;
/* Board-unchanged paths keep a manual selector: opponent change and
   a successful CSV import do not move the draft phase. */
els.target.value = "opp";
els.opponent.handlers.change({ target: { value: "1" } });
const oppTarget92 = els.target.value;
const csv92 = A.importCsv("champion,games,wins\nAhri,10,6\n", "x92b.csv");
check("v92: opponent change and CSV import keep manual selector",
  oppTarget92 === "opp" && csv92.ok > 0 && els.target.value === "opp");
els.opponent.handlers.change({ target: { value: "0" } });
const compat92 = JSON.parse(JSON.stringify(payload92));
compat92.version = 91;
const imp91in92 = A.importPlan(JSON.stringify(compat92), "plan91.json");
compat92.version = 90;
const imp90in92 = A.importPlan(JSON.stringify(compat92), "plan90.json");
compat92.version = 97;
check("v91/v90 plans import into v96, v97 plan warns against build (96)",
  imp91in92.ok && imp90in92.ok
  && !imp91in92.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat92), "plan93.json")
    .warnings.some(w => w.includes("build (96)")));
let stress92 = true, stressGames92 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 192, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked92 = new Set();
  sim.games.forEach(g => { stressGames92++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked92.has(n))) stress92 = false;
    picks.forEach(n => locked92.add(n)); }); }
check("auto-target-clear simulation stress: 10 series / 50 games legal",
  stress92 && stressGames92 === 50);

/* ---- v93: seed edits clear stale simulation/Monte Carlo ---- */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
A.state.strategy = "balanced"; A.state.preserveBias = 50; A.state.seed = 42;
els.simFromCurrent.checked = false;
A.render();
const payload93 = A.buildExportPayload();
const round93 = A.importPlan(JSON.stringify(payload93), "plan93.json");
check("export v95 round-trips with seed-invalidation importSafety",
  payload93.version === 96
  && payload93.model.importSafety.includes(
    "v93: seed edits clear stale simulation/Monte Carlo")
  && round93.ok && round93.dropped === 0 && round93.warnings.length === 0);
/* v92 probe: seed-42 series stayed in panel/report/export under a new
   top-level seed 777, so re-import + re-run could not reproduce it. */
A.simulateSeries({ seed: 42, draftAll: true });
const simSeed93 = A.simResult && A.simResult.seed;
els.simSeed.handlers.change({ target: { value: "777" } });
check("v93: seed change clears the stale simulation everywhere",
  simSeed93 === 42 && A.state.seed === 777 && A.simResult === null
  && els.simResults.innerHTML.includes("No simulation yet")
  && A.buildExportPayload().simulation === null
  && els.msg.textContent.includes("previous simulation/Monte Carlo cleared"));
A.monteCarloSeries({ runs: 5, seedBase: 777 });
const mcSeed93 = A.mcResult && A.mcResult.seedBase;
els.simSeed.handlers.change({ target: { value: "888" } });
check("v93: seed change clears the stale Monte Carlo result",
  mcSeed93 === 777 && A.mcResult === null
  && els.mcResults.innerHTML.includes("No Monte Carlo yet")
  && A.buildExportPayload().monteCarlo === null);
/* Mid-run: v92 let the chunked run publish its old seed base after the
   seed changed, against the progress panel's own promise. */
A.startMonteCarlo();
const liveRun93 = !!A.mcRun;
els.simSeed.handlers.change({ target: { value: "999" } });
check("v93: seed change cancels a live Monte Carlo run",
  liveRun93 && A.mcRun === null && A.mcResult === null
  && els.mcBtn.disabled === false
  && els.msg.textContent.includes("previous simulation/Monte Carlo cleared"));
/* No-op re-entry is not an input change: results and a live run stay. */
A.simulateSeries({ seed: 999, draftAll: true });
A.monteCarloSeries({ runs: 5, seedBase: 999 });
els.simSeed.handlers.change({ target: { value: "999" } });
check("v93: no-op seed re-entry keeps simulation and Monte Carlo",
  A.simResult !== null && A.simResult.seed === 999
  && A.mcResult !== null && A.mcResult.seedBase === 999);
A.startMonteCarlo();
els.simSeed.handlers.change({ target: { value: "999" } });
const noopRunKept93 = !!A.mcRun;
A.cancelMonteCarlo(true);
check("v93: no-op seed re-entry keeps a live Monte Carlo run",
  noopRunKept93 && A.mcRun === null);
/* Conditional results are seeded too; fresh/conditional both clear. */
els.simFromCurrent.checked = true;
A.simulateSeries(Object.assign(A.currentSimOpts(),
  { seed: 999, draftAll: true }));
const cond93 = A.simResult && A.simResult.fromCurrent;
els.simFromCurrent.checked = false;
els.simSeed.handlers.change({ target: { value: "123" } });
check("v93: seed change clears a conditional simulation too",
  cond93 === true && A.simResult === null && A.mcResult === null);
/* With nothing published the message must not claim a clearing, and
   the board is untouched. */
els.simSeed.handlers.change({ target: { value: "124" } });
check("v93: seed change with no results claims no clearing",
  els.msg.textContent === "Seed set to 124."
  && A.state.games[0].ours.every(n => n === null)
  && A.state.games[0].bans.length === 0);
/* v86 Redo semantics preserved alongside the invalidation. */
els.target.value = "ban-ours"; A.assign("Ahri");
A.undo();
const redoBefore93 = A.state.redo.length;
els.simSeed.handlers.change({ target: { value: "125" } });
check("v93: seed change after Undo still clears Redo and says so",
  redoBefore93 > 0 && A.state.redo.length === 0
  && els.msg.textContent.includes("Redo cleared"));
const compat93 = JSON.parse(JSON.stringify(payload93));
compat93.version = 92;
const imp92in93 = A.importPlan(JSON.stringify(compat93), "plan92.json");
compat93.version = 91;
const imp91in93 = A.importPlan(JSON.stringify(compat93), "plan91.json");
compat93.version = 97;
check("v92/v91 plans import into v96, v97 plan warns against build (96)",
  imp92in93.ok && imp91in93.ok
  && !imp92in93.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat93), "plan94.json")
    .warnings.some(w => w.includes("build (96)")));
let stress93 = true, stressGames93 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 193, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked93 = new Set();
  sim.games.forEach(g => { stressGames93++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked93.has(n))) stress93 = false;
    picks.forEach(n => locked93.add(n)); }); }
check("seed-invalidation simulation stress: 10 series / 50 games legal",
  stress93 && stressGames93 === 50);


/* ---- v94: file inputs clear after picking (same-file re-import) ---- */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.sides = ["blue","red","blue","red","blue"]; A.state.side = "blue";
A.state.strategy = "balanced"; A.state.preserveBias = 50; A.state.seed = 42;
els.simFromCurrent.checked = false;
A.render();
const payload94 = A.buildExportPayload();
const round94 = A.importPlan(JSON.stringify(payload94), "plan94.json");
check("export v95 round-trips with file-reimport importSafety",
  payload94.version === 96
  && payload94.model.importSafety.includes(
    "v94: file inputs clear after picking")
  && round94.ok && round94.dropped === 0 && round94.warnings.length === 0);
/* Synchronous thenable fake File: readImportFile's .then/.catch chain
   runs inline, so the handler pipeline is assertable headlessly; the
   value reset itself is synchronous in the handler either way. */
const fakeFile94 = (name, text) => ({ name, size: text.length,
  text: () => ({ then(cb) { cb(text); return { catch() {} }; } }) });
const pick94 = (el, file, fakePath) => {
  el.files = [file]; el.value = fakePath;
  el.handlers.change({ target: el }); };
/* v93 probe: the picked path stayed in the input value, and browsers
   do not fire change for the same file again — re-importing the same
   comfort CSV after reset-data silently did nothing. */
const csv94 = fakeFile94("comfort.csv",
  "champion,games,wins,team\nAhri,10,6,opponent\n");
pick94(els.csvFile, csv94, "C:\\fakepath\\comfort.csv");
check("v94: CSV file input clears its value and imports",
  els.csvFile.value === ""
  && A.comfortOverride && A.comfortOverride.Ahri.join() === "10,6"
  && A.lastImport && A.lastImport.ok === 1);
els.resetDataBtn.handlers.click();
const cleared94 = A.comfortOverride === null;
pick94(els.csvFile, csv94, "C:\\fakepath\\comfort.csv");
check("v94: same CSV file re-imports after reset-data",
  cleared94 && els.csvFile.value === ""
  && A.comfortOverride && A.comfortOverride.Ahri.join() === "10,6");
/* The reset happens before the asynchronous read resolves, so a slow
   or never-resolving read cannot leave a stale path behind. */
const pending94 = { name: "slow.csv", size: 10,
  text: () => ({ then() { return { catch() {} }; } }) };
const importBefore94 = A.lastImport;
pick94(els.csvFile, pending94, "C:\\fakepath\\slow.csv");
check("v94: CSV value clears before the read resolves",
  els.csvFile.value === "" && A.lastImport === importBefore94);
/* Refused (oversized) and unreadable picks clear too, so the coach
   can retry the same filename after fixing it. */
pick94(els.csvFile, { name: "huge.csv", size: A.MAX_IMPORT_BYTES + 1,
  text: () => ({ then(cb) { cb(""); return { catch() {} }; } }) },
  "C:\\fakepath\\huge.csv");
check("v94: oversized CSV refused and value cleared for retry",
  els.csvFile.value === ""
  && els.msg.textContent.includes("Import refused"));
pick94(els.csvFile, { name: "broken.csv", size: 3 },
  "C:\\fakepath\\broken.csv");
check("v94: unreadable CSV reported and value cleared for retry",
  els.csvFile.value === ""
  && els.msg.textContent === "Could not read that file.");
/* Same for the plan JSON input: export, edit, re-import the same
   file to restore — twice. */
A.state.games[0].ours[2] = "Ahri"; A.render();
const plan94 = fakeFile94("draftlens-plan.json",
  JSON.stringify(A.buildExportPayload()));
A.state.games[0].ours[2] = null; A.render();
pick94(els.jsonFile, plan94, "C:\\fakepath\\draftlens-plan.json");
check("v94: JSON file input clears its value and restores the board",
  els.jsonFile.value === "" && A.state.games[0].ours[2] === "Ahri"
  && els.msg.textContent.includes("Draft plan imported"));
A.state.games[0].ours[2] = null; A.render();
pick94(els.jsonFile, plan94, "C:\\fakepath\\draftlens-plan.json");
check("v94: same plan file re-imports to restore the board again",
  els.jsonFile.value === "" && A.state.games[0].ours[2] === "Ahri");
/* An invalid plan file also clears, and a no-file change is a no-op. */
pick94(els.jsonFile, fakeFile94("bad.json", "not json"),
  "C:\\fakepath\\bad.json");
const badPlan94 = els.jsonFile.value === ""
  && els.msg.textContent.includes("JSON import failed")
  && A.state.games[0].ours[2] === "Ahri";
const msgBefore94 = els.msg.textContent;
els.csvFile.files = []; els.csvFile.value = "C:\\fakepath\\x.csv";
els.csvFile.handlers.change({ target: els.csvFile });
check("v94: invalid plan clears value; no-file change is a no-op",
  badPlan94 && els.csvFile.value === ""
  && els.msg.textContent === msgBefore94);
/* Paste import keeps its text for re-import (unchanged path). The
   first click materialises the csvPaste stub element (empty paste). */
els.pasteCsvBtn.handlers.click();
els.csvPaste.value = "champion,games,wins,team\nVi,10,6,opponent\n";
els.pasteCsvBtn.handlers.click();
check("v94: paste CSV import unchanged and text retained",
  A.comfortOverride && A.comfortOverride.Vi.join() === "10,6"
  && els.csvPaste.value.includes("Vi,10,6"));
const compat94 = JSON.parse(JSON.stringify(payload94));
compat94.version = 93;
const imp93in94 = A.importPlan(JSON.stringify(compat94), "plan93.json");
compat94.version = 92;
const imp92in94 = A.importPlan(JSON.stringify(compat94), "plan92.json");
compat94.version = 97;
check("v93/v92 plans import into v96, v97 plan warns against build (96)",
  imp93in94.ok && imp92in94.ok
  && !imp93in94.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat94), "plan96.json")
    .warnings.some(w => w.includes("build (96)")));
let stress94 = true, stressGames94 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 194, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked94 = new Set();
  sim.games.forEach(g => { stressGames94++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked94.has(n))) stress94 = false;
    picks.forEach(n => locked94.add(n)); }); }
check("file-reimport simulation stress: 10 series / 50 games legal",
  stress94 && stressGames94 === 50);



/* v95: missed file drops + multi-file drop disclosure. v94 only
   prevented the browser default on the dropzone itself, so dropping a
   CSV/JSON elsewhere opened the file and left DraftLens (Undo history,
   sim/MC results and a running Monte Carlo are not autosaved), and a
   multi-file drop silently ignored every file after the first. */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();
const payload95 = A.buildExportPayload();
const round95 = A.importPlan(JSON.stringify(payload95), "plan95.json");
check("export v95 round-trips with missed-drop importSafety",
  payload95.version === 96
  && payload95.model.importSafety.includes(
    "v95: missed file drops no longer navigate away")
  && round95.ok && round95.dropped === 0 && round95.warnings.length === 0);
const win95 = { handlers: {},
  addEventListener(t, f) { this.handlers[t] = f; } };
check("v95: missed-drop guard registers dragover+drop, tolerates no window",
  A.guardMissedFileDrop(win95) === true
  && typeof win95.handlers.dragover === "function"
  && typeof win95.handlers.drop === "function"
  && A.guardMissedFileDrop(null) === false
  && A.guardMissedFileDrop({}) === false);
let missPrevented95 = false;
win95.handlers.drop({ preventDefault() { missPrevented95 = true; },
  dataTransfer: { types: ["Files"],
    files: [{ name: "comfort.csv", size: 10 }] } });
check("v95: missed file drop is prevented and reported not imported",
  missPrevented95
  && els.msg.textContent.includes("That file was not imported")
  && els.msg.textContent.includes("dashed drop zone")
  && A.comfortOverride === null);
let overPrevented95 = false;
win95.handlers.dragover({ preventDefault() { overPrevented95 = true; },
  dataTransfer: { types: ["Files"], files: [] } });
check("v95: file dragover outside dropzone is prevented (drop can fire)",
  overPrevented95);
const msgBeforeText95 = els.msg.textContent;
let textPrevented95 = false;
win95.handlers.dragover({ preventDefault() { textPrevented95 = true; },
  dataTransfer: { types: ["text/plain"], files: [] } });
win95.handlers.drop({ preventDefault() { textPrevented95 = true; },
  dataTransfer: { types: ["text/plain"], files: [] } });
check("v95: text drags are untouched (paste-box drop still works)",
  !textPrevented95 && els.msg.textContent === msgBeforeText95);
check("v95: dropHasFiles reads types incl. array-like, rejects missing",
  A.dropHasFiles({ dataTransfer: { types: ["Files"] } }) === true
  && A.dropHasFiles({ dataTransfer:
       { types: { 0: "Files", length: 1 } } }) === true
  && A.dropHasFiles({ dataTransfer: { types: ["text/plain"] } }) === false
  && A.dropHasFiles({}) === false && A.dropHasFiles(null) === false);
const drop95 = files => { const r = { stopped: false, prevented: false };
  els.dropzone.handlers.drop({
    preventDefault() { r.prevented = true; },
    stopPropagation() { r.stopped = true; },
    dataTransfer: { types: ["Files"], files } });
  return r; };
const multi95 = drop95([
  fakeFile94("comfort.csv",
    "champion,games,wins,team\nAhri,10,6,opponent\n"),
  fakeFile94("macro.csv", "metric,games,wins\nfirst_dragon,20,14\n")]);
check("v95: multi-file drop imports first, discloses ignored extra, stops",
  multi95.prevented && multi95.stopped
  && A.comfortOverride && A.comfortOverride.Ahri.join() === "10,6"
  && els.msg.textContent.includes("1 extra dropped file was ignored")
  && !els.msg.textContent.includes("not imported"));
drop95([fakeFile94("comfort2.csv",
  "champion,games,wins,team\nVi,10,6,opponent\n")]);
check("v95: single-file drop has no extra-files note",
  A.comfortOverride && A.comfortOverride.Vi.join() === "10,6"
  && !els.msg.textContent.includes("extra dropped"));
drop95([{ name: "huge.csv", size: A.MAX_IMPORT_BYTES + 1,
    text: () => ({ then(cb) { cb(""); return { catch() {} }; } }) },
  fakeFile94("macro.csv", "metric,games,wins\nfirst_dragon,20,14\n"),
  fakeFile94("more.csv", "metric,games,wins\nfirst_herald,20,9\n")]);
check("v95: refused first file still discloses ignored extras (plural)",
  els.msg.textContent.includes("Import refused")
  && els.msg.textContent.includes("2 extra dropped files were ignored"));
drop95([{ name: "broken.csv", size: 3 },
  fakeFile94("macro.csv", "metric,games,wins\nfirst_dragon,20,14\n")]);
check("v95: unreadable first file still discloses ignored extra",
  els.msg.textContent.includes("Could not read that file.")
  && els.msg.textContent.includes("1 extra dropped file was ignored"));
A.state.games[0].ours[2] = "Ahri"; A.render();
const plan95 = fakeFile94("draftlens-plan.json",
  JSON.stringify(A.buildExportPayload()));
A.state.games[0].ours[2] = null; A.render();
drop95([plan95, fakeFile94("comfort.csv",
  "champion,games,wins,team\nAhri,10,6,opponent\n")]);
check("v95: multi-file plan drop restores board and discloses extra",
  A.state.games[0].ours[2] === "Ahri"
  && els.msg.textContent.includes("Draft plan imported")
  && els.msg.textContent.includes("1 extra dropped file was ignored"));
drop95([]);
check("v95: no-file drop keeps the drop-a-CSV guidance, no extra note",
  els.msg.textContent === "Drop a CSV file to import it.");
const compat95 = JSON.parse(JSON.stringify(payload95));
compat95.version = 94;
const imp94in95 = A.importPlan(JSON.stringify(compat95), "plan94.json");
compat95.version = 93;
const imp93in95 = A.importPlan(JSON.stringify(compat95), "plan93.json");
compat95.version = 97;
check("v94/v93 plans import into v96, v97 plan warns against build (96)",
  imp94in95.ok && imp93in95.ok
  && !imp94in95.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat95), "plan96.json")
    .warnings.some(w => w.includes("build (96)")));
let stress95 = true, stressGames95 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 195, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked95 = new Set();
  sim.games.forEach(g => { stressGames95++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked95.has(n))) stress95 = false;
    picks.forEach(n => locked95.add(n)); }); }
check("missed-drop simulation stress: 10 series / 50 games legal",
  stress95 && stressGames95 === 50);


/* v96: no-op renders rewrote the full autosave on every render, so
   typing in champion search in a stale tab silently overwrote a
   newer board another tab had saved (probe: other tab saved Vi,
   search-only render restored Ahri, no message; 10 no-op renders
   wrote 15,290 bytes), and no storage-event warning existed. */
els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();
const payload96 = A.buildExportPayload();
const round96 = A.importPlan(JSON.stringify(payload96), "plan96.json");
check("export v96 round-trips with cross-tab autosave importSafety",
  payload96.version === 96
  && payload96.model.importSafety.includes(
    "v96: no-op renders no longer rewrite the autosave")
  && round96.ok && round96.dropped === 0 && round96.warnings.length === 0);
const win96 = { handlers: {},
  addEventListener(t, f) { this.handlers[t] = f; } };
check("v96: external-autosave guard registers storage, tolerates no window",
  A.guardExternalAutosave(win96) === true
  && typeof win96.handlers.storage === "function"
  && A.guardExternalAutosave(null) === false
  && A.guardExternalAutosave({}) === false);
els.target.value = "ours"; A.assign("Ahri");
const otherTab96 = JSON.parse(store["draftlens-v2"]);
otherTab96.games[0].ours[2] = "Vi";
const otherValue96 = JSON.stringify(otherTab96);
store["draftlens-v2"] = otherValue96;
els.search.value = "syn"; els.search.handlers.input();
els.search.value = "";
check("v96: search-only render no longer overwrites another tab's board",
  JSON.parse(store["draftlens-v2"]).games[0].ours[2] === "Vi"
  && A.state.games[0].ours[2] === "Ahri");
const storedBefore96 = store["draftlens-v2"];
let noopSaves96 = true;
for (let i = 0; i < 10; i++) noopSaves96 = A.saveState() && noopSaves96;
A.render();
check("v96: repeated no-op saves/renders leave the autosave byte-identical",
  noopSaves96 && store["draftlens-v2"] === storedBefore96);
check("v96: an actual board change still autosaves",
  A.clearSlot("ours", 2) === true
  && JSON.parse(store["draftlens-v2"]).games[0].ours[2] === null);
check("v96: cross-tab autosave change warns this tab is stale",
  win96.handlers.storage({ key: "draftlens-v2",
    newValue: otherValue96 }) === true
  && els.msg.textContent.includes("Autosave changed in another tab")
  && els.msg.textContent.includes("Reload this tab"));
els.msg.textContent = "sentinel96";
check("v96: same external value warns once; own/other-key/removal silent",
  win96.handlers.storage({ key: "draftlens-v2",
    newValue: otherValue96 }) === false
  && win96.handlers.storage({ key: "draftlens-v2",
    newValue: store["draftlens-v2"] }) === false
  && win96.handlers.storage({ key: "other-key",
    newValue: otherValue96 }) === false
  && win96.handlers.storage({ key: "draftlens-v2",
    newValue: null }) === false
  && A.noteExternalAutosave(null) === false
  && els.msg.textContent === "sentinel96");
els.target.value = "ours"; A.assign("Syndra");
check("v96: after this tab saves, the same external value warns again",
  A.state.games[0].ours[2] === "Syndra"
  && win96.handlers.storage({ key: "draftlens-v2",
    newValue: otherValue96 }) === true
  && els.msg.textContent.includes("another tab"));
let writes96 = 0; const fake96 = { data: {},
  getItem: k => (k in fake96.data ? fake96.data[k] : null),
  setItem: (k, v) => { writes96++; fake96.data[k] = String(v); },
  removeItem: k => { delete fake96.data[k]; } };
check("v96: a different storage is always written, then identical payload skips",
  A.saveState(fake96) === true && writes96 === 1
  && fake96.data["draftlens-v2"] === store["draftlens-v2"]
  && A.saveState(fake96) === true && writes96 === 1);
A.render();
const throw96 = { getItem: () => null,
  setItem: () => { throw new Error("QuotaExceededError"); },
  removeItem: () => {} };
const failed96 = A.saveState(throw96) === false
  && els.msg.textContent.includes("Autosave failed");
store["draftlens-v2"] = "sentinel-external96";
A.render();
check("v96: failed save is retried on next render despite unchanged payload",
  failed96 && store["draftlens-v2"] !== "sentinel-external96"
  && JSON.parse(store["draftlens-v2"]).games[0].ours[2] === "Syndra"
  && els.msg.textContent.includes("Autosave is working again")
  && A.autosaveStatus().ok);
const compat96 = JSON.parse(JSON.stringify(payload96));
compat96.version = 95;
const imp95in96 = A.importPlan(JSON.stringify(compat96), "plan95.json");
compat96.version = 94;
const imp94in96 = A.importPlan(JSON.stringify(compat96), "plan94.json");
compat96.version = 97;
check("v95/v94 plans import into v96, v97 plan warns against build (96)",
  imp95in96.ok && imp94in96.ok
  && !imp95in96.warnings.some(w => w.includes("newer than this build"))
  && A.importPlan(JSON.stringify(compat96), "plan97.json")
    .warnings.some(w => w.includes("build (96)")));
let stress96 = true, stressGames96 = 0;
for (let seed = 1; seed <= 10; seed++) {
  const sim = A.runSeries({ seed: seed * 196, draftAll: true,
    startGame: 0, sides: ["blue","red","blue","red","blue"] });
  const locked96 = new Set();
  sim.games.forEach(g => { stressGames96++;
    const picks = g.ours.concat(g.opp);
    if (picks.filter(Boolean).length !== 10 || g.bans.length !== 10
      || new Set(picks.concat(g.bans)).size !== 20
      || picks.some(n => locked96.has(n))) stress96 = false;
    picks.forEach(n => locked96.add(n)); }); }
check("cross-tab-autosave simulation stress: 10 series / 50 games legal",
  stress96 && stressGames96 === 50);


els.resetDataBtn.handlers.click();
A.state.games = [0,1,2,3,4].map(() => A.emptyGame());
A.state.game = 0; A.state.scoreUs = 0; A.state.scoreThem = 0;
A.state.preserveBias = 50; A.render();

console.log("\n" + passed + "/" + (passed + failed) + " assertions passed");
process.exit(failed ? 1 : 0);
