import { useNavigate } from "react-router";
import { useOrders } from "../context/OrderContext";
import { Package } from "lucide-react";

export function OrderHistoryPage() {
  const navigate = useNavigate();
  const { orders } = useOrders();

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(price);

  const statusColor: Record<string, string> = {
    Processing: "bg-blue-100 text-blue-700",
    Shipped: "bg-purple-100 text-purple-700",
    Completed: "bg-green-100 text-green-700",
    Cancelled: "bg-red-100 text-red-700",
  };

  const statusLabel: Record<string, string> = {
    Processing: "Diproses",
    Shipped: "Dikirim",
    Completed: "Selesai",
    Cancelled: "Dibatalkan",
  };

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Belum ada pesanan</h1>
        <p className="text-gray-500 mb-6">Riwayat pesanan kamu akan muncul di sini</p>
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Riwayat Pesanan</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-200">
              <div>
                <p className="font-bold font-mono">{order.id}</p>
                <p className="text-sm text-gray-500">
                  {new Date(order.date).toLocaleDateString("id-ID", {
                    day: "numeric", month: "long", year: "numeric",
                  })}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColor[order.status]}`}>
                {statusLabel[order.status]}
              </span>
            </div>

            {/* Items */}
            <div className="px-6 py-4 space-y-3">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex gap-3 items-center">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-14 h-14 object-cover rounded-lg shrink-0 cursor-pointer hover:opacity-80"
                    onClick={() => navigate(`/product/${item.product.id}`)}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm line-clamp-1">{item.product.name}</p>
                    <p className="text-xs text-gray-500">
                      {[item.color, item.size && `Size ${item.size}`, `${item.quantity}x`].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <p className="font-medium text-sm shrink-0">{formatPrice(item.product.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
              <div className="flex flex-wrap gap-4 justify-between items-end">
                <div className="text-sm text-gray-500 space-y-0.5">
                  <p>{order.shippingAddress.fullName} · {order.shippingAddress.city}</p>
                  <p>Kurir: {order.kurir}</p>
                  <p>Pembayaran: <span className="capitalize">{order.paymentMethod.replace(/-/g, " ")}</span></p>
                </div>
                <div className="text-right">
                  {order.discount > 0 && (
                    <p className="text-xs text-green-600 mb-0.5">
                      Hemat {formatPrice(order.discount)}
                      {order.couponCode && ` (${order.couponCode})`}
                    </p>
                  )}
                  <p className="text-xs text-gray-500">Total Pembayaran</p>
                  <p className="font-bold text-lg">{formatPrice(order.total)}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
