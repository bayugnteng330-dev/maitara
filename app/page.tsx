"use client";

import { useEffect, useState } from "react";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  CalendarDays,
  Users,
  Star,
  Wifi,
  Car,
  Coffee,
  Wind,
  ShieldCheck,
  BedDouble,
  Menu,
  Phone,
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

const fallbackImages: Record<string, string> = {
  "01": "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=900",
  "02": "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=900",
  "03": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900",
  "04": "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=900",
  "05": "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=900",
};

const facilities = [
  {
    icon: Wifi,
    title: "Free Wi-Fi",
    description: "Akses internet untuk kebutuhan Anda.",
  },
  {
    icon: Car,
    title: "Area Parkir",
    description: "Tempat parkir yang nyaman.",
  },
  {
    icon: Wind,
    title: "AC",
    description: "Kamar dengan fasilitas pendingin.",
  },
  {
    icon: Coffee,
    title: "Area Bersantai",
    description: "Ruang nyaman untuk bersantai.",
  },
];

export default function Home() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [roomsError, setRoomsError] = useState("");

  useEffect(() => {
    async function fetchRooms() {
      try {
        const response = await fetch("/api/rooms");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Gagal mengambil data kamar.");
        }

        setRooms(result.data);
      } catch (error) {
        console.error("FETCH HOMEPAGE ROOMS ERROR:", error);
        setRoomsError("Data kamar belum dapat dimuat. Silakan coba lagi.");
      } finally {
        setRoomsLoading(false);
      }
    }

    fetchRooms();
  }, []);

  return (
    <main>
      {/* NAVBAR */}
      <header className="navbar">
        <div className="container nav-content">
          <Link href="/" className="logo">
            MAITARA<span>.</span>
          </Link>

          <nav className="nav-links">
            <Link href="/">Beranda</Link>
            <Link href="#rooms">Kamar</Link>
            <Link href="#facilities">Fasilitas</Link>
            <Link href="#about">Tentang Kami</Link>
            <Link href="#contact">Kontak</Link>
            <Link href="/cek-booking">Cek Booking</Link>
          </nav>

          <div className="nav-actions">
            <Link href="#rooms" className="btn-primary nav-register">
              Booking Sekarang
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <button className="mobile-menu" aria-label="Menu">
            <Menu size={25} />
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="hero">
        <div className="hero-background" />

        <div className="container hero-content">
          <div className="hero-text">
            <div className="hero-label">
              <span className="label-line" />
              WELCOME TO MAITARA HOMESTAY
            </div>

            <h1>
              Feel at Home,
              <br />
              <span>Stay with Comfort.</span>
            </h1>

            <p>
              Temukan kenyamanan seperti di rumah sendiri.
              Nikmati pengalaman menginap yang hangat,
              nyaman, dan berkesan bersama MAITARA.
            </p>

            <div className="hero-buttons">
              <Link href="#rooms" className="btn-primary">
                Jelajahi Kamar
                <ArrowRight size={18} />
              </Link>

              <Link href="#about" className="btn-outline">
                Tentang Homestay
              </Link>
            </div>

            <div className="hero-trust">
              <div className="trust-icon">
                <ShieldCheck size={23} />
              </div>

              <div>
                <strong>Kenyamanan Anda Prioritas Kami</strong>
                <p>Tempat istirahat untuk setiap perjalanan.</p>
              </div>
            </div>
          </div>

          <div className="hero-caption">
            <span>MAITARA HOMESTAY</span>
            <div />
            <span>YOUR HOME AWAY FROM HOME</span>
          </div>
        </div>
      </section>

      {/* SEARCH */}
      <section className="search-section">
        <div className="container">
          <div className="search-box">
            <div className="search-item">
              <CalendarDays size={22} />
              <div>
                <label>Check-in</label>
                <input type="date" />
              </div>
            </div>

            <div className="search-divider" />

            <div className="search-item">
              <CalendarDays size={22} />
              <div>
                <label>Check-out</label>
                <input type="date" />
              </div>
            </div>

            <div className="search-divider" />

            <div className="search-item">
              <Users size={22} />
              <div>
                <label>Jumlah Tamu</label>
                <select defaultValue="2">
                  <option value="1">1 Orang</option>
                  <option value="2">2 Orang</option>
                  <option value="3">3 Orang</option>
                  <option value="4">4 Orang</option>
                  <option value="5">5 Orang</option>
                </select>
              </div>
            </div>

            <Link href="#rooms" className="search-button">
              <ArrowRight size={19} />
              Cari Kamar
            </Link>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="section about-section" id="about">
        <div className="container about-container">
          <div className="about-image">
            <div className="about-image-main" />

            <div className="about-image-label">
              <span>01</span>
              <div>
                <strong>MAITARA HOMESTAY</strong>
                <p>Comfort in every moment.</p>
              </div>
            </div>
          </div>

          <div className="about-content">
            <span className="eyebrow">WELCOME TO MAITARA</span>

            <h2>
              Lebih dari Sekadar Tempat Menginap<span>.</span>
            </h2>

            <p>
              MAITARA hadir sebagai tempat beristirahat yang
              mengutamakan kenyamanan dan pengalaman menginap.
              Dengan lima pilihan kamar, kami ingin memberikan
              suasana hangat bagi setiap pengunjung.
            </p>

            <div className="about-statistics">
              <div>
                <strong>05</strong>
                <span>Kamar Tersedia</span>
              </div>

              <div>
                <strong>01</strong>
                <span>Homestay</span>
              </div>

              <div>
                <strong>100%</strong>
                <span>Kenyamanan</span>
              </div>
            </div>

            <Link href="#rooms" className="text-link">
              Lihat Pilihan Kamar
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ROOMS */}
      <section className="section rooms-section" id="rooms">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">OUR ACCOMMODATION</span>
              <h2>
                Pilihan Kamar<span>.</span>
              </h2>
              <p>
                Temukan kamar yang sesuai dengan kebutuhan
                perjalanan dan kenyamanan Anda.
              </p>
            </div>

            <span className="room-count">
              <BedDouble size={18} />
              {rooms.length} Kamar
            </span>
          </div>

          <div className="room-grid">
            {roomsLoading ? (
              <p>Memuat data kamar...</p>
            ) : roomsError ? (
              <p>{roomsError}</p>
            ) : rooms.length === 0 ? (
              <p>Belum ada kamar yang tersedia saat ini.</p>
            ) : (
              rooms.map((room) => (
                <article className="room-card" key={room.id}>
                  <div
                    className="room-image"
                    style={{
                      backgroundImage: `url("${room.image || fallbackImages[room.number] || fallbackImages["01"]}")`,
                    }}
                  >
                    <span className="room-number">
                      ROOM {room.number}
                    </span>

                    <span className="room-status">
                      <CheckCircle2 size={13} />
                      Hubungi Admin
                    </span>
                  </div>

                  <div className="room-details">
                    <span className="room-type">{room.type}</span>

                    <h3>{room.name}</h3>

                    <div className="room-capacity">
                      <Users size={15} />
                      <span>
                        Kapasitas: {room.capacity !== null
                          ? `${room.capacity} Orang`
                          : "Belum ditentukan"}
                      </span>
                    </div>

                    <div className="room-footer">
                      <div className="room-price">
                        <strong>
                          {room.pricePerNight !== null
                            ? `Rp ${Number(room.pricePerNight).toLocaleString("id-ID")}`
                            : "Harga belum ditentukan"}
                        </strong>
                        <span>
                          {room.pricePerNight !== null
                            ? "Harga per malam"
                            : "Hubungi admin untuk informasi harga."}
                        </span>
                      </div>

                      <Link
                        href={`/kamar/${room.number}`}
                        className="room-book-button"
                        aria-label={`Lihat ${room.name}`}
                      >
                        <ArrowUpRight size={20} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* FACILITIES */}
      <section className="section facilities-section" id="facilities">
        <div className="container">
          <div className="category-heading">
            <span className="eyebrow">OUR FACILITIES</span>
            <h2>
              Kenyamanan dalam Setiap Fasilitas<span>.</span>
            </h2>
            <p>
              Nikmati fasilitas yang mendukung pengalaman
              menginap lebih nyaman.
            </p>
          </div>

          <div className="facilities-grid">
            {facilities.map((facility) => {
              const Icon = facility.icon;

              return (
                <div className="facility-card" key={facility.title}>
                  <div className="facility-icon">
                    <Icon size={27} strokeWidth={1.6} />
                  </div>

                  <h3>{facility.title}</h3>
                  <p>{facility.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="experience-section">
        <div className="container experience-content">
          <span className="eyebrow">YOUR COMFORT IS OUR PRIORITY</span>

          <h2>
            Make Yourself at Home.
            <br />
            Stay a Little Longer.
          </h2>

          <p>
            Jadikan setiap perjalanan lebih berkesan
            dengan pengalaman menginap bersama MAITARA.
          </p>

          <Link href="#rooms" className="btn-light">
            Booking Kamar Sekarang
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* CONTACT */}
      <section className="contact-section section" id="contact">
        <div className="container contact-container">
          <div>
            <span className="eyebrow">GET IN TOUCH</span>
            <h2>
              Ada Pertanyaan?
              <br />
              Kami Siap Membantu<span>.</span>
            </h2>

            <p>
              Hubungi admin MAITARA untuk mendapatkan
              informasi kamar, fasilitas, dan pemesanan.
            </p>
          </div>

          <div className="contact-card">
            <div className="contact-icon">
              <Phone size={25} />
            </div>

            <div>
              <span>INFORMASI PEMESANAN</span>
              <h3>Hubungi Admin</h3>
              <p>Informasi kontak akan segera tersedia.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-main">
            <div className="footer-brand">
              <Link href="/" className="logo footer-logo">
                MAITARA<span>.</span>
              </Link>

              <p>
                Tempat beristirahat yang nyaman untuk
                setiap perjalanan dan cerita Anda.
              </p>

              
            </div>

            <div className="footer-column">
              <h4>Navigasi</h4>
              <Link href="/">Beranda</Link>
              <Link href="#about">Tentang Kami</Link>
              <Link href="#rooms">Pilihan Kamar</Link>
              <Link href="#facilities">Fasilitas</Link>
            </div>

            <div className="footer-column">
              <h4>Layanan</h4>
              <Link href="/booking">Booking Kamar</Link>
              <Link href="/login">Login Pengunjung</Link>
              <Link href="/login">Login Admin</Link>
            </div>
          </div>

          <div className="footer-bottom">
            <p>© 2026 MAITARA. All rights reserved.</p>
            <span>Your Home Away From Home.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}