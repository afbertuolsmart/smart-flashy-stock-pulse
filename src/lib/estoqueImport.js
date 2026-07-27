const COLOR_HEX = {
  BLACK: "#1a1a1a", PRETO: "#0a0a0a", BEGE: "#e8d8c4", CASTANHO: "#6b4423",
  WHITE: "#ffffff", BRANCO: "#fafafa", "OFF WHITE": "#f5f0e6", CREME: "#f2ead8",
  SILVER: "#c0c0c0", GOLD: "#d4af37", RED: "#c0392b", BLUE: "#2980b9",
  GREEN: "#27ae60", YELLOW: "#e6c200", GREY: "#7f8c8d", "DARK GRAY": "#444444",
  "DARK GREY": "#444444", "DARK GREY SMART": "#555555", BORDO: "#6e1e1e",
  CAFE: "#6b4423", CAMEL: "#c19a6b", CANELA: "#7b4a2b", CARAMELO: "#c68642",
  CASTOR: "#6b5d4f", CONHAQUE: "#a0522d", "LAGOA AZUL": "#3a8fb7", MEL: "#d4a017",
  MENTA: "#aae0c0", MILITAR: "#4b5320", MOCCA: "#967259", NUDE: "#e8c4a0",
  OCRE: "#cc7722", BLUSH: "#f4c2c2", ROSA: "#f4c2c2", PURPLE: "#8e44ad",
  ORANGE: "#d35400", NAVY: "#1b2559", BISCOITO: "#d4b896", "BOLSAS": "#c9a86a"
};

export function colorHex(name) {
  if (COLOR_HEX[name]) return COLOR_HEX[name];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return `hsl(${h % 360}, 45%, 55%)`;
}

const COLOR_KEYWORDS = [
  ["off white", "BRANCO"], ["off wh", "BRANCO"],
  ["dark grey smart", "CINZA"], ["dark gray", "CINZA"], ["dark grey", "CINZA"],
  ["laguna azul", "LAGOA AZUL"], ["lagoa azul", "LAGOA AZUL"],
  ["preto", "PRETO"], ["black", "PRETO"], ["nero", "PRETO"],
  ["branco", "BRANCO"], ["white", "BRANCO"],
  ["bege", "BEGE"], ["beige", "BEGE"],
  ["cinza", "CINZA"], ["grey", "CINZA"], ["gray", "CINZA"],
  ["creme", "CREME"],
  ["camel", "CAMEL"], ["canela", "CANELA"], ["caramelo", "CARAMELO"], ["carmelo", "CARAMELO"],
  ["castanho", "CASTANHO"], ["castor", "CASTOR"], ["conhaque", "CONHAQUE"],
  ["bordo", "BORDO"], ["cafe", "CAFE"], ["café", "CAFE"],
  ["mel", "MEL"], ["menta", "MENTA"], ["militar", "MILITAR"], ["mocca", "MOCCA"],
  ["nude", "NUDE"], ["ocre", "OCRE"], ["blush", "BLUSH"],
  ["rosa", "ROSA"], ["pink", "ROSA"],
  ["roxo", "ROXO"], ["purple", "ROXO"],
  ["vermelho", "VERMELHO"], ["red", "VERMELHO"],
  ["azul", "AZUL"], ["blue", "AZUL"],
  ["verde", "VERDE"], ["green", "VERDE"],
  ["amarelo", "AMARELO"], ["yellow", "AMARELO"],
  ["marrom", "MARROM"], ["brown", "MARROM"],
  ["laranja", "LARANJA"], ["orange", "LARANJA"],
  ["prata", "PRATA"], ["silver", "PRATA"],
  ["dourado", "DOURADO"], ["gold", "DOURADO"],
  ["marinho", "MARINHO"], ["navy", "MARINHO"],
  ["biscoito", "BISCOITO"], ["jeans", "JEANS"]
];

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function findColorKeyword(text) {
  const t = " " + (text || "").toLowerCase() + " ";
  for (const [kw, canon] of COLOR_KEYWORDS) {
    const re = new RegExp("(^|[^a-zà-ÿ])" + escapeRe(kw) + "([^a-zà-ÿ]|$)", "i");
    if (re.test(t)) return canon;
  }
  return null;
}

export function parseColor(desc) {
  if (!desc) return "GERAL";
  const parts = desc.split(/\s+-\s+/);
  if (parts.length >= 2) {
    let c = parts[parts.length - 1].trim().replace(/\s*\(.*?\)\s*$/, "").trim();
    if (/^com marca d/i.test(c) && parts.length >= 3) {
      c = parts[parts.length - 2].replace(/\s*\(.*?\)\s*$/, "").trim();
    }
    if (c && !/^com marca d/i.test(c)) return c.toUpperCase();
  }
  const clean = desc.replace(/\s*\(.*?\)\s*/g, " ").trim();
  return findColorKeyword(clean) || "GERAL";
}

const COLOR_SYNONYMS = {
  "BLACK": "PRETO", "WHITE": "BRANCO", "BEIGE": "BEGE",
  "GREY": "CINZA", "GRAY": "CINZA", "RED": "VERMELHO",
  "BLUE": "AZUL", "GREEN": "VERDE", "YELLOW": "AMARELO",
  "BROWN": "MARROM", "ORANGE": "LARANJA", "PINK": "ROSA",
  "PURPLE": "ROXO", "SILVER": "PRATA", "GOLD": "DOURADO", "NAVY": "MARINHO"
};

export function normalizeColor(raw) {
  let c = (raw || "").toString().trim().toUpperCase().replace(/\s*\(.*?\)\s*$/, "").trim();
  c = c.replace(/\b\d+(\.\d+)?\b/g, "").trim();
  c = c.replace(/\bOFF\b/g, "").trim();
  c = c.replace(/\s+/g, " ").trim();
  if (!c) return (raw || "GERAL").toString().toUpperCase();
  return COLOR_SYNONYMS[c] || c;
}

export const STOCK_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    properties: {
      "Produto": { type: "string" },
      "Desc.completa": { type: "string" },
      "Qtd.física": { type: "number" },
      "Coleção": { type: "string" },
      "Abreviação": { type: "string" }
    },
    additionalProperties: true
  }
};

export function buildStockModel(rows) {
  const famMap = {};
  const colorMap = {};
  const products = [];
  rows.forEach((r) => {
    const family = (r["Familia"] || r["Coleção"] || "SEM FAMILIA").toString().trim();
    const desc = (r["Descrição longa"] || r["Desc.completa"] || "").toString().trim();
    const color = normalizeColor(parseColor(desc));
    const estoque = Number(String(r["Estoque"] ?? r["Qtd.física"] ?? "").replace(",", ".")) || 0;
    const codigo = r["Código"] != null ? String(r["Código"]) : (r["Produto"] != null ? String(r["Produto"]) : "");

    if (!famMap[family]) famMap[family] = { name: family, stock: 0, products_count: 0, compras_aberto: 0, ordens_compra: 0, criticos: 0 };
    famMap[family].stock += estoque;
    famMap[family].products_count += 1;

    const ck = `${family}|${color}`;
    if (!colorMap[ck]) colorMap[ck] = { family_name: family, name: color, color_hex: colorHex(color), stock: 0, compra_aberto: 0, products_count: 0, coverage_days: 0, consumo_mes: 0, criticos: 0 };
    colorMap[ck].stock += estoque;
    colorMap[ck].products_count += 1;

    products.push({ family_name: family, color_name: color, produto_id: codigo, descricao: desc, estoque, compra: 0, consumo_mes: 0, cobertura: "--", compra_ideal: "--", status: "Sem consumo" });
  });
  Object.values(famMap).forEach((f) => (f.stock = Math.round(f.stock * 10) / 10));
  Object.values(colorMap).forEach((c) => (c.stock = Math.round(c.stock * 10) / 10));
  return { families: Object.values(famMap), colors: Object.values(colorMap), products };
}

export async function persistStockModel(model, api) {
  // Capture enrichment from existing records before wipe (so re-uploading stock keeps EADI/Paraguai/compras/consumo)
  const existingFamilies = await api.entities.Family.list("-created_date", 2000);
  const existingColors = await api.entities.Color.list("-created_date", 3000);
  const existingProducts = await api.entities.Product.list("-created_date", 5000);
  const existingOrders = await api.entities.PurchaseOrder.list("-created_date", 5000);

  const famNameById = {};
  existingFamilies.forEach((f) => (famNameById[f.id] = f.name));
  const familyEnrich = {};
  existingFamilies.forEach((f) => {
    familyEnrich[f.name] = { compras_aberto: f.compras_aberto || 0, ordens_compra: f.ordens_compra || 0, criticos: f.criticos || 0 };
  });
  const colorEnrich = {};
  existingColors.forEach((c) => {
    colorEnrich[`${famNameById[c.family_id]}:${c.name}`] = {
      compra_aberto: c.compra_aberto || 0,
      coverage_days: c.coverage_days || 0,
      consumo_mes: c.consumo_mes || 0,
      criticos: c.criticos || 0,
      peak_mes: c.peak_mes || "",
    };
  });
  const enrichByCod = {};
  existingProducts.forEach((p) => {
    enrichByCod[String(p.produto_id)] = {
      estoque_eadi: p.estoque_eadi || 0,
      estoque_paraguai: p.estoque_paraguai || 0,
      compra: p.compra || 0,
      consumo_mes: p.consumo_mes || 0,
      cobertura: p.cobertura || "--",
      compra_ideal: p.compra_ideal || "--",
      status: p.status || "Sem consumo",
    };
  });

  await api.entities.Product.deleteMany({});
  await api.entities.Color.deleteMany({});
  await api.entities.Family.deleteMany({});
  const fams = await api.entities.Family.bulkCreate(
    model.families.map((f) => {
      const e = familyEnrich[f.name] || {};
      return { ...f, compras_aberto: e.compras_aberto || 0, ordens_compra: e.ordens_compra || 0, criticos: e.criticos || 0 };
    })
  );
  const famId = {};
  fams.forEach((f) => (famId[f.name] = f.id));
  const colors = await api.entities.Color.bulkCreate(
    model.colors
      .map((c) => {
        const e = colorEnrich[`${c.family_name}:${c.name}`] || {};
        return {
          ...c,
          family_id: famId[c.family_name],
          compra_aberto: e.compra_aberto || 0,
          coverage_days: e.coverage_days || 0,
          consumo_mes: e.consumo_mes || 0,
          criticos: e.criticos || 0,
          peak_mes: e.peak_mes || "",
        };
      })
      .filter((c) => c.family_id)
  );
  const colorId = {};
  colors.forEach((c) => (colorId[`${c.family_id}:${c.name}`] = c.id));
  const prods = await api.entities.Product.bulkCreate(
    model.products
      .map((p) => {
        const e = enrichByCod[p.produto_id] || {};
        return {
          ...p,
          family_id: famId[p.family_name],
          color_id: colorId[`${famId[p.family_name]}:${p.color_name}`],
          estoque_eadi: e.estoque_eadi || 0,
          estoque_paraguai: e.estoque_paraguai || 0,
          compra: e.compra || 0,
          consumo_mes: e.consumo_mes || 0,
          cobertura: e.cobertura || "--",
          compra_ideal: e.compra_ideal || "--",
          status: e.status || "Sem consumo",
        };
      })
      .filter((p) => p.color_id)
  );

  // Re-link existing purchase orders to the new product ids (by produto_id)
  const newProdByCod = {};
  prods.forEach((p) => (newProdByCod[String(p.produto_id)] = p.id));
  if (existingOrders.length) {
    const relink = existingOrders
      .map((o) => ({ id: o.id, product_id: newProdByCod[String(o.produto_id)] }))
      .filter((u) => u.product_id);
    if (relink.length) await api.entities.PurchaseOrder.bulkUpdate(relink);
    const orphanIds = existingOrders.filter((o) => !newProdByCod[String(o.produto_id)]).map((o) => o.id);
    if (orphanIds.length) await api.entities.PurchaseOrder.deleteMany({ id: { $in: orphanIds } });
  }

  return { families: fams.length, colors: colors.length, products: prods.length };
}

export const EADI_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    properties: {
      "Código": { type: "string" },
      "Item": { type: "string" },
      "Quantidade": { type: "number" }
    },
    additionalProperties: true
  }
};

export const PARAGUAI_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    properties: {
      "Cód Smart": { type: "string" },
      "Descrição": { type: "string" },
      "Soma de Saldo": { type: "number" }
    },
    additionalProperties: true
  }
};

export const CONSUMO_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    properties: {
      "Produto": { type: "string" },
      "Tp.movto": { type: "string" },
      "Dt.movto": { type: "string" },
      "Qtd.movimentada": { type: "number" }
    },
    additionalProperties: true
  }
};

export async function applyEstoqueEadi(rows, api) {
  const products = await api.entities.Product.list("-created_date", 5000);
  const eadiByCod = {};
  rows.forEach((r) => {
    const cod = r["Código"] != null ? String(r["Código"]).trim() : "";
    const qtd = Number(String(r["Quantidade"] ?? "").replace(",", ".")) || 0;
    if (!cod) return;
    eadiByCod[cod] = (eadiByCod[cod] || 0) + qtd;
  });
  await api.entities.Product.bulkUpdate(
    products.map((p) => ({ id: p.id, estoque_eadi: Math.round((eadiByCod[String(p.produto_id)] || 0) * 10) / 10 }))
  );
  const matched = products.filter((p) => eadiByCod[String(p.produto_id)] != null).length;
  return { rows: rows.length, matched };
}

export async function applyEstoqueParaguai(rows, api) {
  const products = await api.entities.Product.list("-created_date", 5000);
  const paraguaiByCod = {};
  rows.forEach((r) => {
    const cod = r["Cód Smart"] != null ? String(r["Cód Smart"]).trim() : "";
    const qtd = Number(String(r["Soma de Saldo"] ?? "").replace(",", ".")) || 0;
    if (!cod) return;
    paraguaiByCod[cod] = (paraguaiByCod[cod] || 0) + qtd;
  });
  await api.entities.Product.bulkUpdate(
    products.map((p) => ({ id: p.id, estoque_paraguai: Math.round((paraguaiByCod[String(p.produto_id)] || 0) * 10) / 10 }))
  );
  const matched = products.filter((p) => paraguaiByCod[String(p.produto_id)] != null).length;
  return { rows: rows.length, matched };
}

export const COMPRAS_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    properties: {
      "Núm.OC": { type: "string" },
      "Produto": { type: "string" },
      "Descrição do produto": { type: "string" },
      "Qtd. Item": { type: "number" },
      "Qtd. Aberto": { type: "number" },
      "Situação": { type: "string" }
    },
    additionalProperties: true
  }
};

export function buildComprasMap(rows) {
  const compraByProduto = {};
  const ocsByProduto = {};
  rows.forEach((r) => {
    const cod = r["Produto"] != null ? String(r["Produto"]).trim() : "";
    const qtd = Number(String(r["Qtd. Aberto"] ?? "").replace(",", ".")) || 0;
    if (!cod) return;
    compraByProduto[cod] = (compraByProduto[cod] || 0) + qtd;
    const oc = r["Núm.OC"] != null ? String(r["Núm.OC"]).trim() : "";
    if (oc) {
      (ocsByProduto[cod] = ocsByProduto[cod] || new Set()).add(oc);
    }
  });
  return { compraByProduto, ocsByProduto };
}

export async function applyCompras(rows, api) {
  const { compraByProduto, ocsByProduto } = buildComprasMap(rows);
  const products = await api.entities.Product.list("-created_date", 1000);

  // Persist individual open purchase orders per product
  await api.entities.PurchaseOrder.deleteMany({});
  const prodByCod = {};
  products.forEach((p) => { prodByCod[String(p.produto_id)] = p; });
  const orderRows = [];
  rows.forEach((r) => {
    const cod = r["Produto"] != null ? String(r["Produto"]).trim() : "";
    const p = prodByCod[cod];
    if (!p) return;
    const oc = r["Núm.OC"] != null ? String(r["Núm.OC"]).trim() : "";
    const qtd = Number(String(r["Qtd. Aberto"] ?? "").replace(",", ".")) || 0;
    if (!oc) return;
    orderRows.push({
      product_id: p.id,
      produto_id: cod,
      num_oc: oc,
      descricao: (r["Descrição do produto"] || p.descricao || "").toString().trim(),
      qtd_aberto: qtd,
      data_entrega: (r["Dt.Entrega"] || "").toString().trim()
    });
  });
  if (orderRows.length) {
    const batches = [];
    for (let i = 0; i < orderRows.length; i += 500) batches.push(api.entities.PurchaseOrder.bulkCreate(orderRows.slice(i, i + 500)));
    await Promise.all(batches);
  }

  await api.entities.Product.bulkUpdate(
    products.map((p) => ({ id: p.id, compra: Math.round((compraByProduto[String(p.produto_id)] || 0) * 10) / 10 }))
  );

  const colorCompra = {};
  const familyCompra = {};
  const familyOcs = {};
  products.forEach((p) => {
    const compra = compraByProduto[String(p.produto_id)] || 0;
    colorCompra[p.color_id] = (colorCompra[p.color_id] || 0) + compra;
    familyCompra[p.family_id] = (familyCompra[p.family_id] || 0) + compra;
    const ocs = ocsByProduto[String(p.produto_id)];
    if (ocs) {
      familyOcs[p.family_id] = familyOcs[p.family_id] || new Set();
      ocs.forEach((oc) => familyOcs[p.family_id].add(oc));
    }
  });

  const colors = await api.entities.Color.list("-created_date", 1000);
  await api.entities.Color.bulkUpdate(
    colors.map((c) => ({ id: c.id, compra_aberto: Math.round((colorCompra[c.id] || 0) * 10) / 10 }))
  );
  const families = await api.entities.Family.list("-created_date", 1000);
  const famUpdates = families.map((f) => {
    const compras = Math.round((familyCompra[f.id] || 0) * 10) / 10;
    const ordens = familyOcs[f.id] ? familyOcs[f.id].size : 0;
    return { id: f.id, compras_aberto: compras, ordens_compra: ordens };
  });
  await api.entities.Family.bulkUpdate(famUpdates);
  return { rows: rows.length, products: products.length };
}

export function buildConsumoMap(rows, monthsWindow = 12, now = new Date()) {
  const cutoff = new Date(now);
  cutoff.setMonth(cutoff.getMonth() - monthsWindow);
  const consumoByProduto = {};
  rows.forEach((r) => {
    const tp = String(r["Tp.movto"] || "");
    if (!tp.toLowerCase().includes("saída")) return;
    const dt = r["Dt.movto"] ? new Date(r["Dt.movto"]) : null;
    if (!dt || dt < cutoff) return;
    const cod = r["Produto"] != null ? String(r["Produto"]).trim() : "";
    if (!cod) return;
    const qtd = Math.abs(Number(String(r["Qtd.movimentada"] ?? "").replace(",", ".")) || 0);
    consumoByProduto[cod] = (consumoByProduto[cod] || 0) + qtd;
  });
  const consumoMesByProduto = {};
  Object.keys(consumoByProduto).forEach((cod) => {
    consumoMesByProduto[cod] = Math.round((consumoByProduto[cod] / monthsWindow) * 10) / 10;
  });
  return { consumoMesByProduto };
}

export function computeCoverage(estoque, consumoMes, leadTimeDays = 90) {
  if (!consumoMes || consumoMes <= 0) {
    return { coberturaDias: null, cobertura: "Sem consumo", status: "Sem consumo", compraIdeal: "--" };
  }
  const consumoDia = consumoMes / 30;
  const coberturaDias = Math.round(estoque / consumoDia);
  let status = "Ok";
  if (coberturaDias <= 90) status = "Crítico";
  else if (coberturaDias <= 180) status = "Atenção";
  const cobertura = coberturaDias >= 365 ? Math.round(coberturaDias / 30) + " meses" : coberturaDias + " dias";
  const daysUntilOrder = coberturaDias - leadTimeDays;
  let compraIdeal;
  if (daysUntilOrder <= 0) {
    compraIdeal = "Comprar agora";
  } else {
    const d = new Date();
    d.setDate(d.getDate() + daysUntilOrder);
    compraIdeal = d.toLocaleDateString("pt-BR");
  }
  return { coberturaDias, cobertura, status, compraIdeal };
}

export function monthLabel(ym) {
  const [y, m] = ym.split("-");
  const names = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  return `${names[Number(m) - 1]}/${y.slice(2)}`;
}

export function buildConsumoMonthlyMap(rows, monthsWindow = 12, now = new Date()) {
  const cutoff = new Date(now);
  cutoff.setMonth(cutoff.getMonth() - monthsWindow);
  const monthlyByProduto = {};
  rows.forEach((r) => {
    const tp = String(r["Tp.movto"] || "");
    if (!tp.toLowerCase().includes("saída")) return;
    const dt = r["Dt.movto"] ? new Date(r["Dt.movto"]) : null;
    if (!dt || dt < cutoff) return;
    const cod = r["Produto"] != null ? String(r["Produto"]).trim() : "";
    if (!cod) return;
    const qtd = Math.abs(Number(String(r["Qtd.movimentada"] ?? "").replace(",", ".")) || 0);
    const ym = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    monthlyByProduto[cod] = monthlyByProduto[cod] || {};
    monthlyByProduto[cod][ym] = (monthlyByProduto[cod][ym] || 0) + qtd;
  });
  return monthlyByProduto;
}

export async function applyConsumo(rows, api, options = {}) {
  const months = options.months || 12;

  // Persist raw saída movements (full history) for on-dashboard re-analysis
  if (!options.skipPersist) {
    const movRows = [];
    rows.forEach((r) => {
      const tp = String(r["Tp.movto"] || "");
      if (!tp.toLowerCase().includes("saída")) return;
      const cod = r["Produto"] != null ? String(r["Produto"]).trim() : "";
      if (!cod) return;
      let d = r["Dt.movto"];
      if (d instanceof Date) d = d.toISOString().slice(0, 10);
      else if (d) { const dd = new Date(d); if (!isNaN(dd)) d = dd.toISOString().slice(0, 10); else return; }
      else return;
      const qtd = Math.abs(Number(String(r["Qtd.movimentada"] ?? "").replace(",", ".")) || 0);
      movRows.push({ produto_id: cod, data_movto: d, qtd });
    });
    if (movRows.length) {
      await api.entities.ConsumoMovimento.deleteMany({});
      const batches = [];
      for (let i = 0; i < movRows.length; i += 500) batches.push(api.entities.ConsumoMovimento.bulkCreate(movRows.slice(i, i + 500)));
      await Promise.all(batches);
    }
  }

  const { consumoMesByProduto } = buildConsumoMap(rows, months);
  const products = await api.entities.Product.list("-created_date", 1000);
  const prodCov = {};
  products.forEach((p) => {
    const consumo = consumoMesByProduto[String(p.produto_id)] || 0;
    prodCov[p.id] = { consumo, cov: computeCoverage(p.estoque || 0, consumo, 90) };
  });
  await api.entities.Product.bulkUpdate(
    products.map((p) => {
      const pc = prodCov[p.id];
      return { id: p.id, consumo_mes: pc.consumo, cobertura: pc.cov.cobertura, compra_ideal: pc.cov.compraIdeal, status: pc.cov.status };
    })
  );

  const monthlyByProduto = buildConsumoMonthlyMap(rows, months);
  const colorConsumo = {};
  const colorCriticos = {};
  const familyCriticos = {};
  const colorMonthly = {};
  products.forEach((p) => {
    const pc = prodCov[p.id];
    colorConsumo[p.color_id] = (colorConsumo[p.color_id] || 0) + pc.consumo;
    if (pc.cov.status === "Crítico") {
      colorCriticos[p.color_id] = (colorCriticos[p.color_id] || 0) + 1;
      familyCriticos[p.family_id] = (familyCriticos[p.family_id] || 0) + 1;
    }
    const mp = monthlyByProduto[String(p.produto_id)] || {};
    Object.entries(mp).forEach(([ym, qtd]) => {
      colorMonthly[p.color_id] = colorMonthly[p.color_id] || {};
      colorMonthly[p.color_id][ym] = (colorMonthly[p.color_id][ym] || 0) + qtd;
    });
  });

  const colors = await api.entities.Color.list("-created_date", 1000);
  const colorUpdates = colors.map((c) => {
    const consumo = colorConsumo[c.id] || 0;
    const coverage = consumo > 0 ? Math.round((((c.stock || 0) + (c.compra_aberto || 0)) / consumo) * 30) : 0;
    const mp = colorMonthly[c.id] || {};
    let peakYm = "";
    let peakQ = -1;
    Object.entries(mp).forEach(([ym, qtd]) => { if (qtd > peakQ) { peakQ = qtd; peakYm = ym; } });
    return { id: c.id, consumo_mes: Math.round(consumo * 10) / 10, coverage_days: coverage, criticos: colorCriticos[c.id] || 0, peak_mes: peakYm ? monthLabel(peakYm) : "" };
  });
  await api.entities.Color.bulkUpdate(colorUpdates);

  const families = await api.entities.Family.list("-created_date", 1000);
  await api.entities.Family.bulkUpdate(families.map((f) => ({ id: f.id, criticos: familyCriticos[f.id] || 0 })));
  return { rows: rows.length, products: products.length };
}

export async function reapplyConsumoFromMovements(api, months = 12) {
  const movs = await api.entities.ConsumoMovimento.list("-data_movto", 5000);
  if (!movs.length) return { rows: 0, products: 0, noData: true };
  const rows = movs.map((m) => ({
    Produto: m.produto_id,
    "Tp.movto": "Saída",
    "Dt.movto": m.data_movto,
    "Qtd.movimentada": m.qtd,
  }));
  const res = await applyConsumo(rows, api, { months, skipPersist: true });
  return { ...res, noData: false };
}

export const QUIMICOS_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    properties: {
      "Produto": { type: "string" },
      "Desc.completa": { type: "string" },
      "Qtd.física": { type: "number" },
      "Coleção": { type: "string" }
    },
    additionalProperties: true
  }
};

function quimicoFamilyFromColecao(colecao) {
  const c = (colecao || "").toString().trim().toUpperCase();
  if (c.includes("PIGM")) return "Pigmentos";
  if (c.includes("RESINA")) return "Resinas";
  if (c.includes("SOLVENTE")) return "Solventes";
  return "Outros";
}

export function buildQuimicosModel(rows) {
  const famMap = {};
  const products = [];
  rows.forEach((r) => {
    const colecao = (r["Coleção"] || "").toString().trim();
    const family = quimicoFamilyFromColecao(colecao);
    const desc = (r["Desc.completa"] || "").toString().trim();
    const item = r["Produto"] != null ? String(r["Produto"]).trim() : "";
    const estoque = Number(String(r["Qtd.física"] ?? "").replace(",", ".")) || 0;
    if (!famMap[family]) famMap[family] = { name: family, stock: 0, estoque_eadi: 0, products_count: 0 };
    famMap[family].stock += estoque;
    famMap[family].products_count += 1;
    products.push({ family_name: family, item_id: item, descricao: desc, colecao, estoque, estoque_eadi: 0 });
  });
  Object.values(famMap).forEach((f) => {
    f.stock = Math.round(f.stock * 10) / 10;
  });
  return { families: Object.values(famMap), products };
}

export async function persistQuimicosModel(model, api) {
  const existing = await api.entities.QuimicoProduct.list("-created_date", 5000);
  const eadiByItem = {};
  const compraByItem = {};
  existing.forEach((p) => {
    eadiByItem[String(p.item_id)] = p.estoque_eadi || 0;
    compraByItem[String(p.item_id)] = p.compra || 0;
  });

  await api.entities.QuimicoProduct.deleteMany({});
  await api.entities.QuimicoFamily.deleteMany({});
  const fams = await api.entities.QuimicoFamily.bulkCreate(model.families);
  const famId = {};
  fams.forEach((f) => (famId[f.name] = f.id));
  const prods = await api.entities.QuimicoProduct.bulkCreate(
    model.products
      .map((p) => ({
        ...p,
        estoque_eadi: eadiByItem[p.item_id] || 0,
        compra: compraByItem[p.item_id] || 0,
        family_id: famId[p.family_name],
      }))
      .filter((p) => p.family_id)
  );

  const newProdByItem = {};
  prods.forEach((p) => (newProdByItem[String(p.item_id)] = p.id));
  const orders = await api.entities.QuimicoPurchaseOrder.list("-created_date", 5000);
  if (orders.length) {
    const relink = orders
      .map((o) => ({ id: o.id, product_id: newProdByItem[String(o.produto_id)] || o.product_id }))
      .filter((o) => o.product_id);
    if (relink.length) {
      for (let i = 0; i < relink.length; i += 500) {
        await api.entities.QuimicoPurchaseOrder.bulkUpdate(relink.slice(i, i + 500));
      }
    }
  }
  return { families: fams.length, products: prods.length };
}

export const QUIMICOS_COMPRAS_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    properties: {
      "Núm.OC": { type: "string" },
      "Produto": { type: "string" },
      "Descrição do produto": { type: "string" },
      "Qtd. Aberto": { type: "number" },
      "Dt.Entrega": { type: "string" }
    },
    additionalProperties: true
  }
};

function inferQuimicoFamily(desc) {
  const d = (desc || "").toUpperCase();
  if (d.includes("PIGMENT")) return "Pigmentos";
  if (d.includes("RESINA")) return "Resinas";
  if (d.includes("SOLVENTE")) return "Solventes";
  return "Outros";
}

export async function applyQuimicosCompras(rows, api) {
  const products = await api.entities.QuimicoProduct.list("-created_date", 1000);
  const families = await api.entities.QuimicoFamily.list("-created_date", 1000);
  const famId = {};
  families.forEach((f) => (famId[f.name] = f.id));
  const prodByItem = {};
  products.forEach((p) => (prodByItem[String(p.item_id)] = p));

  const compraByProduto = {};
  rows.forEach((r) => {
    const cod = r["Produto"] != null ? String(r["Produto"]).trim() : "";
    const qtd = Number(String(r["Qtd. Aberto"] ?? "").replace(",", ".")) || 0;
    if (!cod) return;
    compraByProduto[cod] = (compraByProduto[cod] || 0) + qtd;
  });

  const newProducts = [];
  Object.keys(compraByProduto).forEach((cod) => {
    if (!prodByItem[cod]) {
      const row = rows.find((r) => String(r["Produto"]).trim() === cod);
      const desc = (row && row["Descrição do produto"] ? String(row["Descrição do produto"]) : cod).trim();
      newProducts.push({ family_name: inferQuimicoFamily(desc), item_id: cod, descricao: desc, estoque: 0, estoque_eadi: 0 });
    }
  });

  let createdStubs = [];
  if (newProducts.length) {
    const newFamNames = [...new Set(newProducts.map((p) => p.family_name))];
    const famsToCreate = newFamNames.filter((n) => !famId[n]).map((n) => ({ name: n, stock: 0, estoque_eadi: 0, products_count: 0, compras_aberto: 0 }));
    if (famsToCreate.length) {
      const created = await api.entities.QuimicoFamily.bulkCreate(famsToCreate);
      created.forEach((f) => (famId[f.name] = f.id));
    }
    createdStubs = await api.entities.QuimicoProduct.bulkCreate(
      newProducts.map((p) => ({ ...p, family_id: famId[p.family_name] })).filter((p) => p.family_id)
    );
    createdStubs.forEach((p) => (prodByItem[String(p.item_id)] = p));
  }

  await api.entities.QuimicoPurchaseOrder.deleteMany({});
  const orderRows = [];
  rows.forEach((r) => {
    const cod = r["Produto"] != null ? String(r["Produto"]).trim() : "";
    const p = prodByItem[cod];
    if (!p) return;
    const oc = r["Núm.OC"] != null ? String(r["Núm.OC"]).trim() : "";
    const qtd = Number(String(r["Qtd. Aberto"] ?? "").replace(",", ".")) || 0;
    if (!oc) return;
    orderRows.push({
      product_id: p.id,
      produto_id: cod,
      num_oc: oc,
      descricao: (r["Descrição do produto"] || p.descricao || "").toString().trim(),
      qtd_aberto: qtd,
      data_entrega: (r["Dt.Entrega"] || "").toString().trim()
    });
  });
  if (orderRows.length) {
    const batches = [];
    for (let i = 0; i < orderRows.length; i += 500) batches.push(api.entities.QuimicoPurchaseOrder.bulkCreate(orderRows.slice(i, i + 500)));
    await Promise.all(batches);
  }

  const allProducts = [...products, ...createdStubs];
  await api.entities.QuimicoProduct.bulkUpdate(
    allProducts.map((p) => ({ id: p.id, compra: Math.round((compraByProduto[String(p.item_id)] || 0) * 10) / 10 }))
  );

  const finalProducts = await api.entities.QuimicoProduct.list("-created_date", 1000);
  const allFamilies = await api.entities.QuimicoFamily.list("-created_date", 1000);
  const famStats = {};
  finalProducts.forEach((p) => {
    famStats[p.family_id] = famStats[p.family_id] || { count: 0, compra: 0 };
    famStats[p.family_id].count += 1;
    famStats[p.family_id].compra += compraByProduto[String(p.item_id)] || 0;
  });
  await api.entities.QuimicoFamily.bulkUpdate(
    allFamilies.map((f) => ({
      id: f.id,
      products_count: famStats[f.id] ? famStats[f.id].count : f.products_count,
      compras_aberto: Math.round((famStats[f.id] ? famStats[f.id].compra : 0) * 10) / 10
    }))
  );

  return { rows: rows.length, orders: orderRows.length, stubs: createdStubs.length };
}

export const TRANSFER_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    properties: {
      "Item": { type: "string" },
      "Descrição do Produto": { type: "string" },
      "Familia": { type: "string" },
      "Estoque": { type: "number" }
    },
    additionalProperties: true
  }
};

export function buildTransferModel(rows) {
  const famMap = {};
  const products = [];
  rows.forEach((r) => {
    const family = (r["Familia"] || "SEM FAMILIA").toString().trim();
    const desc = (r["Descrição do Produto"] || "").toString().trim();
    const item = r["Item"] != null ? String(r["Item"]).trim() : "";
    const estoque = Number(String(r["Estoque"] ?? "").replace(",", ".")) || 0;
    if (!famMap[family]) famMap[family] = { name: family, stock: 0, products_count: 0 };
    famMap[family].stock += estoque;
    famMap[family].products_count += 1;
    products.push({ family_name: family, item_id: item, descricao: desc, estoque });
  });
  Object.values(famMap).forEach((f) => (f.stock = Math.round(f.stock * 10) / 10));
  return { families: Object.values(famMap), products };
}

export async function persistTransferModel(model, api) {
  await api.entities.TransferProduct.deleteMany({});
  await api.entities.TransferFamily.deleteMany({});
  const fams = await api.entities.TransferFamily.bulkCreate(model.families);
  const famId = {};
  fams.forEach((f) => (famId[f.name] = f.id));
  const prods = await api.entities.TransferProduct.bulkCreate(
    model.products.map((p) => ({ ...p, family_id: famId[p.family_name] })).filter((p) => p.family_id)
  );
  return { families: fams.length, products: prods.length };
}

export async function applyTransferCompras(rows, api) {
  const products = await api.entities.TransferProduct.list("-created_date", 5000);
  const families = await api.entities.TransferFamily.list("-created_date", 500);
  const prodByItem = {};
  products.forEach((p) => (prodByItem[String(p.item_id)] = p));

  const compraByProduto = {};
  const ocsByProduto = {};
  rows.forEach((r) => {
    const cod = r["Produto"] != null ? String(r["Produto"]).trim() : "";
    const qtd = Number(String(r["Qtd. Aberto"] ?? "").replace(",", ".")) || 0;
    if (!cod) return;
    compraByProduto[cod] = (compraByProduto[cod] || 0) + qtd;
    const oc = r["Núm.OC"] != null ? String(r["Núm.OC"]).trim() : "";
    if (oc) (ocsByProduto[cod] = ocsByProduto[cod] || new Set()).add(oc);
  });

  await api.entities.TransferPurchaseOrder.deleteMany({});
  const orderRows = [];
  rows.forEach((r) => {
    const cod = r["Produto"] != null ? String(r["Produto"]).trim() : "";
    const p = prodByItem[cod];
    if (!p) return;
    const oc = r["Núm.OC"] != null ? String(r["Núm.OC"]).trim() : "";
    const qtd = Number(String(r["Qtd. Aberto"] ?? "").replace(",", ".")) || 0;
    if (!oc) return;
    orderRows.push({
      product_id: p.id,
      item_id: cod,
      num_oc: oc,
      descricao: (r["Descrição do produto"] || p.descricao || "").toString().trim(),
      qtd_aberto: qtd,
      data_entrega: (r["Dt.Entrega"] || "").toString().trim()
    });
  });
  if (orderRows.length) {
    const batches = [];
    for (let i = 0; i < orderRows.length; i += 500) batches.push(api.entities.TransferPurchaseOrder.bulkCreate(orderRows.slice(i, i + 500)));
    await Promise.all(batches);
  }

  await api.entities.TransferProduct.bulkUpdate(
    products.map((p) => ({ id: p.id, compra: Math.round((compraByProduto[String(p.item_id)] || 0) * 10) / 10 }))
  );

  const familyCompra = {};
  const familyOcs = {};
  products.forEach((p) => {
    const compra = compraByProduto[String(p.item_id)] || 0;
    familyCompra[p.family_id] = (familyCompra[p.family_id] || 0) + compra;
    const ocs = ocsByProduto[String(p.item_id)];
    if (ocs) {
      familyOcs[p.family_id] = familyOcs[p.family_id] || new Set();
      ocs.forEach((oc) => familyOcs[p.family_id].add(oc));
    }
  });
  await api.entities.TransferFamily.bulkUpdate(
    families.map((f) => ({
      id: f.id,
      compras_aberto: Math.round((familyCompra[f.id] || 0) * 10) / 10,
      ordens_compra: familyOcs[f.id] ? familyOcs[f.id].size : 0
    }))
  );
  const matched = products.filter((p) => compraByProduto[String(p.item_id)] != null).length;
  return { rows: rows.length, orders: orderRows.length, products: products.length, matched };
}

export async function applyTransferConsumo(rows, api, options = {}) {
  const months = options.months || 12;
  const { consumoMesByProduto } = buildConsumoMap(rows, months);
  const products = await api.entities.TransferProduct.list("-created_date", 5000);
  const prodCov = {};
  products.forEach((p) => {
    const consumo = consumoMesByProduto[String(p.item_id)] || 0;
    prodCov[p.id] = { consumo, cov: computeCoverage(p.estoque || 0, consumo, 90) };
  });
  await api.entities.TransferProduct.bulkUpdate(
    products.map((p) => {
      const pc = prodCov[p.id];
      return { id: p.id, consumo_mes: pc.consumo, cobertura: pc.cov.cobertura, compra_ideal: pc.cov.compraIdeal, status: pc.cov.status };
    })
  );

  const familyConsumo = {};
  const familyCriticos = {};
  products.forEach((p) => {
    const pc = prodCov[p.id];
    familyConsumo[p.family_id] = (familyConsumo[p.family_id] || 0) + pc.consumo;
    if (pc.cov.status === "Crítico") familyCriticos[p.family_id] = (familyCriticos[p.family_id] || 0) + 1;
  });
  const families = await api.entities.TransferFamily.list("-created_date", 500);
  await api.entities.TransferFamily.bulkUpdate(
    families.map((f) => ({ id: f.id, consumo_mes: Math.round((familyConsumo[f.id] || 0) * 10) / 10, criticos: familyCriticos[f.id] || 0 }))
  );

  const matched = products.filter((p) => consumoMesByProduto[String(p.item_id)] != null).length;
  return { rows: rows.length, products: products.length, matched };
}