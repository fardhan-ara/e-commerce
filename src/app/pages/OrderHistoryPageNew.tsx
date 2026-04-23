import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Package, Truck, CheckCircle, XCircle, Clock, ChevronRight } from "lucide-react";
import { ordersService, Order } from "../services/ordersService";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

const STATUS_CONFIG = {
  pending: { label: "Menunggu Pembayaran", icon: Clock, color: "text-yellow-600 bg-yellow-50" },
  paid: { label: "Dibayar", icon: CheckCircle, color: "text-green-600 bg-green-50" },
  processing: { label: "Diproses", icon: Package, color: "text-blue-600 bg-blue-50" },
  shipped: { label: "Dikirim", icon: Truck, color: "text-purple-600 bg-purple-50" },
  delivered: { label: "Diterima", icon: CheckCircle, color: "text-green-600 bg-green-50" },
  completed: { label: "Selesai", icon: CheckCircle, color: "text-gray-600 bg-gray-50" },
  cancelled: { label: "Dibatalkan", icon: XCircle, color: "text-red-600 bg-red-50" },
};

export function OrderHistoryPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error("Silakan login terlebih dahulu");
      navigate("/auth");
      return;
    }

    fetchOrders();
  }, [isAuthenticated, navigate]);

  const fetchOrders = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await ordersService.getOrders(1, 50);
      setOrders(result.orders);
    } catch (err: any) {
      console.error("Failed to fetch orders:", err);
      setError("Gagal memuat riwayat pesanan");
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDetail = async (orderId: string) => {
    try {
      const order = await ordersService.getOrderById(orderId);
      setSelectedOrder(order);
      setShowDetailModal(true);
    } catch (err) {
      toast.error("Gagal memuat detail pesanan");
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm("Yakin ingin membatalkan pesanan ini?")) return;

    try {
      await ordersService.cancelOrder(orderId);
      toast.success("Pesanan berhasil dibatalkan");
      fetchOrders();
      setShowDetailModal(false);
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Gagal membatalkan pesanan");
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
        <p className="mt-4 text-gray-600">Loading orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-red-600 text-lg mb-4">{error}</p>
        <button
          onClick={fetchOrders}
          className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Riwayat Pesanan</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-600 font-medium mb-2">Belum ada pesanan</p>
          <p className="text-gray-400 text-sm mb-6">Mulai belanja sekarang!</p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
          >
            Belanja Sekarang
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusConfig = STATUS_CONFIG[order.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
            const StatusIcon = statusConfig.icon;

            return (
              <div
                key={order.id}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-lg">{order.orderNumber}</h3>
                      <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}>
                        <StatusIcon className="w-4 h-4" />
                        {statusConfig.label}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                  </div>
                  <button
                    onClick={() => handleViewDetail(order.id)}
                    className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
                  >
                    Detail
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3 mb-4">
                  {order.items.slice(0, 2).map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <img
                        src={item.productImage || "/placeholder.png"}
                        alt={item.productName}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium line-clamp-1">{item.productName}</p>
                        <p className="text-xs text-gray-600">
                          {item.quantity} x {formatPrice(item.price)}
                        </p>
                      </div>
                    </div>
                  ))}
                  {order.items.length > 2 && (
                    <p className="text-sm text-gray-500">+{order.items.length - 2} produk lainnya</p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div>
                    <p className="text-sm text-gray-600">Total Pembayaran</p>
                    <p className="text-lg font-bold">{formatPrice(order.totalAmount)}</p>
                  </div>
                  {order.status === "pending" && (
                    <button
                      onClick={() => handleCancelOrder(order.id)}
                      className="px-4 py-2 text-sm text-red-600 border border-red-600 rounded-lg hover:bg-red-50"
                    >
                      Batalkan
                    </button>
                  )}
                  {order.status === "shipped" && order.trackingNumber && (
                    <div className="text-right">
                      <p className="text-xs text-gray-500">No. Resi</p>
                      <p className="text-sm font-medium">{order.trackingNumber}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Detail Pesanan</h2>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-500 hover:text-black"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Order Info */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">Nomor Pesanan</p>
                    <p className="font-bold text-lg">{selectedOrder.orderNumber}</p>
                  </div>
                  <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                    STATUS_CONFIG[selectedOrder.status as keyof typeof STATUS_CONFIG]?.color || "text-gray-600 bg-gray-50"
                  }`}>
                    {STATUS_CONFIG[selectedOrder.status as keyof typeof STATUS_CONFIG]?.label || selectedOrder.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500">
                  Tanggal: {formatDate(selectedOrder.createdAt)}
                </p>
              </div>

              {/* Items */}
              <div>
                <h3 className="font-bold mb-3">Produk</h3>
                <div className="space-y-3">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                      <img
                        src={item.productImage || "/placeholder.png"}
                        alt={item.productName}
                        className="w-20 h-20 object-cover rounded"
                      />
                      <div className="flex-1">
                        <p className="font-medium">{item.productName}</p>
                        {(item.size || item.color) && (
                          <p className="text-sm text-gray-600">
                            {item.size && `Size: ${item.size}`}
                            {item.size && item.color && " • "}
                            {item.color && `Color: ${item.color}`}
                          </p>
                        )}
                        <p className="text-sm text-gray-600">
                          {item.quantity} x {formatPrice(item.price)}
                        </p>
                        <p className="font-medium">{formatPrice(item.subtotal)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Address */}
              <div>
                <h3 className="font-bold mb-3">Alamat Pengiriman</h3>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="font-medium">{selectedOrder.address.recipient}</p>
                  <p className="text-sm text-gray-600">{selectedOrder.address.phone}</p>
                  <p className="text-sm text-gray-600 mt-2">
                    {selectedOrder.address.street}<br />
                    {selectedOrder.address.city}, {selectedOrder.address.province}<br />
                    {selectedOrder.address.postalCode}
                  </p>
                </div>
              </div>

              {/* Shipping */}
              {selectedOrder.shippingMethod && (
                <div>
                  <h3 className="font-bold mb-3">Pengiriman</h3>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="font-medium">{selectedOrder.shippingMethod}</p>
                    {selectedOrder.trackingNumber && (
                      <p className="text-sm text-gray-600 mt-1">
                        No. Resi: <span className="font-medium">{selectedOrder.trackingNumber}</span>
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Payment Summary */}
              <div>
                <h3 className="font-bold mb-3">Rincian Pembayaran</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Ongkir</span>
                    <span>{formatPrice(selectedOrder.shippingCost)}</span>
                  </div>
                  {selectedOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Diskon</span>
                      <span>-{formatPrice(selectedOrder.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                    <span>Total</span>
                    <span>{formatPrice(selectedOrder.totalAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Payment Info */}
              {selectedOrder.payment && (
                <div>
                  <h3 className="font-bold mb-3">Informasi Pembayaran</h3>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Metode</span>
                      <span className="font-medium">{selectedOrder.payment.paymentType || "Midtrans"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Status</span>
                      <span className={`font-medium ${
                        selectedOrder.payment.status === "success" ? "text-green-600" : "text-yellow-600"
                      }`}>
                        {selectedOrder.payment.status === "success" ? "Berhasil" : "Pending"}
                      </span>
                    </div>
                    {selectedOrder.payment.paidAt && (
                      <div className="flex justify-between text-sm mt-2">
                        <span className="text-gray-600">Dibayar pada</span>
                        <span>{formatDate(selectedOrder.payment.paidAt)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                {selectedOrder.status === "pending" && (
                  <button
                    onClick={() => handleCancelOrder(selectedOrder.id)}
                    className="flex-1 px-4 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50"
                  >
                    Batalkan Pesanan
                  </button>
                )}
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="flex-1 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
