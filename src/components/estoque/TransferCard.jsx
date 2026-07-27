import React, { useState } from "react";
import { Film, ChevronDown, Search, Package, TrendingDown, ShoppingCart } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { formatNumber } from "@/lib/format";
import TransferFamilyCard from "@/components/estoque/TransferFamilyCard";
import TransferItemTable from "@/components/estoque/TransferItemTable";
import TransferUploadDialog from "@/components/estoque/TransferUploadDialog";
import TransferConsumoDialog from "@/components/estoque/TransferConsumoDialog";
import TransferComprasDialog from "@/components/estoque/TransferComprasDialog";

export default function TransferCard({ families, loading, onRefresh }) {
  const [expanded, setExpanded] = useState(true);
  const [search, setSearch] = useState("");
  const [openFamilyId, setOpenFamilyId] = useState(null);
  const [itemsByFamily, setItemsByFamily] = useState({});
  const [loadingFamily, setLoadingFamily] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [consumoOpen, setConsumoOpen] = useState(false);
  const [comprasOpen, setComprasOpen] = useState(false);

  const openFamily = families.find((f) => f.id === openFamilyId);
  const filtered = families.filter((f) => (f.name || "").toLowerCase().includes(search.toLowerCase()));

  const totals = families.reduce(
    (acc, f) => {
      acc.stock += f.stock || 0;
      acc.products += f.products_count || 0;
      return acc;
    },
    { stock: 0, products: 0 }
  );

  const handleOpen = async (fam) => {
    if (openFamilyId === fam.id) {
      setOpenFamilyId(null);
      return;
    }
    setOpenFamilyId(fam.id);
    if (!itemsByFamily[fam.id]) {
      setLoadingFamily(fam.id);
      try {
        const items = await base44.entities.TransferProduct.filter({ family_id: fam.id });
        setItemsByFamily((prev) => ({ ...prev, [fam.id]: items }));
      } finally {
        setLoadingFamily(null);
      }
    }
  };

  const handleRefresh = () => {
    setItemsByFamily({});
    setOpenFamilyId(null);
    onRefresh && onRefresh();
  };

  return (
    <div className="bg-estoque-card rounded-2xl border border-white/5">
      <div
        onClick={() => setExpanded((v) => !v)}
        className="sticky top-[72px] z-10 flex items-center gap-4 p-5 cursor-pointer hover:bg-white/5 transition-colors bg-estoque-card border-b border-white/5"
      >
        <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
          <Film className="w-5 h-5 text-purple-400" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-white font-bold text-xl tracking-wide">TRANSFER</h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-estoque-muted mt-0.5">
            <span>{families.length} famílias</span>
            <span>· {formatNumber(totals.products)} itens</span>
            <span>· {formatNumber(totals.stock)} estoque</span>
          </div>
        </div>
        <ChevronDown className={`w-6 h-6 text-estoque-muted transition-transform ${expanded ? "rotate-180" : ""}`} />
      </div>

      {expanded && (
        <div className="px-5 pb-5 pt-1 border-t border-white/5">
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 mb-3">
            <div className="relative w-64 max-w-full">
              <Search className="w-4 h-4 text-estoque-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar família..."
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-3 py-1.5 text-sm text-white placeholder:text-estoque-muted outline-none focus:border-purple-400"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setUploadOpen(true)}
                className="flex items-center gap-1.5 bg-purple-600 hover:opacity-90 text-white text-sm px-3 py-1.5 rounded-lg"
              >
                <Package className="w-4 h-4" /> Estoque
              </button>
              <button
                onClick={() => setConsumoOpen(true)}
                className="flex items-center gap-1.5 bg-blue-600 hover:opacity-90 text-white text-sm px-3 py-1.5 rounded-lg"
              >
                <TrendingDown className="w-4 h-4" /> Consumo
              </button>
              <button
                onClick={() => setComprasOpen(true)}
                className="flex items-center gap-1.5 bg-orange-500 hover:opacity-90 text-white text-sm px-3 py-1.5 rounded-lg"
              >
                <ShoppingCart className="w-4 h-4" /> Compras
              </button>
            </div>
          </div>
          {loading ? (
            <div className="text-estoque-muted text-center py-20">Carregando...</div>
          ) : filtered.length === 0 ? (
            <div className="text-estoque-muted text-center py-20">
              Nenhuma família encontrada. Use "Estoque" para enviar seu arquivo.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((f) => (
                <TransferFamilyCard key={f.id} family={f} onOpen={() => handleOpen(f)} />
              ))}
            </div>
          )}
          {openFamily && (
            <div className="mt-6">
              {loadingFamily === openFamily.id ? (
                <div className="text-estoque-muted text-center py-10">Carregando itens...</div>
              ) : itemsByFamily[openFamily.id] ? (
                <TransferItemTable items={itemsByFamily[openFamily.id]} familyName={openFamily.name} />
              ) : null}
            </div>
          )}
        </div>
      )}
      <TransferUploadDialog open={uploadOpen} onOpenChange={setUploadOpen} onDone={handleRefresh} />
      <TransferConsumoDialog open={consumoOpen} onOpenChange={setConsumoOpen} onDone={handleRefresh} />
      <TransferComprasDialog open={comprasOpen} onOpenChange={setComprasOpen} onDone={handleRefresh} />
    </div>
  );
}