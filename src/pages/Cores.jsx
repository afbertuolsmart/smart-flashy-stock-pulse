import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import DashboardHeader from "@/components/estoque/DashboardHeader";
import ColorCard from "@/components/estoque/ColorCard";
import { ChevronRight } from "lucide-react";

export default function Cores() {
  const { familyId } = useParams();
  const navigate = useNavigate();
  const [family, setFamily] = useState(null);
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const fam = await base44.entities.Family.get(familyId);
        setFamily(fam);
      } catch (e) { setFamily(null); }
      const cs = await base44.entities.Color.filter({ family_id: familyId });
      setColors(cs);
      setLoading(false);
    })();
  }, [familyId]);

  const filtered = colors.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-estoque-bg">
      <DashboardHeader searchValue={search} onSearchChange={setSearch} searchPlaceholder="Buscar cor..." />
      <main className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex items-center gap-1.5 text-estoque-muted text-sm mb-4">
          <Link to="/" className="hover:text-white">Todas as famílias</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-white">escolha a cor</span>
        </div>
        <h2 className="text-white font-semibold mb-4">
          {family ? family.name : ""} <span className="text-estoque-muted font-normal">({colors.length} cores)</span>
        </h2>
        {loading ? (
          <div className="text-estoque-muted text-center py-20">Carregando...</div>
        ) : filtered.length === 0 ? (
          <div className="text-estoque-muted text-center py-20">Nenhuma cor encontrada.</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((c) => (
              <ColorCard key={c.id} color={c} onOpen={() => navigate(`/familia/${familyId}/cor/${c.id}`)} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}