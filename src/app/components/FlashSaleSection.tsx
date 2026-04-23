import { useNavigate } from "react-router";
import { products } from "../data/mockData";
import { ProductCard } from "./ProductCard";
import { Zap, ArrowRight } from "lucide-react";

export function FlashSaleSection() {
  const navigate = useNavigate();
  const saleProducts = products
    .filter((p) => p.discount && p.discount >= 20)
    .sort((a, b) => (b.discount ?? 0) - (a.discount ?? 0))
    .slice(0, 4);

  if (saleProducts.length === 0) return null;

  return (
    <section>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4 text-white fill-white" />
          </div>
          <div>
            <h2 className="text-xl font-black">Flash Sale</h2>
            <p className="text-xs text-gray-500">Diskon besar, stok terbatas!</p>
          </div>
        </div>
        <button
          onClick={() => navigate("/?filter=sale")}
          className="flex items-center gap-1 text-sm font-medium text-red-500 hover:text-red-600 transition-colors"
        >
          Lihat Semua <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {saleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
