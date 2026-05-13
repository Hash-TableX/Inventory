import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cleanupExpiredReservations } from '@/lib/cleanup';
export async function GET() {
  try {
    if (process.env.DATABASE_URL === "postgresql://dummy:dummy@localhost:5432/dummy") {
      return NextResponse.json({ error: 'DATABASE_NOT_CONFIGURED', message: 'Please configure the DATABASE_URL environment variable.' }, { status: 503 });
    }
    await cleanupExpiredReservations();
    const warehouses = await prisma.warehouse.findMany();
    return NextResponse.json(warehouses);
  } catch (error: any) {
    return NextResponse.json({ error: 'DATABASE_CONNECTION_ERROR', message: error.message }, { status: 500 });
  }
}
