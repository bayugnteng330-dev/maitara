import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const admin = await getAdminSession();

  if (!admin) {
    return NextResponse.json(
      {
        success: false,
        message: "Sesi admin tidak ditemukan.",
      },
      { status: 401 }
    );
  }

  return NextResponse.json({
    success: true,
    data: admin,
  });
}
