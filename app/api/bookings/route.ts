import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const bookingSchema = z
  .object({
    roomNumber: z.enum(["01", "02", "03", "04", "05"]),

    guestName: z.string().trim().min(2).max(100),

    guestEmail: z.string().trim().email().max(150),

    guestPhone: z.string().trim().min(8).max(20),

    guestCount: z.number().int().min(1),

    checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),

    checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),

    notes: z.string().max(1000).optional(),
  })
  .refine(
    (data) => {
      const checkIn = new Date(`${data.checkIn}T00:00:00.000Z`);
      const checkOut = new Date(`${data.checkOut}T00:00:00.000Z`);

      return (
        !Number.isNaN(checkIn.getTime()) &&
        !Number.isNaN(checkOut.getTime()) &&
        checkOut > checkIn &&
        checkIn.toISOString().slice(0, 10) === data.checkIn &&
        checkOut.toISOString().slice(0, 10) === data.checkOut
      );
    },
    {
      message: "Tanggal check-out harus setelah check-in.",
      path: ["checkOut"],
    }
  );

export async function POST(request: Request) {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Format JSON tidak valid.",
        },
        { status: 400 }
      );
    }

    const validation = bookingSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Data pemesanan tidak valid.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    const checkIn = new Date(`${data.checkIn}T00:00:00.000Z`);
    const checkOut = new Date(`${data.checkOut}T00:00:00.000Z`);

    const booking = await prisma.$transaction(
      async (tx) => {
        const room = await tx.room.findFirst({
          where: {
            number: data.roomNumber,
            isActive: true,
          },
        });

        if (!room) {
          throw new Error("ROOM_NOT_FOUND");
        }

        const existingBooking = await tx.booking.findFirst({
          where: {
            roomId: room.id,
            status: {
              in: ["PENDING", "CONFIRMED"],
            },
            checkIn: {
              lt: checkOut,
            },
            checkOut: {
              gt: checkIn,
            },
          },
        });

        if (existingBooking) {
          throw new Error("ROOM_UNAVAILABLE");
        }

        const bookingCode =
          `MT-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;

        return tx.booking.create({
          data: {
            bookingCode,
            roomId: room.id,
            guestName: data.guestName,
            guestEmail: data.guestEmail.toLowerCase(),
            guestPhone: data.guestPhone,
            guestCount: data.guestCount,
            checkIn,
            checkOut,
            notes: data.notes?.trim() || null,
            status: "PENDING",
          },
          select: {
            id: true,
            bookingCode: true,
            guestName: true,
            guestEmail: true,
            guestPhone: true,
            guestCount: true,
            checkIn: true,
            checkOut: true,
            status: true,
            room: {
              select: {
                number: true,
                name: true,
                type: true,
              },
            },
            createdAt: true,
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      }
    );

    return NextResponse.json(
      {
        success: true,
        message: "Pemesanan berhasil diajukan.",
        data: booking,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "ROOM_NOT_FOUND") {
        return NextResponse.json(
          {
            success: false,
            message: "Kamar tidak ditemukan atau tidak aktif.",
          },
          { status: 404 }
        );
      }

      if (error.message === "ROOM_UNAVAILABLE") {
        return NextResponse.json(
          {
            success: false,
            message: "Kamar sudah dipesan pada tanggal tersebut.",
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
          message: "Terjadi pemesanan bersamaan. Silakan coba kembali.",
        },
        { status: 409 }
      );
    }

    console.error("CREATE BOOKING ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan saat membuat pemesanan.",
      },
      { status: 500 }
    );
  }
}
