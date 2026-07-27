import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileUp, Loader2, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import {
  buildStockModel,
  persistStockModel,
  applyCompras,
  applyConsumo,
  applyEstoqueEadi,
  applyEstoqueParaguai,
  STOCK_SCHEMA,
  COMPRAS_SCHEMA,
  EADI_SCHEMA,
  PARAGUAI_SCHEMA,
  CONSUMO_SCHEMA,
} from "@/lib/estoqueImport";

const CONFIG = {
  estoque: {
    title: "Estoque",
    desc: "Estoque em casa (colunas Código, Familia, Estoque). Reconstrói famílias, cores e produtos — preserva EADI, Paraguai, compras e consumo já importados.",
    schema: STOCK_SCHEMA,
  },
  compras: {
    title: "Compras",
    desc: "Ordens de compra em aberto (colunas Produto, Qtd. Aberto, Dt.Entrega). Soma ao estoque total e cria as ordens por produto.",
    schema: COMPRAS_SCHEMA,
  },
  consumo: {
    title: "Consumo",
    desc: "Movimentos de consumo (colunas Tp.movto, Qtd.movimentada). Calcula consumo médio mensal, cobertura e sugestão de compra (lead-time 90 dias). Selecione a janela de meses para análise.",
    schema: CONSUMO_SCHEMA,
  },
  eadi: {
    title: "Estoque Eadi",
    desc: "Estoque EADI por item (colunas Código, Item, Quantidade). Atualiza a coluna EADI dos produtos.",
    schema: EADI_SCHEMA,
  },
  paraguai: {
    title: "Estoque Paraguai",
    desc: "Estoque Paraguai (colunas Cód Smart, Descrição, Soma de Saldo). Atualiza a coluna Paraguai dos produtos.",
    schema: PARAGUAI_SCHEMA,
  },
};

export default function BaseUploadDialog({ type, open, onOpenChange, onDone }) {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [msg, setMsg] = useState("");
  const [months, setMonths] = useState(12);
  const cfg = type ? CONFIG[type] : null;

  const handleUpload = async () => {
    if (!file || !cfg) {
      setMsg("Selecione um arquivo.");
      return;
    }
    try {
      setStatus("uploading");
      setMsg("Enviando arquivo...");
      const up = await base44.integrations.Core.UploadFile({ file });
      setMsg("Extraindo dados...");
      const res = await base44.integrations.Core.ExtractDataFromUploadedFile({ file_url: up.file_url, json_schema: cfg.schema });
      const rows = Array.isArray(res.output) ? res.output : [];
      if (!rows.length) {
        setStatus("error");
        setMsg("Nenhum registro encontrado no arquivo.");
        return;
      }
      setMsg("Processando...");
      let r;
      if (type === "estoque") {
        const model = buildStockModel(rows);
        r = await persistStockModel(model, base44);
        setMsg(`Estoque atualizado: ${r.families} famílias, ${r.colors} cores, ${r.products} produtos.`);
      } else if (type === "compras") {
        r = await applyCompras(rows, base44);
        setMsg(`Compras aplicadas: ${r.rows} linhas em ${r.products} produtos.`);
      } else if (type === "consumo") {
        r = await applyConsumo(rows, base44, { months });
        setMsg(`Consumo aplicado: ${r.rows} movimentos em ${r.products} produtos.`);
      } else if (type === "eadi") {
        r = await applyEstoqueEadi(rows, base44);
        setMsg(`Estoque Eadi atualizado: ${r.rows} linhas, ${r.matched} produtos vinculados.`);
      } else if (type === "paraguai") {
        r = await applyEstoqueParaguai(rows, base44);
        setMsg(`Estoque Paraguai atualizado: ${r.rows} linhas, ${r.matched} produtos vinculados.`);
      }
      setStatus("done");
      setFile(null);
      onDone && onDone();
    } catch (e) {
      setStatus("error");
      setMsg(e.message || "Erro ao processar arquivo.");
    }
  };

  if (!cfg) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{cfg.title}</DialogTitle>
          <DialogDescription>{cfg.desc}</DialogDescription>
        </DialogHeader>
        <label className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-estoque-blue min-h-[140px]">
          <input type="file" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
          {file ? (
            <>
              <CheckCircle2 className="w-7 h-7 text-green-500" />
              <span className="text-xs text-slate-600 text-center truncate w-full px-2">{file.name}</span>
            </>
          ) : (
            <>
              <FileUp className="w-7 h-7 text-slate-400" />
              <span className="text-xs text-slate-400">Selecionar arquivo</span>
            </>
          )}
        </label>
        {type === "consumo" && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600">Meses para análise:</span>
            <select
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm text-slate-700"
            >
              <option value={3}>3 meses</option>
              <option value={6}>6 meses</option>
              <option value={12}>12 meses</option>
              <option value={24}>24 meses</option>
            </select>
          </div>
        )}
        {msg && (
          <div className="text-sm text-slate-600 flex items-center gap-2">
            {status === "uploading" && <Loader2 className="w-4 h-4 animate-spin" />}
            {msg}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={status === "uploading"}>
            Cancelar
          </Button>
          <Button onClick={handleUpload} disabled={status === "uploading"}>
            {status === "uploading" ? "Processando..." : "Atualizar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}