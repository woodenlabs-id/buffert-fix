'use client'

import { useState, useEffect } from 'react'
import {
  TrendingUp, ShoppingCart, Monitor, Utensils,
  ArrowUpRight, ArrowDownRight, Clock
} from 'lucide-react'

export default function DashboardPage() {
  const [finance, setFinance] = useState(null)
  const [foodCounters, setFoodCounters] = useState([])
  const [transactions, setTransactions] = useState([])
  const [statuses, setStatuses] = useState({})

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [finRes, cntRes, txRes] = await Promise.all([
          fetch('/api/reports/finance'),
          fetch('/api/food-counters'),
          fetch('/api/transactions'),
        ])
        setFinance(await finRes.json())
        const cntData = await cntRes.json()
        setFoodCounters(cntData)
        setTransactions(await txRes.json())

        // Fetch statuses for each counter
        const statusMap = {}
        for (const c of cntData) {
          try {
            const sRes = await fetch(`/api/counter/${c.id}/status`)
            statusMap[c.id] = await sRes.json()
          } catch { statusMap[c.id] = { status: 'OFFLINE' } }
        }
        setStatuses(statusMap)
      } catch (err) { console.error(err) }
    }
    fetchAll()
    const iv = setInterval(fetchAll, 5000)
    return () => clearInterval(iv)
  }, [])

  const activeCounters = Object.values(statuses).filter(s => s.status === 'ACTIVE' || s.status === 'IDLE').length

  const stats = [
    {
      label: 'Penjualan Hari Ini',
      value: finance ? `Rp ${finance.total_income.toLocaleString()}` : '—',
      icon: TrendingUp,
      color: 'text-[var(--primary)]',
      bg: 'bg-[var(--primary-50)]',
      change: '+12%',
      positive: true,
    },
    {
      label: 'Jumlah Transaksi',
      value: finance ? finance.total_transactions : '—',
      icon: ShoppingCart,
      color: 'text-[var(--info)]',
      bg: 'bg-[var(--info-bg)]',
      change: '+8',
      positive: true,
    },
    {
      label: 'Food Counter Aktif',
      value: `${activeCounters} / ${foodCounters.length}`,
      icon: Monitor,
      color: 'text-[var(--success)]',
      bg: 'bg-[var(--success-bg)]',
    },
    {
      label: 'Item Terlaris',
      value: finance?.top_items?.[0]?.name || '—',
      icon: Utensils,
      color: 'text-[var(--warning)]',
      bg: 'bg-[var(--warning-bg)]',
      sub: finance?.top_items?.[0] ? `${finance.top_items[0].weight.toFixed(0)}g terjual` : '',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1>Dashboard</h1>
        <p className="text-[var(--text-secondary)] text-sm mt-1">Ringkasan operasional Smart Buffet hari ini.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="card-stat">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">{stat.label}</span>
                <div className={`w-9 h-9 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <Icon size={18} className={stat.color} />
                </div>
              </div>
              <p className="stat-value">{stat.value}</p>
              {stat.change && (
                <div className="flex items-center gap-1 mt-1">
                  {stat.positive ? <ArrowUpRight size={14} className="text-[var(--success)]" /> : <ArrowDownRight size={14} className="text-[var(--error)]" />}
                  <span className={`text-xs font-semibold ${stat.positive ? 'text-[var(--success)]' : 'text-[var(--error)]'}`}>{stat.change}</span>
                  <span className="text-xs text-[var(--text-muted)]">vs kemarin</span>
                </div>
              )}
              {stat.sub && <p className="text-xs text-[var(--text-muted)] mt-1">{stat.sub}</p>}
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pendapatan Harian */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="mb-4">Pendapatan Harian</h2>
          <div className="space-y-3">
            {finance?.daily_stats?.length > 0 ? (
              finance.daily_stats.map((day, i) => (
                <div key={i} className="flex items-center gap-4">
                  <span className="w-24 text-xs text-[var(--text-muted)] font-mono">{day.date}</span>
                  <div className="flex-1 h-6 bg-[var(--bg-input)] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[var(--primary)] to-[var(--info)] rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(3, (day.total / (finance.total_income || 1)) * 100)}%` }}
                    />
                  </div>
                  <span className="w-32 text-right text-sm font-bold text-[var(--text)]">Rp {day.total.toLocaleString()}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[var(--text-muted)] text-center py-10">Belum ada data penjualan.</p>
            )}
          </div>
        </div>

        {/* Makanan Populer */}
        <div className="card p-6">
          <h2 className="mb-4">Makanan Terpopuler</h2>
          <div className="space-y-3">
            {finance?.top_items?.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-[var(--bg-input)]">
                <span className="text-lg font-black text-[var(--text-muted)]">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[var(--text)] truncate">{item.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">{item.weight.toFixed(0)}g terjual</p>
                </div>
                <span className="text-sm font-bold text-[var(--primary)]">Rp {item.revenue.toLocaleString()}</span>
              </div>
            ))}
            {(!finance?.top_items || finance.top_items.length === 0) && (
              <p className="text-sm text-[var(--text-muted)] text-center py-8">Belum ada data.</p>
            )}
          </div>
        </div>
      </div>

      {/* Food Counter Status + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Food Counter Status Grid */}
        <div className="card p-6">
          <h2 className="mb-4">Status Food Counter</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {foodCounters.map(c => {
              const st = statuses[c.id] || { status: 'OFFLINE' }
              const statusColors = {
                IDLE: { bg: 'bg-[var(--success-bg)]', text: 'text-[var(--success)]', label: 'Siap' },
                ACTIVE: { bg: 'bg-[var(--warning-bg)]', text: 'text-[var(--warning)]', label: 'Aktif' },
                COMPLETE: { bg: 'bg-[var(--info-bg)]', text: 'text-[var(--info)]', label: 'Selesai' },
                OFFLINE: { bg: 'bg-[var(--error-bg)]', text: 'text-[var(--error)]', label: 'Offline' },
              }
              const sc = statusColors[st.status] || statusColors.OFFLINE
              return (
                <div key={c.id} className="p-4 rounded-lg border border-[var(--border)] text-center">
                  <div className={`inline-flex badge ${sc.bg} ${sc.text} mb-2`}>{sc.label}</div>
                  <p className="text-sm font-semibold text-[var(--text)]">{c.name}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">ID: {c.id}</p>
                </div>
              )
            })}
            {foodCounters.length === 0 && (
              <div className="col-span-full text-center py-8 text-sm text-[var(--text-muted)]">Belum ada food counter terdaftar.</div>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="card p-6">
          <h2 className="mb-4">Transaksi Terbaru</h2>
          <div className="space-y-2">
            {transactions.slice(0, 6).map(tx => (
              <div key={tx.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-[var(--bg-hover)] transition-colors">
                <div className="w-9 h-9 rounded-lg bg-[var(--primary-50)] flex items-center justify-center shrink-0">
                  <ShoppingCart size={16} className="text-[var(--primary)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text)] truncate">
                    {tx.items?.map(i => i.type).join(', ') || 'Items'}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                    <Clock size={10} />
                    {new Date(tx.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    <span className="mx-1">·</span>
                    Counter {tx.counter_id}
                  </div>
                </div>
                <span className="text-sm font-bold text-[var(--text)]">
                  Rp {tx.items?.reduce((a, c) => a + (c.subtotal || c.weight * 100), 0).toLocaleString()}
                </span>
              </div>
            ))}
            {transactions.length === 0 && (
              <p className="text-sm text-[var(--text-muted)] text-center py-8">Belum ada transaksi.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
