import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const alerts = await prisma.alertLog.findMany({ orderBy: { createdAt: 'desc' }, take: 20 })
  return NextResponse.json({ alerts })
}
