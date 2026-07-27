import React from "react";
import { Boxes, ChevronRight } from "lucide-react";
import { formatNumber } from "@/lib/format";

export default function TransferFamilyCard({ family, onOpen }) {
  const hasCompras = (family.compras_aberto || 0) > 0;
  const hasCriticos = (family.criticos || 0) > 0;

  return (
    <div
      onClick={onOpen}
      className="group relative bg-white rounded-2xl border border-slate-200/80 p-4 cursor-pointer hover:border-purple-400 hover:shadow-[0_8px_30px_-6px_rgba(124,58,237,0.25)] transition-all duration-200"
    >
      <div className="absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-gradient-to-r from-purple-500 to-fuchsia-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="flex items-start justify-between">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-100 to-fuchsia-100 flex items-center justify-center ring-1 ring-purple-200/60">
          <Boxes className="w-4.5 h-4.5 text-purple-600" />
        </div>
        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-purple-500 group-hover:translate-x-0.5 transition-all" />
      </div>
      <div className="mt-3.5">
        <h3 className="text-slate-900 font-semibold text-base tracking-tight leading-tight line-clamp-2">{family.name}</h3>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
          <span className="text-slate-400 text-xs">{family.products_count} itens</span>
          {family.ordens_compra > 0 && (
            <span className="text-slate-400 text-xs">· {family.ordens_compra} OCs</span>
          )}
        </div>
      </div>
      <div className="mt-4 flex items-end gap-5">
        <div>
          <div className="text-2xl font-bold text-slate-900 tracking-tight">{formatNumber(family.stock)}</div>
          <div className="text-slate-400 text-[11px] uppercase tracking-wide">estoque total</div>
        </div>
        {hasCompras && (
          <div className="border-l border-slate-100 pl-5">
            <div className="text-lg font-bold text-orange-500 tracking-tight">{formatNumber(family.compras_aberto)}</div>
            <div className="text-slate-400 text-[11px] uppercase tracking-wide">compra aberto</div>
          </div>
        )}
        {hasCriticos && (
          <div className="border-l border-slate-100 pl-5">
            <div className="text-lg font-bold text-red-500 tracking-tight">{family.criticos}</div>
            <div className="text-slate-400 text-[11px] uppercase tracking-wide">críticos</div>
          </div>
        )}
      </div>
    </div>
  );
}