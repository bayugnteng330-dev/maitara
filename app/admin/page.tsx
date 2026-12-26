import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  CalendarDays,
  BedDouble,
  Clock,
  CheckCircle2,
  Users,
  ArrowUpRight,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import AdminLogout from "./AdminLogout";

async function DashboardContent() {
  const admin = await getAdminSession();

  if (!admin) {
    redirect("/admin/login");
  }

  const [
    totalBookings,
    pendingBookings,
    confirmedBookings,
    activeRooms,
    totalVisitors,
    latestPendingBookings,
  ] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({
      where: { status: "PENDING" },
    }),
    prisma.booking.count({
      where: { status: "CONFIRMED" },
    }),
    prisma.room.count({
      where: { isActive: true },
    }),
    prisma.user.count({
      where: { role: "VISITOR" },
    }),
    prisma.booking.findMany({
      where: { status: "PENDING" },
      include: {
        room: {
          select: { number: true, name: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const stats = [
    {
      title: "Total Pemesanan",
      value: totalBookings,
      icon: CalendarDays,
      description: "Seluruh pemesanan",
    },
    {
      title: "Menunggu Konfirmasi",
      value: pendingBookings,
      icon: Clock,
      description: "Perlu diperiksa",
    },
    {
      title: "Dikonfirmasi",
      value: confirmedBookings,
      icon: CheckCircle2,
      description: "Pemesanan disetujui",
    },
    {
      title: "Kamar Aktif",
      value: activeRooms,
      icon: BedDouble,
      description: "Kamar tersedia untuk dipesan",
    },
  ];

  return (
    <main className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span className="admin-sidebar-logo">M</span>
          <div>
            <h2>MAITARA</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <div className="admin-sidebar-label">MENU UTAMA</div>

        <a href="/admin" className="admin-nav-item active">
          <CalendarDays size={19} />
          Dashboard
        </a>

        <a href="/admin/bookings" className="admin-nav-item">
          <CalendarDays size={19} />
          <span>Manajemen Booking</span>
          {pendingBookings > 0 && (
            <span className="admin-booking-notification">
              {pendingBookings}
            </span>
          )}
        </a>

        <div className="admin-sidebar-label">INFORMASI</div>

        <a href="/admin/rooms" className="admin-nav-item">
          <BedDouble size={19} />
          Manajemen Kamar
        </a>

        <div className="admin-sidebar-info">
          <Users size={19} />
          <span>Data Pengunjung</span>
        </div>

        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">
              {admin.name.charAt(0).toUpperCase()}
            </div>

            <div className="admin-profile-text">
              <strong>{admin.name}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <AdminLogout />
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span>MAITARA / ADMINISTRATION</span>
            <h1>Dashboard</h1>
          </div>

          <div className="admin-topbar-user">
            <span>Administrator</span>
            <div className="admin-avatar">
              {admin.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="admin-content">
          <section className="admin-welcome">
            <div>
              <span>WELCOME BACK</span>
              <h2>Selamat datang, {admin.name}.</h2>
              <p>
                Pantau aktivitas pemesanan dan pengelolaan
                kamar MAITARA melalui dashboard ini.
              </p>
            </div>

            <div className="admin-welcome-icon">
              <BedDouble size={54} />
            </div>
          </section>

          <div className="admin-section-heading">
            <div>
              <h2>Ringkasan Aktivitas</h2>
              <p>Informasi terkini dari database MAITARA.</p>
            </div>
          </div>

          <section className="admin-stats-grid">
            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <article className="admin-stat-card" key={item.title}>
                  <div className="admin-stat-top">
                    <span>{item.title}</span>
                    <div className="admin-stat-icon">
                      <Icon size={21} />
                    </div>
                  </div>

                  <h3>{item.value}</h3>

                  <p>{item.description}</p>
                </article>
              );
            })}
          </section>

          <section
            className="admin-panel-card"
            style={{ marginBottom: "24px" }}
          >
            <div className="admin-panel-heading">
              <div>
                <h3>Booking Menunggu Konfirmasi</h3>
                <p>{pendingBookings} pemesanan perlu diperiksa.</p>
              </div>
              <a href="/admin/bookings">Lihat Semua →</a>
            </div>

            {latestPendingBookings.length > 0 ? (
              latestPendingBookings.map((booking) => (
                <div
                  className="admin-activity-row"
                  key={booking.id}
                  style={{ gap: "12px", alignItems: "center" }}
                >
                  <div style={{ minWidth: 0 }}>
                    <strong>{booking.guestName}</strong>
                    <p>
                      {booking.bookingCode} · {booking.room.name}
                      {" · "}Kamar {booking.room.number}
                    </p>
                  </div>

                  <a
                    href={`/admin/bookings/${booking.id}`}
                    style={{ marginLeft: "auto", whiteSpace: "nowrap" }}
                  >
                    Periksa →
                  </a>
                </div>
              ))
            ) : (
              <p>Tidak ada booking yang menunggu konfirmasi.</p>
            )}
          </section>

          <section className="admin-bottom-grid">
            <article className="admin-panel-card">
              <div className="admin-panel-heading">
                <div>
                  <h3>Aktivitas Pemesanan</h3>
                  <p>Ringkasan status booking.</p>
                </div>
                <ArrowUpRight size={20} />
              </div>

              <div className="admin-activity-row">
                <span>Menunggu Konfirmasi</span>
                <strong>{pendingBookings}</strong>
              </div>

              <div className="admin-activity-row">
                <span>Dikonfirmasi</span>
                <strong>{confirmedBookings}</strong>
              </div>

              <div className="admin-activity-row">
                <span>Total Pemesanan</span>
                <strong>{totalBookings}</strong>
              </div>
            </article>

            <article className="admin-panel-card">
              <div className="admin-panel-heading">
                <div>
                  <h3>Informasi MAITARA</h3>
                  <p>Ringkasan pengelolaan penginapan.</p>
                </div>
                <BedDouble size={20} />
              </div>

              <div className="admin-information">
                <span>Jumlah kamar aktif</span>
                <strong>{activeRooms} Kamar</strong>
              </div>

              <div className="admin-information">
                <span>Total pengunjung terdaftar</span>
                <strong>{totalVisitors} Pengunjung</strong>
              </div>

              <div className="admin-information">
                <span>Akun administrator</span>
                <strong>Aktif</strong>
              </div>
            </article>
          </section>

          <footer className="admin-dashboard-footer">
            MAITARA ADMINISTRATION PANEL © 2026
          </footer>
        </div>
      </section>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="admin-loading">
          Memuat dashboard MAITARA...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
