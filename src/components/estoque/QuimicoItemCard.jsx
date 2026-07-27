import React, { useState } from "react";
import { ChevronDown, ShoppingCart, Loader2, Package } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { base44 } from "@/api/base44Client";

function formatDate(v) {
  if (!v) return "--";
  const d = new Date(v);
  if (isNaN(d.getTime())) return v;
  return d.toLocaleDateString("pt-BR");
}

export default function QuimicoItemCard({ item }) {
  const [open, setOpen] = useState(false);
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(false);

  const total = (item.estoque || 0) + (item.estoque_eadi || 0) + (item.compra || 0);

  const toggle = async () => {
    if (open) {
      setOpen(false);
      return;
    }
    setOpen(true);
    if (!orders) {
      setLoading(true);
      try {
        const data = await base44.entities.QuimicoPurchaseOrder.filter({ product_id: item.id });
        setOrders(data);
      } finally {
        setLoading(false);
      }
    }
  };

  const ordersTotal = orders ? orders.reduce((s, o) => s + (o.qtd_aberto || 0), 0) : 0;

  return (
    <div className="bg-white rounded-xl border-2 border-slate-200 overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="w-8 h-8 rounded-md bg-purple-50 flex items-center justify-center">
            <Package className="w-4 h-4 text-purple-600" />
          </div>
          {item.compra ? (
            <span className="text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full">{formatNumber(item.compra)} em compra</span>
          ) : null}
        </div>
        <h3 className="text-slate-900 font-bold text-sm mt-3 tracking-wide font-mono">{item.item_id}</h3>
        <p className="text-slate-500 text-xs mt-0.5 line-clamp-2 min-h-[2rem]">{item.descricao || "--"}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div>
            <div className="text-lg font-bold text-slate-900">{formatNumber(item.estoque)}</div>
            <div className="text-slate-400 text-[11px]">estoque smart</div>
          </div>
          <div>
            <div className="text-lg font-bold text-teal-600">{item.estoque_eadi ? formatNumber(item.estoque_eadi) : "--"}</div>
            <div className="text-slate-400 text-[11px]">estoque eadi</div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-900">{formatNumber(total)}</div>
            <div className="text-slate-400 text-[11px]">estoque total</div>
          </div>
          <div className="text-right">
            <div className="text-sm font-semibold text-slate-900">{item.consumo_mes ? formatNumber(Math.round((item.consumo_mes || 0) * 12 * 10) / 10) : "--"}</div>
            <div className="text-slate-400 text-[11px]">consumo 12m</div>
          </div>
        </div>
        {item.compra ? (
          <button
            type="button"
            onClick={toggle}
            className="mt-3 w-full flex items-center justify-center gap-1.5 text-xs text-orange-600 font-medium border border-orange-200 rounded-lg py-1.5 hover:bg-orange-50"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            {orders ? `${orders.length} ordens · ${formatNumber(ordersTotal)}` : "Ver ordens de compra"}
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        ) : null}
      </div>
      {open && (
        <div className="bg-orange-50/60 border-t border-orange-100 px-4 py-3">
          {loading || !orders ? (
            <div className="flex items-center text-slate-500 text-xs py-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> Carregando ordens...
            </div>
          ) : orders.length === 0 ? (
            <div className="text-slate-400 text-xs py-2">Nenhuma ordem de compra em aberto.</div>
          ) : (
            <div className="space-y-2">
              {orders.map((o) => (
                <div key={o.id} className="flex items-center justify-between text-xs">
                  <div className="min-w-0">
                    <div className="font-mono text-slate-700 truncate">{o.num_oc}</div>
                    <div className="text-slate-400 truncate">{o.descricao || "--"}</div>
                    <div className="text-slate-400">Entrega: {formatDate(o.data_entrega)}</div>
                  </div>
                  <div className="text-slate-800 font-medium ml-2 whitespace-nowrap">{formatNumber(o.qtd_aberto)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}