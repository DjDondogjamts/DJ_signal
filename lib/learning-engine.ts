import { prisma } from './prisma'

export interface HealthCheckResult { checkName: string; status: 'PASS' | 'FAIL' | 'WARNING'; message: string }

export async function runHealthChecks(): Promise<HealthCheckResult[]> {
  const checks: HealthCheckResult[] = []
  try { await prisma.$queryRaw`SELECT 1`; checks.push({ checkName: 'Database', status: 'PASS', message: 'Connected' }) }
  catch { checks.push({ checkName: 'Database', status: 'FAIL', message: 'Connection failed' }) }

  try {
    const hb = await prisma.tvHeartbeat.findFirst({ orderBy: { createdAt: 'desc' } })
    if (hb) { const age = Date.now() - hb.createdAt.getTime(); checks.push({ checkName: 'Heartbeat', status: age < 300000 ? 'PASS' : 'WARNING', message: age < 300000 ? 'Active' : `${Math.round(age/1000)}s ago` }) }
    else checks.push({ checkName: 'Heartbeat', status: 'WARNING', message: 'No data' })
  } catch { checks.push({ checkName: 'Heartbeat', status: 'FAIL', message: 'Query failed' }) }

  try {
    const sigs = await prisma.signal.findMany({ where: { status: 'CLOSED', result: { not: null } }, take: 50, orderBy: { createdAt: 'desc' } })
    if (sigs.length > 0) { const wins = sigs.filter(s => s.result === 'WIN').length; const acc = (wins / sigs.length) * 100; checks.push({ checkName: 'Accuracy', status: acc >= 60 ? 'PASS' : 'WARNING', message: `${acc.toFixed(1)}%` }) }
    else checks.push({ checkName: 'Accuracy', status: 'WARNING', message: 'No closed signals' })
  } catch { checks.push({ checkName: 'Accuracy', status: 'FAIL', message: 'Query failed' }) }

  for (const check of checks) { await prisma.healthCheck.create({ data: check }) }
  return checks
}

export async function get5HourForecast(): Promise<string> {
  const recent = await prisma.tvHeartbeat.findMany({ orderBy: { createdAt: 'desc' }, take: 12 })
  if (recent.length < 6) return 'Insufficient data'
  const prices = recent.map(h => h.price)
  const last = prices[0], first = prices[prices.length - 1]
  const trend = last > first ? 'BULLISH' : 'BEARISH'
  const change = ((last - first) / first) * 100
  const adxAvg = recent.reduce((a, h) => a + h.adx, 0) / recent.length
  return `5H Forecast: ${trend}. Change: ${change.toFixed(2)}%. ADX: ${adxAvg > 25 ? 'Strong' : 'Weak'} (${adxAvg.toFixed(1)}).`
}
