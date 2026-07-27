import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileUp, Loader2, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { buildStockModel, persistStockModel, applyCompras, applyConsumo, buildQuimicosModel, persistQuimicosModel } from "@/lib/estoqueImport";

const DETECT_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    properties: {
      "Código": { type: "string" },
      "Descrição longa": { type: "string" },
      "Familia": { type: "string" },
      "Estoque": { type: "number" },
      "Produto": { type: "string" },
      "Qtd. Aberto": { type: "number" },
      "Núm.OC": { type: "string" },
      "Tp.movto": { type: "string" },
      "Dt.movto": { type: "string" },
      "Qtd.movimentada": { type: "number" },
      "Item": { type: "string" },
      "Descrição do Produto": { type: "string" },
      "Estoque Smart": { type: "number" },
      "Estoque Eadi": { type: "number" }
    },
    additionalProperties: true
  }
};

export default function UploadArea({ open, onOpenChange, onDone }) {
  const [files, setFiles] = useState([null, null, null, null]);
  const [status, setStatus] = useState("idle");
  const [msg, setMsg] = useState("");

  const setFile = (i, f) => setFiles((prev) => prev.map((x, idx) => (idx === i ? f : x)));

  const handleUpload = async () => {
    const valid = files.filter(Boolean);
    if (valid.length === 0) {
      setMsg("Selecione ao menos um arquivo.");
      return;
    }
    try {
      setStatus("uploading");
      setMsg("Enviando arquivos...");
      const uploaded = await Promise.all(valid.map((f) => base44.integrations.Core.UploadFile({ file: f })));
      const urls = uploaded.map((u) => u.file_url);

      const stockRows = [];
      const comprasRows = [];
      const consumoRows = [];
      const quimicosRows = [];
      for (let i = 0; i < urls.length; i++) {
        setMsg(`Lendo arquivo ${i + 1} de ${urls.length}...`);
        const res = await base44.integrations.Core.ExtractDataFromUploadedFile({ file_url: urls[i], json_schema: DETECT_SCHEMA });
        const rows = Array.isArray(res.output) ? res.output : [];
        if (rows.some((r) => r["Estoque Smart"] != null || r["Estoque Eadi"] != null)) quimicosRows.push(...rows);
        else if (rows.some((r) => r["Familia"])) stockRows.push(...rows);
        else if (rows.some((r) => r["Tp.movto"] && r["Qtd.movimentada"])) consumoRows.push(...rows);
        else if (rows.some((r) => r["Produto"])) comprasRows.push(...rows);
      }

      const parts = [];
      if (stockRows.length) {
        setMsg("Reconstruindo famílias, cores e produtos...");
        const model = buildStockModel(stockRows);
        const r = await persistStockModel(model, base44);
        parts.push(`${r.families} famílias, ${r.colors} cores, ${r.products} produtos`);
      }
      if (comprasRows.length) {
        setMsg("Aplicando compras (Qtd. Aberto) ao estoque total...");
        const r = await applyCompras(comprasRows, base44);
        parts.push(`${r.rows} itens de compra em ${r.products} produtos`);
      }
      if (consumoRows.length) {
        setMsg("Calculando consumo, cobertura e sugestão de compra...");
        const r = await applyConsumo(consumoRows, base44);
        parts.push(`${r.rows} movimentos de consumo em ${r.products} produtos`);
      }
      if (quimicosRows.length) {
        setMsg("Importando químicos...");
        const model = buildQuimicosModel(quimicosRows);
        const r = await persistQuimicosModel(model, base44);
        parts.push(`${r.families} famílias químicas, ${r.products} itens`);
      }

      if (!stockRows.length && !comprasRows.length && !consumoRows.length && !quimicosRows.length) {
        setStatus("error");
        setMsg("Nenhum arquivo reconhecido (estoque, compras ou consumo) foi encontrado.");
        return;
      }
      setStatus("done");
      setMsg(`Dados atualizados: ${parts.join(" · ")}.`);
      setFiles([null, null, null, null]);
      onDone && onDone();
    } catch (e) {
      setStatus("error");
      setMsg(e.message || "Erro ao processar arquivos.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Atualizar dados do estoque</DialogTitle>
          <DialogDescription>
            Envie os arquivos de estoque (coluna "Familia"), compras ("Produto" e "Qtd. Aberto") e/ou consumo ("Tp.movto" e "Qtd.movimentada"). As compras somam ao estoque total; o consumo gera cobertura e sugestão de compra (lead-time 90 dias).
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          {files.map((f, i) => (
            <label key={i} className="border-2 border-dashed border-slate-300 rounded-lg p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-estoque-blue min-h-[110px]">
              <input type="file" className="hidden" onChange={(e) => setFile(i, e.target.files[0])} />
              {f ? (
                <>
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                  <span className="text-xs text-slate-600 text-center truncate w-full px-1">{f.name}</span>
                </>
              ) : (
                <>
                  <FileUp className="w-6 h-6 text-slate-400" />
                  <span className="text-xs text-slate-400">Arquivo {i + 1}</span>
                </>
              )}
            </label>
          ))}
        </div>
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
            {status === "uploading" ? "Processando..." : "Atualizar dashboard"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}