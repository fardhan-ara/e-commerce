import { useNavigate } from "react-router";
import { products } from "../data/mockData";
import { ProductCard } from "./ProductCard";
import { TrendingUp, ArrowRight } from "lucide-react";

export function BestSellerSection() {
  const navigate = useNavigate();
  const bestSellers = products
    .filter((p) => p.isBestSeller)
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 4);

  if (bestSellers.length === 0) return null;

  return (
    <section>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-black">Best Seller</h2>
            <p className="text-xs text-gray-500">Paling banyak dibeli minggu ini</p>
          </div>
        </div>
        <button
          onClick={() => navigate("/?filter=bestseller")}
          className="flex items-center gap-1 text-sm font-medium text-orange-500 hover:text-orange-600 transition-colors"
        >
          Lihat Semua <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {bestSellers.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
