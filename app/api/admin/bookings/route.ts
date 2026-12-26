import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const admin = await getAdminSession();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 401 }
      );
    }

    const bookings = await prisma.booking.findMany({
      include: {
        room: {
          select: {
            number: true,
            name: true,
            type: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    console.error("GET ADMIN BOOKINGS:", error);

    return NextResponse.json(
      { success: false, message: "Gagal mengambil data pemesanan." },
      { status: 500 }
    );
  }
}
