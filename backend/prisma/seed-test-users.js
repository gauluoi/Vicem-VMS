const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('123456', 10);

  const users = [
    { email: 'nv1@vicem.vn', name: 'Nhân viên 1', role: 'EMPLOYEE', staffCode: 'NV01' },
    { email: 'manager1@vicem.vn', name: 'Quản lý 1', role: 'MANAGER', staffCode: 'MGR01' },
    { email: 'dispatcher1@vicem.vn', name: 'Điều phối viên', role: 'DISPATCHER', staffCode: 'DIS01' },
    { email: 'driver1@vicem.vn', name: 'Tài xế 1', role: 'DRIVER', staffCode: 'DRV01' }
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { passwordHash: hash, role: u.role, name: u.name },
      create: {
        email: u.email,
        passwordHash: hash,
        name: u.name,
        role: u.role,
        staffCode: u.staffCode
      }
    });
  }
  
  console.log('Seeded test users.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
