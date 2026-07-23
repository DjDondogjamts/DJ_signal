import { TvState } from './tv-state'
import { EnsembleResult } from './prediction-engine'

export interface AiReviewResult {
  verdict: 'APPROVE' | 'REJECT' | 'CAUTION'
  confidence: number; reasoning: string; riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
  suggestions: string[]; marketContext?: string; keyLevels?: string[]; timeAnalysis?: string
}

export function runAiReview(state: TvState, ensemble: EnsembleResult): AiReviewResult {
  const suggestions: string[] = []; let riskPoints = 0
  if (state.adx < 20) { riskPoints += 2; suggestions.push('ADX below 20: Weak trend') }
  if (state.rsi > 70) { riskPoints += 1; suggestions.push('RSI overbought') }
  else if (state.rsi < 30) { riskPoints += 1; suggestions.push('RSI oversold') }
  if (!state.inKillZone) { riskPoints += 1; suggestions.push('Outside kill zone') }
  if (state.htf !== state.bias) { riskPoints += 2; suggestions.push('HTF misalignment') }
  if (state.btc !== state.htf) { riskPoints += 1; suggestions.push('BTC divergence') }
  if (!state.chochUp && !state.chochDn && !state.bosUp && !state.bosDn) { riskPoints += 1; suggestions.push('No structure confirmation') }
  if (!state.volReg) { riskPoints += 1; suggestions.push('Low volume') }
  if (state.mcPos === 'ABOVE' && ensemble.finalDirection === 'LONG') { riskPoints += 2; suggestions.push('MC mean reversion risk for LONG') }
  else if (state.mcPos === 'BELOW' && ensemble.finalDirection === 'SHORT') { riskPoints += 2; suggestions.push('MC mean reversion risk for SHORT') }
  if (ensemble.consensus < 0.4) { riskPoints += 1; suggestions.push('Low ensemble consensus') }

  let verdict: 'APPROVE' | 'REJECT' | 'CAUTION' = 'APPROVE', riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW'
  if (riskPoints >= 5) { verdict = 'REJECT'; riskLevel = 'HIGH' }
  else if (riskPoints >= 3) { verdict = 'CAUTION'; riskLevel = 'MEDIUM' }
  if (ensemble.finalConfidence >= 85 && riskPoints < 3 && ensemble.consensus > 0.5) { verdict = 'APPROVE'; riskLevel = 'LOW' }

  return {
    verdict, confidence: Math.max(0, 100 - riskPoints * 10),
    reasoning: `Risk: ${riskPoints}/10. Ensemble: ${ensemble.finalConfidence}%. Consensus: ${(ensemble.consensus * 100).toFixed(0)}%.`,
    riskLevel, suggestions,
    marketContext: `Trend: ${state.bias}, HTF: ${state.htf}, BTC: ${state.btc}`,
    keyLevels: [`Support: $${state.pdl}`, `Resistance: $${state.pdh}`, `MC Lower: $${state.mcLo}`, `MC Upper: ${state.mcUp}`],
    timeAnalysis: state.inKillZone ? `Active in ${state.kzLabel}` : 'Outside kill zone',
  }
}
