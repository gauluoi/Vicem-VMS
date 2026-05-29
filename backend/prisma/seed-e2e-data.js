const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('123456', 10);

  // 1. Users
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

  // 2. Vehicle
  const vehicle = await prisma.vehicle.upsert({
    where: { plateNumber: '51G-123.45' },
    update: { status: 'AVAILABLE' },
    create: {
      plateNumber: '51G-123.45',
      brand: 'Toyota',
      model: 'Innova',
      type: '7 chỗ',
      capacity: 7,
      status: 'AVAILABLE'
    }
  });

  // 3. Driver Profile
  const driverUser = await prisma.user.findUnique({ where: { email: 'driver1@vicem.vn' } });
  let driverProfile = await prisma.driver.findUnique({ where: { userId: driverUser.id } });
  if (!driverProfile) {
    driverProfile = await prisma.driver.create({
      data: {
        userId: driverUser.id,
        licenseNumber: 'B123456789',
        licenseClass: 'B2',
        licenseExpiry: new Date('2030-12-31')
      }
    });
  }

  // 4. Booking for Dispatcher (Status = APPROVED)
  const employee = await prisma.user.findUnique({ where: { email: 'nv1@vicem.vn' } });
  const manager = await prisma.user.findUnique({ where: { email: 'manager1@vicem.vn' } });
  
  // Clean up old e2e bookings to avoid conflicts
  await prisma.trip.deleteMany({});
  await prisma.assignment.deleteMany({});
  await prisma.approval.deleteMany({});
  await prisma.booking.deleteMany({});

  const bookingToAssign = await prisma.booking.create({
    data: {
      requesterId: employee.id,
      pickupLocation: 'E2E Pickup',
      destination: 'E2E Destination',
      departureTime: new Date(new Date().getTime() + 24 * 60 * 60 * 1000), // Tomorrow
      returnTime: new Date(new Date().getTime() + 48 * 60 * 60 * 1000), // Day after tomorrow
      passengers: 4,
      purpose: 'Khác',
      specialRequest: 'Booking for Dispatcher Test',
      status: 'APPROVED'
    }
  });

  await prisma.approval.create({
    data: {
      bookingId: bookingToAssign.id,
      approverId: manager.id,
      action: 'APPROVED'
    }
  });

  // 5. Booking for Driver (Status = ASSIGNED)
  const bookingForDriver = await prisma.booking.create({
    data: {
      requesterId: employee.id,
      pickupLocation: 'Driver Pickup',
      destination: 'Driver Destination',
      departureTime: new Date(new Date().getTime() + 2 * 60 * 60 * 1000), // 2 hours from now
      returnTime: new Date(new Date().getTime() + 5 * 60 * 60 * 1000), // 5 hours from now
      passengers: 2,
      purpose: 'Khác',
      specialRequest: 'Booking for Driver Test',
      status: 'ASSIGNED'
    }
  });

  const dispatcherUser = await prisma.user.findUnique({ where: { email: 'dispatcher1@vicem.vn' } });
  
  await prisma.assignment.create({
    data: {
      bookingId: bookingForDriver.id,
      vehicleId: vehicle.id,
      driverId: driverProfile.id,
      assignedById: dispatcherUser.id
    }
  });
  
  console.log('Seeded E2E test data.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
