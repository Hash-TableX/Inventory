import { prisma } from './prisma';
export async function cleanupExpiredReservations() {
  if (process.env.DATABASE_URL === "postgresql://dummy:dummy@localhost:5432/dummy") return;
  try {
    await prisma.$transaction(async (tx) => {
      const expired = await tx.reservation.findMany({
        where: { status: 'PENDING', expiresAt: { lt: new Date() } },
      });
      for (const res of expired) {
        await tx.inventory.update({
          where: { productId_warehouseId: { productId: res.productId, warehouseId: res.warehouseId } },
          data: { reservedStock: { decrement: res.quantity } },
        });
        await tx.reservation.update({
          where: { id: res.id },
          data: { status: 'RELEASED' },
        });
      }
    });
  } catch (error) { console.error(error); }
}
