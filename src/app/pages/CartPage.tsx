import { useState } from "react";
import { Minus, Plus, Trash2, Tag, X } from "lucide-react";
import { useNavigate } from "react-router";
import { useCart } from "../context/CartContext";
import { toast } from "sonner";

export function CartPage() {
  const navigate = useNavigate();
  const {
    items, updateQuantity, removeFromCart,
    subtotal, discount, total,
    couponCode, couponDiscount, applyCoupon, removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(price);

  const handleApplyCoupon = () => {
    if (!couponInput.trim()) return;
    const success = applyCoupon(couponInput);
    if (success) {
      toast.success(`Kupon "${couponInput.toUpperCase()}" berhasil dipakai! Diskon ${couponDiscount || ""}%`);
      setCouponInput("");
    } else {
      toast.error("Kode kupon tidak valid.");
    }
  };

  const handleRemove = (productId: string, name: string) => {
    removeFromCart(productId);
    toast.info(`"${name}" dihapus dari keranjang`);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h1 className="text-2xl font-bold mb-2">Keranjang kamu kosong</h1>
        <p className="text-gray-500 mb-8">Yuk, tambahkan produk ke keranjang dulu!</p>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          Mulai Belanja
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Keranjang Belanja ({items.length} item)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map((item, index) => (
            <div
              key={`${item.product.id}-${index}`}
              className="flex gap-4 bg-white border border-gray-200 rounded-xl p-4"
            >
              <img
                src={item.product.image}
                alt={item.product.name}
                onClick={() => navigate(`/product/${item.product.id}`)}
                className="w-24 h-24 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h3
                  className="font-medium mb-1 cursor-pointer hover:underline line-clamp-2"
                  onClick={() => navigate(`/product/${item.product.id}`)}
                >
                  {item.product.name}
                </h3>
                <div className="text-sm text-gray-500 mb-2 flex flex-wrap gap-2">
                  {item.color && (
                    <span className="px-2 py-0.5 bg-gray-100 rounded-full">{item.color}</span>
                  )}
                  {item.size && (
                    <span className="px-2 py-0.5 bg-gray-100 rounded-full">Size {item.size}</span>
                  )}
                </div>
                <p className="font-bold text-lg">{formatPrice(item.product.price)}</p>
              </div>

              <div className="flex flex-col items-end justify-between shrink-0">
                <button
                  onClick={() => handleRemove(item.product.id, item.product.name)}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                    className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-8 text-center font-semibold">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                    className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-gray-200 rounded-xl p-6 sticky top-20 space-y-4">
            <h2 className="text-xl font-bold">Ringkasan Pesanan</h2>

            {/* Coupon */}
            <div>
              <p className="text-sm font-medium mb-2 flex items-center gap-1">
                <Tag className="w-4 h-4" /> Kode Kupon
              </p>
              {couponCode ? (
                <div className="flex items-center justify-between px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
                  <div>
                    <span className="font-mono font-bold text-green-700 text-sm">{couponCode}</span>
                    <span className="text-green-600 text-xs ml-2">(-{couponDiscount}%)</span>
                  </div>
                  <button onClick={removeCoupon} className="text-green-600 hover:text-red-500 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
                    placeholder="Masukkan kode kupon"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    className="px-3 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                  >
                    Pakai
                  </button>
                </div>
              )}
              <p className="text-xs text-gray-400 mt-1">Coba: DISKON10 · HEMAT20 · SHOPHUB15</p>
            </div>

            <div className="border-t border-gray-100 pt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Diskon Kupon ({couponDiscount}%)</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Ongkos Kirim</span>
                <span className="text-green-600 font-medium">GRATIS</span>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between text-lg font-bold mb-4">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
              <button
                onClick={() => navigate("/checkout")}
                className="w-full py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
              >
                Lanjut ke Checkout
              </button>
              <button
                onClick={() => navigate("/")}
                className="w-full mt-2 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors text-sm"
              >
                Lanjut Belanja
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
