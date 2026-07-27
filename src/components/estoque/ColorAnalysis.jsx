import React, { useState, useMemo } from "react";
import { ArrowLeft, Clock, TrendingDown } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { monthLabel } from "@/lib/estoqueImport";
import { formatNumber as fmt } from "@/lib/format";

const statusBadge = {
  "Crítico": "bg-red-100 text-red-700",
  "Atenção": "bg-orange-100 text-orange-700",
  "Ok": "bg-green-100 text-green-700",
  "Sem consumo": "bg-slate-100 text-slate-500",
};

const WINDOWS = [
  { label: "Último mês", value: 1 },
  { label: "Últimos 3 meses", value: 3 },
  { label: "Últimos 6 meses", value: 6 },
  { label: "Últimos 12 meses", value: 12 },
];

export default function ColorAnalysis({ colors, familyName, products, movements, loading, onBack }) {
  const [windowMonths, setWindowMonths] = useState(12);

  const colorList = Array.isArray(colors) ? colors : colors ? [colors] : [];
  const isMulti = colorList.length > 1;

  const agg = useMemo(() => {
    const estoqueFisico = colorList.reduce((s, c) => s + (c?.stock || 0) + (c?.estoque_eadi || 0) + (c?.estoque_paraguai || 0), 0);
    const compraAberto = colorList.reduce((s, c) => s + (c?.compra_aberto || 0), 0);
    const criticos = colorList.reduce((s, c) => s + (c?.criticos || 0), 0);
    const names = colorList.map((c) => c?.name).filter(Boolean);
    return { estoqueFisico, compraAberto, criticos, names };
  }, [colorList]);

  const codes = useMemo(() => products.map((p) => String(p.produto_id)), [products]);
  const relMovs = useMemo(
    () => (movements || []).filter((m) => codes.includes(String(m.produto_id))),
    [movements, codes]
  );

  const series = useMemo(() => {
    const now = new Date();
    const months = [];
    for (let i = windowMonths - 1; i >= 0; i--) {
      months.push(new Date(now.getFullYear(), now.getMonth() - i, 1));
    }
    return months.map((d) => {
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const qtd = relMovs.filter((m) => (m.data_movto || "").startsWith(ym)).reduce((s, m) => s + (m.qtd || 0), 0);
      return { mes: monthLabel(ym), Consumo: Math.round(qtd * 10) / 10 };
    });
  }, [relMovs, windowMonths]);

  const totalConsumoWindow = Math.round(series.reduce((s, p) => s + p.Consumo, 0) * 10) / 10;
  const consumoMes = windowMonths > 0 ? Math.round((totalConsumoWindow / windowMonths) * 10) / 10 : 0;

  const estoqueGeral = agg.estoqueFisico + agg.compraAberto;
  const coberturaMeses = consumoMes > 0 ? Math.round((estoqueGeral / consumoMes) * 10) / 10 : null;
  const status = agg.criticos > 0 ? "Crítico" : consumoMes > 0 ? (coberturaMeses <= 3 ? "Atenção" : "Ok") : "Sem consumo";
  const estoqueMin = consumoMes > 0 ? Math.round(consumoMes * 3 * 10) / 10 : 0;
  const comprar = consumoMes > 0 ? Math.max(0, Math.round((estoqueMin - estoqueGeral) * 10) / 10) : 0;

  const kpis = [
    { label: "Estoque", value: fmt(agg.estoqueFisico) },
    { label: "Compras", value: fmt(agg.compraAberto) },
    { label: "Produtos", value: products.length },
    { label: "Consumo/mês", value: fmt(consumoMes) },
    { label: `Consumo (${windowMonths}m)`, value: fmt(totalConsumoWindow) },
    { label: "Críticos", value: agg.criticos },
  ];

  const titleColors = isMulti ? `${colorList.length} cores selecionadas` : agg.names[0] || "—";

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-center gap-3 mb-5">
        {onBack && (
          <button onClick={onBack} className="flex items-center gap-1.5 text-slate-500 hover:text-slate-900 text-sm font-medium">
            <ArrowLeft className="w-4 h-4" /> Voltar
          </button>
        )}
        {onBack && <div className="h-6 w-px bg-slate-200" />}
        <div>
          <h3 className="text-slate-900 font-bold text-lg leading-tight">{familyName || "Família"}</h3>
          <p className="text-slate-500 text-sm">
            {isMulti ? "Cores selecionadas: " : "Cor selecionada: "}
            <span className="text-slate-900 font-medium">{titleColors}</span>
          </p>
          {isMulti && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {agg.names.map((n) => (
                <span key={n} className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">{n}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-slate-400 text-center py-16">Carregando análise...</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
            {kpis.map((k, i) => (
              <div key={i} className="rounded-xl border border-slate-200 p-4">
                <div className="text-slate-400 text-xs font-medium">{k.label}</div>
                <div className="text-xl font-bold text-slate-900 mt-1">{k.value}</div>
              </div>
            ))}
          </div>

          <div className="mb-5">
            <div className="text-slate-700 text-sm font-semibold mb-2">Janela de análise</div>
            <div className="flex flex-wrap gap-2">
              {WINDOWS.map((w) => (
                <button
                  key={w.value}
                  onClick={() => setWindowMonths(w.value)}
                  className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${windowMonths === w.value ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"}`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingDown className="w-4 h-4 text-orange-500" />
                <h4 className="text-slate-900 font-semibold text-sm">Tendência de Consumo (Últimos {windowMonths} meses)</h4>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={series} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                    <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={{ stroke: "#e5e7eb" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={{ stroke: "#e5e7eb" }} />
                    <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="Consumo" stroke="#dd6b20" strokeWidth={2} dot={{ r: 3, fill: "#dd6b20" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border-2 border-violet-600 p-4 flex flex-col">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-slate-900 font-semibold text-sm">Planejamento de Compras</h4>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusBadge[status] || statusBadge["Sem consumo"]}`}>{status}</span>
              </div>
              <div className="text-slate-300 text-[10px] mb-3">Sugestão automática</div>
              <div className="grid grid-cols-2 gap-y-3 gap-x-3 text-sm flex-1">
                <div>
                  <div className="text-slate-400 text-xs">Cobertura</div>
                  <div className="text-slate-900 font-medium">{coberturaMeses != null ? `${coberturaMeses} meses` : "Sem consumo"}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-xs">Lead Time</div>
                  <div className="text-slate-900 font-medium">90 dias</div>
                </div>
                <div>
                  <div className="text-slate-400 text-xs">Estoque mínimo</div>
                  <div className="text-slate-900 font-medium">{fmt(estoqueMin)}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-xs">Comprar</div>
                  <div className={`font-bold ${comprar > 0 ? "text-violet-600" : "text-slate-900"}`}>{fmt(comprar)}</div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="w-3.5 h-3.5" />
                <span>{comprar > 0 ? "Reposição sugerida" : "Estoque saudável"}</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}