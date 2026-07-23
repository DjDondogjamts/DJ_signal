import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const choch = await prisma.chochState.findFirst({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ choch })
}
