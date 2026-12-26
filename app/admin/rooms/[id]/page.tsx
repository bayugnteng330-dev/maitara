"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  ArrowLeft,
  BedDouble,
  Save,
  Image as ImageIcon,
  Users,
  Banknote,
  FileText,
  CheckCircle2,
} from "lucide-react";

type Room = {
  id: string;
  number: string;
  name: string;
  type: string;
  description: string | null;
  image: string | null;
  capacity: number | null;
  pricePerNight: string | null;
  isActive: boolean;
};

function RoomEditContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    type: "",
    description: "",
    image: "",
    capacity: "",
    pricePerNight: "",
    isActive: true,
  });

  async function loadRoom() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/rooms", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengambil data kamar.");
      }

      const foundRoom = result.data.find(
        (item: Room) => item.id === params.id
      );

      if (!foundRoom) {
        throw new Error("Kamar tidak ditemukan.");
      }

      setRoom(foundRoom);

      setForm({
        name: foundRoom.name,
        type: foundRoom.type,
        description: foundRoom.description || "",
        image: foundRoom.image || "",
        capacity: foundRoom.capacity?.toString() || "",
        pricePerNight: foundRoom.pricePerNight || "",
        isActive: foundRoom.isActive,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (params.id) {
      loadRoom();
    }
  }, [params.id]);

  function updateField(
    field: keyof typeof form,
    value: string | boolean
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!room || saving) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/rooms/${room.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          capacity: form.capacity ? Number(form.capacity) : null,
          pricePerNight: form.pricePerNight || null,
          description: form.description || null,
          image: form.image || null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal memperbarui informasi kamar."
        );
      }

      alert(result.message || "Informasi kamar berhasil diperbarui.");

      router.push("/admin/rooms");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="booking-detail-loading">
        Memuat informasi kamar...
      </div>
    );
  }

  if (!room) {
    return (
      <div className="booking-detail-loading">
        <p>{error || "Kamar tidak ditemukan."}</p>
        <Link href="/admin/rooms">Kembali ke daftar kamar</Link>
      </div>
    );
  }

  return (
    <main className="admin-bookings-page">
      <header className="booking-page-header">
        <div>
          <Link href="/admin/rooms" className="booking-back-link">
            <ArrowLeft size={17} />
            Kembali ke Manajemen Kamar
          </Link>

          <span>MAITARA / ROOM MANAGEMENT</span>
          <h1>Edit Informasi Kamar</h1>
          <p>Kamar {room.number} - {room.name}</p>
        </div>
      </header>

      {error && (
        <div className="booking-error-message">{error}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="booking-detail-grid">
          <section className="booking-detail-main">
            <article className="booking-detail-card">
              <h2>
                <BedDouble size={20} />
                Informasi Kamar
              </h2>

              <div className="room-form-group">
                <label>Nomor Kamar</label>
                <input value={room.number} disabled />
                <small>Nomor kamar tidak dapat diubah.</small>
              </div>

              <div className="room-form-group">
                <label htmlFor="roomName">Nama Kamar</label>
                <input
                  id="roomName"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  required
                  maxLength={100}
                />
              </div>

              <div className="room-form-group">
                <label htmlFor="roomType">Tipe Kamar</label>
                <input
                  id="roomType"
                  value={form.type}
                  onChange={(e) => updateField("type", e.target.value)}
                  required
                  maxLength={100}
                />
              </div>

              <div className="room-form-group">
                <label htmlFor="roomDescription">
                  <FileText size={16} />
                  Deskripsi Kamar
                </label>
                <textarea
                  id="roomDescription"
                  value={form.description}
                  onChange={(e) =>
                    updateField("description", e.target.value)
                  }
                  rows={5}
                  maxLength={5000}
                  placeholder="Masukkan deskripsi kamar..."
                />
              </div>
            </article>

            <article className="booking-detail-card">
              <h2>
                <ImageIcon size={20} />
                Foto Kamar
              </h2>

              <div className="room-form-group">
                <label htmlFor="roomImage">URL atau Path Gambar</label>
                <input
                  id="roomImage"
                  value={form.image}
                  onChange={(e) => updateField("image", e.target.value)}
                  maxLength={2000}
                  placeholder="/images/kamar-01.webp"
                />
                <small>
                  Gunakan path gambar dari folder public atau URL gambar.
                </small>
              </div>

              {form.image && (
                <div className="room-image-preview">
                  <img
                    src={form.image}
                    alt="Preview kamar"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}
            </article>
          </section>

          <aside className="booking-detail-sidebar">
            <article className="booking-detail-card">
              <h2>Detail Tambahan</h2>

              <div className="room-form-group">
                <label htmlFor="roomCapacity">
                  <Users size={16} />
                  Kapasitas (Orang)
                </label>
                <input
                  id="roomCapacity"
                  type="number"
                  min="1"
                  step="1"
                  value={form.capacity}
                  onChange={(e) =>
                    updateField("capacity", e.target.value)
                  }
                  placeholder="Belum ditentukan"
                />
              </div>

              <div className="room-form-group">
                <label htmlFor="roomPrice">
                  <Banknote size={16} />
                  Harga per Malam (Rp)
                </label>
                <input
                  id="roomPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.pricePerNight}
                  onChange={(e) =>
                    updateField("pricePerNight", e.target.value)
                  }
                  placeholder="Belum ditentukan"
                />
                <small>
                  Kosongkan jika harga belum ditetapkan.
                </small>
              </div>
            </article>

            <article className="booking-detail-card">
              <h2>Status Kamar</h2>

              <label className="room-active-toggle">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    updateField("isActive", e.target.checked)
                  }
                />
                <span>
                  {form.isActive ? "Kamar Aktif" : "Kamar Nonaktif"}
                </span>
              </label>

              <p className="booking-payment-note">
                Kamar nonaktif tidak ditampilkan sebagai kamar yang
                tersedia untuk pengunjung.
              </p>
            </article>

            <article className="booking-detail-card">
              <button
                type="submit"
                className="room-save-button"
                disabled={saving}
              >
                {saving ? (
                  <>Menyimpan...</>
                ) : (
                  <>
                    <Save size={17} />
                    Simpan Perubahan
                  </>
                )}
              </button>

              <Link
                href="/admin/rooms"
                className="room-cancel-button"
              >
                Batal
              </Link>
            </article>
          </aside>
        </div>
      </form>
    </main>
  );
}

export default function AdminRoomEditPage() {
  return (
    <Suspense
      fallback={
        <div className="booking-detail-loading">
          Memuat informasi kamar...
        </div>
      }
    >
      <RoomEditContent />
    </Suspense>
  );
}
