import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  TrendingUp,
  DollarSign,
  Users,
} from "lucide-react";
import { products } from "../data/mockData";

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "products" | "orders">(
    "dashboard"
  );

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const stats = {
    totalRevenue: 45678900,
    totalOrders: 1234,
    totalProducts: products.length,
    totalCustomers: 5678,
  };

  const recentOrders = [
    {
      id: "#ORD-001",
      customer: "Andi Wijaya",
      date: "2026-04-22",
      total: 1299000,
      status: "Completed",
    },
    {
      id: "#ORD-002",
      customer: "Siti Rahayu",
      date: "2026-04-22",
      total: 450000,
      status: "Processing",
    },
    {
      id: "#ORD-003",
      customer: "Budi Santoso",
      date: "2026-04-21",
      total: 299000,
      status: "Shipped",
    },
    {
      id: "#ORD-004",
      customer: "Dewi Lestari",
      date: "2026-04-21",
      total: 1899000,
      status: "Completed",
    },
    {
      id: "#ORD-005",
      customer: "Rudi Hermawan",
      date: "2026-04-20",
      total: 149000,
      status: "Cancelled",
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-64 bg-white border-r border-gray-200 fixed h-full">
        <div className="p-6 border-b border-gray-200">
          <h2 className="font-bold text-xl">Admin Panel</h2>
        </div>
        <nav className="p-4">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
              activeTab === "dashboard"
                ? "bg-black text-white"
                : "hover:bg-gray-100"
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab("products")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
              activeTab === "products"
                ? "bg-black text-white"
                : "hover:bg-gray-100"
            }`}
          >
            <Package className="w-5 h-5" />
            <span>Products</span>
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
              activeTab === "orders" ? "bg-black text-white" : "hover:bg-gray-100"
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
            <span>Orders</span>
          </button>
        </nav>
      </aside>

      <main className="ml-64 flex-1 p-8">
        {activeTab === "dashboard" && (
          <div>
            <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600 text-sm">Total Revenue</span>
                  <DollarSign className="w-5 h-5 text-green-500" />
                </div>
                <p className="text-2xl font-bold">{formatPrice(stats.totalRevenue)}</p>
                <div className="flex items-center gap-1 mt-2 text-sm text-green-600">
                  <TrendingUp className="w-4 h-4" />
                  <span>+12.5%</span>
                </div>
              </div>

              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600 text-sm">Total Orders</span>
                  <ShoppingBag className="w-5 h-5 text-blue-500" />
                </div>
                <p className="text-2xl font-bold">{stats.totalOrders}</p>
                <div className="flex items-center gap-1 mt-2 text-sm text-green-600">
                  <TrendingUp className="w-4 h-4" />
                  <span>+8.2%</span>
                </div>
              </div>

              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600 text-sm">Total Products</span>
                  <Package className="w-5 h-5 text-purple-500" />
                </div>
                <p className="text-2xl font-bold">{stats.totalProducts}</p>
                <p className="text-sm text-gray-600 mt-2">Active listings</p>
              </div>

              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600 text-sm">Total Customers</span>
                  <Users className="w-5 h-5 text-orange-500" />
                </div>
                <p className="text-2xl font-bold">{stats.totalCustomers}</p>
                <div className="flex items-center gap-1 mt-2 text-sm text-green-600">
                  <TrendingUp className="w-4 h-4" />
                  <span>+15.3%</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold">Recent Orders</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Order ID
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Customer
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Total
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium">{order.id}</td>
                        <td className="px-6 py-4">{order.customer}</td>
                        <td className="px-6 py-4">
                          {new Date(order.date).toLocaleDateString("id-ID")}
                        </td>
                        <td className="px-6 py-4">{formatPrice(order.total)}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-sm ${
                              order.status === "Completed"
                                ? "bg-green-100 text-green-700"
                                : order.status === "Processing"
                                ? "bg-blue-100 text-blue-700"
                                : order.status === "Shipped"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "products" && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold">Products</h1>
              <button className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800">
                Add Product
              </button>
            </div>

            <div className="bg-white rounded-lg border border-gray-200">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Product
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Price
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Stock
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Sold
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Rating
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-12 h-12 object-cover rounded"
                            />
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-sm text-gray-500">
                                {product.category}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">{formatPrice(product.price)}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`${
                              product.stock < 50
                                ? "text-red-600"
                                : "text-gray-900"
                            }`}
                          >
                            {product.stock}
                          </span>
                        </td>
                        <td className="px-6 py-4">{product.sold.toLocaleString()}</td>
                        <td className="px-6 py-4">
                          {product.rating} ⭐ ({product.reviewCount})
                        </td>
                        <td className="px-6 py-4">
                          <button className="text-blue-600 hover:underline mr-3">
                            Edit
                          </button>
                          <button className="text-red-600 hover:underline">
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div>
            <h1 className="text-3xl font-bold mb-8">Orders</h1>

            <div className="bg-white rounded-lg border border-gray-200">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Order ID
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Customer
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Total
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium">{order.id}</td>
                        <td className="px-6 py-4">{order.customer}</td>
                        <td className="px-6 py-4">
                          {new Date(order.date).toLocaleDateString("id-ID")}
                        </td>
                        <td className="px-6 py-4">{formatPrice(order.total)}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-sm ${
                              order.status === "Completed"
                                ? "bg-green-100 text-green-700"
                                : order.status === "Processing"
                                ? "bg-blue-100 text-blue-700"
                                : order.status === "Shipped"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button className="text-blue-600 hover:underline">
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
