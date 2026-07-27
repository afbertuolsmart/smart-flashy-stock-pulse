import React, { useState } from "react";
import { Layers, Search, ChevronDown } from "lucide-react";
import FamilyCard from "@/components/estoque/FamilyCard";

export default function BasesCard({
  families,
  filtered,
  loading,
  search,
  onSearchChange,
  selected,
  expandedFamilies,
  selectAll,
  clearAll,
  onToggleFamily,
  onOpenFamily,
  onRefresh,
  onApplyConsumo,
  children,
}) {
  const [open, setOpen] = useState(true);
  const ORDER = ["SHANGHAI", "WZ VITÓRIA", "COMFY", "BASE GLITTER", "PEQUIM", "SHENZEN", "SUPREME"];
  const orderedFiltered = [...filtered].sort((a, b) => {
    const ia = ORDER.indexOf(a.name.toUpperCase());
    const ib = ORDER.indexOf(b.name.toUpperCase());
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between p-5 border-b border-slate-200 hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
            <Layers className="w-5 h-5 text-blue-600" />
          </div>
          <h2 className="text-slate-900 font-bold text-lg">Famílias de Produtos</h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-400 text-sm">{families.length} famílias</span>
          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${open ? "" : "-rotate-90"}`} />
        </div>
      </button>

      <div className={`px-5 py-4 ${open ? "" : "hidden"}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="relative w-64 max-w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar família..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-400"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={selectAll} className="text-xs text-slate-500 hover:text-slate-900">Selecionar Todas</button>
            <span className="text-slate-300">·</span>
            <button onClick={clearAll} className="text-xs text-slate-500 hover:text-slate-900">Limpar Seleção</button>
          </div>
        </div>

        {loading ? (
          <div className="text-slate-400 text-center py-20">Carregando...</div>
        ) : filtered.length === 0 ? (
          <div className="text-slate-400 text-center py-20">Nenhuma família encontrada.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {orderedFiltered.map((f) => (
              <FamilyCard
                key={f.id}
                family={f}
                selected={selected.includes(f.id) || expandedFamilies.includes(f.id)}
                onToggle={() => onToggleFamily(f.id)}
                onOpen={() => onOpenFamily(f)}
              />
            ))}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}