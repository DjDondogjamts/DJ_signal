import { NextRequest, NextResponse } from 'next/server'
import { parseTvState } from '@/lib/tv-state'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const state = parseTvState(body.message || '')
    if (!state) return NextResponse.json({ error: 'Invalid alert' }, { status: 400 })
    await prisma.tvHeartbeat.create({
      data: {
        symbol: state.symbol, timeframe: state.timeframe, price: state.price,
        longScore: state.longScore, shortScore: state.shortScore, minScore: state.minScore,
        bias: state.bias, htf: state.htf, btc: state.btc, adx: state.adx, rsi: state.rsi,
        emaBull: state.emaBull, emaBear: state.emaBear, inKillZone: state.inKillZone,
        kzLabel: state.kzLabel, nearHigh: state.nearHigh, nearLow: state.nearLow,
        pdh: state.pdh, pdl: state.pdl, atr: state.atr, volReg: state.volReg,
        chochUp: state.chochUp, chochDn: state.chochDn, bosUp: state.bosUp, bosDn: state.bosDn,
        mcUp: state.mcUp, mcLo: state.mcLo, mcMid: state.mcMid, mcPos: state.mcPos,
        sigFired: state.sigFired, sigSide: state.sigSide, sigType: state.sigType,
      },
    })
    return NextResponse.json({ success: true })
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
