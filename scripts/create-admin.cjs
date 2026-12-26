require("dotenv/config");

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const readline = require("node:readline/promises");
const { stdin, stdout } = require("node:process");

const prisma = new PrismaClient();

async function main() {
  const rl = readline.createInterface({
    input: stdin,
    output: stdout,
  });

  try {
    console.log("\n===== BUAT ADMIN MAITARA =====\n");

    const name = (await rl.question("Nama admin: ")).trim();

    const email = (
      await rl.question("Email admin: ")
    ).trim().toLowerCase();

    const password = await rl.question("Password admin: ");

    if (name.length < 2) {
      throw new Error("Nama minimal 2 karakter.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Format email tidak valid.");
    }

    if (password.length < 8 || password.length > 72) {
      throw new Error("Password harus 8 sampai 72 karakter.");
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new Error(
        "Email sudah terdaftar. Tidak ada perubahan yang dilakukan."
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const admin = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "ADMIN",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    console.log("\nAdmin berhasil dibuat!");
    console.log(admin);
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("\nGAGAL:", error.message);
  process.exitCode = 1;
});
