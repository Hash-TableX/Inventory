import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cleanupExpiredReservations } from '@/lib/cleanup';
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await cleanupExpiredReservations();
  const { id } = await params;
  const reservation = await prisma.reservation.findUnique({ where: { id }, include: { product: true, warehouse: true } });
  if (!reservation) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(reservation);
}
