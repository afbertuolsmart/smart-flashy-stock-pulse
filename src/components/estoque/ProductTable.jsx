import React, { useState, useMemo } from "react";
import { Search, ChevronRight, Loader2, ShoppingCart } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { base44 } from "@/api/base44Client";

const statusStyles = {
  "Crítico": "bg-red-100 text-red-700",
  "Atenção": "bg-yellow-100 text-yellow-700",
  "Ok": "bg-green-100 text-green-700",
  "Sem consumo": "bg-slate-200 text-slate-600",
};

function formatDate(v) {
  if (!v) return "--";
  const d = new Date(v);
  if (isNaN(d.getTime())) return v;
  return d.toLocaleDateString("pt-BR");
}

export default function ProductTable({ products, colorName }) {
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [ordersByProduct, setOrdersByProduct] = useState({});
  const [loadingOrders, setLoadingOrders] = useState(false);

  const filtered = useMemo(() => {
    if (!query) return products;
    const q = query.toLowerCase();
    return products.filter((p) => (p.descricao || "").toLowerCase().includes(q) || String(p.produto_id).includes(q));
  }, [products, query]);

  const toggleOrders = async (p) => {
    if (expandedId === p.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(p.id);
    if (!ordersByProduct[p.id]) {
      setLoadingOrders(true);
      try {
        const data = await base44.entities.PurchaseOrder.filter({ product_id: p.id });
        setOrdersByProduct((prev) => ({ ...prev, [p.id]: data }));
      } finally {
        setLoadingOrders(false);
      }
    }
  };

  const total = products.reduce((s, p) => s + (p.estoque || 0), 0);
  const eadi = products.reduce((s, p) => s + (p.estoque_eadi || 0), 0);
  const paraguai = products.reduce((s, p) => s + (p.estoque_paraguai || 0), 0);
  const compra = products.reduce((s, p) => s + (p.compra || 0), 0);
  const consumo = products.reduce((s, p) => s + (p.consumo_mes || 0), 0);
  const criticos = products.filter((p) => p.status === "Crítico").length;
  const totalGeral = total + eadi + compra;
  const coberturaDias = consumo > 0 ? Math.round((totalGeral / consumo) * 30) : null;
  const coberturaLabel = !consumo ? "Sem consumo" : coberturaDias >= 365 ? Math.round(coberturaDias / 30) + " meses" : coberturaDias + " dias";

  const badges = [
    { label: `${products.length} produtos`, cls: "bg-black text-white" },
    { label: `${formatNumber(total)} qtd. total`, cls: "bg-slate-200 text-slate-800" },
    { label: `${formatNumber(eadi)} estoque EADI`, cls: "bg-teal-600 text-white" },
    { label: `${formatNumber(paraguai)} estoque Paraguai`, cls: "bg-emerald-700 text-white" },
    { label: `${formatNumber(compra)} compra aberto`, cls: "bg-orange-500 text-white" },
    { label: `${formatNumber(consumo)} consumo/mês`, cls: "bg-blue-600 text-white" },
    { label: `${coberturaLabel} cobertura`, cls: "bg-indigo-600 text-white" },
    { label: `${criticos} críticos`, cls: "bg-red-600 text-white" },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-xl p-5">
      <div className="text-xs text-slate-400 mb-1">FAMÍLIA SELECIONADA</div>
      <div className="text-slate-800 font-medium mb-3">Todas as famílias • {colorName}</div>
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
            placeholder="Buscar produto..."
            className="w-full bg-slate-100 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-slate-400"
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-400 text-xs border-b border-slate-200">
              <th className="py-2 px-2 font-medium">PRODUTO</th>
              <th className="py-2 px-2 font-medium">DESCRIÇÃO</th>
              <th className="py-2 px-2 font-medium text-right">ESTOQUE</th>
              <th className="py-2 px-2 font-medium text-right">ESTOQUE EADI</th>
              <th className="py-2 px-2 font-medium text-right">ESTOQUE PARAGUAI</th>
              <th className="py-2 px-2 font-medium text-right">COMPRA</th>
              <th className="py-2 px-2 font-medium text-right">CONSUMO/MÊS</th>
              <th className="py-2 px-2 font-medium">COBERTURA</th>
              <th className="py-2 px-2 font-medium">COMPRA IDEAL</th>
              <th className="py-2 px-2 font-medium">STATUS</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const isOpen = expandedId === p.id;
              const orders = ordersByProduct[p.id];
              const ordersTotal = orders ? orders.reduce((s, o) => s + (o.qtd_aberto || 0), 0) : 0;
              return (
                <React.Fragment key={p.id}>
                  <tr className={`border-b border-slate-100 ${isOpen ? "bg-orange-50" : ""}`}>
                    <td className="py-3 px-2 font-mono text-slate-700">{p.produto_id}</td>
                    <td className="py-3 px-2 text-slate-800">{p.descricao}</td>
                    <td className="py-3 px-2 text-right text-slate-700">{formatNumber(p.estoque)}</td>
                    <td className="py-3 px-2 text-right text-slate-700">{p.estoque_eadi ? formatNumber(p.estoque_eadi) : "--"}</td>
                    <td className="py-3 px-2 text-right text-slate-700">{p.estoque_paraguai ? formatNumber(p.estoque_paraguai) : "--"}</td>
                    <td className="py-3 px-2 text-right">
                      {p.compra ? (
                        <button
                          onClick={() => toggleOrders(p)}
                          className="inline-flex items-center gap-1 text-orange-600 font-medium hover:underline cursor-pointer"
                          title="Ver ordens de compra em aberto"
                        >
                          {formatNumber(p.compra)}
                          <ChevronRight className={`w-4 h-4 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                        </button>
                      ) : (
                        <span className="text-slate-700">--</span>
                      )}
                    </td>
                    <td className="py-3 px-2 text-right text-slate-700">{p.consumo_mes ? formatNumber(p.consumo_mes) : "--"}</td>
                    <td className="py-3 px-2 text-slate-700">{p.cobertura || "--"}</td>
                    <td className={`py-3 px-2 ${p.status === "Crítico" ? "text-red-600 font-medium" : "text-slate-700"}`}>{p.compra_ideal || "--"}</td>
                    <td className="py-3 px-2">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusStyles[p.status] || statusStyles["Sem consumo"]}`}>{p.status}</span>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr className="border-b border-slate-100">
                      <td colSpan={10} className="bg-orange-50/60 px-4 py-3">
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
                <td colSpan={10} className="py-8 text-center text-slate-400">Nenhum produto encontrado.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="text-xs text-slate-400 mt-4">Lead-time de entrega considerado: 90 dias. Itens críticos = cobertura ≤ 90 dias. Clique no valor de compra para expandir as ordens em aberto.</div>
    </div>
  );
}