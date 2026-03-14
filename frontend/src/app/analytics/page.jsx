'use client'

import { useState, useEffect } from 'react'
import { BarChart3, TrendingUp, ShoppingCart, ArrowUpRight } from 'lucide-react'

export default function AnalyticsPage() {
  const [finance, setFinance] = useState(null)

  useEffect(() => {
    const fetchFinance = async () => {
      try {
        const res = await fetch('/api/reports/finance')
        setFinance(await res.json())
      } catch (err) { console.error(err) }
    }
    fetchFinance()
    const iv = setInterval(fetchFinance, 10000)
    return () => clearInterval(iv)
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1>Analitik Penjualan</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Analisis keuangan dan performa penjualan restoran.</p>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-stat">
          <p className="text-xs font-medium text-[var(--text-muted)] uppercase mb-1">Total Pendapatan</p>
          <p className="stat-value text-[var(--primary)]">Rp {(finance?.total_income || 0).toLocaleString()}</p>
        </div>
        <div className="card-stat">
          <p className="text-xs font-medium text-[var(--text-muted)] uppercase mb-1">Total Transaksi</p>
          <p className="stat-value">{finance?.total_transactions || 0}</p>
        </div>
        <div className="card-stat">
          <p className="text-xs font-medium text-[var(--text-muted)] uppercase mb-1">Rata-rata / Transaksi</p>
          <p className="stat-value">
            Rp {finance?.total_transactions > 0
              ? Math.round(finance.total_income / finance.total_transactions).toLocaleString()
              : '0'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Revenue */}
        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-[var(--primary)]" />
            Riwayat Pendapatan Harian
          </h2>
          <div className="space-y-3">
            {finance?.daily_stats?.map((day, i) => (
              <div key={i} className="flex items-center gap-4">
                <span className="w-24 text-xs text-[var(--text-muted)] font-mono">{day.date}</span>
                <div className="flex-1 h-7 bg-[var(--bg-input)] rounded-lg overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[var(--primary)] to-emerald-400 rounded-lg transition-all duration-700"
                    style={{ width: `${Math.max(5, (day.total / (finance?.total_income || 1)) * 100)}%` }}
                  />
                </div>
                <span className="w-32 text-right text-sm font-bold">Rp {day.total.toLocaleString()}</span>
              </div>
            ))}
            {(!finance?.daily_stats || finance.daily_stats.length === 0) && (
              <p className="text-center text-sm text-[var(--text-muted)] py-10">Belum ada data.</p>
            )}
          </div>
        </div>

        {/* Top Items */}
        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2">
            <BarChart3 size={18} className="text-[var(--info)]" />
            Top Makanan Terlaris
          </h2>
          <div className="space-y-3">
            {finance?.top_items?.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-4 rounded-lg bg-[var(--bg-input)]">
                <span className="text-2xl font-black text-[var(--text-muted)] w-8">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{item.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">{item.weight.toFixed(0)}g total berat terjual</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[var(--primary)]">Rp {item.revenue.toLocaleString()}</p>
                  <div className="flex items-center gap-0.5 text-[var(--success)] text-xs">
                    <ArrowUpRight size={12} />
                    <span>Populer</span>
                  </div>
                </div>
              </div>
            ))}
            {(!finance?.top_items || finance.top_items.length === 0) && (
              <p className="text-center text-sm text-[var(--text-muted)] py-10">Belum ada data.</p>
            )}
          </div>
        </div>
      </div>

      {/* Food Counter Performance */}
      {finance?.counter_performance && Object.keys(finance.counter_performance).length > 0 && (
        <div className="card p-6">
          <h2 className="mb-4">Performa Per Food Counter</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {Object.entries(finance.counter_performance).map(([id, stats]) => (
              <div key={id} className="p-4 rounded-lg border border-[var(--border)] text-center">
                <p className="text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">Counter {id}</p>
                <p className="text-2xl font-bold text-[var(--info)]">{stats.count}</p>
                <p className="text-xs text-[var(--text-muted)]">Transaksi</p>
                <p className="text-sm font-bold text-[var(--primary)] mt-2">Rp {stats.revenue.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
