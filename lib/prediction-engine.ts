export interface TvState {
  symbol: string; timeframe: string; price: number; longScore: number; shortScore: number
  minScore: number; bias: string; htf: string; btc: string; adx: number; rsi: number
  emaBull: number; emaBear: number; inKillZone: number; kzLabel: string
  nearHigh: number; nearLow: number; pdh: number; pdl: number; atr: number
  volReg: number; chochUp: number; chochDn: number; bosUp: number; bosDn: number
  mcUp: number; mcLo: number; mcMid: number; mcPos: string
  sigFired: number; sigSide: string; sigType: string
}

export interface PredictionResult {
  method: string; direction: 'LONG' | 'SHORT' | 'NEUTRAL'
  confidence: number; weight: number; reasoning: string
}

export interface EnsembleResult {
  finalDirection: 'LONG' | 'SHORT' | 'NEUTRAL'
  finalConfidence: number; predictions: PredictionResult[]
  consensus: number; riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
}

function scoreBased(state: TvState): PredictionResult {
  const longDiff = state.longScore - state.minScore
  const shortDiff = state.shortScore - state.minScore
  let direction: 'LONG' | 'SHORT' | 'NEUTRAL' = 'NEUTRAL'
  let confidence = 50
  if (longDiff > 0 && longDiff > shortDiff) { direction = 'LONG'; confidence = 50 + longDiff * 5 }
  else if (shortDiff > 0 && shortDiff > longDiff) { direction = 'SHORT'; confidence = 50 + shortDiff * 5 }
  confidence = Math.min(confidence, 95)
  return { method: 'Score-Based', direction, confidence, weight: 0.20, reasoning: `Scores: L=${state.longScore} S=${state.shortScore}` }
}

function structurePred(state: TvState): PredictionResult {
  let bull = 0, bear = 0
  if (state.chochUp) bull += 2; if (state.chochDn) bear += 2
  if (state.bosUp) bull += 2; if (state.bosDn) bear += 2
  if (state.htf === 'BULL') bull += 1; if (state.htf === 'BEAR') bear += 1
  let direction: 'LONG' | 'SHORT' | 'NEUTRAL' = 'NEUTRAL', confidence = 50
  if (bull > bear) { direction = 'LONG'; confidence = 50 + bull * 8 }
  else if (bear > bull) { direction = 'SHORT'; confidence = 50 + bear * 8 }
  confidence = Math.min(confidence, 90)
  return { method: 'Structure', direction, confidence, weight: 0.25, reasoning: `CHoCH/BOS/HTF analysis` }
}

function monteCarlo(state: TvState): PredictionResult {
  let direction: 'LONG' | 'SHORT' | 'NEUTRAL' = 'NEUTRAL', confidence = 50
  if (state.mcPos === 'ABOVE') { direction = 'SHORT'; confidence = 60 }
  else if (state.mcPos === 'BELOW') { direction = 'LONG'; confidence = 60 }
  else confidence = 45
  return { method: 'Monte Carlo', direction, confidence, weight: 0.15, reasoning: `MC: ${state.mcPos}` }
}

function momentum(state: TvState): PredictionResult {
  let direction: 'LONG' | 'SHORT' | 'NEUTRAL' = 'NEUTRAL', confidence = 50
  if (state.adx > 25) {
    if (state.rsi > 55 && state.emaBull) { direction = 'LONG'; confidence = 70 }
    else if (state.rsi < 45 && state.emaBear) { direction = 'SHORT'; confidence = 70 }
  }
  return { method: 'Momentum', direction, confidence, weight: 0.15, reasoning: `ADX=${state.adx} RSI=${state.rsi}` }
}

function killZone(state: TvState): PredictionResult {
  let direction: 'LONG' | 'SHORT' | 'NEUTRAL' = 'NEUTRAL', confidence = 50
  if (state.inKillZone) {
    if (state.htf === 'BULL' && state.btc === 'BULL') { direction = 'LONG'; confidence = 70 }
    else if (state.htf === 'BEAR' && state.btc === 'BEAR') { direction = 'SHORT'; confidence = 70 }
  } else confidence = 45
  return { method: 'Kill Zone', direction, confidence, weight: 0.10, reasoning: `KZ=${state.inKillZone} HTF=${state.htf}` }
}

function confluence(state: TvState): PredictionResult {
  let bull = 0, bear = 0
  if (state.longScore > state.shortScore) bull += 2; if (state.shortScore > state.longScore) bear += 2
  if (state.bias === 'BULLISH') bull += 2; if (state.bias === 'BEARISH') bear += 2
  if (state.chochUp || state.bosUp) bull += 1; if (state.chochDn || state.bosDn) bear += 1
  if (state.rsi > 50 && state.adx > 20) bull += 1; if (state.rsi < 50 && state.adx > 20) bear += 1
  if (state.emaBull) bull += 1; if (state.emaBear) bear += 1
  if (state.inKillZone && state.htf === 'BULL') bull += 1; if (state.inKillZone && state.htf === 'BEAR') bear += 1
  if (state.mcPos === 'BELOW') bull += 1; if (state.mcPos === 'ABOVE') bear += 1
  if (state.volReg) bull += 1
  let direction: 'LONG' | 'SHORT' | 'NEUTRAL' = 'NEUTRAL', confidence = 50
  if (bull >= 6) { direction = 'LONG'; confidence = 50 + bull * 5 }
  else if (bear >= 6) { direction = 'SHORT'; confidence = 50 + bear * 5 }
  confidence = Math.min(confidence, 95)
  return { method: 'Confluence', direction, confidence, weight: 0.15, reasoning: `Bull=${bull}/10 Bear=${bear}/10` }
}

export function runEnsemblePrediction(state: TvState): EnsembleResult {
  const predictions = [scoreBased(state), structurePred(state), monteCarlo(state), momentum(state), killZone(state), confluence(state)]
  let longW = 0, shortW = 0, neutralW = 0, totalConf = 0
  for (const p of predictions) {
    const wc = p.confidence * p.weight; totalConf += wc
    if (p.direction === 'LONG') longW += p.weight
    else if (p.direction === 'SHORT') shortW += p.weight
    else neutralW += p.weight
  }
  let finalDirection: 'LONG' | 'SHORT' | 'NEUTRAL' = 'NEUTRAL'
  const maxW = Math.max(longW, shortW, neutralW)
  if (maxW === longW && longW > 0.3) finalDirection = 'LONG'
  else if (maxW === shortW && shortW > 0.3) finalDirection = 'SHORT'
  let finalConfidence = totalConf
  if (maxW > 0.6) finalConfidence *= 1.1
  finalConfidence = Math.min(Math.round(finalConfidence), 99)
  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'MEDIUM'
  if (finalConfidence >= 75 && maxW > 0.5) riskLevel = 'LOW'
  else if (finalConfidence < 55 || maxW < 0.3) riskLevel = 'HIGH'
  return { finalDirection, finalConfidence, predictions, consensus: maxW, riskLevel }
}
