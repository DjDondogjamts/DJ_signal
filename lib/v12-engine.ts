import { TvState } from './tv-state'
import { runEnsemblePrediction } from './prediction-engine'
import { prisma } from './prisma'

export interface V12Signal {
  symbol: string; timeframe: string; side: string
  confidence: number; entryPrice: number
  stopLoss?: number; takeProfit?: number; reasoning: string
}

export async function processHeartbeat(state: TvState): Promise<V12Signal | null> {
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

  const ensemble = runEnsemblePrediction(state)
  const settings = await prisma.settings.findFirst()
  const minConfidence = settings?.minConfidence ?? 65

  if (ensemble.finalConfidence < minConfidence || ensemble.finalDirection === 'NEUTRAL') return null

  const atrMult = 1.5, rr = 2.0
  let sl: number, tp: number
  if (ensemble.finalDirection === 'LONG') {
    sl = state.price - state.atr * atrMult; tp = state.price + state.atr * atrMult * rr
  } else {
    sl = state.price + state.atr * atrMult; tp = state.price - state.atr * atrMult * rr
  }

  const signal = await prisma.signal.create({
    data: {
      symbol: state.symbol, timeframe: state.timeframe, side: ensemble.finalDirection,
      confidence: ensemble.finalConfidence, entryPrice: state.price,
      stopLoss: sl, takeProfit: tp, status: 'PENDING',
    },
  })

  for (const pred of ensemble.predictions) {
    await prisma.prediction.create({
      data: { method: pred.method, direction: pred.direction, confidence: pred.confidence, weight: pred.weight, signalId: signal.id },
    })
  }

  return {
    symbol: signal.symbol, timeframe: signal.timeframe, side: signal.side,
    confidence: signal.confidence, entryPrice: signal.entryPrice,
    stopLoss: signal.stopLoss ?? undefined, takeProfit: signal.takeProfit ?? undefined,
    reasoning: ensemble.predictions.map(p => `${p.method}: ${p.direction} (${p.confidence}%)`).join(' | '),
  }
}
