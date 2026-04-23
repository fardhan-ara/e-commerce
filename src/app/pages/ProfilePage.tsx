import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import { User, Lock, Save } from "lucide-react";

export function ProfilePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"profile" | "password">("profile");

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    current: "",
    newPass: "",
    confirm: "",
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulasi save — di real app ini hit API
    toast.success("Profil berhasil diperbarui!");
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPass.length < 6) {
      toast.error("Password baru minimal 6 karakter.");
      return;
    }
    if (passwordForm.newPass !== passwordForm.confirm) {
      toast.error("Konfirmasi password tidak cocok.");
      return;
    }
    toast.success("Password berhasil diubah!");
    setPasswordForm({ current: "", newPass: "", confirm: "" });
  };

  const inputClass = "w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold mb-8">Profil Saya</h1>

      {/* Avatar */}
      <div className="flex items-center gap-4 mb-8 p-6 bg-gray-50 rounded-xl border border-gray-200">
        <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center shrink-0">
          <span className="text-white text-2xl font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </span>
        </div>
        <div>
          <p className="font-bold text-lg">{user?.name}</p>
          <p className="text-gray-500 text-sm">{user?.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab("profile")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "profile" ? "bg-white shadow-sm" : "hover:bg-gray-200"
          }`}
        >
          <User className="w-4 h-4" /> Data Diri
        </button>
        <button
          onClick={() => setActiveTab("password")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "password" ? "bg-white shadow-sm" : "hover:bg-gray-200"
          }`}
        >
          <Lock className="w-4 h-4" /> Ubah Password
        </button>
      </div>

      {activeTab === "profile" && (
        <form onSubmit={handleSaveProfile} className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              required
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nomor HP</label>
            <input
              type="tel"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              placeholder="08xxxxxxxxxx"
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
          >
            <Save className="w-4 h-4" /> Simpan Perubahan
          </button>
        </form>
      )}

      {activeTab === "password" && (
        <form onSubmit={handleChangePassword} className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Password Saat Ini</label>
            <input
              type="password"
              required
              value={passwordForm.current}
              onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password Baru</label>
            <input
              type="password"
              required
              minLength={6}
              value={passwordForm.newPass}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPass: e.target.value })}
              placeholder="Minimal 6 karakter"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Konfirmasi Password Baru</label>
            <input
              type="password"
              required
              value={passwordForm.confirm}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
          >
            <Save className="w-4 h-4" /> Ubah Password
          </button>
        </form>
      )}
    </div>
  );
}
