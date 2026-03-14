'use client'

import { useState, useEffect } from 'react'
import { Gauge, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react'

export default function CalibrationPage() {
  const [foodCounters, setFoodCounters] = useState([])

  useEffect(() => {
    const fetchCounters = async () => {
      try {
        const res = await fetch('/api/food-counters')
        setFoodCounters(await res.json())
      } catch (err) { console.error(err) }
    }
    fetchCounters()
  }, [])

  const handleCalibrate = async (id) => {
    await fetch(`/api/counter/${id}/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: 'CALIBRATE' })
    })
    alert(`Perintah kalibrasi terkirim ke Food Counter ${id}`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1>Log Kalibrasi</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Monitor dan kirim perintah kalibrasi sensor berat ke food counter.</p>
      </div>

      {/* Food Counter Calibration Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {foodCounters.map(counter => (
          <div key={counter.id} className="card p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[var(--success-bg)] flex items-center justify-center">
                <Gauge size={20} className="text-[var(--success)]" />
              </div>
              <div>
                <h3 className="font-semibold">{counter.name}</h3>
                <span className="text-xs text-[var(--text-muted)]">ID: {counter.id} · {counter.type}</span>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text-muted)]">Status Kalibrasi</span>
                <span className="flex items-center gap-1 text-[var(--success)] font-medium">
                  <CheckCircle2 size={14} /> Terkalibrasi
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text-muted)]">Jumlah Sensor</span>
                <span className="font-medium">{counter.type === 'MULTI' ? 3 : 1} loadcell</span>
              </div>
            </div>

            <button
              onClick={() => handleCalibrate(counter.id)}
              className="btn btn-secondary w-full"
            >
              <RefreshCw size={14} /> Kalibrasi Ulang
            </button>
          </div>
        ))}
      </div>

      {foodCounters.length === 0 && (
        <div className="card p-12 text-center">
          <Gauge size={40} className="text-[var(--text-muted)] mx-auto mb-4 opacity-40" />
          <h2 className="text-[var(--text-secondary)]">Belum ada food counter</h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">Daftarkan food counter terlebih dahulu.</p>
        </div>
      )}
    </div>
  )
}
