import * as XLSX from "xlsx";

const DB_KEY = "stockflow_db_v1";
const SUBSCRIBERS = {};
const UPLOADED = new Map();

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const now = () => new Date().toISOString();

function loadDb() {
  try { return JSON.parse(localStorage.getItem(DB_KEY) || "{}"); } catch { return {}; }
}
function saveDb(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}
function notify(name, event) {
  (SUBSCRIBERS[name] || []).forEach((cb) => { try { cb(event); } catch {} });
}

function matches(record, query) {
  if (!query) return true;
  for (const key in query) {
    const cond = query[key];
    if (cond && typeof cond === "object" && !Array.isArray(cond)) {
      for (const op in cond) {
        const val = record[key];
        switch (op) {
          case "$in": if (!Array.isArray(cond[op]) || !cond[op].includes(val)) return false; break;
          case "$nin": if (Array.isArray(cond[op]) && cond[op].includes(val)) return false; break;
          case "$ne": if (val === cond[op]) return false; break;
          case "$gte": if (!(val >= cond[op])) return false; break;
          case "$lte": if (!(val <= cond[op])) return false; break;
          case "$gt": if (!(val > cond[op])) return false; break;
          case "$lt": if (!(val < cond[op])) return false; break;
          case "$exists": if (cond[op] && val == null) return false; if (!cond[op] && val != null) return false; break;
          default: break;
        }
      }
    } else if (record[key] !== cond) {
      return false;
    }
  }
  return true;
}

function applySort(arr, sort) {
  if (!sort) return arr;
  let desc = false;
  let field = sort;
  if (sort.startsWith("-")) { desc = true; field = sort.slice(1); }
  return [...arr].sort((a, b) => {
    const av = a[field], bv = b[field];
    if (av == null && bv == null) return 0;
    if (av == null) return desc ? -1 : 1;
    if (bv == null) return desc ? 1 : -1;
    if (av < bv) return desc ? 1 : -1;
    if (av > bv) return desc ? -1 : 1;
    return 0;
  });
}

function applyUpdateOps(rec, update) {
  for (const op in update) {
    switch (op) {
      case "$set": Object.assign(rec, update[op]); break;
      case "$unset": Object.keys(update[op]).forEach((k) => { delete rec[k]; }); break;
      case "$inc": Object.keys(update[op]).forEach((k) => { rec[k] = (rec[k] || 0) + update[op][k]; }); break;
      case "$rename": Object.keys(update[op]).forEach((k) => { if (k in rec) { rec[update[op][k]] = rec[k]; delete rec[k]; } }); break;
      case "$min": Object.keys(update[op]).forEach((k) => { if (rec[k] == null || update[op][k] < rec[k]) rec[k] = update[op][k]; }); break;
      case "$max": Object.keys(update[op]).forEach((k) => { if (rec[k] == null || update[op][k] > rec[k]) rec[k] = update[op][k]; }); break;
      default: break;
    }
  }
}

function entityApi(name) {
  return {
    list: async (sort, limit) => {
      const arr = loadDb()[name] || [];
      let res = applySort(arr, sort);
      if (limit) res = res.slice(0, limit);
      return res.map((r) => ({ ...r }));
    },
    filter: async (query, sort, limit) => {
      const arr = (loadDb()[name] || []).filter((r) => matches(r, query));
      let res = applySort(arr, sort);
      if (limit) res = res.slice(0, limit);
      return res.map((r) => ({ ...r }));
    },
    get: async (id) => {
      const r = (loadDb()[name] || []).find((x) => x.id === id);
      return r ? { ...r } : null;
    },
    create: async (data) => {
      const db = loadDb();
      if (!db[name]) db[name] = [];
      const rec = { id: uid(), created_date: now(), updated_date: now(), created_by_id: "local", ...data };
      db[name].push(rec);
      saveDb(db);
      notify(name, { type: "create", data: { ...rec } });
      return { ...rec };
    },
    bulkCreate: async (items) => {
      const db = loadDb();
      if (!db[name]) db[name] = [];
      const created = items.map((data) => {
        const rec = { id: uid(), created_date: now(), updated_date: now(), created_by_id: "local", ...data };
        db[name].push(rec);
        return rec;
      });
      saveDb(db);
      notify(name, { type: "create", data: created.map((r) => ({ ...r })) });
      return created.map((r) => ({ ...r }));
    },
    update: async (id, data) => {
      const db = loadDb();
      const r = (db[name] || []).find((x) => x.id === id);
      if (!r) return null;
      Object.assign(r, data, { updated_date: now() });
      saveDb(db);
      notify(name, { type: "update", data: { ...r } });
      return { ...r };
    },
    bulkUpdate: async (updates) => {
      const db = loadDb();
      const arr = db[name] || [];
      const res = updates.map((u) => {
        const r = arr.find((x) => x.id === u.id);
        if (r) Object.assign(r, u, { updated_date: now() });
        return r ? { ...r } : null;
      });
      saveDb(db);
      notify(name, { type: "update", data: res.filter(Boolean) });
      return res;
    },
    updateMany: async (query, update) => {
      const db = loadDb();
      const arr = db[name] || [];
      let count = 0;
      arr.forEach((r) => { if (matches(r, query)) { applyUpdateOps(r, update); r.updated_date = now(); count++; } });
      saveDb(db);
      if (count) notify(name, { type: "update", data: arr.filter((r) => matches(r, query)).map((r) => ({ ...r })) });
      return { modifiedCount: count };
    },
    delete: async (id) => {
      const db = loadDb();
      const arr = db[name] || [];
      const idx = arr.findIndex((x) => x.id === id);
      if (idx < 0) return null;
      const [removed] = arr.splice(idx, 1);
      saveDb(db);
      notify(name, { type: "delete", data: { id } });
      return { ...removed };
    },
    deleteMany: async (query) => {
      const db = loadDb();
      const arr = db[name] || [];
      const before = arr.length;
      db[name] = arr.filter((r) => !matches(r, query));
      saveDb(db);
      const removed = before - db[name].length;
      if (removed) notify(name, { type: "delete", data: { query } });
      return { deletedCount: removed };
    },
    subscribe: (cb) => {
      (SUBSCRIBERS[name] = SUBSCRIBERS[name] || []).push(cb);
      return () => { SUBSCRIBERS[name] = (SUBSCRIBERS[name] || []).filter((c) => c !== cb); };
    },
    schema: async () => ({}),
  };
}

function detectDelimiter(text) {
  const first = (text.split(/\r?\n/)[0] || "");
  const counts = {
    ";": (first.match(/;/g) || []).length,
    ",": (first.match(/,/g) || []).length,
    "\t": (first.match(/\t/g) || []).length,
    "|": (first.match(/\|/g) || []).length,
  };
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return best && best[1] > 0 ? best[0] : ",";
}

function parseCsvText(text, delim) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false; }
      else field += c;
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === delim) {
      row.push(field); field = "";
    } else if (c === "\n") {
      row.push(field); rows.push(row); row = []; field = "";
    } else if (c !== "\r") {
      field += c;
    }
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const nonEmpty = rows.filter((r) => r.some((c) => c.trim() !== ""));
  if (!nonEmpty.length) return [];
  const headers = nonEmpty[0].map((h) => h.trim());
  return nonEmpty.slice(1).map((r) => {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = r[idx] != null ? r[idx] : ""; });
    return obj;
  });
}

async function parseFile(file) {
  const buf = await file.arrayBuffer();
  const lower = (file.name || "").toLowerCase();
  if (lower.endsWith(".csv") || lower.endsWith(".txt")) {
    const text = new TextDecoder("utf-8").decode(buf);
    return parseCsvText(text, detectDelimiter(text));
  }
  const wb = XLSX.read(buf, { type: "array" });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json(sheet, { defval: "" });
}

const auth = {
  me: async () => ({ id: "local", full_name: "Usuário Local", email: "local@stockflow", role: "admin" }),
  isAuthenticated: async () => true,
  logout: () => {},
  redirectToLogin: () => {},
  updateMe: async (data) => ({ id: "local", full_name: "Usuário Local", email: "local@stockflow", role: "admin", ...data }),
};

const core = {
  UploadFile: async ({ file }) => {
    const url = `local-file://${file.name}-${uid()}`;
    UPLOADED.set(url, file);
    return { file_url: url };
  },
  ExtractDataFromUploadedFile: async ({ file_url }) => {
    const file = UPLOADED.get(file_url);
    if (!file) throw new Error("Arquivo não encontrado localmente.");
    UPLOADED.delete(file_url);
    const output = await parseFile(file);
    return { status: "success", details: null, output };
  },
};

export function createLocalClient() {
  const entities = new Proxy({}, { get: (_, name) => entityApi(String(name)) });
  const integrations = {
    Core: new Proxy(core, {
      get: (t, prop) => (prop in t ? t[prop] : async () => { throw new Error(`Integração "${String(prop)}" não disponível no modo local.`); }),
    }),
  };
  const analytics = { track: () => {} };
  const users = { inviteUser: async () => ({ ok: true }) };
  const functions = { invoke: async () => { throw new Error("Backend functions não disponíveis no modo local."); } };
  const asServiceRole = { entities, integrations, analytics, users, functions };
  return { entities, integrations, analytics, users, functions, auth, asServiceRole };
}