import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { runAiReview } from '@/lib/ai-review'
import { runEnsemblePrediction } from '@/lib/prediction-engine'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const signalId = searchParams.get('signalId')
  if (!signalId) return NextResponse.json({ error: 'signalId required' }, { status: 400 })

  const signal = await prisma.signal.findUnique({ where: { id: signalId } })
  if (!signal) return NextResponse.json({ error: 'Signal not found' }, { status: 404 })

  // Fetch heartbeat separately using heartbeatId
  const heartbeat = signal.heartbeatId 
    ? await prisma.tvHeartbeat.findUnique({ where: { id: signal.heartbeatId } })
    : null

  if (!heartbeat) return NextResponse.json({ error: 'Heartbeat not found' }, { status: 404 })

  const h = heartbeat
  const state = {
    symbol: h.symbol, timeframe: h.timeframe, price: h.price, longScore: h.longScore, shortScore: h.shortScore,
    minScore: h.minScore, bias: h.bias, htf: h.htf, btc: h.btc, adx: h.adx, rsi: h.rsi,
    emaBull: h.emaBull, emaBear: h.emaBear, inKillZone: h.inKillZone, kzLabel: h.kzLabel,
    nearHigh: h.nearHigh, nearLow: h.nearLow, pdh: h.pdh, pdl: h.pdl, atr: h.atr, volReg: h.volReg,
    chochUp: h.chochUp, chochDn: h.chochDn, bosUp: h.bosUp, bosDn: h.bosDn,
    mcUp: h.mcUp, mcLo: h.mcLo, mcMid: h.mcMid, mcPos: h.mcPos,
    sigFired: h.sigFired, sigSide: h.sigSide, sigType: h.sigType,
  }

  const ensemble = runEnsemblePrediction(state)
  const review = runAiReview(state, ensemble)

  await prisma.aiReview.create({
    data: { verdict: review.verdict, confidence: review.confidence, reasoning: review.reasoning, riskLevel: review.riskLevel, signalId: signal.id },
  })

  return NextResponse.json({ review })
}
