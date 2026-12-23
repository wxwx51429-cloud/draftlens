"use strict";
/* DraftLens GRID adapter (delivery-prep, 2026-12-21)
 * ------------------------------------------------------------------
 * Purpose: turn GRID-style series/game records into DraftLens' internal
 * match-history rows, plus a CSV that index.html's existing importer
 * (importCsv -> importMatchCsv) accepts unchanged.
 *
 * Why this file exists: index.html imports CSV only, and its match-history
 * importer requires team to be the literal "us" / "opponent" (real team
 * names are refused there on purpose, so a name can never be silently
 * mapped to the wrong side). A GRID export instead carries real team /
 * player names or ids, nested series -> games -> picks/bans, and field
 * spellings that vary by export. This adapter is the translation layer:
 *
 *   GRID-style JSON (nested or flat)  --\
 *   GRID-style flat CSV text          ---+--> adaptGrid() -->
 *   JSON string                       --/     { source, series, games,
 *                                              rows, csv, report }
 *
 * Honesty rules enforced here (never silent):
 *  - Source is labelled "GRID recorded" only when the caller asserts it
 *    (options.sourceKind === "grid-recorded"); input that declares itself
 *    synthetic (source/_synthetic fields, as the bundled sample does) is
 *    labelled "Synthetic" and cannot be relabelled recorded by accident.
 *    Unasserted input is labelled "unverified import", not GRID recorded.
 *  - Champions outside the bundled 75-champion pool are NEVER dropped
 *    silently: they stay in `rows` with inPool:false and are listed in
 *    report.outOfPool with counts/roles. They reach the CSV only when a
 *    role is known (index.html then adds them to the pool with labelled
 *    placeholder estimates); role-less out-of-pool rows are excluded from
 *    the CSV and listed in report.csvExcluded with the reason.
 *  - Team sides are never guessed. Real team names/ids map to us/opponent
 *    only via options.ourTeam / options.opponentTeam / options.teamMap
 *    (or input meta.ourTeam). Unmapped teams stay in rows with
 *    team:null, are listed in report.unmappedTeams, and are excluded
 *    from the CSV (listed in report.csvExcluded).
 *  - Champion ids without names cannot be resolved without an id table:
 *    pass options.championIdMap {id: "Ahri"}; otherwise the row is
 *    reported in report.rejected, not guessed.
 *  - Duplicates / illegal draft shapes (same champion picked twice in a
 *    game, picked and banned, >5 picks or >5 bans per team per game)
 *    are reported in report.warnings; rows are kept so the coach sees
 *    exactly what the export said. index.html's importer will refuse
 *    the conflicting rows again with its own preview.
 *
 * Zero dependencies. Works in Node (module.exports + CLI) and in the
 * browser (window.DraftLensGridAdapter). index.html does not load this
 * file yet, so existing behaviour/assertions are untouched; wiring it
 * into the page is a deliberate, separately-tested step (see
 * JETBRAINS-STEPS.md — it is also the planned real JetBrains edit).
 *
 * CLI:
 *   node grid-adapter.js data/sample-grid-series.synthetic.json \
 *     [--our-team "Team Name"] [--opponent-team "Other"] \
 *     [--source grid-recorded|synthetic-sample] \
 *     [--out match-history.csv] [--report report.json]
 * Prints the report summary; writes CSV/report files only when asked.
 */

/* Bundled champion pool: mirrors CHAMPS in index.html (75 = 15/role).
 * tests/grid-adapter.test.js asserts this list still equals index.html's,
 * so drift between the two fails loudly instead of mislabelling data. */
const BUNDLED_POOL = [
  ["Aatrox","Top"],["Camille","Top"],["Renekton","Top"],["K'Sante","Top"],
  ["Jax","Top"],["Rumble","Top"],["Sejuani","Jungle"],["Vi","Jungle"],
  ["Lee Sin","Jungle"],["Kindred","Jungle"],["Maokai","Jungle"],
  ["Xin Zhao","Jungle"],["Ahri","Mid"],["Azir","Mid"],["Sylas","Mid"],
  ["Taliyah","Mid"],["Orianna","Mid"],["LeBlanc","Mid"],["Kai'Sa","ADC"],
  ["Ashe","ADC"],["Ezreal","ADC"],["Jinx","ADC"],["Lucian","ADC"],
  ["Varus","ADC"],["Nautilus","Support"],["Rakan","Support"],
  ["Lulu","Support"],["Renata","Support"],["Karma","Support"],
  ["Leona","Support"],["Fiora","Top"],["Gnar","Top"],["Jayce","Top"],
  ["Ornn","Top"],["Darius","Top"],["Gangplank","Top"],["Nocturne","Jungle"],
  ["Jarvan IV","Jungle"],["Graves","Jungle"],["Rek'Sai","Jungle"],
  ["Bel'Veth","Jungle"],["Skarner","Jungle"],["Syndra","Mid"],
  ["Viktor","Mid"],["Akali","Mid"],["Corki","Mid"],["Neeko","Mid"],
  ["Yone","Mid"],["Caitlyn","ADC"],["Aphelios","ADC"],["Zeri","ADC"],
  ["Miss Fortune","ADC"],["Xayah","ADC"],["Draven","ADC"],["Thresh","Support"],
  ["Pyke","Support"],["Milio","Support"],["Braum","Support"],
  ["Blitzcrank","Support"],["Yuumi","Support"],["Gwen","Top"],
  ["Aurora","Top"],["Ambessa","Top"],["Viego","Jungle"],["Trundle","Jungle"],
  ["Pantheon","Jungle"],["Hwei","Mid"],["Cassiopeia","Mid"],["Talon","Mid"],
  ["Kalista","ADC"],["Samira","ADC"],["Sivir","ADC"],["Alistar","Support"],
  ["Soraka","Support"],["Senna","Support"]
].map(([name, role]) => ({ name, role }));

const ROLES = ["Top", "Jungle", "Mid", "ADC", "Support"];

/* Field-name tolerance: keys are normalised by lower-casing and removing
 * every non-alphanumeric character, so game_id / gameId / "Game ID" all
 * land on "gameid". Each canonical field lists its accepted spellings. */
const FIELD_ALIASES = {
  seriesId: ["seriesid", "series", "matchseriesid", "bo5id"],
  gameId: ["gameid", "matchid", "game", "match", "gamenumber", "matchnumber",
    "gameindex", "mapid", "map"],
  date: ["date", "matchdate", "gamedate", "playedat", "starttime", "startedat",
    "timestamp", "datetime", "scheduledat"],
  team: ["team", "teamname", "squad", "teamid", "side team"],
  teamId: ["teamid"],
  teamName: ["teamname", "team", "squad", "name"],
  player: ["player", "playername", "starter", "startername", "proplayer",
    "summoner", "summonername", "ign", "playerid"],
  champion: ["champion", "championname", "champ", "character", "hero",
    "championid", "champid"],
  role: ["role", "position", "lane", "rolename", "positionname",
    "primaryrole", "slot"],
  action: ["action", "pickban", "draftaction", "picktype", "type", "kind"],
  side: ["side", "colour", "color", "teamside", "draftside"],
  result: ["result", "outcome", "winloss", "matchresult", "gameresult",
    "victory", "won", "iswin", "winner"],
  winner: ["winner", "winnerteam", "winnerteamid", "winningteam",
    "winningteamid", "winnerteamname", "winningteamname", "victor"],
  phase: ["phase", "draftphase", "banphase", "pickphase"],
  sequence: ["sequence", "draftorder", "order", "pickorder", "banorder",
    "overallorder", "turn"],
  firstDragon: ["firstdragon", "firstdrake", "dragonfirst"],
  firstHerald: ["firstherald", "heraldfirst"],
  firstBaron: ["firstbaron", "baronfirst"],
  earlyInvade: ["earlyinvade", "invade", "invaderate"],
  gold15: ["gold15", "golddiff15", "goldat15", "golddiffat15"]
};

const normKey = k => String(k).toLowerCase().replace(/[^a-z0-9]/g, "");
const looseName = n => String(n == null ? "" : n).trim().toLowerCase()
  .replace(/[^a-z0-9]/g, "");

const POOL_BY_LOOSE = new Map(BUNDLED_POOL.map(c => [looseName(c.name), c]));
/* Documented shorthands only — exact-after-normalisation otherwise, the
 * same policy as index.html's findChampion (a wrong silent match is
 * worse than an explained non-match). */
POOL_BY_LOOSE.set("jarvan", POOL_BY_LOOSE.get("jarvaniv"));
POOL_BY_LOOSE.set("leesin", POOL_BY_LOOSE.get("leesin"));
POOL_BY_LOOSE.set("mf", POOL_BY_LOOSE.get("missfortune"));
POOL_BY_LOOSE.set("ksante", POOL_BY_LOOSE.get("ksante"));

function resolveChampion(rawName, championIdMap) {
  if (rawName == null || rawName === "") return null;
  if (typeof rawName === "object") {
    const inner = rawName.name ?? rawName.championName ?? rawName.champion;
    if (inner != null && inner !== "") return resolveChampion(inner, championIdMap);
    const id = rawName.id ?? rawName.championId;
    if (id != null) return resolveChampion(id, championIdMap);
    return null;
  }
  const text = String(rawName).trim();
  const hit = POOL_BY_LOOSE.get(looseName(text));
  if (hit) return { name: hit.name, role: hit.role, inPool: true, raw: text };
  if (championIdMap && Object.prototype.hasOwnProperty.call(championIdMap, text)) {
    const mapped = resolveChampion(championIdMap[text], null);
    if (mapped) return { ...mapped, raw: text, viaIdMap: true };
    return { name: String(championIdMap[text]).trim(), role: null,
      inPool: false, raw: text, viaIdMap: true };
  }
  if (/^\d+$/.test(text)) return { unresolvedId: text, raw: text };
  return { name: text, role: null, inPool: false, raw: text };
}

function normalizeRole(raw) {
  if (raw == null) return null;
  const t = looseName(raw);
  return {
    top: "Top", toplane: "Top",
    jungle: "Jungle", jng: "Jungle", jg: "Jungle", jungler: "Jungle",
    mid: "Mid", middle: "Mid", midlane: "Mid",
    adc: "ADC", bot: "ADC", bottom: "ADC", botlane: "ADC",
    marksman: "ADC", carry: "ADC",
    support: "Support", sup: "Support", supp: "Support", utility: "Support"
  }[t] || null;
}

function normalizeSide(raw) {
  if (raw == null) return null;
  const t = looseName(raw);
  if (["blue", "blueside", "b"].includes(t)) return "blue";
  if (["red", "redside", "r"].includes(t)) return "red";
  return null;
}

function normalizeAction(raw) {
  if (raw == null || raw === "") return null;
  const t = looseName(raw);
  if (["pick", "picked", "selection", "championpick"].includes(t)) return "pick";
  if (["ban", "banned", "championban"].includes(t)) return "ban";
  return undefined; // present but unrecognised -> caller reports it
}

function parseResultValue(raw) {
  if (raw === true) return true;
  if (raw === false) return false;
  if (raw == null || raw === "") return null;
  const t = String(raw).trim().toLowerCase();
  if (["win", "won", "w", "victory", "1", "true", "yes"].includes(t)) return true;
  if (["loss", "lose", "lost", "l", "defeat", "0", "false", "no"].includes(t)) return false;
  return null;
}

function parseFlagValue(raw) {
  if (raw === true || raw === 1) return 1;
  if (raw === false || raw === 0) return 0;
  if (raw == null || raw === "") return undefined;
  const t = String(raw).trim().toLowerCase();
  if (["1", "true", "yes", "y"].includes(t)) return 1;
  if (["0", "false", "no", "n"].includes(t)) return 0;
  return undefined;
}

/* Pick a canonical field out of a record, tolerating spelling variants.
 * Returns {value, key} so the report can show which source field fed it. */
function pickField(record, canonical) {
  if (!record || typeof record !== "object") return { value: undefined, key: null };
  const byNorm = new Map();
  for (const k of Object.keys(record)) {
    const n = normKey(k);
    if (!byNorm.has(n)) byNorm.set(n, k);
  }
  for (const alias of FIELD_ALIASES[canonical] || [canonical]) {
    const key = byNorm.get(normKey(alias));
    if (key !== undefined && record[key] !== undefined && record[key] !== null
        && record[key] !== "") {
      return { value: record[key], key };
    }
  }
  return { value: undefined, key: null };
}

function entityLabel(v) {
  if (v == null) return null;
  if (typeof v === "object") {
    const name = v.name ?? v.teamName ?? v.team_name ?? v.playerName
      ?? v.player_name ?? v.displayName;
    const id = v.id ?? v.teamId ?? v.team_id ?? v.playerId ?? v.player_id;
    if (name != null && String(name).trim() !== "") return String(name).trim();
    if (id != null && String(id).trim() !== "") return String(id).trim();
    return null;
  }
  const s = String(v).trim();
  return s === "" ? null : s;
}

/* Draft phase from a global draft sequence (1..20):
 * bans 1-6 phase 1, picks 7-12 phase 1, bans 13-16 phase 2,
 * picks 17-20 phase 2. Only applied when a sequence field exists and
 * agrees with the row's action; otherwise phase stays null (unrecorded)
 * rather than guessed from list position. */
function phaseFromSequence(seq, action) {
  const n = Number(seq);
  if (!Number.isInteger(n) || n < 1 || n > 20) return null;
  if (n <= 6) return action === "ban" ? 1 : null;
  if (n <= 12) return action === "pick" ? 1 : null;
  if (n <= 16) return action === "ban" ? 2 : null;
  return action === "pick" ? 2 : null;
}

function parsePhaseValue(raw) {
  if (raw == null || raw === "") return null;
  const t = String(raw).trim().toLowerCase().replace(/[\s_-]/g, "");
  if (["1", "phase1", "ban1", "pick1", "first"].includes(t)) return 1;
  if (["2", "phase2", "ban2", "pick2", "second"].includes(t)) return 2;
  return undefined;
}

/* Minimal quoted-CSV reader for flat GRID-style CSV text input
 * (comma/semicolon/tab). Output rows are plain objects keyed by header. */
function parseCsvText(text) {
  const body = String(text).replace(/^\uFEFF/, "");
  const firstLine = body.split(/\r?\n/).find(l => l.trim() !== "") || "";
  const delim = [",", ";", "\t"]
    .map(d => [d, firstLine.split(d).length - 1])
    .sort((a, b) => b[1] - a[1])[0][0];
  const records = [];
  let fields = [], cur = "", inQuotes = false;
  const endRecord = () => {
    fields.push(cur.trim());
    if (fields.some(f => f !== "")) records.push(fields);
    fields = []; cur = "";
  };
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (inQuotes) {
      if (ch === '"' && body[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cur += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === delim) { fields.push(cur.trim()); cur = ""; }
    else if (ch === "\n") endRecord();
    else if (ch !== "\r") cur += ch;
  }
  endRecord();
  if (!records.length) return [];
  const header = records[0];
  return records.slice(1).map(cols => {
    const obj = {};
    header.forEach((h, i) => { obj[h] = cols[i] == null ? "" : cols[i]; });
    return obj;
  });
}

function detectSynthetic(input) {
  if (!input || typeof input !== "object") return false;
  if (input._synthetic === true || input.synthetic === true) return true;
  const src = String(input.source ?? input.dataSource ?? "").toLowerCase();
  return src.includes("synthetic");
}

function sourceLabelFor(input, options) {
  const declaredSynthetic = detectSynthetic(input);
  const asserted = options.sourceKind || null;
  if (declaredSynthetic) {
    return { kind: "synthetic-sample", label: "Synthetic sample data (not GRID recorded)",
      declaredSynthetic: true,
      note: asserted === "grid-recorded"
        ? "Input declares itself synthetic; caller assertion 'grid-recorded' ignored."
        : "Input declares itself synthetic." };
  }
  if (asserted === "grid-recorded") {
    return { kind: "grid-recorded", label: "GRID recorded data",
      declaredSynthetic: false,
      note: "Caller asserted this export is recorded GRID data." };
  }
  if (asserted === "synthetic-sample") {
    return { kind: "synthetic-sample", label: "Synthetic sample data (not GRID recorded)",
      declaredSynthetic: false, note: "Caller labelled this input synthetic." };
  }
  return { kind: "unverified", label: "Unverified import (source not asserted)",
    declaredSynthetic: false,
    note: "Pass sourceKind:'grid-recorded' only for a real GRID export; " +
      "synthetic fixtures must say so." };
}

/* Flatten every supported input shape into draft-action records:
 *   - nested: {series:{id,teams,games:[{id,winner,picks:[],bans:[]}]}}
 *             {games:[...]} / {matches:[...]} / a single game object
 *   - flat:   [ {game_id, team_name, champion_name, action, ...}, ... ]
 *             {records:[...]} / {rows:[...]} / {data:[...]}
 *   - text:   JSON string, or flat CSV text with a header row
 * Each flattened record carries game context (id/date/winner/sides). */
function flattenInput(input, report) {
  const flat = [];
  const gamesMeta = new Map();

  const noteGame = (gameId, meta) => {
    if (!gamesMeta.has(gameId)) gamesMeta.set(gameId, { matchId: gameId, ...meta });
    else Object.assign(gamesMeta.get(gameId),
      Object.fromEntries(Object.entries(meta).filter(([, v]) => v != null)));
  };

  function pushAction(rec, ctx) {
    flat.push({ rec, ctx });
  }

  function walkGame(game, seriesCtx) {
    const gidRaw = pickField(game, "gameId").value;
    const gameNumber = game.gameNumber ?? game.number ?? game.gameIndex;
    const gameId = gidRaw != null ? String(gidRaw)
      : (seriesCtx.seriesId != null && gameNumber != null
          ? `${seriesCtx.seriesId}-g${gameNumber}`
          : `game-${gamesMeta.size + 1}`);
    const date = pickField(game, "date").value ?? seriesCtx.date ?? null;
    const winnerRaw = pickField(game, "winner").value;
    const winner = entityLabel(winnerRaw);
    /* Per-team context: side + macro flags may live on game.teams[]. */
    const teamCtx = new Map();
    const teamsArr = Array.isArray(game.teams) ? game.teams
      : Array.isArray(seriesCtx.teams) ? seriesCtx.teams : [];
    for (const t of teamsArr) {
      const label = entityLabel(t);
      if (!label) continue;
      const macro = {};
      for (const f of ["firstDragon", "firstHerald", "firstBaron", "earlyInvade"]) {
        const v = parseFlagValue(pickField(t, f).value);
        if (v !== undefined) macro[f] = v;
      }
      const gold = pickField(t, "gold15").value;
      if (gold != null && gold !== "" && Number.isFinite(Number(gold))) {
        macro.gold15 = Number(gold);
      }
      teamCtx.set(looseName(label), {
        label, side: normalizeSide(pickField(t, "side").value), macro });
      if (t.id != null) teamCtx.set(looseName(t.id),
        teamCtx.get(looseName(label)));
    }
    noteGame(gameId, { seriesId: seriesCtx.seriesId ?? null,
      date: date != null ? String(date) : null, winnerTeam: winner,
      teams: [...new Set([...teamCtx.values()].map(t => t.label))] });

    const ctx = { gameId, date: date != null ? String(date) : null,
      winnerTeam: winner, teamCtx, seriesId: seriesCtx.seriesId ?? null };

    const buckets = [
      ["pick", game.picks ?? game.pick ?? game.championPicks],
      ["ban", game.bans ?? game.ban ?? game.championBans],
      [null, game.draft ?? game.actions ?? game.draftActions]
    ];
    let sawBucket = false;
    for (const [forcedAction, arr] of buckets) {
      if (!Array.isArray(arr)) continue;
      sawBucket = true;
      for (const entry of arr) {
        if (entry == null) continue;
        const rec = typeof entry === "object" ? { ...entry }
          : { champion: entry };
        if (forcedAction && pickField(rec, "action").value === undefined) {
          rec.action = forcedAction;
        }
        pushAction(rec, ctx);
      }
    }
    /* A game object that is itself one flat action row. */
    if (!sawBucket && pickField(game, "champion").value !== undefined) {
      pushAction(game, ctx);
    }
  }

  function walkSeries(series) {
    const seriesId = pickField(series, "seriesId").value
      ?? series.id ?? null;
    const ctx = { seriesId: seriesId != null ? String(seriesId) : null,
      date: pickField(series, "date").value ?? null,
      teams: Array.isArray(series.teams) ? series.teams : null };
    const games = series.games ?? series.matches ?? series.maps;
    if (Array.isArray(games)) games.forEach(g => walkGame(g, ctx));
    else walkGame(series, ctx);
  }

  let root = input;
  if (typeof root === "string") {
    const text = root.trim();
    if (text.startsWith("{") || text.startsWith("[")) {
      try { root = JSON.parse(text); }
      catch (e) {
        report.rejected.push({ reason: "input string is not valid JSON: " + e.message });
        return { flat, gamesMeta };
      }
    } else {
      root = parseCsvText(root);
      report.inputShape = "flat CSV text";
    }
  }
  if (Array.isArray(root)) {
    if (!report.inputShape) report.inputShape = "flat record array";
    for (const rec of root) {
      if (rec && typeof rec === "object"
          && (Array.isArray(rec.games) || Array.isArray(rec.matches))) {
        walkSeries(rec);
      } else if (rec && typeof rec === "object"
          && (Array.isArray(rec.picks) || Array.isArray(rec.bans))) {
        walkGame(rec, { seriesId: null, date: null, teams: null });
      } else {
        const gid = pickField(rec, "gameId").value;
        const gameId = gid != null ? String(gid) : "game-1";
        const date = pickField(rec, "date").value;
        const winner = entityLabel(pickField(rec, "winner").value);
        noteGame(gameId, { seriesId: null,
          date: date != null ? String(date) : null, winnerTeam: winner,
          teams: [] });
        pushAction(rec, { gameId,
          date: date != null ? String(date) : null, winnerTeam: winner,
          teamCtx: new Map(), seriesId: null });
      }
    }
  } else if (root && typeof root === "object") {
    const inner = root.series ?? root.data ?? root;
    if (Array.isArray(root.records) || Array.isArray(root.rows)) {
      report.inputShape = "flat records wrapper";
      return flattenInput(root.records ?? root.rows, report);
    }
    report.inputShape = root.series ? "nested series object"
      : (Array.isArray(inner.games) || Array.isArray(inner.matches))
        ? "nested games object" : "single game object";
    walkSeries(inner);
  } else {
    report.rejected.push({ reason: "unsupported input: expected object, array, JSON string or CSV text" });
  }
  return { flat, gamesMeta };
}

function adaptGrid(input, options) {
  options = options || {};
  const report = {
    inputShape: null, fieldMapping: {}, counts: {},
    outOfPool: [], unmappedTeams: [], csvExcluded: [],
    rejected: [], warnings: []
  };
  const parsedInput = typeof input === "string"
    && (input.trim().startsWith("{") || input.trim().startsWith("["))
    ? safeParse(input) : input;
  const source = sourceLabelFor(parsedInput, options);
  const meta = (parsedInput && typeof parsedInput === "object"
    && !Array.isArray(parsedInput)) ? (parsedInput.meta ?? parsedInput) : {};

  /* Team mapping: explicit only, never guessed. */
  const teamMap = new Map();
  const addTeamMapping = (label, side) => {
    if (label != null && String(label).trim() !== "") {
      teamMap.set(looseName(label), side);
    }
  };
  addTeamMapping(options.ourTeam ?? meta.ourTeam, "us");
  addTeamMapping(options.opponentTeam ?? meta.opponentTeam, "opponent");
  if (options.teamMap) {
    for (const [label, side] of Object.entries(options.teamMap)) {
      if (side === "us" || side === "opponent") addTeamMapping(label, side);
      else report.warnings.push(
        `teamMap entry "${label}": "${side}" ignored (use "us" or "opponent")`);
    }
  }
  for (const literal of ["us", "ours", "our", "home"]) addTeamMapping(literal, "us");
  for (const literal of ["opponent", "them", "enemy", "away", "opp"]) {
    addTeamMapping(literal, "opponent");
  }

  const { flat, gamesMeta } = flattenInput(input, report);
  const rows = [];
  const outOfPoolByName = new Map();
  const unmapped = new Set();
  const mappingSeen = {};

  flat.forEach(({ rec, ctx }, i) => {
    const champField = pickField(rec, "champion");
    const teamField = pickField(rec, "team");
    const playerField = pickField(rec, "player");
    const roleField = pickField(rec, "role");
    const actionField = pickField(rec, "action");
    const sideField = pickField(rec, "side");
    for (const [canon, f] of [["champion", champField], ["team", teamField],
        ["player", playerField], ["role", roleField],
        ["action", actionField], ["side", sideField]]) {
      if (f.key && !mappingSeen[canon]) mappingSeen[canon] = f.key;
    }

    const champ = resolveChampion(champField.value, options.championIdMap);
    if (!champ) {
      report.rejected.push({ index: i, gameId: ctx.gameId,
        reason: "missing champion field" });
      return;
    }
    if (champ.unresolvedId) {
      report.rejected.push({ index: i, gameId: ctx.gameId,
        reason: `champion id "${champ.unresolvedId}" has no name; ` +
          "pass options.championIdMap to resolve ids" });
      return;
    }
    let action = normalizeAction(actionField.value);
    if (action === undefined) {
      report.rejected.push({ index: i, gameId: ctx.gameId,
        reason: `unknown action "${actionField.value}" (use pick or ban)` });
      return;
    }
    if (action === null) action = "pick"; // flat pick rows often omit it

    const teamLabel = entityLabel(teamField.value)
      ?? entityLabel(rec.teamId) ?? entityLabel(rec.teamName);
    let team = teamLabel ? (teamMap.get(looseName(teamLabel)) ?? null) : null;
    if (teamLabel && !team) unmapped.add(teamLabel);
    if (!teamLabel) {
      report.warnings.push(
        `row ${i} (${ctx.gameId}, ${champ.name}): no team field; team left unmapped`);
    }
    /* Two-team inference is allowed ONLY when exactly one side was named
     * by the caller and the export contains exactly two distinct teams:
     * the other one is the opponent by elimination, and it is reported.
     * Done in a second pass below; here team may still be null. */

    const role = normalizeRole(roleField.value)
      ?? (action === "pick" ? champ.role : null);
    if (roleField.value != null && roleField.value !== ""
        && !normalizeRole(roleField.value)) {
      report.warnings.push(
        `row ${i} (${ctx.gameId}, ${champ.name}): unknown role ` +
        `"${roleField.value}" treated as unrecorded`);
    }
    const teamSideCtx = teamLabel
      ? ctx.teamCtx.get(looseName(teamLabel)) : null;
    const side = normalizeSide(sideField.value)
      ?? (teamSideCtx ? teamSideCtx.side : null);

    let result = parseResultValue(pickField(rec, "result").value);
    if (result === null && ctx.winnerTeam && teamLabel) {
      result = looseName(ctx.winnerTeam) === looseName(teamLabel);
    }
    const phaseRaw = parsePhaseValue(pickField(rec, "phase").value);
    const sequence = pickField(rec, "sequence").value;
    const phase = phaseRaw === undefined ? null
      : phaseRaw ?? phaseFromSequence(sequence, action);
    if (phaseRaw === undefined) {
      report.warnings.push(
        `row ${i} (${ctx.gameId}, ${champ.name}): unknown phase ` +
        `"${pickField(rec, "phase").value}" treated as unrecorded`);
    }

    const macro = {};
    for (const f of ["firstDragon", "firstHerald", "firstBaron", "earlyInvade"]) {
      const v = parseFlagValue(pickField(rec, f).value);
      if (v !== undefined) macro[f] = v;
      else if (teamSideCtx && teamSideCtx.macro[f] !== undefined) {
        macro[f] = teamSideCtx.macro[f];
      }
    }
    const goldRaw = pickField(rec, "gold15").value;
    if (goldRaw != null && goldRaw !== "" && Number.isFinite(Number(goldRaw))) {
      macro.gold15 = Number(goldRaw);
    } else if (teamSideCtx && teamSideCtx.macro.gold15 !== undefined) {
      macro.gold15 = teamSideCtx.macro.gold15;
    }

    const row = {
      matchId: ctx.gameId, seriesId: ctx.seriesId, date: ctx.date,
      team, teamLabel, side, action,
      champion: champ.name, championRaw: champ.raw, inPool: champ.inPool,
      role, player: entityLabel(playerField.value),
      result, phase, sequence: sequence != null ? Number(sequence) : null,
      macro, sourceKind: source.kind
    };
    rows.push(row);

    if (!champ.inPool) {
      const key = looseName(champ.name);
      if (!outOfPoolByName.has(key)) {
        outOfPoolByName.set(key, { champion: champ.name, rows: 0,
          picks: 0, bans: 0, roles: [], csvIncluded: 0, csvExcluded: 0 });
      }
      const entry = outOfPoolByName.get(key);
      entry.rows++; entry[action === "pick" ? "picks" : "bans"]++;
      if (role && !entry.roles.includes(role)) entry.roles.push(role);
    }
  });

  /* Present rows in draft order (game first-appearance, then sequence)
   * even though nested input lists picks and bans in separate buckets. */
  const gameOrder = new Map([...gamesMeta.keys()].map((id, i) => [id, i]));
  rows.sort((a, b) =>
    (gameOrder.get(a.matchId) - gameOrder.get(b.matchId))
    || ((a.sequence ?? 999) - (b.sequence ?? 999)));

  /* Opponent-by-elimination (reported, see above). */
  const distinctTeams = [...new Set(rows.map(r => r.teamLabel).filter(Boolean))];
  const mappedSides = new Set(rows.map(r => r.team).filter(Boolean));
  if (distinctTeams.length === 2 && mappedSides.size === 1
      && unmapped.size === 1) {
    const other = [...unmapped][0];
    const inferred = mappedSides.has("us") ? "opponent" : "us";
    rows.forEach(r => { if (r.teamLabel === other) r.team = inferred; });
    unmapped.delete(other);
    report.warnings.push(
      `team "${other}" mapped to "${inferred}" by elimination ` +
      "(export has exactly two teams and the other side was named)");
  }
  report.unmappedTeams = [...unmapped];
  if (report.unmappedTeams.length) {
    report.warnings.push(
      "unmapped team(s) " + report.unmappedTeams.map(t => `"${t}"`).join(", ") +
      ": pass ourTeam/opponentTeam/teamMap — sides are never guessed; " +
      "their rows stay in `rows` but are excluded from the CSV");
  }

  /* Draft-shape sanity warnings (rows kept; importer re-checks). */
  const byGame = new Map();
  for (const r of rows) {
    if (!byGame.has(r.matchId)) byGame.set(r.matchId, []);
    byGame.get(r.matchId).push(r);
  }
  for (const [gameId, gameRows] of byGame) {
    const picked = new Map(), banned = new Set();
    for (const r of gameRows) {
      if (r.action === "pick") {
        if (picked.has(looseName(r.champion))) {
          report.warnings.push(
            `${gameId}: ${r.champion} picked more than once in one game`);
        }
        picked.set(looseName(r.champion), r);
      } else banned.add(looseName(r.champion));
    }
    for (const key of banned) {
      if (picked.has(key)) {
        report.warnings.push(
          `${gameId}: ${picked.get(key).champion} is both picked and banned`);
      }
    }
    for (const side of ["us", "opponent"]) {
      const picks = gameRows.filter(r => r.team === side && r.action === "pick").length;
      const bans = gameRows.filter(r => r.team === side && r.action === "ban").length;
      if (picks > 5) report.warnings.push(`${gameId}: ${side} has ${picks} picks (>5)`);
      if (bans > 5) report.warnings.push(`${gameId}: ${side} has ${bans} bans (>5)`);
    }
  }

  /* CSV for index.html's match-history importer. Macro columns are
   * opponent-perspective in that importer, so macro values are emitted
   * only on opponent rows (deduplicated per match there). */
  const csvRows = [];
  for (const r of rows) {
    const exclude = reason => {
      report.csvExcluded.push({ matchId: r.matchId, champion: r.champion,
        action: r.action, teamLabel: r.teamLabel, reason });
      if (!r.inPool) {
        const e = outOfPoolByName.get(looseName(r.champion));
        if (e) e.csvExcluded++;
      }
    };
    if (!r.team) { exclude("team not mapped to us/opponent"); continue; }
    if (r.action === "pick" && r.result === null) {
      exclude("pick row has no result and no game winner to derive it from");
      continue;
    }
    if (!r.inPool && !r.role) {
      exclude("champion outside the bundled 75 pool with no role recorded; " +
        "add a role so DraftLens can extend the pool, or extend the pool first");
      continue;
    }
    if (!r.inPool) {
      const e = outOfPoolByName.get(looseName(r.champion));
      if (e) e.csvIncluded++;
    }
    const m = r.team === "opponent" ? r.macro : {};
    csvRows.push([
      r.matchId, r.date ?? "", r.team, r.side ?? "", r.champion,
      r.role ?? "", r.player ?? "",
      r.result === null ? "" : (r.result ? "win" : "loss"),
      r.action, r.phase ?? "",
      m.firstDragon ?? "", m.firstHerald ?? "", m.firstBaron ?? "",
      m.earlyInvade ?? "", m.gold15 ?? ""
    ]);
  }
  const header = ["match_id", "date", "team", "side", "champion", "role",
    "player", "result", "action", "phase", "first_dragon", "first_herald",
    "first_baron", "early_invade", "gold15"];
  const csvCell = v => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const csv = [header.join(",")]
    .concat(csvRows.map(r => r.map(csvCell).join(","))).join("\n") + "\n";

  report.fieldMapping = mappingSeen;
  report.outOfPool = [...outOfPoolByName.values()];
  report.counts = {
    games: byGame.size,
    rows: rows.length,
    picks: rows.filter(r => r.action === "pick").length,
    bans: rows.filter(r => r.action === "ban").length,
    csvRows: csvRows.length,
    csvExcluded: report.csvExcluded.length,
    rejected: report.rejected.length,
    outOfPoolChampions: report.outOfPool.length,
    outOfPoolRows: report.outOfPool.reduce((a, e) => a + e.rows, 0)
  };
  if (report.outOfPool.length) {
    report.warnings.push(
      "champion(s) outside the bundled 75 pool (kept, not silently dropped): " +
      report.outOfPool.map(e =>
        `${e.champion} x${e.rows}` +
        (e.roles.length ? ` (${e.roles.join("/")})` : " (no role)") +
        `, CSV included ${e.csvIncluded}, excluded ${e.csvExcluded}`).join("; "));
  }

  const games = [...gamesMeta.values()].map(g => ({
    ...g,
    picks: rows.filter(r => r.matchId === g.matchId && r.action === "pick"),
    bans: rows.filter(r => r.matchId === g.matchId && r.action === "ban")
  }));

  return { source, games, rows, csv, report };
}

function safeParse(text) {
  try { return JSON.parse(text); } catch { return null; }
}

const api = { adaptGrid, BUNDLED_POOL, ROLES, resolveChampion,
  normalizeRole, normalizeSide, parseCsvText, FIELD_ALIASES };

if (typeof module !== "undefined" && module.exports) {
  module.exports = api;
}
if (typeof window !== "undefined") {
  window.DraftLensGridAdapter = api;
}

/* CLI (Node only) */
if (typeof require !== "undefined" && typeof module !== "undefined"
    && require.main === module) {
  const fs = require("fs");
  const args = process.argv.slice(2);
  const file = args.find(a => !a.startsWith("--"));
  const opt = name => {
    const i = args.indexOf("--" + name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  if (!file) {
    console.error("usage: node grid-adapter.js <input.json|input.csv> " +
      "[--our-team NAME] [--opponent-team NAME] " +
      "[--source grid-recorded|synthetic-sample] " +
      "[--out match-history.csv] [--report report.json]");
    process.exit(2);
  }
  const text = fs.readFileSync(file, "utf8");
  const result = adaptGrid(text, {
    ourTeam: opt("our-team"), opponentTeam: opt("opponent-team"),
    sourceKind: opt("source")
  });
  console.log("source: " + result.source.label);
  console.log("counts: " + JSON.stringify(result.report.counts));
  for (const w of result.report.warnings) console.log("warning: " + w);
  for (const r of result.report.rejected) console.log("rejected: " + r.reason);
  for (const e of result.report.csvExcluded) {
    console.log(`csv-excluded: ${e.matchId} ${e.champion} (${e.action}) — ${e.reason}`);
  }
  if (opt("out")) {
    fs.writeFileSync(opt("out"), result.csv);
    console.log("wrote CSV: " + opt("out"));
  }
  if (opt("report")) {
    fs.writeFileSync(opt("report"), JSON.stringify(
      { source: result.source, report: result.report }, null, 2) + "\n");
    console.log("wrote report: " + opt("report"));
  }
  process.exit(result.report.rejected.length ? 1 : 0);
}
