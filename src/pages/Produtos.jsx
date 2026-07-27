import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import DashboardHeader from "@/components/estoque/DashboardHeader";
import ProductTable from "@/components/estoque/ProductTable";
import { ArrowLeft } from "lucide-react";

export default function Produtos() {
  const { familyId, colorId } = useParams();
  const [family, setFamily] = useState(null);
  const [color, setColor] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      try { setFamily(await base44.entities.Family.get(familyId)); } catch (e) { setFamily(null); }
      try { setColor(await base44.entities.Color.get(colorId)); } catch (e) { setColor(null); }
      const ps = await base44.entities.Product.filter({ color_id: colorId });
      setProducts(ps);
      setLoading(false);
    })();
  }, [familyId, colorId]);

  return (
    <div className="min-h-screen bg-estoque-bg">
      <DashboardHeader searchValue={search} onSearchChange={setSearch} searchPlaceholder="Buscar família..." />
      <main className="max-w-7xl mx-auto px-6 py-6">
        <Link to={`/familia/${familyId}`} className="inline-flex items-center gap-1.5 text-estoque-muted hover:text-white text-sm mb-4">
          <ArrowLeft className="w-4 h-4" /> Voltar para cores
        </Link>
        {loading ? (
          <div className="text-estoque-muted text-center py-20">Carregando...</div>
        ) : (
          <ProductTable products={products} colorName={color ? color.name : ""} />
        )}
      </main>
    </div>
  );
}