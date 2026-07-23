import { prisma } from './prisma'
import { runHealthChecks, get5HourForecast } from './learning-engine'

export async function runEngineCycle() {
  console.log('Running v12 engine cycle...')
  const health = await runHealthChecks()
  console.log(`Health: ${health.filter(h => h.status === 'PASS').length}/${health.length} passed`)
  const forecast = await get5HourForecast()
  console.log('Forecast:', forecast)
  const cutoff = new Date(Date.now() - 49 * 24 * 60 * 60 * 1000)
  await prisma.tvHeartbeat.deleteMany({ where: { createdAt: { lt: cutoff } } })
  await prisma.healthCheck.deleteMany({ where: { createdAt: { lt: cutoff } } })
  console.log('Engine cycle complete')
}

export function startEngineRunner() {
  runEngineCycle()
  setInterval(runEngineCycle, 5 * 60 * 1000)
}
