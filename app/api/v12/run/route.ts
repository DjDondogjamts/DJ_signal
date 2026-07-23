import { NextResponse } from 'next/server'
import { runEngineCycle } from '@/lib/engine-runner'

export async function POST() {
  await runEngineCycle()
  return NextResponse.json({ success: true })
}
