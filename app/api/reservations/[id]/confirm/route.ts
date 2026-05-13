import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cleanupExpiredReservations } from '@/lib/cleanup';
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await cleanupExpiredReservations();
    const { id } = await params;
    const reservation = await prisma.$transaction(async (tx) => {
      const res = await tx.reservation.findUnique({ where: { id } });
      if (!res) throw new Error('NOT_FOUND');
      if (res.status === 'CONFIRMED') throw new Error('ALREADY_CONFIRMED');
      if (res.status === 'RELEASED') throw new Error('ALREADY_RELEASED');
      if (res.expiresAt < new Date()) throw new Error('EXPIRED');
      await tx.inventory.update({
        where: { productId_warehouseId: { productId: res.productId, warehouseId: res.warehouseId } },
        data: { totalStock: { decrement: res.quantity }, reservedStock: { decrement: res.quantity } }
      });
      return await tx.reservation.update({ where: { id: res.id }, data: { status: 'CONFIRMED' } });
    });
    return NextResponse.json(reservation);
  } catch (error: any) {
    if (error.message === 'EXPIRED') return NextResponse.json({ error: 'Reservation expired' }, { status: 410 });
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
