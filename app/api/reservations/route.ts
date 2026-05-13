import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cleanupExpiredReservations } from '@/lib/cleanup';
import { addMinutes } from 'date-fns';
import { z } from 'zod';
const schema = z.object({ productId: z.string().min(1), warehouseId: z.string().min(1), quantity: z.number().int().positive() });
export async function POST(request: Request) {
  try {
    if (process.env.DATABASE_URL === "postgresql://dummy:dummy@localhost:5432/dummy") {
      return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
    }
    await cleanupExpiredReservations();
    const data = schema.parse(await request.json());
    const reservation = await prisma.$transaction(async (tx) => {
      const inventory = await tx.inventory.findUnique({
        where: { productId_warehouseId: { productId: data.productId, warehouseId: data.warehouseId } }
      });
      if (!inventory) throw new Error('INVENTORY_NOT_FOUND');
      if (inventory.totalStock - inventory.reservedStock < data.quantity) throw new Error('NOT_ENOUGH_STOCK');
      await tx.inventory.update({
        where: { id: inventory.id },
        data: { reservedStock: { increment: data.quantity } }
      });
      return await tx.reservation.create({
        data: {
          productId: data.productId,
          warehouseId: data.warehouseId,
          quantity: data.quantity,
          status: 'PENDING',
          expiresAt: addMinutes(new Date(), 10),
        }
      });
    });
    return NextResponse.json(reservation);
  } catch (error: any) {
    if (error.message === 'NOT_ENOUGH_STOCK') return NextResponse.json({ error: 'Conflict: Not enough stock' }, { status: 409 });
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
