const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const driverSchedules = await prisma.driverSchedule.findMany({
    include: {
      driver: {
        include: { user: true }
      }
    }
  });
  console.dir(driverSchedules, { depth: null });
}
main().finally(() => prisma.$disconnect());
