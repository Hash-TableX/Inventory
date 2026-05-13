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
      if (res.status === 'RELEASED') return res;
      if (res.status === 'CONFIRMED') throw new Error('ALREADY_CONFIRMED');
      await tx.inventory.update({
        where: { productId_warehouseId: { productId: res.productId, warehouseId: res.warehouseId } },
        data: { reservedStock: { decrement: res.quantity } }
      });
      return await tx.reservation.update({ where: { id: res.id }, data: { status: 'RELEASED' } });
    });
    return NextResponse.json(reservation);
  } catch (error: any) { return NextResponse.json({ error: error.message }, { status: 400 }); }
}
