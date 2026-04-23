import { useNavigate } from "react-router";
import { products } from "../data/mockData";
import { ProductCard } from "./ProductCard";
import { Sparkles, ArrowRight } from "lucide-react";

export function NewArrivalSection() {
  const navigate = useNavigate();
  const newProducts = products
    .filter((p) => p.isNew)
    .slice(0, 4);

  if (newProducts.length === 0) return null;

  return (
    <section>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-black">New Arrival</h2>
            <p className="text-xs text-gray-500">Produk terbaru yang baru masuk</p>
          </div>
        </div>
        <button
          onClick={() => navigate("/?filter=new")}
          className="flex items-center gap-1 text-sm font-medium text-purple-500 hover:text-purple-600 transition-colors"
        >
          Lihat Semua <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {newProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
