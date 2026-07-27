import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileUp, Loader2, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { applyQuimicosCompras } from "@/lib/estoqueImport";

const COMPRAS_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    properties: {
      "Núm.OC": { type: "string" },
      "Produto": { type: "string" },
      "Descrição do produto": { type: "string" },
      "Qtd. Aberto": { type: "number" },
      "Dt.Entrega": { type: "string" }
    },
    additionalProperties: true
  }
};

export default function QuimicosComprasDialog({ open, onOpenChange, onDone }) {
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
      setMsg("Extraindo ordens de compra...");
      const res = await base44.integrations.Core.ExtractDataFromUploadedFile({ file_url: up.file_url, json_schema: COMPRAS_SCHEMA });
      const rows = Array.isArray(res.output) ? res.output : [];
      if (!rows.length) {
        setStatus("error");
        setMsg("Nenhuma ordem encontrada no arquivo.");
        return;
      }
      setMsg("Aplicando compras aos itens químicos...");
      const r = await applyQuimicosCompras(rows, base44);
      setStatus("done");
      setMsg(`${r.orders} ordens importadas${r.stubs ? ` · ${r.stubs} novos itens criados` : ""}.`);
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
          <DialogTitle>Compras — Químicos</DialogTitle>
          <DialogDescription>
            Envie o arquivo de ordens de compra (colunas "Produto", "Qtd. Aberto" e "Dt.Entrega"). Itens sem estoque serão criados automaticamente.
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
              <span className="text-xs text-slate-400">Selecionar arquivo de compras</span>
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
            {status === "uploading" ? "Processando..." : "Importar compras"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}