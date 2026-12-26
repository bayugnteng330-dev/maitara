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

    const rooms = await prisma.room.findMany({
      orderBy: { number: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: rooms.map((room) => ({
        ...room,
        pricePerNight: room.pricePerNight?.toString() ?? null,
      })),
    });
  } catch (error) {
    console.error("GET ADMIN ROOMS:", error);

    return NextResponse.json(
      { success: false, message: "Gagal mengambil data kamar." },
      { status: 500 }
    );
  }
}
