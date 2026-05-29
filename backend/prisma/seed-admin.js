const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@vicemhatien.com.vn';
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log('Admin user already exists, updating...');
    const hash = await bcrypt.hash('abc123', 10);
    await prisma.user.update({
      where: { email },
      data: { passwordHash: hash, role: 'ADMIN', name: 'Quản trị viên' }
    });
    console.log('Updated admin user.');
  } else {
    const hash = await bcrypt.hash('abc123', 10);
    await prisma.user.create({
      data: {
        email,
        passwordHash: hash,
        name: 'Quản trị viên',
        role: 'ADMIN',
        department: null,
        staffCode: 'ADMIN'
      }
    });
    console.log('Created admin user: admin@vicemhatien.com.vn / abc123');
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
