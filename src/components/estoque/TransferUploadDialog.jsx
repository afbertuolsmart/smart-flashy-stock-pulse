import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileUp, Loader2, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { buildTransferModel, persistTransferModel, TRANSFER_SCHEMA } from "@/lib/estoqueImport";

export default function TransferUploadDialog({ open, onOpenChange, onDone }) {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [msg, setMsg] = useState("");

  const handleUpload = async () => {
    if (!file) {
      setMsg("Selecione um arquivo.");
      return;
    }
    try {
      setStatus("uploading");
      setMsg("Enviando arquivo...");
      const up = await base44.integrations.Core.UploadFile({ file });
      setMsg("Extraindo dados...");
      const res = await base44.integrations.Core.ExtractDataFromUploadedFile({ file_url: up.file_url, json_schema: TRANSFER_SCHEMA });
      const rows = Array.isArray(res.output) ? res.output : [];
      if (!rows.length) {
        setStatus("error");
        setMsg("Nenhum item encontrado no arquivo.");
        return;
      }
      setMsg("Salvando famílias e itens...");
      const model = buildTransferModel(rows);
      const r = await persistTransferModel(model, base44);
      setStatus("done");
      setMsg(`Importado: ${r.families} famílias e ${r.products} itens.`);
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
          <DialogTitle>Estoque — Transfer</DialogTitle>
          <DialogDescription>
            Envie o arquivo de estoque (colunas "Item", "Familia" e "Estoque").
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
              <span className="text-xs text-slate-400">Selecionar arquivo de estoque</span>
            </>
          )}
        </label>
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
            {status === "uploading" ? "Processando..." : "Importar estoque"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}