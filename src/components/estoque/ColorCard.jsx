import React from "react";
import { Palette, ChevronRight, ShoppingCart, AlertTriangle, TrendingUp, Check } from "lucide-react";
import { formatNumber } from "@/lib/format";

export default function ColorCard({ color, onOpen, active, selected, onToggleSelect }) {
  const total = (color.stock || 0) + (color.estoque_eadi || 0) + (color.estoque_paraguai || 0) + (color.compra_aberto || 0);
  return (
    <div
      onClick={onOpen}
      className={`relative bg-white rounded-xl border-2 ${active || selected ? "border-blue-500" : "border-slate-200"} overflow-hidden cursor-pointer transition ${active || selected ? "" : "hover:border-blue-300"}`}
    >
      <div className="h-1.5 w-full" style={{ backgroundColor: color.color_hex || "#888" }} />
      <div className="p-4">
        {onToggleSelect && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onToggleSelect(); }}
            className={`absolute top-3 right-3 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${selected ? "bg-blue-600 border-blue-600 text-white" : "border-slate-300 bg-white hover:border-blue-500"}`}
            aria-label="Selecionar cor"
          >
            {selected && <Check className="w-3 h-3" />}
          </button>
        )}
        <div className="flex items-start justify-between pr-7">
          <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center">
            <Palette className="w-4 h-4 text-slate-600" />
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300" />
        </div>
        <h3 className="text-slate-900 font-bold text-base tracking-wide mt-3">{color.name}</h3>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          <span className="text-slate-400 text-xs">{color.products_count} produtos</span>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold text-blue-600">{formatNumber(total)}</div>
          <div className="text-slate-400 text-xs">estoque total + compra</div>
        </div>
        {color.peak_mes ? (
          <div className="mt-2 text-xs text-slate-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-orange-500" />
            <span>Pico de consumo: <span className="text-slate-700 font-medium">{color.peak_mes}</span></span>
          </div>
        ) : null}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-3 text-slate-400 text-xs">
            <span className="flex items-center gap-1"><ShoppingCart className="w-3 h-3" />{formatNumber(color.compra_aberto)}</span>
            <span className="flex items-center gap-1"><AlertTriangle className="w-3 h-3 text-red-500" />{color.criticos}</span>
          </div>
          <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded">{color.coverage_days} dias</span>
        </div>
      </div>
    </div>
  );
}