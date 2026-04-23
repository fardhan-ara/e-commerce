import { useNavigate } from "react-router";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-4 text-center">
      <p className="text-8xl font-black text-gray-100 select-none mb-2">404</p>
      <h1 className="text-2xl font-bold mb-2 -mt-4">Halaman tidak ditemukan</h1>
      <p className="text-gray-500 mb-8 max-w-sm">
        Halaman yang kamu cari tidak ada atau sudah dipindahkan.
      </p>
      <div className="flex gap-3">
        <button
          onClick={() => navigate(-1)}
          className="px-5 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Kembali
        </button>
        <button
          onClick={() => navigate("/")}
          className="px-5 py-2.5 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
        >
          Ke Beranda
        </button>
      </div>
    </div>
  );
}
