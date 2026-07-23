import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const structures = await prisma.structure.findMany({ where: { active: true }, orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ structures })
}

export async function POST(request: NextRequest) {
  const data = await request.json()
  const structure = await prisma.structure.create({ data: { timeframe: data.timeframe, type: data.type, level: data.level, active: true } })
  return NextResponse.json({ structure })
}
