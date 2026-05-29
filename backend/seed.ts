import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: 'test@vicem.vn' },
    update: {},
    create: {
      email: 'test@vicem.vn',
      passwordHash: 'hashed_password',
      name: 'Nguyễn Văn A',
      department: 'Phòng Kinh Doanh',
      role: 'EMPLOYEE',
    },
  });
  console.log('User created:', user);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
