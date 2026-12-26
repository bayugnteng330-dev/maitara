"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useState } from "react";

export default function AdminLogout() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    if (loading) return;

    setLoading(true);

    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout gagal.");
      }

      router.replace("/admin/login");
      router.refresh();
    } catch {
      setLoading(false);
      alert("Terjadi kesalahan saat logout.");
    }
  }

  return (
    <button
      type="button"
      className="admin-logout-button"
      onClick={handleLogout}
      disabled={loading}
    >
      <LogOut size={18} />
      {loading ? "Keluar..." : "Logout"}
    </button>
  );
}
