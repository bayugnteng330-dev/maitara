"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  BedDouble,
  CalendarDays,
  Users,
  FileText,
  CheckCircle2,
  XCircle,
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
  notes: string | null;
  status: string;
  createdAt: string;
  room: {
    number: string;
    name: string;
    type: string;
    capacity: number | null;
    pricePerNight: string | number | null;
  };
};

const labels: Record<string, string> = {
  PENDING: "Menunggu Konfirmasi",
  CONFIRMED: "Dikonfirmasi",
  REJECTED: "Ditolak",
  CANCELLED: "Dibatalkan",
  COMPLETED: "Selesai",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function BookingDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  async function loadBooking() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/bookings/${params.id}`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal mengambil detail pemesanan."
        );
      }

      setBooking(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (params.id) {
      loadBooking();
    }
  }, [params.id]);

  async function updateStatus(
    status: "CONFIRMED" | "REJECTED"
  ) {
    if (!booking || processing) return;

    const confirmation =
      status === "CONFIRMED"
        ? "Apakah kamu yakin ingin mengonfirmasi pemesanan ini?"
        : "Apakah kamu yakin ingin menolak pemesanan ini?";

    if (!window.confirm(confirmation)) return;

    setProcessing(true);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/bookings/${params.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal memperbarui status."
        );
      }

      setBooking(result.data);
      alert(result.message || "Status pemesanan berhasil diperbarui.");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan."
      );
    } finally {
      setProcessing(false);
    }
  }

  if (loading) {
    return (
      <div className="booking-detail-loading">
        Memuat detail pemesanan...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="booking-detail-loading">
        <p>{error || "Pemesanan tidak ditemukan."}</p>

        <Link href="/admin/bookings">
          Kembali ke daftar booking
        </Link>
      </div>
    );
  }

  const isPending = booking.status === "PENDING";

  return (
    <main className="admin-bookings-page">
      <header className="booking-page-header">
        <div>
          <Link
            href="/admin/bookings"
            className="booking-back-link"
          >
            <ArrowLeft size={17} />
            Kembali ke Manajemen Booking
          </Link>

          <span>MAITARA / BOOKING DETAIL</span>

          <h1>Detail Pemesanan</h1>

          <p>Kode booking: {booking.bookingCode}</p>
        </div>

        <span
          className={`booking-status status-${booking.status.toLowerCase()}`}
        >
          {labels[booking.status] || booking.status}
        </span>
      </header>

      {error && (
        <div className="booking-error-message">
          {error}
        </div>
      )}

      <div className="booking-detail-grid">
        <section className="booking-detail-main">
          {/* INFORMASI PENGUNJUNG */}
          <article className="booking-detail-card">
            <h2>Informasi Pengunjung</h2>

            <div className="booking-detail-item">
              <User />
              <div>
                <span>Nama Pengunjung</span>
                <strong>{booking.guestName}</strong>
              </div>
            </div>

            <div className="booking-detail-item">
              <Mail />
              <div>
                <span>Email</span>
                <strong>{booking.guestEmail}</strong>
              </div>
            </div>

            <div className="booking-detail-item">
              <Phone />
              <div>
                <span>Nomor Telepon</span>
                <strong>{booking.guestPhone}</strong>
              </div>
            </div>

            <div className="booking-detail-item">
              <Users />
              <div>
                <span>Jumlah Tamu</span>
                <strong>{booking.guestCount} Orang</strong>
              </div>
            </div>
          </article>

          {/* INFORMASI KAMAR */}
          <article className="booking-detail-card">
            <h2>Informasi Kamar</h2>

            <div className="booking-detail-item">
              <BedDouble />
              <div>
                <span>Nama Kamar</span>
                <strong>
                  Kamar {booking.room.number} - {booking.room.name}
                </strong>
              </div>
            </div>

            <div className="booking-detail-item">
              <BedDouble />
              <div>
                <span>Tipe Kamar</span>
                <strong>{booking.room.type}</strong>
              </div>
            </div>

            <div className="booking-detail-item">
              <Users />
              <div>
                <span>Kapasitas Kamar</span>
                <strong>
                  {booking.room.capacity
                    ? `${booking.room.capacity} Orang`
                    : "Belum ditentukan"}
                </strong>
              </div>
            </div>
          </article>

          {/* JADWAL MENGINAP */}
          <article className="booking-detail-card">
            <h2>Jadwal Menginap</h2>

            <div className="booking-detail-item">
              <CalendarDays />
              <div>
                <span>Check-in</span>
                <strong>{formatDate(booking.checkIn)}</strong>
              </div>
            </div>

            <div className="booking-detail-item">
              <CalendarDays />
              <div>
                <span>Check-out</span>
                <strong>{formatDate(booking.checkOut)}</strong>
              </div>
            </div>

            <div className="booking-detail-item">
              <Clock3 />
              <div>
                <span>Tanggal Pengajuan</span>
                <strong>{formatDate(booking.createdAt)}</strong>
              </div>
            </div>
          </article>

          {/* CATATAN PENGUNJUNG */}
          <article className="booking-detail-card">
            <h2>Catatan Pengunjung</h2>

            <div className="booking-notes">
              <FileText size={19} />

              <p>
                {booking.notes || "Tidak ada catatan tambahan."}
              </p>
            </div>
          </article>
        </section>

        {/* SIDEBAR AKSI ADMIN */}
        <aside className="booking-detail-sidebar">
          <article className="booking-detail-card booking-action-card">
            <span className="booking-action-label">
              STATUS PEMESANAN
            </span>

            <h2>
              {labels[booking.status] || booking.status}
            </h2>

            {isPending ? (
              <>
                <p>
                  Periksa informasi pengunjung, kamar, dan jadwal
                  sebelum mengambil keputusan.
                </p>

                <button
                  className="booking-confirm-button"
                  onClick={() => updateStatus("CONFIRMED")}
                  disabled={processing}
                >
                  <CheckCircle2 size={18} />

                  {processing
                    ? "Memproses..."
                    : "Konfirmasi Booking"}
                </button>

                <button
                  className="booking-reject-button"
                  onClick={() => updateStatus("REJECTED")}
                  disabled={processing}
                >
                  <XCircle size={18} />

                  {processing
                    ? "Memproses..."
                    : "Tolak Pemesanan"}
                </button>
              </>
            ) : (
              <p>
                Pemesanan ini sudah diproses. Status tidak dapat
                diubah melalui halaman ini.
              </p>
            )}
          </article>

          {/* INFORMASI PEMBAYARAN */}
          <article className="booking-detail-card">
            <h2>Informasi Pembayaran</h2>

            <p className="booking-payment-note">
              Harga kamar dan total pembayaran belum ditetapkan.
              Silakan lakukan konfirmasi harga secara terpisah
              dengan pengunjung.
            </p>
          </article>
        </aside>
      </div>
    </main>
  );
}

export default function BookingDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="booking-detail-loading">
          Memuat detail pemesanan...
        </div>
      }
    >
      <BookingDetailContent />
    </Suspense>
  );
}