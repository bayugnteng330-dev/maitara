import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const rooms = await prisma.room.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        number: "asc",
      },
      select: {
        id: true,
        number: true,
        name: true,
        type: true,
        description: true,
        image: true,
        capacity: true,
        pricePerNight: true,
        isActive: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Data kamar berhasil diambil.",
        data: rooms.map((room) => ({
          ...room,
          pricePerNight: room.pricePerNight?.toString() ?? null,
        })),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET ROOMS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data kamar.",
      },
      { status: 500 }
    );
  }
}
