import { useState } from "react";
import { useNavigate } from "react-router";
import { useCart } from "../context/CartContext";
import { useOrders } from "../context/OrderContext";
import { useAuth } from "../context/AuthContext";
import { Check } from "lucide-react";

const KURIR = [
  { id: "jne", label: "JNE Reguler", eta: "2-3 hari" },
  { id: "jnt", label: "J&T Express", eta: "1-2 hari" },
  { id: "sicepat", label: "SiCepat BEST", eta: "1-2 hari" },
];

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, discount, total, couponCode, couponDiscount, clearCart } = useCart();
  const { addOrder } = useOrders();
  const { user } = useAuth();

  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderId, setOrderId] = useState("");

  const [formData, setFormData] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    kurir: "jne",
    paymentMethod: "transfer-bank",
  });

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(price);

  const selectedKurir = KURIR.find((k) => k.id === formData.kurir)!;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const order = addOrder({
      items,
      subtotal,
      discount,
      total,
      couponCode,
      shippingAddress: {
        fullName: formData.fullName,
        address: formData.address,
        city: formData.city,
        postalCode: formData.postalCode,
        phone: formData.phone,
      },
      kurir: selectedKurir.label,
      paymentMethod: formData.paymentMethod,
    });

    setOrderId(order.id);
    setIsProcessing(false);
    setOrderComplete(true);
    clearCart();

    setTimeout(() => navigate("/orders"), 4000);
  };

  const inputClass = "w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm";

  if (items.length === 0 && !orderComplete) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Keranjang kamu kosong</h1>
        <button onClick={() => navigate("/")} className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800">
          Mulai Belanja
        </button>
      </div>
    );
  }

  if (orderComplete) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-green-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
          <Check className="w-10 h-10 text-green-500" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Pesanan Berhasil!</h1>
        <p className="text-gray-500 mb-1">ID Pesanan: <span className="font-mono font-bold text-black">{orderId}</span></p>
        <p className="text-gray-500 mb-6">Konfirmasi dikirim ke <span className="font-medium">{formData.email}</span></p>
        <p className="text-sm text-gray-400">Mengalihkan ke riwayat pesanan...</p>
        <button onClick={() => navigate("/orders")} className="mt-4 px-6 py-2.5 bg-black text-white rounded-lg text-sm hover:bg-gray-800">
          Lihat Pesanan Sekarang
        </button>
      </div>
    );
  }

  const steps = ["Pengiriman", "Pembayaran", "Review"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      {/* Step Indicator */}
      <div className="flex items-center justify-center mb-8">
        {steps.map((label, idx) => {
          const num = idx + 1;
          return (
            <div key={label} className="flex items-center">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  step > num ? "bg-green-500 text-white" : step === num ? "bg-black text-white" : "bg-gray-200 text-gray-500"
                }`}>
                  {step > num ? <Check className="w-4 h-4" /> : num}
                </div>
                <span className={`text-sm font-medium ${step >= num ? "text-black" : "text-gray-400"}`}>{label}</span>
              </div>
              {idx < steps.length - 1 && (
                <div className={`w-12 h-0.5 mx-2 transition-colors ${step > num ? "bg-green-500" : "bg-gray-200"}`} />
              )}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Step 1: Pengiriman */}
            {step === 1 && (
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h2 className="text-xl font-bold mb-5">Informasi Pengiriman</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Nama Lengkap *</label>
                    <input type="text" required value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className={inputClass} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Email *</label>
                      <input type="email" required value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Nomor HP *</label>
                      <input type="tel" required value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="08xxxxxxxxxx" className={inputClass} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Alamat Lengkap *</label>
                    <textarea required value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      rows={3} placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
                      className={inputClass} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Kota *</label>
                      <input type="text" required value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Kode Pos *</label>
                      <input type="text" required value={formData.postalCode}
                        onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                        className={inputClass} />
                    </div>
                  </div>

                  {/* Pilih Kurir */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Pilih Kurir *</label>
                    <div className="space-y-2">
                      {KURIR.map((k) => (
                        <label key={k.id} className={`flex items-center justify-between p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                          formData.kurir === k.id ? "border-black bg-gray-50" : "border-gray-200 hover:border-gray-300"
                        }`}>
                          <div className="flex items-center gap-3">
                            <input type="radio" name="kurir" value={k.id}
                              checked={formData.kurir === k.id}
                              onChange={(e) => setFormData({ ...formData, kurir: e.target.value })}
                              className="w-4 h-4" />
                            <span className="font-medium text-sm">{k.label}</span>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500">{k.eta}</p>
                            <p className="text-sm font-medium text-green-600">GRATIS</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                <button type="button" onClick={() => setStep(2)}
                  className="mt-6 w-full py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors">
                  Lanjut ke Pembayaran
                </button>
              </div>
            )}

            {/* Step 2: Pembayaran */}
            {step === 2 && (
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h2 className="text-xl font-bold mb-5">Metode Pembayaran</h2>
                <div className="space-y-2 mb-6">
                  {[
                    { id: "transfer-bank", label: "Transfer Bank", desc: "BCA, Mandiri, BNI, BRI" },
                    { id: "kartu-kredit", label: "Kartu Kredit / Debit", desc: "VISA, Mastercard" },
                    { id: "e-wallet", label: "E-Wallet", desc: "GoPay, OVO, Dana, ShopeePay" },
                    { id: "cod", label: "Bayar di Tempat (COD)", desc: "Bayar saat barang tiba" },
                  ].map((method) => (
                    <label key={method.id} className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                      formData.paymentMethod === method.id ? "border-black bg-gray-50" : "border-gray-200 hover:border-gray-300"
                    }`}>
                      <input type="radio" name="payment" value={method.id}
                        checked={formData.paymentMethod === method.id}
                        onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                        className="w-4 h-4" />
                      <div>
                        <p className="font-medium text-sm">{method.label}</p>
                        <p className="text-xs text-gray-500">{method.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(1)}
                    className="flex-1 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors text-sm">
                    Kembali
                  </button>
                  <button type="button" onClick={() => setStep(3)}
                    className="flex-1 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors text-sm">
                    Review Pesanan
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h2 className="text-xl font-bold mb-5">Review Pesanan</h2>
                <div className="space-y-4 mb-6">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm font-semibold mb-1">Alamat Pengiriman</p>
                    <p className="text-sm text-gray-600">{formData.fullName}</p>
                    <p className="text-sm text-gray-600">{formData.phone}</p>
                    <p className="text-sm text-gray-600">{formData.address}, {formData.city} {formData.postalCode}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg flex justify-between items-center">
                    <div>
                      <p className="text-sm font-semibold mb-1">Kurir</p>
                      <p className="text-sm text-gray-600">{selectedKurir.label} · {selectedKurir.eta}</p>
                    </div>
                    <p className="text-sm font-medium text-green-600">GRATIS</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm font-semibold mb-1">Metode Pembayaran</p>
                    <p className="text-sm text-gray-600 capitalize">{formData.paymentMethod.replace(/-/g, " ")}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(2)}
                    className="flex-1 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors text-sm">
                    Kembali
                  </button>
                  <button type="submit" disabled={isProcessing}
                    className="flex-1 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed">
                    {isProcessing ? "Memproses..." : "Buat Pesanan"}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-gray-200 rounded-xl p-6 sticky top-20">
            <h2 className="text-xl font-bold mb-4">Ringkasan Pesanan</h2>
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
              {items.map((item, index) => (
                <div key={`${item.product.id}-${index}`} className="flex gap-3">
                  <img src={item.product.image} alt={item.product.name}
                    className="w-14 h-14 object-cover rounded-lg shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-2">{item.product.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    <p className="text-sm font-bold">{formatPrice(item.product.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-4 space-y-2">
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
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-100">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
