"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BedDouble,
  CheckCircle2,
  Eye,
  RefreshCw,
  Search,
  XCircle,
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

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  async function loadRooms() {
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

      setRooms(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRooms();
  }, []);

  const filteredRooms = rooms.filter((room) => {
    const keyword = search.toLowerCase();

    return (
      room.number.toLowerCase().includes(keyword) ||
      room.name.toLowerCase().includes(keyword) ||
      room.type.toLowerCase().includes(keyword)
    );
  });

  const activeRooms = rooms.filter((room) => room.isActive).length;
  const inactiveRooms = rooms.filter((room) => !room.isActive).length;

  return (
    <main className="admin-bookings-page">
      <header className="booking-page-header">
        <div>
          <Link href="/admin" className="booking-back-link">
            <ArrowLeft size={17} />
            Kembali ke Dashboard
          </Link>

          <span>MAITARA / ADMINISTRATION</span>
          <h1>Manajemen Kamar</h1>
          <p>Kelola informasi dan status kamar vila MAITARA.</p>
        </div>

        <button
          className="booking-refresh-button"
          onClick={loadRooms}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Perbarui Data
        </button>
      </header>

      <section className="booking-summary-grid">
        <article>
          <BedDouble size={21} />
          <span>Total Kamar</span>
          <strong>{rooms.length}</strong>
        </article>

        <article>
          <CheckCircle2 size={21} />
          <span>Kamar Aktif</span>
          <strong>{activeRooms}</strong>
        </article>

        <article>
          <XCircle size={21} />
          <span>Kamar Nonaktif</span>
          <strong>{inactiveRooms}</strong>
        </article>
      </section>

      <section className="booking-table-card">
        <div className="booking-table-heading">
          <div>
            <h2>Daftar Kamar</h2>
            <p>Informasi kamar yang tersimpan di database.</p>
          </div>

          <div className="booking-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Cari nomor, nama, tipe kamar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="booking-error-message">{error}</div>
        )}

        {loading ? (
          <div className="booking-empty-state">
            Memuat data kamar...
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="booking-empty-state">
            Tidak ada kamar yang ditemukan.
          </div>
        ) : (
          <div className="booking-table-wrapper">
            <table className="booking-table">
              <thead>
                <tr>
                  <th>NOMOR KAMAR</th>
                  <th>NAMA KAMAR</th>
                  <th>TIPE KAMAR</th>
                  <th>KAPASITAS</th>
                  <th>HARGA / MALAM</th>
                  <th>STATUS</th>
                  <th>AKSI</th>
                </tr>
              </thead>

              <tbody>
                {filteredRooms.map((room) => (
                  <tr key={room.id}>
                    <td>
                      <strong className="booking-code">
                        {room.number}
                      </strong>
                    </td>

                    <td>
                      <strong>{room.name}</strong>
                    </td>

                    <td>{room.type}</td>

                    <td>
                      {room.capacity !== null
                        ? `${room.capacity} orang`
                        : "Belum ditentukan"}
                    </td>

                    <td>
                      {room.pricePerNight
                        ? `Rp ${Number(room.pricePerNight).toLocaleString("id-ID")}`
                        : "Belum ditentukan"}
                    </td>

                    <td>
                      <span
                        className={`booking-status ${
                          room.isActive
                            ? "status-confirmed"
                            : "status-rejected"
                        }`}
                      >
                        {room.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>

                    <td>
                      <Link
                        href={`/admin/rooms/${room.id}`}
                        className="booking-detail-button"
                      >
                        <Eye size={15} />
                        Kelola
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
