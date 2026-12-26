import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  bookingCode: z.string().trim().min(1).max(100),
  guestEmail: z.string().trim().email().max(150),
});


export async function POST(request: Request) {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Format data tidak valid." },
        { status: 400 }
      );
    }

    const validation = schema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Kode booking atau email tidak valid." },
        { status: 400 }
      );
    }

    const { bookingCode, guestEmail } = validation.data;

    const booking = await prisma.booking.findFirst({
      where: {
        bookingCode: bookingCode.toUpperCase(),
        guestEmail: guestEmail.toLowerCase(),
      },
      select: {
        bookingCode: true,
        guestName: true,
        guestCount: true,
        checkIn: true,
        checkOut: true,
        status: true,
        createdAt: true,
        room: {
          select: {
            number: true,
            name: true,
            type: true,
          },
        },
      },
    });

    if (!booking) {
      return NextResponse.json(
        {
          success: false,
          message: "Booking tidak ditemukan. Periksa kembali kode booking dan email.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Data booking berhasil ditemukan.",
      data: booking,
    });
  } catch (error) {
    console.error("CHECK BOOKING STATUS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan saat memeriksa booking.",
      },
      { status: 500 }
    );
  }
}
