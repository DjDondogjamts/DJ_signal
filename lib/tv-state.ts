export interface TvState {
  symbol: string
  timeframe: string
  price: number
  longScore: number
  shortScore: number
  minScore: number
  bias: string
  htf: string
  btc: string
  adx: number
  rsi: number
  emaBull: number
  emaBear: number
  inKillZone: number
  kzLabel: string
  nearHigh: number
  nearLow: number
  pdh: number
  pdl: number
  atr: number
  volReg: number
  chochUp: number
  chochDn: number
  bosUp: number
  bosDn: number
  mcUp: number
  mcLo: number
  mcMid: number
  mcPos: string
  sigFired: number
  sigSide: string
  sigType: string
}

export function parseTvState(raw: string): TvState | null {
  try {
    const parts = raw.split(';')
    if (parts.length < 2 || parts[0] !== 'STATE') return null
    const fields = parts.slice(1)
    if (fields.length < 32) return null

    return {
      symbol: fields[0],
      timeframe: fields[1],
      price: parseFloat(fields[2]) || 0,
      longScore: parseInt(fields[3]) || 0,
      shortScore: parseInt(fields[4]) || 0,
      minScore: parseInt(fields[5]) || 0,
      bias: fields[6] || 'NEUTRAL',
      htf: fields[7] || 'NEUTRAL',
      btc: fields[8] || 'NEUTRAL',
      adx: parseFloat(fields[9]) || 0,
      rsi: parseFloat(fields[10]) || 0,
      emaBull: parseInt(fields[11]) || 0,
      emaBear: parseInt(fields[12]) || 0,
      inKillZone: parseInt(fields[13]) || 0,
      kzLabel: fields[14] || 'none',
      nearHigh: parseInt(fields[15]) || 0,
      nearLow: parseInt(fields[16]) || 0,
      pdh: parseFloat(fields[17]) || 0,
      pdl: parseFloat(fields[18]) || 0,
      atr: parseFloat(fields[19]) || 0,
      volReg: parseInt(fields[20]) || 0,
      chochUp: parseInt(fields[21]) || 0,
      chochDn: parseInt(fields[22]) || 0,
      bosUp: parseInt(fields[23]) || 0,
      bosDn: parseInt(fields[24]) || 0,
      mcUp: parseFloat(fields[25]) || 0,
      mcLo: parseFloat(fields[26]) || 0,
      mcMid: parseFloat(fields[27]) || 0,
      mcPos: fields[28] || 'none',
      sigFired: parseInt(fields[29]) || 0,
      sigSide: fields[30] || 'none',
      sigType: fields[31] || 'none',
    }
  } catch {
    return null
  }
}

export function validateTvState(state: TvState): boolean {
  return state.symbol.length > 0 && state.price > 0 && state.atr > 0
}
