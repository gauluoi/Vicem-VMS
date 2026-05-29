const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const driverSchedules = await prisma.driverSchedule.findMany({});
  console.log('Query result:', driverSchedules);
}
main().finally(() => prisma.$disconnect());
