import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Check, Plus, MapPin } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { addressesService, Address, CreateAddressData } from "../services/addressesService";
import { ordersService } from "../services/ordersService";
import { paymentsService } from "../services/paymentsService";
import { toast } from "sonner";

declare global {
  interface Window {
    snap: any;
  }
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, total, clearCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  // Addresses
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);

  // Shipping
  const [shippingMethod, setShippingMethod] = useState("JNE REG");
  const [shippingCost] = useState(15000);

  // Address form
  const [addressForm, setAddressForm] = useState<CreateAddressData>({
    recipient: "",
    phone: "",
    street: "",
    city: "",
    province: "",
    postalCode: "",
    isDefault: false,
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      toast.error("Silakan login terlebih dahulu");
      navigate("/auth");
    }
  }, [isAuthenticated, navigate]);

  // Fetch addresses
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const data = await addressesService.getAddresses();
        setAddresses(data);
        
        // Auto select default address
        const defaultAddr = data.find(a => a.isDefault);
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr.id);
        } else if (data.length > 0) {
          setSelectedAddressId(data[0].id);
        }
      } catch (err) {
        console.error("Failed to fetch addresses:", err);
        toast.error("Gagal memuat alamat");
      } finally {
        setIsLoadingAddresses(false);
      }
    };

    if (isAuthenticated) {
      fetchAddresses();
    }
  }, [isAuthenticated]);

  // Redirect if cart is empty
  if (items.length === 0 && !orderComplete) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      const newAddress = await addressesService.createAddress(addressForm);
      setAddresses([...addresses, newAddress]);
      setSelectedAddressId(newAddress.id);
      setShowAddressForm(false);
      toast.success("Alamat berhasil ditambahkan");
      
      // Reset form
      setAddressForm({
        recipient: "",
        phone: "",
        street: "",
        city: "",
        province: "",
        postalCode: "",
        isDefault: false,
      });
    } catch (err: any) {
      console.error("Failed to add address:", err);
      toast.error(err.response?.data?.error || "Gagal menambahkan alamat");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateOrder = async () => {
    if (!selectedAddressId) {
      toast.error("Pilih alamat pengiriman terlebih dahulu");
      return;
    }

    setIsProcessing(true);

    try {
      // Create order
      const order = await ordersService.createOrder({
        addressId: selectedAddressId,
        shippingMethod,
        shippingCost,
      });

      toast.success("Order berhasil dibuat!");

      // Create payment
      const payment = await paymentsService.createPayment({
        orderId: order.id,
      });

      // Load Midtrans Snap script if not loaded
      if (!window.snap) {
        const script = document.createElement("script");
        script.src = "https://app.sandbox.midtrans.com/snap/snap.js";
        script.setAttribute("data-client-key", import.meta.env.VITE_MIDTRANS_CLIENT_KEY || "");
        document.body.appendChild(script);

        script.onload = () => {
          openMidtransSnap(payment.snapToken, order.id);
        };
      } else {
        openMidtransSnap(payment.snapToken, order.id);
      }
    } catch (err: any) {
      console.error("Failed to create order:", err);
      toast.error(err.response?.data?.error || "Gagal membuat order");
      setIsProcessing(false);
    }
  };

  const openMidtransSnap = (snapToken: string, orderId: string) => {
    window.snap.pay(snapToken, {
      onSuccess: async () => {
        await clearCart();
        setOrderComplete(true);
        setIsProcessing(false);
        toast.success("Pembayaran berhasil!");
        setTimeout(() => {
          navigate(`/orders`);
        }, 2000);
      },
      onPending: () => {
        setIsProcessing(false);
        toast.info("Menunggu pembayaran...");
        navigate(`/orders`);
      },
      onError: () => {
        setIsProcessing(false);
        toast.error("Pembayaran gagal");
      },
      onClose: () => {
        setIsProcessing(false);
        toast.info("Pembayaran dibatalkan");
      },
    });
  };

  if (orderComplete) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-green-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
          <Check className="w-10 h-10 text-green-500" />
        </div>
        <h1 className="text-3xl font-bold mb-4">Order Placed Successfully!</h1>
        <p className="text-gray-600 mb-2">Thank you for your purchase.</p>
        <p className="text-sm text-gray-500">Redirecting to orders page...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
            step >= 1 ? "bg-black text-white" : "bg-gray-200"
          }`}>
            1
          </div>
          <span className={step >= 1 ? "font-medium" : "text-gray-400"}>Alamat</span>
        </div>

        <div className="w-16 h-0.5 bg-gray-300 mx-2" />

        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
            step >= 2 ? "bg-black text-white" : "bg-gray-200"
          }`}>
            2
          </div>
          <span className={step >= 2 ? "font-medium" : "text-gray-400"}>Pengiriman</span>
        </div>

        <div className="w-16 h-0.5 bg-gray-300 mx-2" />

        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
            step >= 3 ? "bg-black text-white" : "bg-gray-200"
          }`}>
            3
          </div>
          <span className={step >= 3 ? "font-medium" : "text-gray-400"}>Pembayaran</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Step 1: Address */}
          {step === 1 && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Alamat Pengiriman</h2>
                <button
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Alamat
                </button>
              </div>

              {showAddressForm && (
                <form onSubmit={handleAddAddress} className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-medium mb-3">Alamat Baru</h3>
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Nama Penerima *"
                      required
                      value={addressForm.recipient}
                      onChange={(e) => setAddressForm({ ...addressForm, recipient: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                    <input
                      type="tel"
                      placeholder="Nomor Telepon *"
                      required
                      value={addressForm.phone}
                      onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                    <textarea
                      placeholder="Alamat Lengkap *"
                      required
                      value={addressForm.street}
                      onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Kota *"
                        required
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        className="px-3 py-2 border rounded-lg text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Provinsi *"
                        required
                        value={addressForm.province}
                        onChange={(e) => setAddressForm({ ...addressForm, province: e.target.value })}
                        className="px-3 py-2 border rounded-lg text-sm"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Kode Pos *"
                      required
                      value={addressForm.postalCode}
                      onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={isProcessing}
                        className="px-4 py-2 bg-black text-white rounded-lg text-sm hover:bg-gray-800 disabled:opacity-50"
                      >
                        {isProcessing ? "Menyimpan..." : "Simpan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {isLoadingAddresses ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
                </div>
              ) : addresses.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <MapPin className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>Belum ada alamat tersimpan</p>
                  <p className="text-sm">Tambahkan alamat pengiriman terlebih dahulu</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`block p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        selectedAddressId === addr.id
                          ? "border-black bg-gray-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        value={addr.id}
                        checked={selectedAddressId === addr.id}
                        onChange={(e) => setSelectedAddressId(e.target.value)}
                        className="sr-only"
                      />
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium">{addr.recipient}</p>
                          <p className="text-sm text-gray-600">{addr.phone}</p>
                          <p className="text-sm text-gray-600 mt-1">
                            {addr.street}, {addr.city}, {addr.province} {addr.postalCode}
                          </p>
                        </div>
                        {addr.isDefault && (
                          <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                            Default
                          </span>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              )}

              <button
                onClick={() => setStep(2)}
                disabled={!selectedAddressId}
                className="mt-6 w-full px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Lanjut ke Pengiriman
              </button>
            </div>
          )}

          {/* Step 2: Shipping */}
          {step === 2 && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4">Metode Pengiriman</h2>
              <div className="space-y-3 mb-6">
                {[
                  { id: "JNE REG", label: "JNE Regular", price: 15000, eta: "2-3 hari" },
                  { id: "JNT EZ", label: "J&T Express", price: 12000, eta: "3-4 hari" },
                  { id: "SICEPAT", label: "SiCepat", price: 13000, eta: "2-3 hari" },
                ].map((method) => (
                  <label
                    key={method.id}
                    className="flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        value={method.id}
                        checked={shippingMethod === method.id}
                        onChange={(e) => setShippingMethod(e.target.value)}
                        className="w-4 h-4"
                      />
                      <div>
                        <p className="font-medium">{method.label}</p>
                        <p className="text-sm text-gray-500">Estimasi: {method.eta}</p>
                      </div>
                    </div>
                    <span className="font-medium">{formatPrice(method.price)}</span>
                  </label>
                ))}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                >
                  Kembali
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="flex-1 px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800"
                >
                  Lanjut ke Pembayaran
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Review & Payment */}
          {step === 3 && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4">Review Pesanan</h2>
              <div className="space-y-4 mb-6">
                <div>
                  <h3 className="font-medium mb-2">Alamat Pengiriman</h3>
                  {addresses.find(a => a.id === selectedAddressId) && (
                    <p className="text-gray-600 text-sm">
                      {addresses.find(a => a.id === selectedAddressId)!.recipient}<br />
                      {addresses.find(a => a.id === selectedAddressId)!.street}<br />
                      {addresses.find(a => a.id === selectedAddressId)!.city}, {addresses.find(a => a.id === selectedAddressId)!.province}<br />
                      {addresses.find(a => a.id === selectedAddressId)!.phone}
                    </p>
                  )}
                </div>
                <div>
                  <h3 className="font-medium mb-2">Metode Pengiriman</h3>
                  <p className="text-gray-600 text-sm">{shippingMethod}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                >
                  Kembali
                </button>
                <button
                  onClick={handleCreateOrder}
                  disabled={isProcessing}
                  className="flex-1 px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50"
                >
                  {isProcessing ? "Memproses..." : "Bayar Sekarang"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-gray-50 rounded-lg p-6 sticky top-20">
            <h2 className="text-xl font-bold mb-4">Ringkasan Pesanan</h2>
            <div className="space-y-3 mb-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium line-clamp-1">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                    <p className="text-sm font-medium">
                      {formatPrice(item.subtotal)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-300 pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Ongkir</span>
                <span>{formatPrice(shippingCost)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2">
                <span>Total</span>
                <span>{formatPrice(total + shippingCost)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
