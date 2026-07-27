import React from "react";
import { Boxes, RefreshCw, CheckCircle2 } from "lucide-react";

function formatTs(d) {
  if (!d) return "--";
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function DashboardHeader({ lastUpdate, filesLoaded = 0, filesTotal = 5, onRefresh, refreshing = false }) {
  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600/10 flex items-center justify-center">
          <Boxes className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h1 className="text-slate-900 font-bold text-lg leading-tight">Dashboard de Compras, Estoque e Consumo</h1>
          <p className="text-slate-500 text-sm">Análise consolidada por família e cor de produto</p>
        </div>
      </div>
      <div className="hidden md:flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm">
        <div className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4" />
          Sistema Online
        </div>
        <div className="h-8 w-px bg-slate-200" />
        <div className="text-xs text-slate-500 leading-tight">
          <div>Última atualização</div>
          <div className="text-slate-700 font-medium">{formatTs(lastUpdate)}</div>
        </div>
        <div className="h-8 w-px bg-slate-200" />
        <div className="text-xs text-slate-500 leading-tight">
          <div>Arquivos carregados</div>
          <div className="text-slate-700 font-medium">{filesLoaded}/{filesTotal}</div>
        </div>
        <button
          onClick={onRefresh}
          disabled={refreshing}
          className="ml-1 w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:text-blue-600 hover:border-blue-300 transition-colors disabled:opacity-50"
          title="Atualizar dados"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
        </button>
      </div>
    </header>
  );
}