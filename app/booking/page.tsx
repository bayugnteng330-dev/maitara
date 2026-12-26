"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import type { FormEvent } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Users,
  BedDouble,
  Clock,
  ShieldCheck,
} from "lucide-react";

const rooms = [
  { id: "01", name: "Kamar 01", type: "Standard Room" },
  { id: "02", name: "Kamar 02", type: "Standard Room" },
  { id: "03", name: "Kamar 03", type: "Deluxe Room" },
  { id: "04", name: "Kamar 04", type: "Family Room" },
  { id: "05", name: "Kamar 05", type: "Family Room" },
];

function BookingContent() {
  const searchParams = useSearchParams();

  const roomId = searchParams.get("room") || "01";
  const selectedRoom = rooms.find((room) => room.id === roomId);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    checkIn: "",
    checkOut: "",
    guests: "1",
    notes: "",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
const [bookingCode, setBookingCode] = useState("");

  const calculateNights = () => {
    if (!form.checkIn || !form.checkOut) return 0;

    const start = new Date(form.checkIn);
    const end = new Date(form.checkOut);

    const difference = end.getTime() - start.getTime();

    return difference > 0
      ? Math.ceil(difference / (1000 * 60 * 60 * 24))
      : 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  if (!selectedRoom) {
    setError("Kamar yang dipilih tidak ditemukan.");
    return;
  }

  if (calculateNights() <= 0) {
    setError("Tanggal check-out harus setelah check-in.");
    return;
  }

  if (isSubmitting) return;

  setError("");
  setBookingCode("");
  setIsSubmitting(true);

  try {
    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        roomNumber: selectedRoom.id,
        guestName: form.name,
        guestEmail: form.email,
        guestPhone: form.phone,
        guestCount: Number(form.guests),
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        notes: form.notes,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Pemesanan gagal dilakukan."
      );
    }

    setBookingCode(result.data.bookingCode);
  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : "Terjadi kesalahan saat mengirim pemesanan."
    );
  } finally {
    setIsSubmitting(false);
  }
};

  const today = new Date().toISOString().split("T")[0];

  if (!selectedRoom) {
    return (
      <main className="booking-error">
        <h1>Kamar tidak ditemukan</h1>
        <Link href="/">Kembali ke Beranda</Link>
      </main>
    );
  }

  return (
    <main className="booking-page">
      <header className="booking-header">
        <Link href="/" className="booking-logo">
          MAITARA<span>.</span>
        </Link>

        <div className="booking-secure">
          <ShieldCheck size={17} />
          Pemesanan Aman
        </div>
      </header>

      <section className="booking-container">
        <Link
          href={`/kamar/${selectedRoom.id}`}
          className="booking-back"
        >
          <ArrowLeft size={17} />
          Kembali ke Detail Kamar
        </Link>

        <div className="booking-heading">
          <span className="section-label">MAITARA HOMESTAY</span>

          <h1>Pesan Kamar Anda.</h1>

          <p>
            Lengkapi informasi berikut untuk mengajukan
            pemesanan kamar.
          </p>
        </div>

        <div className="booking-layout">
          <form className="booking-form" onSubmit={handleSubmit}>
            <div className="booking-form-section">
              <h2>
                <Users size={20} />
                Informasi Pengunjung
              </h2>

              <div className="form-group">
                <label>Nama Lengkap</label>
                <input
                  type="text"
                  placeholder="Masukkan nama lengkap"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    placeholder="nama@email.com"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Nomor Telepon</label>
                  <input
                    type="tel"
                    placeholder="08xxxxxxxxxx"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
            </div>

            <div className="booking-form-section">
              <h2>
                <CalendarDays size={20} />
                Jadwal Menginap
              </h2>

              <div className="form-row">
                <div className="form-group">
                  <label>Check-in</label>
                  <input
                    type="date"
                    min={today}
                    value={form.checkIn}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        checkIn: e.target.value,
                        checkOut: "",
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Check-out</label>
                  <input
                    type="date"
                    min={form.checkIn || today}
                    value={form.checkOut}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        checkOut: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Jumlah Tamu</label>

                <select
                  value={form.guests}
                  onChange={(e) =>
                    setForm({ ...form, guests: e.target.value })
                  }
                >
                  {[1, 2, 3, 4, 5, 6].map((number) => (
                    <option key={number} value={number}>
                      {number} Orang
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Catatan Tambahan (Opsional)</label>

                <textarea
                  placeholder="Tuliskan permintaan khusus jika ada..."
                  rows={4}
                  value={form.notes}
                  onChange={(e) =>
                    setForm({ ...form, notes: e.target.value })
                  }
                />
              </div>
            </div>

           {error && (
  <p className="booking-error-message">
    {error}
  </p>
)}

{bookingCode && (
  <div className="booking-success-message">
    <h3>Pemesanan Berhasil Diajukan!</h3>

    <p>
      Terima kasih telah memilih MAITARA.
      Pemesanan kamu sedang menunggu konfirmasi admin.
    </p>

    <strong>Kode Booking: {bookingCode}</strong>

    <p>Status: MENUNGGU KONFIRMASI</p>

    <p>Simpan kode booking ini untuk memeriksa status pemesanan Anda.</p>

    <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "15px" }}>
      <Link
        href="/cek-booking"
        className="booking-submit"
        style={{ textAlign: "center", textDecoration: "none" }}
      >
        Cek Status Booking
      </Link>

      <Link
        href="/"
        className="booking-submit"
        style={{
          textAlign: "center",
          textDecoration: "none",
          background: "#16866a"
        }}
      >
        Kembali ke Beranda
      </Link>
    </div>
  </div>
)}

            <button
  type="submit"
  className="booking-submit"
  disabled={isSubmitting || !!bookingCode}
>
  {isSubmitting
    ? "Mengirim Pemesanan..."
    : bookingCode
      ? "Pemesanan Berhasil"
      : "Ajukan Pemesanan"}
</button>

            <p className="booking-disclaimer">
              Pengajuan ini belum merupakan konfirmasi booking.
              Admin akan memeriksa ketersediaan kamar terlebih dahulu.
            </p>
          </form>

          <aside className="booking-summary">
            <span className="summary-label">
              RINGKASAN PEMESANAN
            </span>

            <div className="summary-room-icon">
              <BedDouble size={28} />
            </div>

            <h3>{selectedRoom.name}</h3>
            <p>{selectedRoom.type}</p>

            <div className="summary-divider" />

            <div className="summary-item">
              <span>Kamar</span>
              <strong>{selectedRoom.name}</strong>
            </div>

            <div className="summary-item">
              <span>Jumlah Tamu</span>
              <strong>{form.guests} Orang</strong>
            </div>

            <div className="summary-item">
              <span>Check-in</span>
              <strong>{form.checkIn || "-"}</strong>
            </div>

            <div className="summary-item">
              <span>Check-out</span>
              <strong>{form.checkOut || "-"}</strong>
            </div>

            <div className="summary-item">
              <span>Durasi</span>
              <strong>{calculateNights()} Malam</strong>
            </div>

            <div className="summary-divider" />

            <div className="summary-total">
              <span>Total Pembayaran</span>
              <strong>Menunggu Konfirmasi Admin</strong>
            </div>

            <div className="summary-note">
              <Clock size={18} />
              Harga dan ketersediaan kamar akan dikonfirmasi oleh admin.
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="loading-page">
          Memuat halaman booking...
        </div>
      }
    >
      <BookingContent />
    </Suspense>
  );
}