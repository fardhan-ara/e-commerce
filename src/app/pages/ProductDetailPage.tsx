import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Star, ShoppingBag, Minus, Plus, Heart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import { productsService } from '../services/productsService';
import { Product } from '../data/mockData';
import { toast } from "sonner";

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | undefined>();
  const [selectedColor, setSelectedColor] = useState<string | undefined>();
  const [quantity, setQuantity] = useState(1);
  const [reviewSort, setReviewSort] = useState<"recent" | "best">("recent");

  // Fetch product detail
  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      
      setIsLoading(true);
      setError(null);
      try {
        const data = await productsService.getProductById(id);
        setProduct(data);
      } catch (err: any) {
        console.error('Failed to fetch product:', err);
        setError('Produk tidak ditemukan');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
        <p className="mt-4 text-gray-600">Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">{error || 'Product not found'}</h1>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
        >
          Back to home
        </button>
      </div>
    );
  }

  const productReviews = product.reviews || [];
  const images = product.images || [product.image];

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const sortedReviews = [...productReviews].sort((a, b) => {
    if (reviewSort === "recent") {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
    return b.rating - a.rating;
  });

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Silakan login terlebih dahulu');
      navigate('/auth');
      return;
    }

    try {
      await addToCart(product, quantity, selectedSize, selectedColor);
      toast.success("Produk ditambahkan ke keranjang!");
    } catch (err) {
      toast.error('Gagal menambahkan ke keranjang');
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      toast.error('Silakan login terlebih dahulu');
      navigate('/auth');
      return;
    }

    try {
      await addToCart(product, quantity, selectedSize, selectedColor);
      navigate("/checkout");
    } catch (err) {
      toast.error('Gagal menambahkan ke keranjang');
    }
  };

  const handleToggleWishlist = () => {
    toggleWishlist(product);
    if (isWishlisted(product.id)) {
      toast.info("Dihapus dari wishlist");
    } else {
      toast.success("Ditambahkan ke wishlist!");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <button onClick={() => navigate("/")} className="hover:text-black transition-colors">Beranda</button>
        <span>/</span>
        <button onClick={() => navigate(`/?category=${product.category}`)} className="hover:text-black transition-colors">{product.category}</button>
        <span>/</span>
        <span className="text-gray-900 font-medium line-clamp-1">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        <div>
          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4">
            <img
              src={images[selectedImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 ${
                    selectedImage === idx ? "border-black" : "border-transparent"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-4">{product.name}</h1>

          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1">
              <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
              <span className="font-bold">{product.rating}</span>
            </div>
            <span className="text-gray-600">
              {product.reviewCount} reviews
            </span>
            <div className="flex items-center gap-1 text-gray-600">
              <ShoppingBag className="w-5 h-5" />
              <span>{product.sold.toLocaleString()} sold</span>
            </div>
          </div>

          <div className="mb-6">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold">{formatPrice(product.price)}</span>
              {product.originalPrice && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  {product.discount && (
                    <span className="bg-red-100 text-red-600 px-2 py-1 rounded text-sm font-medium">
                      -{product.discount}%
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          {product.description && (
            <p className="text-gray-600 mb-6">{product.description}</p>
          )}

          {product.colors && product.colors.length > 0 && (
            <div className="mb-6">
              <p className="font-medium mb-2">Color</p>
              <div className="flex gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 border-2 rounded-lg transition-colors ${
                      selectedColor === color
                        ? "border-black bg-gray-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes && product.sizes.length > 0 && (
            <div className="mb-6">
              <p className="font-medium mb-2">Size</p>
              <div className="flex gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 border-2 rounded-lg transition-colors ${
                      selectedSize === size
                        ? "border-black bg-gray-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mb-6">
            <p className="font-medium mb-2">Stock: {product.stock} available</p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-medium w-12 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleAddToCart}
              className="flex-1 px-6 py-3 border-2 border-black rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Tambah ke Keranjang
            </button>
            <button
              onClick={handleBuyNow}
              className="flex-1 px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
            >
              Beli Sekarang
            </button>
            <button
              onClick={handleToggleWishlist}
              className={`p-3 border-2 rounded-lg transition-colors ${
                isWishlisted(product.id)
                  ? "border-red-400 bg-red-50"
                  : "border-gray-300 hover:border-gray-400"
              }`}
            >
              <Heart className={`w-5 h-5 ${
                isWishlisted(product.id) ? "fill-red-500 text-red-500" : "text-gray-500"
              }`} />
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="border-t border-gray-200 pt-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Customer Reviews</h2>
          <select
            value={reviewSort}
            onChange={(e) => setReviewSort(e.target.value as "recent" | "best")}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="recent">Most Recent</option>
            <option value="best">Highest Rating</option>
          </select>
        </div>

        <div className="space-y-6">
          {productReviews && productReviews.length > 0 ? (
            sortedReviews.map((review: any) => (
              <div key={review.id} className="border-b border-gray-200 pb-6">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium">{review.user?.name || 'Anonymous'}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < review.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(review.createdAt).toLocaleDateString("id-ID")}
                  </span>
                </div>
                <p className="text-gray-700">{review.comment}</p>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 py-8">No reviews yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
