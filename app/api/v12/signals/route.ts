import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const signals = await prisma.signal.findMany({ orderBy: { createdAt: 'desc' }, take: 50, include: { predictions: true } })
  return NextResponse.json({ signals })
}
