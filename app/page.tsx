'use client'

import { useState } from 'react'

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard')

  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'live', label: 'Live' },
    { id: 'ai-review', label: 'AI Review' },
    { id: 'accuracy', label: 'Accuracy' },
    { id: 'learning', label: 'Learning' },
    { id: 'history', label: 'History' },
    { id: 'settings', label: 'Settings' },
  ]

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-white">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-blue-400">v12 Live Signals</h1>
          <p className="text-slate-400">AI-powered SOL/USDT ensemble prediction engine</p>
        </header>

        <div className="mb-4 flex flex-wrap gap-1 rounded-lg bg-slate-900 p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          {activeTab === 'dashboard' && <DashboardTab />}
          {activeTab === 'live' && <LiveTab />}
          {activeTab === 'ai-review' && <AiReviewTab />}
          {activeTab === 'accuracy' && <AccuracyTab />}
          {activeTab === 'learning' && <LearningTab />}
          {activeTab === 'history' && <HistoryTab />}
          {activeTab === 'settings' && <SettingsTab />}
        </div>
      </div>
    </main>
  )
}

function DashboardTab() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[
        { title: 'Engine Status', value: 'Active', color: 'text-green-400' },
        { title: 'Latest Price', value: '---', color: 'text-white' },
        { title: 'Active Signals', value: '0', color: 'text-white' },
        { title: 'Win Rate', value: '---', color: 'text-white' },
      ].map((card) => (
        <div key={card.title} className="rounded-lg border border-slate-800 bg-slate-950 p-4">
          <h3 className="text-sm text-slate-400">{card.title}</h3>
          <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
        </div>
      ))}
    </div>
  )
}

function LiveTab() {
  return <div className="text-slate-400">Waiting for heartbeat data from TradingView...</div>
}

function AiReviewTab() {
  return (
    <div className="space-y-4">
      <input type="text" placeholder="Enter Signal ID" className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
      <button className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">Run AI Review</button>
    </div>
  )
}

function AccuracyTab() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-4">
        {['Total Signals', 'Win Rate', 'Total PnL', 'Profit Factor'].map((label) => (
          <div key={label} className="rounded-lg border border-slate-800 bg-slate-950 p-4">
            <h3 className="text-sm text-slate-400">{label}</h3>
            <p className="text-2xl font-bold text-white">---</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function LearningTab() {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
        <h3 className="text-lg font-medium text-white">5-Hour Forecast</h3>
        <p className="text-slate-400">Waiting for data...</p>
      </div>
      <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
        <h3 className="text-lg font-medium text-white">System Health</h3>
        <p className="text-slate-400">No health data available</p>
      </div>
    </div>
  )
}

function HistoryTab() {
  return (
    <div className="rounded-md border border-slate-800">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-950 text-slate-400">
          <tr><th className="p-3">Time</th><th className="p-3">Symbol</th><th className="p-3">Side</th><th className="p-3">Confidence</th><th className="p-3">Status</th></tr>
        </thead>
        <tbody>
          <tr><td colSpan={5} className="p-4 text-center text-slate-500">No signals yet</td></tr>
        </tbody>
      </table>
    </div>
  )
}

function SettingsTab() {
  return (
    <div className="space-y-4 max-w-md">
      {['Trade Mode', 'Min Confidence (%)', 'Risk Per Trade (%)', 'Max Daily Loss (%)'].map((label) => (
        <div key={label}>
          <label className="block text-sm text-slate-400 mb-1">{label}</label>
          <input type="text" className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
        </div>
      ))}
      <button className="w-full rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">Save Settings</button>
    </div>
  )
}
