export function formatNumber(n) {
  if (n === null || n === undefined || n === "") return "--";
  let num = n;
  if (typeof n === "string") {
    num = parseFloat(n.replace(/\./g, "").replace(",", "."));
  }
  if (typeof num !== "number" || isNaN(num)) return String(n);
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(num);
}