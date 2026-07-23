import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const signals = await prisma.signal.findMany({ where: { status: 'CLOSED' }, orderBy: { createdAt: 'desc' }, take: 50 })
  const total = signals.length
  const wins = signals.filter(s => s.result === 'WIN').length
  const accuracy = total > 0 ? (wins / total) * 100 : 0
  return NextResponse.json({ total, wins, accuracy: accuracy.toFixed(1) })
}
