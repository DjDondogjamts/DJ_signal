import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const latest = await prisma.tvHeartbeat.findFirst({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ state: latest })
}
