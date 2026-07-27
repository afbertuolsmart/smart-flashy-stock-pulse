import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { reapplyConsumoFromMovements } from "@/lib/estoqueImport";
import DashboardHeader from "@/components/estoque/DashboardHeader";
import KpiCards from "@/components/estoque/KpiCards";
import BasesCard from "@/components/estoque/BasesCard";
import ColorCard from "@/components/estoque/ColorCard";
import ColorAnalysis from "@/components/estoque/ColorAnalysis";
import UploadArea from "@/components/estoque/UploadArea";
import QuimicosCard from "@/components/estoque/QuimicosCard";
import QuimicosUploadDialog from "@/components/estoque/QuimicosUploadDialog";

function enrichFamily(f, eadi, paraguai, consumo) {
  const estoqueTotal = (f.stock || 0) + eadi + paraguai;
  const estoqueGeral = estoqueTotal + (f.compras_aberto || 0);
  const coberturaMeses = consumo > 0 ? Math.round(estoqueGeral / consumo) : null;
  const status = f.criticos > 0 ? "Crítico" : consumo > 0 ? (coberturaMeses <= 3 ? "Atenção" : "Ok") : "Sem consumo";
  const estoqueMin = consumo > 0 ? Math.round(consumo * 3 * 10) / 10 : 0;
  const comprar = consumo > 0 ? Math.max(0, Math.round((estoqueMin - estoqueGeral) * 10) / 10) : 0;
  return {
    ...f,
    estoque_eadi: eadi,
    estoque_paraguai: paraguai,
    consumo_mes: consumo,
    estoque_total: estoqueTotal,
    estoque_geral: estoqueGeral,
    coberturaMeses,
    status,
    estoqueMin,
    comprar,
  };
}

export default function Dashboard() {
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [filesLoaded, setFilesLoaded] = useState(0);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState([]);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [expandedFamilies, setExpandedFamilies] = useState([]);
  const [colorsByFamily, setColorsByFamily] = useState({});
  const [loadingFamilies, setLoadingFamilies] = useState([]);
  const [activeColorByFamily, setActiveColorByFamily] = useState({});
  const [productsByColor, setProductsByColor] = useState({});
  const [loadingActiveColor, setLoadingActiveColor] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [loadingColorSelect, setLoadingColorSelect] = useState([]);
  const [movements, setMovements] = useState([]);
  const [quimicosFamilies, setQuimicosFamilies] = useState([]);
  const [loadingQuimicos, setLoadingQuimicos] = useState(false);
  const [quimicosUploadOpen, setQuimicosUploadOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    setRefreshing(true);
    const [rawFams, products, movs, quimicosFams] = await Promise.all([
      base44.entities.Family.list(),
      base44.entities.Product.list("-created_date", 5000),
      base44.entities.ConsumoMovimento.list("-data_movto", 5000),
      base44.entities.QuimicoFamily.list("-created_date", 500),
    ]);
    const data = rawFams.filter((f) => f.name !== "NAPA PELICA");
    setMovements(movs);

    const eadiByFam = {};
    const paraguaiByFam = {};
    const consumoByFam = {};
    products.forEach((p) => {
      eadiByFam[p.family_id] = (eadiByFam[p.family_id] || 0) + (p.estoque_eadi || 0);
      paraguaiByFam[p.family_id] = (paraguaiByFam[p.family_id] || 0) + (p.estoque_paraguai || 0);
      consumoByFam[p.family_id] = (consumoByFam[p.family_id] || 0) + (p.consumo_mes || 0);
    });
    const enriched = data.map((f) =>
      enrichFamily(
        f,
        Math.round((eadiByFam[f.id] || 0) * 10) / 10,
        Math.round((paraguaiByFam[f.id] || 0) * 10) / 10,
        Math.round((consumoByFam[f.id] || 0) * 10) / 10
      )
    );
    setFamilies(enriched);
    setLastUpdate(new Date());

    const files = [
      data.length > 0,
      products.some((p) => (p.estoque_eadi || 0) > 0),
      products.some((p) => (p.estoque_paraguai || 0) > 0),
      products.some((p) => (p.consumo_mes || 0) > 0),
      data.some((f) => (f.compras_aberto || 0) > 0),
    ];
    setFilesLoaded(files.filter(Boolean).length);

    setExpandedFamilies([]);
    setColorsByFamily({});
    setActiveColorByFamily({});
    setProductsByColor({});
    setSelectedColors([]);
    setQuimicosFamilies(quimicosFams);
    setLoading(false);
    setRefreshing(false);
  };
  useEffect(() => { load(); }, []);

  const handleApplyConsumo = async (months) => {
    await reapplyConsumoFromMovements(base44, months);
    await load();
  };

  const filtered = families.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));
  const kpiBase = selected.length > 0 ? families.filter((f) => selected.includes(f.id)) : families;
  const kpi = {
    families: kpiBase.length,
    products: kpiBase.reduce((s, f) => s + (f.products_count || 0), 0),
    estoqueGeral: kpiBase.reduce((s, f) => s + (f.estoque_geral || 0), 0),
    estoqueFisico: kpiBase.reduce((s, f) => s + (f.estoque_total || 0), 0),
    compras: kpiBase.reduce((s, f) => s + (f.compras_aberto || 0), 0),
    ordens: kpiBase.reduce((s, f) => s + (f.ordens_compra || 0), 0),
    criticos: kpiBase.reduce((s, f) => s + (f.criticos || 0), 0),
    consumo12m: kpiBase.reduce((s, f) => s + (f.consumo_mes || 0) * 12, 0),
  };

  const toggle = (id) => setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const selectAll = () => setSelected(filtered.map((f) => f.id));
  const clearAll = () => setSelected([]);

  const handleFamilyOpen = async (fam) => {
    if (expandedFamilies.includes(fam.id)) {
      const famColorIds = (colorsByFamily[fam.id] || []).map((c) => c.id);
      setExpandedFamilies((prev) => prev.filter((x) => x !== fam.id));
      setColorsByFamily((prev) => { const n = { ...prev }; delete n[fam.id]; return n; });
      setActiveColorByFamily((prev) => { const n = { ...prev }; delete n[fam.id]; return n; });
      setProductsByColor((prev) => { const n = { ...prev }; famColorIds.forEach((id) => delete n[id]); return n; });
      return;
    }
    setExpandedFamilies((prev) => [...prev, fam.id]);
    setLoadingFamilies((prev) => [...prev, fam.id]);
    const [cs, prods] = await Promise.all([
      base44.entities.Color.filter({ family_id: fam.id }),
      base44.entities.Product.filter({ family_id: fam.id }),
    ]);
    const eadiByColor = {};
    const paraguaiByColor = {};
    prods.forEach((p) => {
      eadiByColor[p.color_id] = (eadiByColor[p.color_id] || 0) + (p.estoque_eadi || 0);
      paraguaiByColor[p.color_id] = (paraguaiByColor[p.color_id] || 0) + (p.estoque_paraguai || 0);
    });
    const enriched = cs.map((c) => ({
      ...c,
      estoque_eadi: Math.round((eadiByColor[c.id] || 0) * 10) / 10,
      estoque_paraguai: Math.round((paraguaiByColor[c.id] || 0) * 10) / 10,
    }));
    setColorsByFamily((prev) => ({ ...prev, [fam.id]: enriched }));
    setLoadingFamilies((prev) => prev.filter((x) => x !== fam.id));
  };

  const handleColorOpen = async (c) => {
    const famId = c.family_id;
    if (activeColorByFamily[famId] === c.id) {
      setActiveColorByFamily((prev) => { const n = { ...prev }; delete n[famId]; return n; });
      return;
    }
    setActiveColorByFamily((prev) => ({ ...prev, [famId]: c.id }));
    if (!productsByColor[c.id]) {
      setLoadingActiveColor((prev) => [...prev, c.id]);
      const ps = await base44.entities.Product.filter({ color_id: c.id });
      setProductsByColor((prev) => ({ ...prev, [c.id]: ps }));
      setLoadingActiveColor((prev) => prev.filter((x) => x !== c.id));
    }
  };

  const ensureColorProducts = async (colorId) => {
    if (productsByColor[colorId]) return;
    setLoadingColorSelect((prev) => [...prev, colorId]);
    const ps = await base44.entities.Product.filter({ color_id: colorId });
    setProductsByColor((prev) => ({ ...prev, [colorId]: ps }));
    setLoadingColorSelect((prev) => prev.filter((x) => x !== colorId));
  };

  const toggleColorSelect = (colorId) => {
    setSelectedColors((prev) =>
      prev.includes(colorId) ? prev.filter((x) => x !== colorId) : [...prev, colorId]
    );
    if (!selectedColors.includes(colorId)) ensureColorProducts(colorId);
  };

  const findColorObj = (cid) => {
    for (const cols of Object.values(colorsByFamily)) {
      const found = cols.find((co) => co.id === cid);
      if (found) return found;
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader lastUpdate={lastUpdate} filesLoaded={filesLoaded} onRefresh={load} refreshing={refreshing} />
      <main className="max-w-7xl mx-auto px-6 py-6">
        <KpiCards data={kpi} />
        <div className="mt-6">
          <BasesCard
            families={families}
            filtered={filtered}
            loading={loading}
            search={search}
            onSearchChange={setSearch}
            selected={selected}
            expandedFamilies={expandedFamilies}
            selectAll={selectAll}
            clearAll={clearAll}
            onToggleFamily={toggle}
            onOpenFamily={handleFamilyOpen}
            onRefresh={load}
            onApplyConsumo={handleApplyConsumo}
          />
        </div>
        {expandedFamilies.length > 0 && (
          <div className="mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
              <div className="lg:col-span-2">
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {expandedFamilies.map((famId) => {
                    const fam = families.find((f) => f.id === famId);
                    const cols = colorsByFamily[famId] || [];
                    const isLoading = loadingFamilies.includes(famId);
                    const activeColorId = activeColorByFamily[famId];
                    return (
                      <div key={famId} className="min-w-[200px] flex-1 space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-slate-900 font-semibold text-sm whitespace-nowrap">
                            {fam?.name || ""} <span className="text-slate-400 font-normal text-xs">({cols.length})</span>
                          </h3>
                          <button onClick={() => handleFamilyOpen(fam)} className="text-xs text-slate-500 hover:text-slate-900 whitespace-nowrap">Recolher</button>
                        </div>
                        {isLoading ? (
                          <div className="text-slate-400 text-center py-10">Carregando cores...</div>
                        ) : cols.length === 0 ? (
                          <div className="text-slate-400 text-center py-10">Nenhuma cor encontrada.</div>
                        ) : (
                          cols.map((c) => (
                            <ColorCard
                              key={c.id}
                              color={c}
                              active={activeColorId === c.id}
                              selected={selectedColors.includes(c.id)}
                              onOpen={() => handleColorOpen(c)}
                              onToggleSelect={() => toggleColorSelect(c.id)}
                            />
                          ))
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="lg:col-span-3">
                {(() => {
                  const selColorObjs = selectedColors.map(findColorObj).filter(Boolean);
                  if (selColorObjs.length >= 2) {
                    const allProducts = selColorObjs.flatMap((c) => productsByColor[c.id] || []);
                    const isLoading = loadingColorSelect.some((id) => selectedColors.includes(id));
                    const famNames = [...new Set(selColorObjs.map((c) => c.family_id))]
                      .map((fid) => families.find((f) => f.id === fid)?.name)
                      .filter(Boolean)
                      .join(", ");
                    return (
                      <ColorAnalysis
                        colors={selColorObjs}
                        familyName={famNames}
                        products={allProducts}
                        movements={movements}
                        loading={isLoading}
                        onBack={() => setSelectedColors([])}
                      />
                    );
                  }
                  const analysisFamId = [...expandedFamilies].reverse().find((fid) => activeColorByFamily[fid]) || expandedFamilies[expandedFamilies.length - 1];
                  const fam = families.find((f) => f.id === analysisFamId);
                  const cols = colorsByFamily[analysisFamId] || [];
                  const activeColorId = activeColorByFamily[analysisFamId];
                  const activeColor = activeColorId ? cols.find((c) => c.id === activeColorId) : null;
                  const activeLoading = loadingActiveColor.includes(activeColorId);
                  if (selColorObjs.length === 1) {
                    const c = selColorObjs[0];
                    return (
                      <ColorAnalysis
                        colors={[c]}
                        familyName={families.find((f) => f.id === c.family_id)?.name}
                        products={productsByColor[c.id] || []}
                        movements={movements}
                        loading={loadingColorSelect.includes(c.id)}
                        onBack={() => setSelectedColors([])}
                      />
                    );
                  }
                  if (activeColor) {
                    return (
                      <ColorAnalysis
                        colors={[activeColor]}
                        familyName={fam?.name}
                        products={productsByColor[activeColor.id] || []}
                        movements={movements}
                        loading={activeLoading}
                        onBack={() => handleColorOpen(activeColor)}
                      />
                    );
                  }
                  return (
                    <div className="bg-white rounded-2xl border border-dashed border-slate-200 h-full min-h-[240px] flex items-center justify-center text-slate-400 text-sm">
                      Selecione uma cor para ver a análise
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
        <div className="mt-6">
          <QuimicosCard
            families={quimicosFamilies}
            loading={loadingQuimicos}
            onUpload={() => setQuimicosUploadOpen(true)}
            onRefresh={load}
          />
        </div>

      </main>
      <UploadArea open={uploadOpen} onOpenChange={setUploadOpen} onDone={load} />
      <QuimicosUploadDialog open={quimicosUploadOpen} onOpenChange={setQuimicosUploadOpen} onDone={load} />
    </div>
  );
}