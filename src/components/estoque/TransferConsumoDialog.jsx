import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileUp, Loader2, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { applyTransferConsumo, CONSUMO_SCHEMA } from "@/lib/estoqueImport";

export default function TransferConsumoDialog({ open, onOpenChange, onDone }) {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [msg, setMsg] = useState("");
  const [months, setMonths] = useState(12);

  const handleUpload = async () => {
    if (!file) {
      setMsg("Selecione um arquivo.");
      return;
    }
    try {
      setStatus("uploading");
      setMsg("Enviando arquivo...");
      const up = await base44.integrations.Core.UploadFile({ file });
      setMsg("Extraindo movimentos de consumo...");
      const res = await base44.integrations.Core.ExtractDataFromUploadedFile({ file_url: up.file_url, json_schema: CONSUMO_SCHEMA });
      const rows = Array.isArray(res.output) ? res.output : [];
      if (!rows.length) {
        setStatus("error");
        setMsg("Nenhum movimento de consumo encontrado no arquivo.");
        return;
      }
      setMsg("Calculando consumo, cobertura e sugestão de compra...");
      const r = await applyTransferConsumo(rows, base44, { months });
      setStatus("done");
      setMsg(`Consumo aplicado: ${r.rows} movimentos · ${r.matched}/${r.products} itens Transfer matched.`);
      setFile(null);
      onDone && onDone();
    } catch (e) {
      setStatus("error");
      setMsg(e.message || "Erro ao processar arquivo.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Consumo — Transfer</DialogTitle>
          <DialogDescription>
            Envie o relatório de movimentos de consumo (colunas "Tp.movto", "Dt.movto", "Produto" e "Qtd.movimentada"). Informe o período para calcular consumo médio mensal, cobertura e sugestão de compra (lead-time 90 dias).
          </DialogDescription>
        </DialogHeader>
        <label className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-purple-500 min-h-[140px]">
          <input type="file" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
          {file ? (
            <>
              <CheckCircle2 className="w-7 h-7 text-green-500" />
              <span className="text-xs text-slate-600 text-center truncate w-full px-2">{file.name}</span>
            </>
          ) : (
            <>
              <FileUp className="w-7 h-7 text-slate-400" />
              <span className="text-xs text-slate-400">Selecionar arquivo de consumo</span>
            </>
          )}
        </label>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-600">Período do arquivo (meses):</span>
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
            {status === "uploading" ? "Processando..." : "Importar consumo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}