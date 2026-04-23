import { useState, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router";
import { SlidersHorizontal, X, ArrowUpDown, Search } from "lucide-react";
import { products } from "../data/mockData";
import { ProductCard } from "../components/ProductCard";
import { ProductGridSkeleton } from "../components/ProductSkeleton";
import { HeroBanner } from "../components/HeroBanner";
import { FlashSaleSection } from "../components/FlashSaleSection";
import { BestSellerSection } from "../components/BestSellerSection";
import { NewArrivalSection } from "../components/NewArrivalSection";
import { CategoryBar } from "../components/CategoryBar";

const PRICE_RANGES = [
  { label: "Semua Harga", min: 0, max: Infinity },
  { label: "< Rp100.000", min: 0, max: 100000 },
  { label: "Rp100k – Rp500k", min: 100000, max: 500000 },
  { label: "Rp500k – Rp1jt", min: 500000, max: 1000000 },
  { label: "> Rp1.000.000", min: 1000000, max: Infinity },
];

const SORT_OPTIONS = [
  { label: "Relevansi", value: "default" },
  { label: "Harga Terendah", value: "price-asc" },
  { label: "Harga Tertinggi", value: "price-desc" },
  { label: "Rating Tertinggi", value: "rating" },
  { label: "Terlaris", value: "sold" },
  { label: "Terbaru", value: "new" },
];

type SortValue = "default" | "price-asc" | "price-desc" | "rating" | "sold" | "new";

export function HomePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const searchQuery = searchParams.get("search") || "";
  const filterParam = searchParams.get("filter") || "";

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedPriceIdx, setSelectedPriceIdx] = useState(0);
  const [sortBy, setSortBy] = useState<SortValue>("default");
  const [showFilter, setShowFilter] = useState(false);
  const [isLoading] = useState(false);

  // Jika ada filter param dari hero banner, tampilkan section produk langsung
  const isFilterView = !!searchQuery || !!filterParam || selectedCategory !== "All" || selectedPriceIdx !== 0;

  const filteredAndSorted = useMemo(() => {
    const { min, max } = PRICE_RANGES[selectedPriceIdx];

    let result = products.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.category?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
      const matchCategory = selectedCategory === "All" || p.category === selectedCategory;
      const matchPrice = p.price >= min && p.price <= max;
      const matchFilter =
        filterParam === "sale" ? !!p.discount :
        filterParam === "bestseller" ? !!p.isBestSeller :
        filterParam === "new" ? !!p.isNew :
        true;
      return matchSearch && matchCategory && matchPrice && matchFilter;
    });

    switch (sortBy) {
      case "price-asc": result = [...result].sort((a, b) => a.price - b.price); break;
      case "price-desc": result = [...result].sort((a, b) => b.price - a.price); break;
      case "rating": result = [...result].sort((a, b) => b.rating - a.rating); break;
      case "sold": result = [...result].sort((a, b) => b.sold - a.sold); break;
      case "new": result = [...result].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); break;
    }

    return result;
  }, [searchQuery, selectedCategory, selectedPriceIdx, sortBy, filterParam]);

  const hasActiveFilter = selectedCategory !== "All" || selectedPriceIdx !== 0;
  const activeFilterCount = (selectedCategory !== "All" ? 1 : 0) + (selectedPriceIdx !== 0 ? 1 : 0);

  const resetFilters = () => {
    setSelectedCategory("All");
    setSelectedPriceIdx(0);
    setSortBy("default");
    navigate("/");
  };

  const filterLabel =
    filterParam === "sale" ? "⚡ Flash Sale" :
    filterParam === "bestseller" ? "🔥 Best Seller" :
    filterParam === "new" ? "✨ New Arrival" : "";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10">

      {/* Hero Banner — hanya tampil di halaman utama tanpa filter */}
      {!isFilterView && (
        <HeroBanner />
      )}

      {/* Jika tidak ada search/filter, tampilkan sections */}
      {!isFilterView ? (
        <>
          <FlashSaleSection />
          <BestSellerSection />
          <NewArrivalSection />

          {/* Semua Produk */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-black">Semua Produk</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </>
      ) : (
        /* Filter / Search View */
        <section>
          {/* Header */}
          <div className="mb-6">
            {searchQuery ? (
              <div className="flex items-center gap-3 mb-4">
                <Search className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="font-bold text-lg">
                    Hasil untuk "{searchQuery}"
                  </p>
                  <p className="text-sm text-gray-500">{filteredAndSorted.length} produk ditemukan</p>
                </div>
                <button onClick={resetFilters} className="ml-auto text-sm text-gray-500 hover:text-black flex items-center gap-1">
                  <X className="w-4 h-4" /> Hapus pencarian
                </button>
              </div>
            ) : filterLabel ? (
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-bold text-2xl">{filterLabel}</p>
                  <p className="text-sm text-gray-500">{filteredAndSorted.length} produk</p>
                </div>
                <button onClick={resetFilters} className="text-sm text-gray-500 hover:text-black flex items-center gap-1">
                  <X className="w-4 h-4" /> Kembali
                </button>
              </div>
            ) : null}

            {/* Category Bar */}
            <CategoryBar selected={selectedCategory} onChange={setSelectedCategory} />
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
                    {["All", "Electronics", "Fashion", "Home", "Furniture", "Beauty", "Sports"].map((cat) => (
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
            <ProductGridSkeleton count={8} />
          ) : filteredAndSorted.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredAndSorted.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <p className="text-center text-sm text-gray-400 mt-6">
                Menampilkan {filteredAndSorted.length} produk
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
        </section>
      )}
    </div>
  );
}
