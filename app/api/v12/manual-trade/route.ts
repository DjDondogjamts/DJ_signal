import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const trades = await prisma.manualTrade.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ trades })
}

export async function POST(request: NextRequest) {
  const data = await request.json()
  const trade = await prisma.manualTrade.create({
    data: { symbol: data.symbol, side: data.side, entryPrice: data.entryPrice, stopLoss: data.stopLoss, takeProfit: data.takeProfit, quantity: data.quantity, status: 'OPEN' },
  })
  return NextResponse.json({ trade })
}
