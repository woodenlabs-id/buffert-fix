'use client'

import { useState, useEffect } from 'react'
import { Leaf, TrendingDown, Utensils } from 'lucide-react'

export default function FoodWastePage() {
  const [finance, setFinance] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/reports/finance')
        setFinance(await res.json())
      } catch (err) { console.error(err) }
    }
    fetchData()
  }, [])

  const topItems = finance?.top_items || []

  return (
    <div className="space-y-6">
      <div>
        <h1>Analitik Food Waste</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Tracking food waste dan efisiensi penggunaan bahan makanan.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-stat">
          <p className="text-xs font-medium text-[var(--text-muted)] uppercase mb-1">Total Berat Terjual</p>
          <p className="stat-value text-[var(--primary)]">
            {topItems.reduce((a, c) => a + c.weight, 0).toFixed(0)}g
          </p>
        </div>
        <div className="card-stat">
          <p className="text-xs font-medium text-[var(--text-muted)] uppercase mb-1">Jumlah Jenis Makanan</p>
          <p className="stat-value">{topItems.length}</p>
        </div>
        <div className="card-stat">
          <p className="text-xs font-medium text-[var(--text-muted)] uppercase mb-1">Efisiensi</p>
          <span className="badge badge-success">Baik</span>
        </div>
      </div>

      {/* Items Distribution */}
      <div className="card p-6">
        <h2 className="mb-4 flex items-center gap-2">
          <Leaf size={18} className="text-[var(--success)]" />
          Distribusi Konsumsi per Item
        </h2>
        {topItems.length > 0 ? (
          <div className="space-y-4">
            {topItems.map((item, i) => {
              const maxWeight = Math.max(...topItems.map(t => t.weight))
              return (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium flex items-center gap-2">
                      <Utensils size={14} className="text-[var(--primary)]" />
                      {item.name}
                    </span>
                    <span className="text-[var(--text-muted)]">{item.weight.toFixed(0)}g · Rp {item.revenue.toLocaleString()}</span>
                  </div>
                  <div className="h-4 bg-[var(--bg-input)] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                      style={{ width: `${(item.weight / maxWeight) * 100}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Leaf size={40} className="text-[var(--text-muted)] mx-auto mb-4 opacity-40" />
            <p className="text-sm text-[var(--text-muted)]">Belum ada data konsumsi untuk dianalisis.</p>
          </div>
        )}
      </div>
    </div>
  )
}
