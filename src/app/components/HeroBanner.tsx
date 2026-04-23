import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SLIDES = [
  {
    id: 1,
    title: "Flash Sale Hari Ini",
    subtitle: "Diskon hingga 40% untuk produk pilihan. Jangan sampai kehabisan!",
    cta: "Belanja Sekarang",
    filter: "sale",
    bg: "from-gray-900 to-gray-700",
    badge: "⚡ Flash Sale",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
  },
  {
    id: 2,
    title: "Koleksi Fashion Terbaru",
    subtitle: "Tampil stylish dengan koleksi fashion premium pilihan editor kami.",
    cta: "Lihat Koleksi",
    filter: "new",
    bg: "from-slate-800 to-slate-600",
    badge: "✨ New Arrival",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
  },
  {
    id: 3,
    title: "Produk Terlaris Minggu Ini",
    subtitle: "Ribuan pelanggan sudah membuktikan. Sekarang giliran kamu!",
    cta: "Lihat Best Seller",
    filter: "bestseller",
    bg: "from-zinc-900 to-zinc-700",
    badge: "🔥 Best Seller",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
  },
];

export function HeroBanner() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const prev = () => setCurrent((c) => (c - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setCurrent((c) => (c + 1) % SLIDES.length);

  const slide = SLIDES[current];

  return (
    <div className="relative overflow-hidden rounded-2xl">
      <div className={`bg-gradient-to-r ${slide.bg} transition-all duration-700`}>
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-12 sm:py-16">
          <div className="flex items-center justify-between gap-8">
            {/* Text */}
            <div className="flex-1 min-w-0">
              <span className="inline-block px-3 py-1 bg-white/20 text-white text-xs font-semibold rounded-full mb-4">
                {slide.badge}
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4 leading-tight">
                {slide.title}
              </h1>
              <p className="text-gray-300 text-sm sm:text-base mb-8 max-w-md leading-relaxed">
                {slide.subtitle}
              </p>
              <button
                onClick={() => navigate(`/?filter=${slide.filter}`)}
                className="px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-100 transition-colors text-sm"
              >
                {slide.cta} →
              </button>
            </div>

            {/* Image */}
            <div className="hidden sm:block shrink-0">
              <div className="w-48 h-48 lg:w-64 lg:h-64 rounded-2xl overflow-hidden ring-4 ring-white/20">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <button
        onClick={prev}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center text-white transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={next}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center text-white transition-colors"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`rounded-full transition-all duration-300 ${
              i === current ? "w-6 h-2 bg-white" : "w-2 h-2 bg-white/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
