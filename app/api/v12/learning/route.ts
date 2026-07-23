import { NextResponse } from 'next/server'
import { runHealthChecks, get5HourForecast } from '@/lib/learning-engine'

export async function GET() {
  const [health, forecast] = await Promise.all([runHealthChecks(), get5HourForecast()])
  return NextResponse.json({ health, forecast })
}
