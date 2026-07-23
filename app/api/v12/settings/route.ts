import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const settings = await prisma.settings.findFirst()
  return NextResponse.json({ settings })
}

export async function POST(request: NextRequest) {
  const data = await request.json()
  const settings = await prisma.settings.upsert({
    where: { id: data.id || 'default' },
    update: data,
    create: {
      tradeMode: data.tradeMode || '15M', webhookUrl: data.webhookUrl || 'http://localhost:3000/api/webhook',
      riskPerTrade: data.riskPerTrade || 1.0, maxDailyLoss: data.maxDailyLoss || 3.0,
      minConfidence: data.minConfidence || 65.0, autoTrade: data.autoTrade || false,
      discordWebhook: data.discordWebhook,
    },
  })
  return NextResponse.json({ settings })
}
