import { Star, ShoppingBag, Heart } from "lucide-react";
import { Link } from "react-router";
import { Product } from "../data/mockData";
import { useWishlist } from "../context/WishlistContext";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { toggleWishlist, isWishlisted } = useWishlist();
  const wishlisted = isWishlisted(product.id);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);

  return (
    <div className="group relative bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-md transition-all duration-300">
      {/* Badges */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
        {product.discount && (
          <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-md">
            -{product.discount}%
          </span>
        )}
        {product.isNew && !product.discount && (
          <span className="px-2 py-0.5 bg-purple-500 text-white text-xs font-bold rounded-md">
            NEW
          </span>
        )}
        {product.isBestSeller && !product.discount && !product.isNew && (
          <span className="px-2 py-0.5 bg-orange-500 text-white text-xs font-bold rounded-md">
            TERLARIS
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist(product);
        }}
        className="absolute top-2 right-2 z-10 w-8 h-8 bg-white rounded-full shadow-sm flex items-center justify-center hover:scale-110 transition-transform"
      >
        <Heart
          className={`w-4 h-4 transition-colors ${
            wishlisted ? "fill-red-500 text-red-500" : "text-gray-400"
          }`}
        />
      </button>

      <Link to={`/product/${product.id}`} className="block">
        {/* Image */}
        <div className="aspect-square overflow-hidden bg-gray-50">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>

        {/* Info */}
        <div className="p-3">
          <h3 className="font-medium text-sm mb-2 line-clamp-2 min-h-[40px] text-gray-800">
            {product.name}
          </h3>

          {/* Price */}
          <div className="flex items-baseline gap-1.5 flex-wrap mb-2">
            <span className="font-bold text-base text-gray-900">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-gray-400 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Rating & Sold */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
              <span className="font-medium text-gray-700">{product.rating}</span>
              <span>({product.reviewCount})</span>
            </div>
            <div className="flex items-center gap-1">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{product.sold.toLocaleString("id-ID")}</span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
