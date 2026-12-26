import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const admin = await getAdminSession();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        room: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Pemesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error("GET BOOKING DETAIL:", error);

    return NextResponse.json(
      { success: false, message: "Gagal mengambil detail pemesanan." },
      { status: 500 }
    );
  }
}

const statusSchema = z.object({
  status: z.enum(["CONFIRMED", "REJECTED"]),
});

export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    const admin = await getAdminSession();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const body = await request.json().catch(() => null);
    const validation = statusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Status pemesanan tidak valid." },
        { status: 400 }
      );
    }

    const newStatus = validation.data.status;

    const updatedBooking = await prisma.$transaction(
      async (tx) => {
        const booking = await tx.booking.findUnique({
          where: { id },
        });

        if (!booking) {
          throw new Error("BOOKING_NOT_FOUND");
        }

        if (booking.status !== "PENDING") {
          throw new Error("BOOKING_ALREADY_PROCESSED");
        }

        if (newStatus === "CONFIRMED") {
          const conflict = await tx.booking.findFirst({
            where: {
              id: { not: id },
              roomId: booking.roomId,
              status: "CONFIRMED",
              checkIn: { lt: booking.checkOut },
              checkOut: { gt: booking.checkIn },
            },
          });

          if (conflict) {
            throw new Error("ROOM_DATE_CONFLICT");
          }
        }

        return tx.booking.update({
          where: { id },
          data: { status: newStatus },
          include: {
            room: {
              select: {
                number: true,
                name: true,
                type: true,
              },
            },
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      }
    );

    return NextResponse.json({
      success: true,
      message:
        newStatus === "CONFIRMED"
          ? "Pemesanan berhasil dikonfirmasi."
          : "Pemesanan berhasil ditolak.",
      data: updatedBooking,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "BOOKING_NOT_FOUND") {
        return NextResponse.json(
          { success: false, message: "Pemesanan tidak ditemukan." },
          { status: 404 }
        );
      }

      if (error.message === "BOOKING_ALREADY_PROCESSED") {
        return NextResponse.json(
          {
            success: false,
            message: "Pemesanan ini sudah diproses sebelumnya.",
          },
          { status: 409 }
        );
      }

      if (error.message === "ROOM_DATE_CONFLICT") {
        return NextResponse.json(
          {
            success: false,
            message:
              "Kamar sudah memiliki pemesanan terkonfirmasi pada tanggal tersebut.",
          },
          { status: 409 }
        );
      }
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Terjadi perubahan bersamaan. Silakan muat ulang.",
        },
        { status: 409 }
      );
    }

    console.error("UPDATE BOOKING STATUS:", error);

    return NextResponse.json(
      { success: false, message: "Gagal memperbarui status pemesanan." },
      { status: 500 }
    );
  }
}
