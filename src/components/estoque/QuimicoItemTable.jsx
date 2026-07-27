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

export default function QuimicoItemTable({ items, familyName }) {
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [ordersByProduct, setOrdersByProduct] = useState({});
  const [loadingOrders, setLoadingOrders] = useState(false);

  const filtered = useMemo(() => {
    if (!query) return items;
    const q = query.toLowerCase();
    return items.filter((i) => (i.descricao || "").toLowerCase().includes(q) || String(i.item_id).includes(q));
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
        const data = await base44.entities.QuimicoPurchaseOrder.filter({ product_id: i.id });
        setOrdersByProduct((prev) => ({ ...prev, [i.id]: data }));
      } finally {
        setLoadingOrders(false);
      }
    }
  };

  const total = items.reduce((s, i) => s + (i.estoque || 0), 0);
  const eadi = items.reduce((s, i) => s + (i.estoque_eadi || 0), 0);
  const compra = items.reduce((s, i) => s + (i.compra || 0), 0);

  const badges = [
    { label: `${items.length} itens`, cls: "bg-black text-white" },
    { label: `${formatNumber(total)} estoque smart`, cls: "bg-slate-200 text-slate-800" },
    { label: `${formatNumber(eadi)} estoque eadi`, cls: "bg-teal-600 text-white" },
    { label: `${formatNumber(compra)} compra aberto`, cls: "bg-orange-500 text-white" },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-xl p-5">
      <div className="text-xs text-slate-400 mb-1">FAMÍLIA SELECIONADA</div>
      <div className="text-slate-800 font-medium mb-3">{familyName}</div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap gap-2">
          {badges.map((b, i) => (
            <span key={i} className={`text-xs font-medium px-3 py-1.5 rounded-full ${b.cls}`}>{b.label}</span>
          ))}
        </div>
        <div className="relative w-56 max-w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar item..."
            className="w-full bg-slate-100 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-slate-400"
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-400 text-xs border-b border-slate-200">
              <th className="py-2 px-2 font-medium">ITEM</th>
              <th className="py-2 px-2 font-medium">DESCRIÇÃO</th>
              <th className="py-2 px-2 font-medium text-right">ESTOQUE SMART</th>
              <th className="py-2 px-2 font-medium text-right">ESTOQUE EADI</th>
              <th className="py-2 px-2 font-medium text-right">COMPRA</th>
              <th className="py-2 px-2 font-medium text-right">TOTAL</th>
              <th className="py-2 px-2 font-medium text-right">CONSUMO 12 MESES</th>
              <th className="py-2 px-2 font-medium text-right">COBERTURA</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((i) => {
              const isOpen = expandedId === i.id;
              const orders = ordersByProduct[i.id];
              const ordersTotal = orders ? orders.reduce((s, o) => s + (o.qtd_aberto || 0), 0) : 0;
              return (
                <React.Fragment key={i.id}>
                  <tr className={`border-b border-slate-100 ${isOpen ? "bg-orange-50" : ""}`}>
                    <td className="py-3 px-2 font-mono text-slate-700">{i.item_id}</td>
                    <td className="py-3 px-2 text-slate-800">{i.descricao}</td>
                    <td className="py-3 px-2 text-right text-slate-700">{formatNumber(i.estoque)}</td>
                    <td className="py-3 px-2 text-right text-slate-700">{i.estoque_eadi ? formatNumber(i.estoque_eadi) : "--"}</td>
                    <td className="py-3 px-2 text-right">
                      {i.compra ? (
                        <button
                          onClick={() => toggleOrders(i)}
                          className="inline-flex items-center gap-1 text-orange-600 font-medium hover:underline cursor-pointer"
                          title="Ver ordens de compra em aberto"
                        >
                          {formatNumber(i.compra)}
                          <ChevronRight className={`w-4 h-4 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                        </button>
                      ) : (
                        <span className="text-slate-700">--</span>
                      )}
                    </td>
                    <td className="py-3 px-2 text-right text-slate-700 font-medium">{formatNumber((i.estoque || 0) + (i.estoque_eadi || 0) + (i.compra || 0))}</td>
                    <td className="py-3 px-2 text-right text-slate-700">{i.consumo_mes ? formatNumber(Math.round((i.consumo_mes || 0) * 12 * 10) / 10) : "--"}</td>
                    <td className="py-3 px-2 text-right text-slate-700">{i.cobertura || "--"}</td>
                  </tr>
                  {isOpen && (
                    <tr className="border-b border-slate-100">
                      <td colSpan={8} className="bg-orange-50/60 px-4 py-3">
                        <div className="flex items-center gap-2 mb-2">
                          <ShoppingCart className="w-4 h-4 text-orange-500" />
                          <span className="text-xs font-semibold text-slate-700">Ordens de compra em aberto</span>
                          {orders && (
                            <>
                              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-200 text-slate-800">{orders.length} ordens</span>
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
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="text-left text-slate-400 border-b border-slate-200">
                                  <th className="py-1.5 px-2 font-medium">NÚM. OC</th>
                                  <th className="py-1.5 px-2 font-medium">DESCRIÇÃO</th>
                                  <th className="py-1.5 px-2 font-medium">DATA ENTREGA</th>
                                  <th className="py-1.5 px-2 font-medium text-right">QTD. ABERTO</th>
                                </tr>
                              </thead>
                              <tbody>
                                {orders.map((o) => (
                                  <tr key={o.id} className="border-b border-slate-100">
                                    <td className="py-2 px-2 font-mono text-slate-700">{o.num_oc}</td>
                                    <td className="py-2 px-2 text-slate-800">{o.descricao || "--"}</td>
                                    <td className="py-2 px-2 text-slate-700">{formatDate(o.data_entrega)}</td>
                                    <td className="py-2 px-2 text-right text-slate-700 font-medium">{formatNumber(o.qtd_aberto)}</td>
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
                <td colSpan={8} className="py-8 text-center text-slate-400">Nenhum item encontrado.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}