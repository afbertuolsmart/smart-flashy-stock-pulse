import React, { useState, useMemo } from "react";
import { Search, ChevronRight, Loader2, ShoppingCart } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { base44 } from "@/api/base44Client";

function formatDate(v) {
  if (!v) return "--";
  const d = new Date(v);
  if (isNaN(d.getTime())) return v;
  return d.toLocaleDateString("pt-BR");
}

const STATUS_STYLE = {
  "Crítico": "bg-red-50 text-red-600 ring-red-200",
  "Atenção": "bg-amber-50 text-amber-600 ring-amber-200",
  "Ok": "bg-emerald-50 text-emerald-600 ring-emerald-200",
  "Sem consumo": "bg-slate-50 text-slate-400 ring-slate-200",
};

export default function TransferItemTable({ items, familyName }) {
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [ordersByProduct, setOrdersByProduct] = useState({});
  const [loadingOrders, setLoadingOrders] = useState(false);

  const filtered = useMemo(() => {
    if (!query) return items;
    const q = query.toLowerCase();
    return items.filter(
      (i) => (i.descricao || "").toLowerCase().includes(q) || String(i.item_id).includes(q)
    );
  }, [items, query]);

  const toggleOrders = async (i) => {
    if (expandedId === i.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(i.id);
    if (!ordersByProduct[i.id]) {
      setLoadingOrders(true);
      try {
        const data = await base44.entities.TransferPurchaseOrder.filter({ product_id: i.id });
        setOrdersByProduct((prev) => ({ ...prev, [i.id]: data }));
      } finally {
        setLoadingOrders(false);
      }
    }
  };

  const total = items.reduce((s, i) => s + (i.estoque || 0), 0);
  const compra = items.reduce((s, i) => s + (i.compra || 0), 0);
  const consumoTotal = items.reduce((s, i) => s + (i.consumo_mes || 0), 0);
  const criticos = items.filter((i) => i.status === "Crítico").length;

  const stats = [
    { label: "itens", value: items.length, cls: "bg-slate-900 text-white" },
    { label: "estoque", value: formatNumber(total), cls: "bg-slate-100 text-slate-700" },
    { label: "compra aberto", value: formatNumber(compra), cls: "bg-orange-500 text-white" },
    { label: "consumo/mês", value: formatNumber(consumoTotal), cls: "bg-blue-50 text-blue-700" },
    { label: "críticos", value: criticos, cls: "bg-red-50 text-red-600" },
  ].filter((s, idx) => idx < 4 || criticos > 0);

  return (
    <div className="bg-white rounded-2xl shadow-[0_8px_30px_-8px_rgba(0,0,0,0.12)] ring-1 ring-slate-200/60 p-6">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Família selecionada</span>
        <span className="h-px flex-1 bg-slate-100" />
      </div>
      <div className="text-slate-800 font-semibold text-lg mb-4">{familyName}</div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap gap-2">
          {stats.map((s, i) => (
            <span key={i} className={`text-xs font-semibold px-3 py-1.5 rounded-full ${s.cls}`}>
              {s.value} <span className="opacity-70 font-normal">{s.label}</span>
            </span>
          ))}
        </div>
        <div className="relative w-56 max-w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar item..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-purple-400 focus:bg-white transition-colors"
          />
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl ring-1 ring-slate-100">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-400 text-[11px] uppercase tracking-wider bg-slate-50/80 border-b border-slate-200">
              <th className="py-2.5 px-3 font-medium">Item</th>
              <th className="py-2.5 px-3 font-medium">Descrição</th>
              <th className="py-2.5 px-3 font-medium text-right">Estoque</th>
              <th className="py-2.5 px-3 font-medium text-right">Compra</th>
              <th className="py-2.5 px-3 font-medium text-right">Total</th>
              <th className="py-2.5 px-3 font-medium text-right">Consumo/mês</th>
              <th className="py-2.5 px-3 font-medium text-right">Cobertura</th>
              <th className="py-2.5 px-3 font-medium text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((i) => {
              const isOpen = expandedId === i.id;
              const orders = ordersByProduct[i.id];
              const ordersTotal = orders ? orders.reduce((s, o) => s + (o.qtd_aberto || 0), 0) : 0;
              return (
                <React.Fragment key={i.id}>
                  <tr className={`border-b border-slate-100 transition-colors ${isOpen ? "bg-orange-50/50" : "hover:bg-slate-50/70"}`}>
                    <td className="py-3 px-3 font-mono text-slate-600 text-xs">{i.item_id}</td>
                    <td className="py-3 px-3 text-slate-800 font-medium">{i.descricao}</td>
                    <td className="py-3 px-3 text-right text-slate-700 font-medium">{formatNumber(i.estoque)}</td>
                    <td className="py-3 px-3 text-right">
                      {i.compra ? (
                        <button
                          onClick={() => toggleOrders(i)}
                          className="inline-flex items-center gap-1 text-orange-600 font-semibold hover:text-orange-700 cursor-pointer"
                          title="Ver ordens de compra em aberto"
                        >
                          {formatNumber(i.compra)}
                          <ChevronRight className={`w-4 h-4 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                        </button>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-800 font-semibold">{formatNumber((i.estoque || 0) + (i.compra || 0))}</td>
                    <td className="py-3 px-3 text-right text-slate-600">{i.consumo_mes ? formatNumber(i.consumo_mes) : <span className="text-slate-300">—</span>}</td>
                    <td className="py-3 px-3 text-right text-slate-600">{i.cobertura || <span className="text-slate-300">—</span>}</td>
                    <td className="py-3 px-3 text-right">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ring-1 ${STATUS_STYLE[i.status] || STATUS_STYLE["Ok"]}`}>{i.status || "Ok"}</span>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr className="border-b border-slate-100">
                      <td colSpan={8} className="bg-orange-50/40 px-5 py-4">
                        <div className="flex items-center gap-2 mb-3">
                          <ShoppingCart className="w-4 h-4 text-orange-500" />
                          <span className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Ordens de compra em aberto</span>
                          {orders && (
                            <>
                              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-200 text-slate-700">{orders.length} ordens</span>
                              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-orange-500 text-white">{formatNumber(ordersTotal)} qtd. aberto</span>
                            </>
                          )}
                        </div>
                        {loadingOrders || !orders ? (
                          <div className="flex items-center text-slate-500 text-sm py-3">
                            <Loader2 className="w-4 h-4 animate-spin mr-2" /> Carregando ordens...
                          </div>
                        ) : orders.length === 0 ? (
                          <div className="text-slate-400 text-sm py-3">Nenhuma ordem de compra em aberto para este item.</div>
                        ) : (
                          <div className="overflow-x-auto rounded-lg ring-1 ring-orange-100">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="text-left text-slate-400 border-b border-orange-100 bg-white/60">
                                  <th className="py-2 px-3 font-medium">NÚM. OC</th>
                                  <th className="py-2 px-3 font-medium">DESCRIÇÃO</th>
                                  <th className="py-2 px-3 font-medium">DATA ENTREGA</th>
                                  <th className="py-2 px-3 font-medium text-right">QTD. ABERTO</th>
                                </tr>
                              </thead>
                              <tbody>
                                {orders.map((o) => (
                                  <tr key={o.id} className="border-b border-orange-50 last:border-0 bg-white/40">
                                    <td className="py-2 px-3 font-mono text-slate-600">{o.num_oc}</td>
                                    <td className="py-2 px-3 text-slate-800">{o.descricao || "--"}</td>
                                    <td className="py-2 px-3 text-slate-600">{formatDate(o.data_entrega)}</td>
                                    <td className="py-2 px-3 text-right text-slate-800 font-semibold">{formatNumber(o.qtd_aberto)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="py-10 text-center text-slate-400">Nenhum item encontrado.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}