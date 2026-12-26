"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Users,
  Wifi,
  Wind,
  Coffee,
  Car,
  ShieldCheck,
  MapPin,
  CheckCircle2,
} from "lucide-react";

const rooms = [
  {
    id: "01",
    name: "Kamar 01",
    type: "Standard Room",
    image:
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1200",
    description:
      "Nikmati suasana kamar yang nyaman untuk beristirahat setelah menjalani aktivitas dan perjalanan Anda.",
  },
  {
    id: "02",
    name: "Kamar 02",
    type: "Standard Room",
    image:
      "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1200",
    description:
      "Kamar dengan suasana hangat dan nyaman untuk menemani waktu istirahat Anda.",
  },
  {
    id: "03",
    name: "Kamar 03",
    type: "Deluxe Room",
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200",
    description:
      "Pilihan kamar untuk Anda yang menginginkan suasana menginap yang lebih istimewa.",
  },
  {
    id: "04",
    name: "Kamar 04",
    type: "Family Room",
    image:
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200",
    description:
      "Kamar untuk menemani waktu berkualitas bersama keluarga atau teman perjalanan.",
  },
  {
    id: "05",
    name: "Kamar 05",
    type: "Family Room",
    image:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200",
    description:
      "Tempat beristirahat yang nyaman untuk perjalanan bersama orang-orang terdekat.",
  },
];

const facilities = [
  { icon: Wifi, name: "Wi-Fi" },
  { icon: Wind, name: "AC" },
  { icon: BedDouble, name: "Tempat Tidur" },
  { icon: Coffee, name: "Area Bersantai" },
  { icon: Car, name: "Area Parkir" },
  { icon: ShieldCheck, name: "Keamanan" },
];

function RoomDetailContent() {
  const params = useParams<{ id: string }>();

  const room = rooms.find((item) => item.id === params.id);

  if (!room) {
    return (
      <main className="detail-not-found">
        <h1>Kamar Tidak Ditemukan</h1>
        <p>Kamar yang Anda cari tidak tersedia.</p>
        <Link href="/">Kembali ke Beranda</Link>
      </main>
    );
  }

  return (
    <main className="room-detail-page">
      <header className="detail-header">
        <div className="container detail-header-content">
          <Link href="/" className="logo">
            MAITARA<span>.</span>
          </Link>

          <Link href="/" className="back-link">
            <ArrowLeft size={17} />
            Kembali
          </Link>
        </div>
      </header>

      <div className="container detail-breadcrumb">
        <Link href="/">Beranda</Link>
        <span>/</span>
        <Link href="/#rooms">Pilihan Kamar</Link>
        <span>/</span>
        <strong>{room.name}</strong>
      </div>

      <section className="container room-detail-container">
        <div className="detail-main">
          <div className="detail-image">
            <img src={room.image} alt={room.name} />

            <span className="detail-room-label">
              ROOM {room.id}
            </span>
          </div>

          <div className="detail-information">
            <div className="detail-title">
              <div>
                <span className="eyebrow">
                  MAITARA HOMESTAY
                </span>

                <h1>{room.name}</h1>

                <p className="detail-type">{room.type}</p>
              </div>

              <span className="detail-available">
                <CheckCircle2 size={15} />
                Informasi Ketersediaan
              </span>
            </div>

            <div className="detail-location">
              <MapPin size={17} />
              Lokasi MAITARA Homestay
            </div>

            <div className="detail-divider" />

            <h2>Tentang Kamar</h2>

            <p className="detail-description">
              {room.description}
            </p>

            <div className="detail-divider" />

            <h2>Fasilitas</h2>

            <div className="detail-facilities">
              {facilities.map((facility) => {
                const Icon = facility.icon;

                return (
                  <div
                    className="detail-facility"
                    key={facility.name}
                  >
                    <Icon size={21} />
                    <span>{facility.name}</span>
                  </div>
                );
              })}
            </div>

            <div className="detail-note">
              <ShieldCheck size={21} />

              <div>
                <strong>Informasi Penting</strong>
                <p>
                  Fasilitas dan ketersediaan kamar perlu
                  dikonfirmasi kepada admin sebelum booking.
                </p>
              </div>
            </div>
          </div>
        </div>

        <aside className="detail-booking-card">
          <span className="eyebrow">RESERVATION</span>

          <h2>Pesan Kamar Ini</h2>

          <div className="detail-price">
            <strong>Hubungi Admin</strong>
            <span>untuk informasi harga</span>
          </div>

          <div className="booking-info">
            <div>
              <BedDouble size={19} />
              <span>{room.name}</span>
            </div>

            <div>
              <Users size={19} />
              <span>Kapasitas dikonfirmasi admin</span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Ketersediaan perlu dikonfirmasi</span>
            </div>
          </div>

          <Link
            href={`/booking?room=${room.id}`}
            className="detail-book-button"
          >
            Booking Sekarang
            <ArrowRight size={18} />
          </Link>

          <p className="booking-disclaimer">
            Harga dan ketersediaan kamar akan
            dikonfirmasi sebelum pemesanan.
          </p>
        </aside>
      </section>

      <section className="other-rooms">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE MORE</span>

              <h2>
                Kamar Lainnya<span>.</span>
              </h2>
            </div>

            <Link href="/#rooms" className="text-link">
              Semua Kamar
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="other-room-grid">
            {rooms
              .filter((item) => item.id !== room.id)
              .slice(0, 3)
              .map((item) => (
                <Link
                  href={`/kamar/${item.id}`}
                  className="other-room-card"
                  key={item.id}
                >
                  <img src={item.image} alt={item.name} />

                  <div>
                    <span>{item.type}</span>
                    <h3>{item.name}</h3>
                  </div>

                  <ArrowRight size={18} />
                </Link>
              ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default function RoomDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="loading-page">
          Memuat informasi kamar...
        </div>
      }
    >
      <RoomDetailContent />
    </Suspense>
  );
}