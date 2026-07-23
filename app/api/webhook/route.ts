import { NextRequest, NextResponse } from 'next/server'
import { parseTvState, validateTvState } from '@/lib/tv-state'
import { processHeartbeat } from '@/lib/v12-engine'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const state = parseTvState(body)
    if (!state || !validateTvState(state)) {
      return NextResponse.json({ error: 'Invalid STATE format' }, { status: 400 })
    }
    const signal = await processHeartbeat(state)
    return NextResponse.json({ success: true, signal: signal || null, timestamp: new Date().toISOString() })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
