import React from "react";
import { FlaskConical, ChevronRight, Check } from "lucide-react";
import { formatNumber } from "@/lib/format";

export default function QuimicoFamilyCard({ family, selected, onOpen }) {
  return (
    <div
      onClick={onOpen}
      className={`relative bg-white rounded-xl border-2 ${selected ? "border-purple-500" : "border-slate-200"} p-4 cursor-pointer hover:border-purple-500 transition-colors`}
    >
      <div className="absolute top-3 left-3 w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
        <FlaskConical className="w-4 h-4 text-purple-600" />
      </div>
      {selected && (
        <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-purple-500 text-white flex items-center justify-center">
          <Check className="w-3 h-3" />
        </div>
      )}
      <ChevronRight className="absolute top-3 right-3 w-5 h-5 text-slate-300" />
      <div className="mt-10">
        <h3 className="text-slate-900 font-bold text-lg tracking-wide">{family.name}</h3>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
          <span className="text-slate-500 text-xs">{family.products_count} itens</span>
        </div>
        <div className="mt-4">
          <div className="text-3xl font-bold text-slate-900">{formatNumber(family.stock)}</div>
          <div className="text-slate-400 text-xs">estoque smart</div>
          <div className="text-slate-400 text-xs mt-0.5">eadi: {formatNumber(family.estoque_eadi)}</div>
          <div className="text-orange-500 text-xs mt-0.5">compra aberto: {formatNumber(family.compras_aberto || 0)}</div>
        </div>
      </div>
    </div>
  );
}