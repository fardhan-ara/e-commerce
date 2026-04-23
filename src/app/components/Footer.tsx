import { Link } from "react-router";
import { Instagram, Twitter, Facebook, Youtube, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">

          {/* Brand */}
          <div>
            <h2 className="text-white font-bold text-2xl mb-3">ShopHub</h2>
            <p className="text-sm leading-relaxed mb-4">
              Platform belanja online terpercaya dengan ribuan produk pilihan. Belanja mudah, aman, dan cepat.
            </p>
            <div className="flex gap-3">
              {[
                { icon: Instagram, href: "#" },
                { icon: Twitter, href: "#" },
                { icon: Facebook, href: "#" },
                { icon: Youtube, href: "#" },
              ].map(({ icon: Icon, href }, i) => (
                <a
                  key={i}
                  href={href}
                  className="w-9 h-9 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Belanja */}
          <div>
            <h3 className="text-white font-semibold mb-4">Belanja</h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: "Semua Produk", to: "/" },
                { label: "Flash Sale", to: "/?filter=sale" },
                { label: "Best Seller", to: "/?filter=bestseller" },
                { label: "Produk Baru", to: "/?filter=new" },
                { label: "Wishlist", to: "/wishlist" },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Akun */}
          <div>
            <h3 className="text-white font-semibold mb-4">Akun Saya</h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: "Login / Daftar", to: "/auth" },
                { label: "Profil Saya", to: "/profile" },
                { label: "Riwayat Pesanan", to: "/orders" },
                { label: "Keranjang", to: "/cart" },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kontak */}
          <div>
            <h3 className="text-white font-semibold mb-4">Hubungi Kami</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Jl. Sudirman No. 123, Jakarta Pusat, DKI Jakarta 10220</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0" />
                <span>+62 21 1234 5678</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0" />
                <span>support@shophub.id</span>
              </li>
            </ul>
            <div className="mt-4">
              <p className="text-xs text-gray-500 mb-2">Jam Operasional</p>
              <p className="text-sm">Senin – Jumat: 08.00 – 17.00</p>
              <p className="text-sm">Sabtu: 09.00 – 14.00</p>
            </div>
          </div>
        </div>

        {/* Payment & Trust Badges */}
        <div className="border-t border-gray-800 pt-8 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-gray-500 mb-2">Metode Pembayaran</p>
              <div className="flex flex-wrap gap-2">
                {["VISA", "Mastercard", "BCA", "Mandiri", "BNI", "GoPay", "OVO", "Dana"].map((method) => (
                  <span
                    key={method}
                    className="px-2.5 py-1 bg-gray-800 rounded text-xs font-medium text-gray-300"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-2">Pengiriman</p>
              <div className="flex flex-wrap gap-2">
                {["JNE", "J&T", "SiCepat", "AnterAja", "Pos Indonesia"].map((kurir) => (
                  <span
                    key={kurir}
                    className="px-2.5 py-1 bg-gray-800 rounded text-xs font-medium text-gray-300"
                  >
                    {kurir}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} ShopHub. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Kebijakan Privasi</a>
            <a href="#" className="hover:text-white transition-colors">Syarat & Ketentuan</a>
            <a href="#" className="hover:text-white transition-colors">Bantuan</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
