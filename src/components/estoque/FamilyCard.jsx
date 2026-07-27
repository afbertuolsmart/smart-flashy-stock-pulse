import React from "react";
import { Check, ChevronRight, TrendingDown } from "lucide-react";
import { formatNumber } from "@/lib/format";

const statusBadge = {
  "Crítico": "bg-red-100 text-red-700",
  "Atenção": "bg-orange-100 text-orange-700",
  "Ok": "bg-green-100 text-green-700",
  "Sem consumo": "bg-slate-100 text-slate-500",
};

export default function FamilyCard({ family, selected, onToggle, onOpen }) {
  const estoqueTotal = (family.stock || 0) + (family.estoque_eadi || 0) + (family.estoque_paraguai || 0);
  const estoqueGeral = estoqueTotal + (family.compras_aberto || 0);
  const consumo12m = Math.round((family.consumo_mes || 0) * 12 * 10) / 10;
  const cobertura = family.consumo_mes > 0 ? (family.coberturaMeses != null ? `${family.coberturaMeses} meses` : "--") : "Sem consumo";
  const status = family.status || "Sem consumo";

  return (
    <div
      onClick={onOpen}
      className={`relative bg-white rounded-xl border-2 ${selected ? "border-blue-500" : "border-slate-200"} p-4 cursor-pointer hover:border-blue-400 transition-colors`}
    >
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
        className={`absolute top-3 right-3 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${selected ? "bg-blue-600 border-blue-600 text-white" : "border-slate-300 bg-white hover:border-blue-500"}`}
        aria-label="Selecionar família"
      >
        {selected && <Check className="w-3 h-3" />}
      </button>

      <div className="flex items-start justify-between pr-8">
        <h3 className="text-slate-900 font-bold text-base tracking-wide leading-tight">{family.name}</h3>
      </div>
      <div className="flex items-center gap-2 mt-1.5">
        <span className="text-slate-400 text-xs">{family.products_count} produtos</span>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusBadge[status] || statusBadge["Sem consumo"]}`}>{status}</span>
      </div>

      <div className="mt-3">
        <div className="text-2xl font-bold text-blue-600">{formatNumber(estoqueGeral)}</div>
        <div className="text-slate-400 text-xs">estoque geral (estoque + compras)</div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
        <span>Estoque: <span className="text-slate-700 font-medium">{formatNumber(estoqueTotal)}</span></span>
        <span>Compras: <span className="text-slate-700 font-medium">{formatNumber(family.compras_aberto)}</span></span>
        <span>OP: <span className="text-slate-700 font-medium">{family.ordens_compra || 0}</span></span>
      </div>

      <div className="mt-2 flex items-center gap-1.5 text-xs">
        <TrendingDown className="w-3.5 h-3.5 text-orange-500" />
        <span className="text-slate-400">Consumo (12m):</span>
        <span className="text-orange-600 font-semibold">{formatNumber(consumo12m)}</span>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-700 text-xs font-semibold">Planejamento de Compras</span>
          <span className="text-slate-300 text-[10px]">Sugestão automática</span>
        </div>
        <div className="grid grid-cols-2 gap-y-1.5 gap-x-3 text-xs">
          <div>
            <div className="text-slate-400">Cobertura</div>
            <div className="text-slate-700 font-medium">{cobertura}</div>
          </div>
          <div>
            <div className="text-slate-400">Lead Time</div>
            <div className="text-slate-700 font-medium">90 dias</div>
          </div>
          <div>
            <div className="text-slate-400">Estoque mínimo</div>
            <div className="text-slate-700 font-medium">{formatNumber(family.estoqueMin || 0)}</div>
          </div>
          <div>
            <div className="text-slate-400">Comprar</div>
            <div className={`font-semibold ${(family.comprar || 0) > 0 ? "text-orange-600" : "text-slate-700"}`}>{formatNumber(family.comprar || 0)}</div>
          </div>
        </div>
      </div>

      <ChevronRight className="absolute bottom-3 right-3 w-4 h-4 text-slate-300" />
    </div>
  );
}