import React, { useState } from "react";
import { FlaskConical, ChevronDown, Search, Upload } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { base44 } from "@/api/base44Client";
import QuimicoFamilyCard from "@/components/estoque/QuimicoFamilyCard";
import QuimicoItemCard from "@/components/estoque/QuimicoItemCard";
import QuimicosComprasDialog from "@/components/estoque/QuimicosComprasDialog";

export default function QuimicosCard({ families, loading, onUpload, onRefresh }) {
  const [open, setOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [openFamilyId, setOpenFamilyId] = useState(null);
  const [itemsByFamily, setItemsByFamily] = useState({});
  const [loadingItems, setLoadingItems] = useState(false);
  const [comprasOpen, setComprasOpen] = useState(false);

  const filtered = families.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));

  const totals = families.reduce(
    (acc, f) => {
      acc.stock += f.stock || 0;
      acc.eadi += f.estoque_eadi || 0;
      acc.products += f.products_count || 0;
      acc.compra += f.compras_aberto || 0;
      return acc;
    },
    { stock: 0, eadi: 0, products: 0, compra: 0 }
  );

  const handleOpen = async (fam) => {
    if (openFamilyId === fam.id) {
      setOpenFamilyId(null);
      return;
    }
    setOpenFamilyId(fam.id);
    if (!itemsByFamily[fam.id]) {
      setLoadingItems(true);
      try {
        const items = await base44.entities.QuimicoProduct.filter({ family_id: fam.id });
        setItemsByFamily((prev) => ({ ...prev, [fam.id]: items }));
      } finally {
        setLoadingItems(false);
      }
    }
  };

  const openFamily = families.find((f) => f.id === openFamilyId);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between p-5 border-b border-slate-200 hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center">
            <FlaskConical className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-left">
            <h2 className="text-slate-900 font-bold text-lg">Químicos</h2>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-400 mt-0.5">
              <span>{families.length} famílias</span>
              <span>· {formatNumber(totals.products)} itens</span>
              <span>· {formatNumber(totals.stock)} estoque smart</span>
              <span className="text-teal-600">· {formatNumber(totals.eadi)} eadi</span>
              <span className="text-orange-500">· {formatNumber(totals.compra)} compra aberto</span>
            </div>
          </div>
        </div>
        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${open ? "" : "-rotate-90"}`} />
      </button>

      <div className={`px-5 py-4 ${open ? "" : "hidden"}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="relative w-64 max-w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar família..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-purple-400"
            />
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setComprasOpen(true)} className="flex items-center gap-1.5 bg-orange-500 hover:opacity-90 text-white text-sm px-3 py-1.5 rounded-lg">
              <Upload className="w-4 h-4" /> Compras
            </button>
            <button onClick={onUpload} className="flex items-center gap-1.5 bg-purple-600 hover:opacity-90 text-white text-sm px-3 py-1.5 rounded-lg">
              <Upload className="w-4 h-4" /> Atualizar dados
            </button>
          </div>
        </div>
        {loading ? (
          <div className="text-slate-400 text-center py-20">Carregando...</div>
        ) : filtered.length === 0 ? (
          <div className="text-slate-400 text-center py-20">Nenhuma família encontrada. Use "Atualizar dados" para enviar o arquivo de químicos.</div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((f) => (
                <QuimicoFamilyCard key={f.id} family={f} selected={openFamilyId === f.id} onOpen={() => handleOpen(f)} />
              ))}
            </div>
            {openFamilyId && (
              <div className="mt-5">
                {loadingItems && !itemsByFamily[openFamilyId] ? (
                  <div className="text-slate-400 text-center py-10">Carregando itens...</div>
                ) : (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full">{openFamily?.name}</span>
                      <span className="text-slate-400 text-xs">{(itemsByFamily[openFamilyId] || []).length} itens</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {(itemsByFamily[openFamilyId] || []).map((it) => (
                        <QuimicoItemCard key={it.id} item={it} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
      <QuimicosComprasDialog open={comprasOpen} onOpenChange={setComprasOpen} onDone={onRefresh} />
    </div>
  );
}