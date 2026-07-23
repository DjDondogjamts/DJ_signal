import { prisma } from './prisma'

export async function sendDiscordAlert(message: string, type: 'SIGNAL' | 'ERROR' | 'INFO' = 'INFO') {
  const settings = await prisma.settings.findFirst()
  const webhookUrl = settings?.discordWebhook
  if (!webhookUrl) { console.log('Discord webhook not configured'); return }
  try {
    await fetch(webhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: message, username: 'v12 Live Signals' }) })
    await prisma.alertLog.create({ data: { type, message, channel: 'DISCORD', sent: true } })
  } catch (error) {
    await prisma.alertLog.create({ data: { type: 'ERROR', message: `Discord failed: ${error}`, channel: 'DISCORD', sent: false } })
  }
}
