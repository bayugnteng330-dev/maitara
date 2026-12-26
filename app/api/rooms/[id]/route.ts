import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    const room = await prisma.room.findFirst({
      where: {
        OR: [
          { id },
          { number: id },
        ],
        isActive: true,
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

    if (!room) {
      return NextResponse.json(
        {
          success: false,
          message: "Kamar tidak ditemukan.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Detail kamar berhasil diambil.",
        data: {
          ...room,
          pricePerNight: room.pricePerNight?.toString() ?? null,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET ROOM DETAIL ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil detail kamar.",
      },
      { status: 500 }
    );
  }
}
