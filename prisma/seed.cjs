const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const rooms = [
  {
    number: "01",
    name: "Kamar 01",
    type: "Standard Room",
  },
  {
    number: "02",
    name: "Kamar 02",
    type: "Standard Room",
  },
  {
    number: "03",
    name: "Kamar 03",
    type: "Deluxe Room",
  },
  {
    number: "04",
    name: "Kamar 04",
    type: "Family Room",
  },
  {
    number: "05",
    name: "Kamar 05",
    type: "Family Room",
  },
];

async function main() {
  console.log("Memulai pengisian data kamar MAITARA...");

  for (const room of rooms) {
    await prisma.room.upsert({
      where: {
        number: room.number,
      },
      update: {},
      create: {
        ...room,
        isActive: true,
      },
    });

    console.log(`Kamar ${room.number} berhasil diperiksa.`);
  }

  console.log("Pengisian data kamar selesai!");
}

main()
  .catch((error) => {
    console.error("Gagal mengisi data kamar:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
