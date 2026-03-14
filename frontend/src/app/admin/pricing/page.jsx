'use client'

import { useState, useEffect } from 'react'
import { BadgeDollarSign, Save, RefreshCw } from 'lucide-react'

export default function PricingPage() {
  const [foodCounters, setFoodCounters] = useState([])
  const [config, setConfig] = useState({ price_per_gram: '100' })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cntRes, cfRes] = await Promise.all([
          fetch('/api/food-counters'),
          fetch('/api/config')
        ])
        setFoodCounters(await cntRes.json())
        const cfData = await cfRes.json()
        if (cfData.price_per_gram) setConfig(cfData)
      } catch (err) { console.error(err) }
    }
    fetchData()
  }, [])

  const handleSaveConfig = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) { console.error(err) }
    setSaving(false)
  }

  const allFoods = foodCounters.flatMap(c =>
    (c.foods || []).map(f => ({ ...f, counterName: c.name }))
  )

  return (
    <div className="space-y-6">
      <div>
        <h1>Harga Makanan</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Atur harga default dan lihat harga per item makanan.</p>
      </div>

      {/* Default Price Config */}
      <div className="card p-6 max-w-lg">
        <h2 className="mb-4 flex items-center gap-2">
          <BadgeDollarSign size={18} className="text-[var(--primary)]" />
          Harga Default per Gram
        </h2>
        <form onSubmit={handleSaveConfig} className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="label">Harga (IDR)</label>
            <input
              type="number"
              value={config.price_per_gram}
              onChange={e => setConfig({ ...config, price_per_gram: e.target.value })}
              className="input text-lg font-semibold"
              min="0"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
            {saved ? 'Tersimpan!' : 'Simpan'}
          </button>
        </form>
        <p className="text-xs text-[var(--text-muted)] mt-2">Digunakan jika item belum memiliki harga individual.</p>
      </div>

      {/* Per-Item Prices */}
      <div className="card p-6">
        <h2 className="mb-4">Daftar Harga per Item</h2>
        {allFoods.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {allFoods.map((food, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-lg border border-[var(--border)] bg-[var(--bg-input)]">
                <div>
                  <p className="font-medium text-sm">{food.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">{food.counterName}</p>
                </div>
                <span className="text-lg font-bold text-[var(--primary)]">Rp {food.price_per_gram}/g</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[var(--text-muted)] text-center py-8">Belum ada item makanan terdaftar.</p>
        )}
      </div>
    </div>
  )
}
