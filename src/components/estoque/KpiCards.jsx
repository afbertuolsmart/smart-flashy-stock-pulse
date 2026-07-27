import React from "react";
import { Boxes, Warehouse, ShoppingCart, FileText, AlertTriangle, TrendingDown } from "lucide-react";
import { formatNumber } from "@/lib/format";

export default function KpiCards({ data }) {
  const items = [
    { label: "Estoque Geral", value: formatNumber(data.estoqueGeral), sub: "Estoque + Compras", icon: Boxes, iconBg: "bg-blue-50", iconColor: "text-blue-600" },
    { label: "Estoque Físico", value: formatNumber(data.estoqueFisico), sub: "Casa + EADI + Paraguai", icon: Warehouse, iconBg: "bg-slate-100", iconColor: "text-slate-600" },
    { label: "Compras em Aberto", value: formatNumber(data.compras), sub: "Qtd. aberta", icon: ShoppingCart, iconBg: "bg-orange-50", iconColor: "text-orange-600" },
    { label: "Ordens de Compra", value: formatNumber(data.ordens), sub: "Ordens ativas", icon: FileText, iconBg: "bg-purple-50", iconColor: "text-purple-600" },
    { label: "Itens Críticos", value: data.criticos, sub: "Cobertura ≤ 90 dias", icon: AlertTriangle, iconBg: "bg-red-50", iconColor: "text-red-600" },
    { label: "Consumo (12 meses)", value: formatNumber(data.consumo12m), sub: "Qtd. movimentada", icon: TrendingDown, iconBg: "bg-blue-50", iconColor: "text-blue-600" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {items.map((c, i) => {
        const Icon = c.icon;
        return (
          <div key={i} className="rounded-xl bg-white border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-slate-500 text-xs font-medium">{c.label}</span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${c.iconBg}`}>
                <Icon className={`w-4 h-4 ${c.iconColor}`} />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-900">{c.value}</div>
            {c.sub && <div className="text-xs mt-1 text-slate-400">{c.sub}</div>}
          </div>
        );
      })}
    </div>
  );
}