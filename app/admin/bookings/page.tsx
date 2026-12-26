"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Eye,
  RefreshCw,
  Search,
  CalendarDays,
  BedDouble,
  Clock3,
} from "lucide-react";

type Booking = {
  id: string;
  bookingCode: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestCount: number;
  checkIn: string;
  checkOut: string;
  status: string;
  createdAt: string;
  room: {
    number: string;
    name: string;
    type: string;
  };
};

const statusLabels: Record<string, string> = {
  PENDING: "Menunggu",
  CONFIRMED: "Dikonfirmasi",
  REJECTED: "Ditolak",
  CANCELLED: "Dibatalkan",
  COMPLETED: "Selesai",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  async function loadBookings() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/bookings", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengambil pemesanan.");
      }

      setBookings(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  const filteredBookings = bookings.filter((booking) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      booking.bookingCode.toLowerCase().includes(keyword) ||
      booking.guestName.toLowerCase().includes(keyword) ||
      booking.guestEmail.toLowerCase().includes(keyword) ||
      booking.room.number.includes(keyword);

    const matchesStatus =
      filter === "ALL" || booking.status === filter;

    return matchesSearch && matchesStatus;
  });

  return (
    <main className="admin-bookings-page">
      <header className="booking-page-header">
        <div>
          <Link href="/admin" className="booking-back-link">
            <ArrowLeft size={17} />
            Kembali ke Dashboard
          </Link>

          <span>MAITARA / ADMINISTRATION</span>
          <h1>Manajemen Booking</h1>
          <p>Kelola dan periksa seluruh pemesanan pengunjung.</p>
        </div>

        <button
          className="booking-refresh-button"
          onClick={loadBookings}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Perbarui Data
        </button>
      </header>

      <section className="booking-summary-grid">
        <article>
          <CalendarDays size={21} />
          <span>Total Pemesanan</span>
          <strong>{bookings.length}</strong>
        </article>

        <article>
          <Clock3 size={21} />
          <span>Menunggu Konfirmasi</span>
          <strong>
            {bookings.filter((b) => b.status === "PENDING").length}
          </strong>
        </article>

        <article>
          <BedDouble size={21} />
          <span>Dikonfirmasi</span>
          <strong>
            {bookings.filter((b) => b.status === "CONFIRMED").length}
          </strong>
        </article>
      </section>

      <section className="booking-table-card">
        <div className="booking-table-heading">
          <div>
            <h2>Daftar Pemesanan</h2>
            <p>Data pemesanan yang tersimpan di database.</p>
          </div>

          <div className="booking-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Cari kode, nama, email, kamar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="booking-filter">
          {[
            ["ALL", "Semua"],
            ["PENDING", "Menunggu"],
            ["CONFIRMED", "Dikonfirmasi"],
            ["REJECTED", "Ditolak"],
            ["CANCELLED", "Dibatalkan"],
            ["COMPLETED", "Selesai"],
          ].map(([value, label]) => (
            <button
              key={value}
              className={filter === value ? "selected" : ""}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <div className="booking-error-message">{error}</div>
        )}

        {loading ? (
          <div className="booking-empty-state">
            Memuat data pemesanan...
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="booking-empty-state">
            Tidak ada pemesanan yang ditemukan.
          </div>
        ) : (
          <div className="booking-table-wrapper">
            <table className="booking-table">
              <thead>
                <tr>
                  <th>KODE BOOKING</th>
                  <th>PENGUNJUNG</th>
                  <th>KAMAR</th>
                  <th>TANGGAL MENGINAP</th>
                  <th>STATUS</th>
                  <th>AKSI</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <strong className="booking-code">
                        {booking.bookingCode}
                      </strong>
                    </td>

                    <td>
                      <strong>{booking.guestName}</strong>
                      <span className="booking-secondary">
                        {booking.guestEmail}
                      </span>
                    </td>

                    <td>
                      <strong>Kamar {booking.room.number}</strong>
                      <span className="booking-secondary">
                        {booking.room.type}
                      </span>
                    </td>

                    <td>
                      <strong>{formatDate(booking.checkIn)}</strong>
                      <span className="booking-secondary">
                        sampai {formatDate(booking.checkOut)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`booking-status status-${booking.status.toLowerCase()}`}
                      >
                        {statusLabels[booking.status] || booking.status}
                      </span>
                    </td>

                    <td>
                      <Link
                        href={`/admin/bookings/${booking.id}`}
                        className="booking-detail-button"
                      >
                        <Eye size={15} />
                        Detail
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
