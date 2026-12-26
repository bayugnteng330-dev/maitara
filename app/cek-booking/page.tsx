"use client";

import { useState } from "react";
import {
  Search,
  CalendarDays,
  Users,
  BedDouble,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";

type BookingData = {
  bookingCode: string;
  guestName: string;
  guestCount: number;
  checkIn: string;
  checkOut: string;
  status: "PENDING" | "CONFIRMED" | "REJECTED" | "CANCELLED" | "COMPLETED";
  room: {
    number: string;
    name: string;
    type: string;
  };
};

const statusInfo = {
  PENDING: {
    label: "Menunggu Konfirmasi",
    icon: Clock,
    className: "pending",
  },
  CONFIRMED: {
    label: "Booking Dikonfirmasi",
    icon: CheckCircle2,
    className: "confirmed",
  },
  REJECTED: {
    label: "Booking Ditolak",
    icon: XCircle,
    className: "rejected",
  },
  CANCELLED: {
    label: "Booking Dibatalkan",
    icon: AlertCircle,
    className: "cancelled",
  },
  COMPLETED: {
    label: "Booking Selesai",
    icon: CheckCircle2,
    className: "completed",
  },
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function CekBookingPage() {
  const [bookingCode, setBookingCode] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setBooking(null);

    try {
      const response = await fetch("/api/bookings/status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingCode: bookingCode.trim(),
          guestEmail: guestEmail.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Booking tidak ditemukan.");
      }

      setBooking(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan. Silakan coba kembali."
      );
    } finally {
      setLoading(false);
    }
  }

  const currentStatus = booking ? statusInfo[booking.status] : null;
  const StatusIcon = currentStatus?.icon;

  return (
    <main className="check-booking-page">
      <div className="check-booking-container">
        <a href="/" className="check-booking-back">
          ← Kembali ke Beranda
        </a>

        <div className="check-booking-heading">
          <span>MAITARA BOOKING</span>
          <h1>Cek Status Booking</h1>
          <p>
            Masukkan kode booking dan email yang digunakan saat pemesanan
            untuk melihat status reservasi Anda.
          </p>
        </div>

        <form onSubmit={handleSearch} className="check-booking-form">
          <label htmlFor="bookingCode">Kode Booking</label>
          <input
            id="bookingCode"
            type="text"
            placeholder="Contoh: MT-XXXXXXXX"
            value={bookingCode}
            onChange={(e) => setBookingCode(e.target.value)}
            required
          />

          <label htmlFor="guestEmail">Email Pemesan</label>
          <input
            id="guestEmail"
            type="email"
            placeholder="Masukkan email saat booking"
            value={guestEmail}
            onChange={(e) => setGuestEmail(e.target.value)}
            required
          />

          {error && <div className="check-booking-error">{error}</div>}

          <button type="submit" disabled={loading}>
            <Search size={18} />
            {loading ? "Memeriksa..." : "Periksa Status Booking"}
          </button>
        </form>

        {booking && currentStatus && StatusIcon && (
          <section className="booking-result">
            <div className={`booking-status ${currentStatus.className}`}>
              <StatusIcon size={22} />
              <span>{currentStatus.label}</span>
            </div>

            <div className="booking-result-header">
              <div>
                <small>KODE BOOKING</small>
                <h2>{booking.bookingCode}</h2>
              </div>
              <span className="booking-result-badge">MAITARA</span>
            </div>

            <div className="booking-result-info">
              <div>
                <Users size={19} />
                <span>
                  <small>Nama Pemesan</small>
                  <strong>{booking.guestName}</strong>
                </span>
              </div>

              <div>
                <BedDouble size={19} />
                <span>
                  <small>Kamar</small>
                  <strong>
                    {booking.room.name} - {booking.room.type}
                  </strong>
                </span>
              </div>

              <div>
                <Users size={19} />
                <span>
                  <small>Jumlah Pengunjung</small>
                  <strong>{booking.guestCount} Orang</strong>
                </span>
              </div>

              <div>
                <CalendarDays size={19} />
                <span>
                  <small>Check-in</small>
                  <strong>{formatDate(booking.checkIn)}</strong>
                </span>
              </div>

              <div>
                <CalendarDays size={19} />
                <span>
                  <small>Check-out</small>
                  <strong>{formatDate(booking.checkOut)}</strong>
                </span>
              </div>
            </div>
          </section>
        )}
      </div>

      <style jsx>{`
        .check-booking-page {
          min-height: 100vh;
          background: #f8f6f0;
          padding: 55px 20px;
          color: #202b38;
        }

        .check-booking-container {
          max-width: 620px;
          margin: 0 auto;
        }

        .check-booking-back {
          color: #142d4e;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
        }

        .check-booking-heading {
          text-align: center;
          margin: 55px 0 30px;
        }

        .check-booking-heading span {
          color: #16866a;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 3px;
        }

        .check-booking-heading h1 {
          font-family: Georgia, serif;
          font-size: clamp(32px, 6vw, 43px);
          color: #142d4e;
          margin: 13px 0;
        }

        .check-booking-heading p {
          color: #687586;
          font-size: 14px;
          line-height: 1.8;
        }

        .check-booking-form,
        .booking-result {
          background: white;
          padding: 30px;
          border-radius: 15px;
          box-shadow: 0 10px 35px rgba(20, 45, 78, 0.06);
        }

        .check-booking-form label {
          display: block;
          margin: 0 0 9px;
          font-size: 13px;
          font-weight: 700;
        }

        .check-booking-form input {
          width: 100%;
          box-sizing: border-box;
          padding: 14px;
          margin-bottom: 22px;
          border: 1px solid #e1e5e9;
          border-radius: 8px;
          background: white;
          color: #202b38;
          font: inherit;
          outline: none;
        }

        .check-booking-form input:focus {
          border-color: #16866a;
        }

        .check-booking-form button {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 15px;
          border: none;
          border-radius: 8px;
          background: #142d4e;
          color: white;
          font-weight: 700;
          cursor: pointer;
        }

        .check-booking-form button:disabled {
          opacity: 0.65;
          cursor: wait;
        }

        .check-booking-error {
          padding: 12px;
          margin-bottom: 18px;
          border-radius: 7px;
          background: #fff0f0;
          color: #b42318;
          font-size: 13px;
        }

        .booking-result {
          margin-top: 25px;
        }

        .booking-status {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 700;
        }

        .pending {
          background: #fff7e6;
          color: #a66b00;
        }

        .confirmed,
        .completed {
          background: #e9f8f0;
          color: #16866a;
        }

        .rejected,
        .cancelled {
          background: #fff0f0;
          color: #b42318;
        }

        .booking-result-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin: 25px 0;
        }

        .booking-result-header small,
        .booking-result-info small {
          display: block;
          color: #84909c;
          font-size: 11px;
          margin-bottom: 6px;
        }

        .booking-result-header h2 {
          color: #142d4e;
          font-size: 18px;
          margin: 0;
          overflow-wrap: anywhere;
        }

        .booking-result-badge {
          color: #16866a;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .booking-result-info {
          display: grid;
          gap: 20px;
          border-top: 1px solid #edf0f2;
          padding-top: 22px;
        }

        .booking-result-info > div {
          display: flex;
          align-items: center;
          gap: 13px;
          color: #16866a;
        }

        .booking-result-info strong {
          display: block;
          color: #202b38;
          font-size: 14px;
        }

        @media (max-width: 600px) {
          .check-booking-page {
            padding: 30px 15px;
          }

          .check-booking-form,
          .booking-result {
            padding: 22px;
          }
        }
      `}</style>
    </main>
  );
}
