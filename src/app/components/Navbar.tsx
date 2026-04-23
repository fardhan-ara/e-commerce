import { Search, ShoppingCart, User, Menu, Heart, Package, LogOut, LogIn } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useState, useRef, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { items } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { user, logout, isAuthenticated } = useAuth();
  const userMenuRef = useRef<HTMLDivElement>(null);

  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/?search=${encodeURIComponent(searchQuery)}`);
  };

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="font-bold text-xl tracking-tight">ShopHub</Link>

            <form onSubmit={handleSearch} className="hidden md:block">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari produk..."
                  className="w-96 pl-10 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-black focus:bg-white focus:border-transparent transition-colors"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </form>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <Link to="/admin" className="px-4 py-2 text-sm font-medium hover:bg-gray-100 rounded-xl transition-colors">
              Admin
            </Link>

            <Link to="/wishlist" className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Heart className="w-5 h-5" />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ShoppingCart className="w-5 h-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-black text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Link>

            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  {isAuthenticated ? (
                    <span className="text-sm font-bold">{user!.name[0].toUpperCase()}</span>
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                </div>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-12 w-52 bg-white border border-gray-200 rounded-xl shadow-lg py-2 z-50">
                  {isAuthenticated ? (
                    <>
                      <div className="px-4 py-2 border-b border-gray-100 mb-1">
                        <p className="font-medium text-sm">{user!.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user!.email}</p>
                      </div>
                      <Link
                        to="/orders"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                      >
                        <Package className="w-4 h-4" /> Riwayat Pesanan
                      </Link>
                      <Link
                        to="/wishlist"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                      >
                        <Heart className="w-4 h-4" /> Wishlist
                        {wishlistItems.length > 0 && (
                          <span className="ml-auto bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full">
                            {wishlistItems.length}
                          </span>
                        )}
                      </Link>
                      <hr className="my-1 border-gray-100" />
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" /> Keluar
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/auth"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                      >
                        <LogIn className="w-4 h-4" /> Masuk / Daftar
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari produk..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-black"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </form>
            <div className="flex flex-col gap-1">
              <Link to="/admin" className="px-4 py-2 text-sm hover:bg-gray-100 rounded-lg" onClick={() => setMobileMenuOpen(false)}>Admin</Link>
              <Link to="/wishlist" className="px-4 py-2 text-sm hover:bg-gray-100 rounded-lg flex items-center justify-between" onClick={() => setMobileMenuOpen(false)}>
                <span>Wishlist</span>
                {wishlistItems.length > 0 && <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full">{wishlistItems.length}</span>}
              </Link>
              <Link to="/cart" className="px-4 py-2 text-sm hover:bg-gray-100 rounded-lg flex items-center justify-between" onClick={() => setMobileMenuOpen(false)}>
                <span>Cart</span>
                {cartItemCount > 0 && <span className="bg-black text-white text-xs px-2 py-1 rounded-full">{cartItemCount}</span>}
              </Link>
              {isAuthenticated ? (
                <>
                  <Link to="/orders" className="px-4 py-2 text-sm hover:bg-gray-100 rounded-lg" onClick={() => setMobileMenuOpen(false)}>Riwayat Pesanan</Link>
                  <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg text-left">Keluar</button>
                </>
              ) : (
                <Link to="/auth" className="px-4 py-2 text-sm hover:bg-gray-100 rounded-lg" onClick={() => setMobileMenuOpen(false)}>Masuk / Daftar</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
