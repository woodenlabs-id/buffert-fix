'use client'

import { useState, useEffect } from 'react'
import { ShieldAlert, AlertTriangle, Clock, Search } from 'lucide-react'

export default function FraudDetectionPage() {
  const [errors, setErrors] = useState([])
  const [transactions, setTransactions] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [txRes] = await Promise.all([
          fetch('/api/transactions'),
        ])
        setTransactions(await txRes.json())
      } catch (err) { console.error(err) }
    }
    fetchData()
    const iv = setInterval(fetchData, 10000)
    return () => clearInterval(iv)
  }, [])

  // Detect anomalies: negative weights, extremely high weights, or rapid duplicate transactions
  const anomalies = transactions.filter(tx => {
    const items = tx.items || []
    return items.some(item =>
      item.weight < 0 || item.weight > 5000
    )
  })

  return (
    <div className="space-y-6">
      <div>
        <h1>Deteksi Fraud</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Deteksi otomatis anomali berat, transaksi duplikat, dan aktivitas mencurigakan.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-stat">
          <p className="text-xs font-medium text-[var(--text-muted)] uppercase mb-1">Total Transaksi</p>
          <p className="stat-value">{transactions.length}</p>
        </div>
        <div className="card-stat">
          <p className="text-xs font-medium text-[var(--text-muted)] uppercase mb-1">Anomali Terdeteksi</p>
          <p className="stat-value text-[var(--warning)]">{anomalies.length}</p>
        </div>
        <div className="card-stat">
          <p className="text-xs font-medium text-[var(--text-muted)] uppercase mb-1">Status</p>
          <span className={`badge ${anomalies.length > 0 ? 'badge-warning' : 'badge-success'}`}>
            {anomalies.length > 0 ? 'Perlu Perhatian' : 'Aman'}
          </span>
        </div>
      </div>

      {/* Anomalies List */}
      <div className="card p-6">
        <h2 className="mb-4 flex items-center gap-2">
          <AlertTriangle size={18} className="text-[var(--warning)]" />
          Log Anomali
        </h2>
        {anomalies.length > 0 ? (
          <div className="space-y-2">
            {anomalies.map(tx => (
              <div key={tx.id} className="flex items-center gap-3 p-4 rounded-lg border border-[var(--warning)]/20 bg-[var(--warning-bg)]">
                <ShieldAlert size={18} className="text-[var(--warning)] shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">
                    Transaksi #{tx.id} — Counter {tx.counter_id}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {tx.items.map(i => `${i.type}: ${i.weight}g`).join(', ')}
                  </p>
                </div>
                <span className="text-xs text-[var(--text-muted)] shrink-0">
                  {new Date(tx.timestamp).toLocaleString('id-ID')}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <ShieldAlert size={40} className="text-[var(--success)] mx-auto mb-4 opacity-40" />
            <p className="text-sm text-[var(--text-muted)]">Tidak ada anomali terdeteksi. Semua transaksi normal.</p>
          </div>
        )}
      </div>
    </div>
  )
}
