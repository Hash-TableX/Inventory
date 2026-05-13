import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.reservation.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.product.deleteMany();
  await prisma.warehouse.deleteMany();

  const p1 = await prisma.product.create({ data: { name: 'AirMax Pros', price: 299.99, description: 'High-end noise cancelling headphones.' } });
  const p2 = await prisma.product.create({ data: { name: 'Keychron K2', price: 99.50, description: 'Wireless mechanical keyboard.' } });
  const p3 = await prisma.product.create({ data: { name: 'Logitech MX Master 3', price: 99.99, description: 'Advanced wireless mouse.' } });
  const p4 = await prisma.product.create({ data: { name: '4K Monitor', price: 349.00, description: '27-inch 4K UHD display.' } });
  const p5 = await prisma.product.create({ data: { name: 'USB-C Dock', price: 59.99, description: '7-in-1 multi port adapter.' } });
  const p6 = await prisma.product.create({ data: { name: 'iPhone 15 Pro', price: 999.00, description: 'Latest flagship mobile phone from Apple.' } });
  const p7 = await prisma.product.create({ data: { name: 'Samsung Galaxy S24', price: 899.99, description: 'High-end Android mobile phone.' } });

  const w1 = await prisma.warehouse.create({ data: { name: 'East Coast Hub', location: 'New York, NY' } });
  const w2 = await prisma.warehouse.create({ data: { name: 'West Coast Hub', location: 'Los Angeles, CA' } });

  await prisma.inventory.createMany({
    data: [
      { productId: p1.id, warehouseId: w1.id, totalStock: 2, reservedStock: 0 },
      { productId: p1.id, warehouseId: w2.id, totalStock: 5, reservedStock: 0 },
      { productId: p2.id, warehouseId: w1.id, totalStock: 15, reservedStock: 0 },
      { productId: p3.id, warehouseId: w2.id, totalStock: 50, reservedStock: 0 },
      { productId: p4.id, warehouseId: w1.id, totalStock: 0, reservedStock: 0 },
      { productId: p5.id, warehouseId: w1.id, totalStock: 100, reservedStock: 0 },
      { productId: p5.id, warehouseId: w2.id, totalStock: 200, reservedStock: 0 },
      { productId: p6.id, warehouseId: w1.id, totalStock: 30, reservedStock: 0 },
      { productId: p6.id, warehouseId: w2.id, totalStock: 40, reservedStock: 0 },
      { productId: p7.id, warehouseId: w2.id, totalStock: 25, reservedStock: 0 },
    ],
  });

  console.log('Seeded database successfully! Try reserving products.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
