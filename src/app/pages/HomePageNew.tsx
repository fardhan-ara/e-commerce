import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router";
import { SlidersHorizontal, X, ArrowUpDown, Search } from "lucide-react";
import { ProductCard } from "../components/ProductCard";
import { productsService } from '../services/productsService';
import { Product } from '../data/mockData';

const PRICE_RANGES = [
  { label: "Semua Harga", min: 0, max: Infinity },
  { label: "< Rp100.000", min: 0, max: 100000 },
  { label: "Rp100k – Rp500k", min: 100000, max: 500000 },
  { label: "Rp500k – Rp1jt", min: 500000, max: 1000000 },
  { label: "> Rp1.000.000", min: 1000000, max: Infinity },
];

const SORT_OPTIONS = [
  { label: "Relevansi", value: "newest" },
  { label: "Harga Terendah", value: "price-asc" },
  { label: "Harga Tertinggi", value: "price-desc" },
  { label: "Rating Tertinggi", value: "rating" },
  { label: "Terlaris", value: "popular" },
];

type SortValue = "newest" | "price-asc" | "price-desc" | "rating" | "popular";

export function HomePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const searchQuery = searchParams.get("search") || "";

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedPriceIdx, setSelectedPriceIdx] = useState(0);
  const [sortBy, setSortBy] = useState<SortValue>("newest");
  const [showFilter, setShowFilter] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [error, setError] = useState<string | null>(null);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const cats = await productsService.getCategories();
        setCategories(["All", ...cats.map(c => c.name)]);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { min, max } = PRICE_RANGES[selectedPriceIdx];
        const result = await productsService.getProducts({
          search: searchQuery || undefined,
          minPrice: min > 0 ? min : undefined,
          maxPrice: max < Infinity ? max : undefined,
          sortBy,
          page: 1,
          limit: 50,
        });
        setProducts(result.products);
      } catch (err: any) {
        console.error('Failed to fetch products:', err);
        setError('Gagal memuat produk. Silakan coba lagi.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, [searchQuery, selectedPriceIdx, sortBy]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;
      return matchesCategory;
    });
  }, [products, selectedCategory]);

  const hasActiveFilter = selectedCategory !== "All" || selectedPriceIdx !== 0;
  const activeFilterCount = (selectedCategory !== "All" ? 1 : 0) + (selectedPriceIdx !== 0 ? 1 : 0);

  const resetFilters = () => {
    setSelectedCategory("All");
    setSelectedPriceIdx(0);
    setSortBy("newest");
    navigate("/");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="mb-6">
        {searchQuery && (
          <div className="flex items-center gap-3 mb-4">
            <Search className="w-5 h-5 text-gray-400" />
            <div>
              <p className="font-bold text-lg">
                Hasil untuk "{searchQuery}"
              </p>
              <p className="text-sm text-gray-500">{filteredProducts.length} produk ditemukan</p>
            </div>
            <button onClick={resetFilters} className="ml-auto text-sm text-gray-500 hover:text-black flex items-center gap-1">
              <X className="w-4 h-4" /> Hapus pencarian
            </button>
          </div>
        )}

        <h1 className="text-3xl font-bold mb-6">Discover Products</h1>
      </div>

      {/* Toolbar: Filter + Sort */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <button
          onClick={() => setShowFilter(!showFilter)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-colors ${
            hasActiveFilter
              ? "bg-black text-white border-black"
              : "border-gray-300 hover:bg-gray-50"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filter
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 bg-white text-black text-xs rounded-full flex items-center justify-center font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-gray-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortValue)}
            className="text-sm border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black bg-white"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilter && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 mb-5">
          <div className="flex items-center justify-between mb-4">
            <span className="font-semibold text-sm">Filter Produk</span>
            {hasActiveFilter && (
              <button
                onClick={() => { setSelectedCategory("All"); setSelectedPriceIdx(0); }}
                className="text-xs text-red-500 flex items-center gap-1 hover:underline"
              >
                <X className="w-3 h-3" /> Reset
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Kategori</p>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      selectedCategory === cat
                        ? "bg-black text-white"
                        : "bg-white border border-gray-300 hover:bg-gray-100"
                    }`}
                  >
                    {cat === "All" ? "Semua" : cat}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Rentang Harga</p>
              <div className="flex flex-wrap gap-2">
                {PRICE_RANGES.map((range, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedPriceIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      selectedPriceIdx === idx
                        ? "bg-black text-white"
                        : "bg-white border border-gray-300 hover:bg-gray-100"
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Grid */}
      {isLoading ? (
        <div className="text-center py-16">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
          <p className="mt-4 text-gray-600">Loading products...</p>
        </div>
      ) : error ? (
        <div className="text-center py-16">
          <p className="text-red-600 text-lg">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
          >
            Retry
          </button>
        </div>
      ) : filteredProducts.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <p className="text-center text-sm text-gray-400 mt-6">
            Menampilkan {filteredProducts.length} produk
          </p>
        </>
      ) : (
        <div className="text-center py-20">
          <p className="text-4xl mb-4">🔍</p>
          <p className="text-gray-600 font-medium mb-2">Produk tidak ditemukan</p>
          <p className="text-gray-400 text-sm mb-6">Coba ubah filter atau kata kunci pencarian</p>
          <button
            onClick={resetFilters}
            className="px-5 py-2.5 bg-black text-white rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors"
          >
            Reset Semua Filter
          </button>
        </div>
      )}
    </div>
  );
}
