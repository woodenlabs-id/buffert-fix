'use client'

import { useState, useEffect } from 'react'
import {
  Plus, Power, Monitor, RefreshCw, Trash2, Edit, Wrench,
  ExternalLink, MoreVertical, X, Save
} from 'lucide-react'

export default function ManajemenFoodCounterPage() {
  const [foodCounters, setFoodCounters] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', type: 'SINGLE', welcome_message: '' })
  const [showForm, setShowForm] = useState(false)
  const [foodModal, setFoodModal] = useState({ open: false, counterId: null, foods: [] })

  const fetchCounters = async () => {
    try {
      const res = await fetch('/api/food-counters')
      setFoodCounters(await res.json())
      setLoading(false)
    } catch (err) { console.error(err) }
  }

  useEffect(() => {
    fetchCounters()
    const iv = setInterval(fetchCounters, 5000)
    return () => clearInterval(iv)
  }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    await fetch('/api/food-counters', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    setForm({ name: '', type: 'SINGLE', welcome_message: '' })
    setShowForm(false)
    fetchCounters()
  }

  const handleReset = async (id) => {
    await fetch(`/api/counter/${id}/reset`, { method: 'POST' })
  }

  const toggleMaintenance = async (id) => {
    await fetch(`/api/counter/${id}/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: 'MAINTENANCE' })
    })
  }

  const openFoodEditor = (counter) => {
    setFoodModal({
      open: true,
      counterId: counter.id,
      foods: counter.foods.length > 0
        ? counter.foods.map(f => ({ name: f.name, price: f.price_per_gram, port: f.port_index }))
        : [{ name: '', price: 100, port: 0 }]
    })
  }

  const handleSaveFoods = async () => {
    await fetch(`/api/counter/${foodModal.counterId}/foods`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ foods: foodModal.foods })
    })
    setFoodModal({ ...foodModal, open: false })
    fetchCounters()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1>Manajemen Food Counter</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Kelola food counter makanan, sensor, dan konfigurasi menu.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          <Plus size={16} /> Tambah Food Counter
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="card p-6">
          <h2 className="mb-4">Registrasi Food Counter Baru</h2>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Nama Food Counter</label>
              <input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="input"
                placeholder="Contoh: Food Counter Daging"
                required
              />
            </div>
            <div>
              <label className="label">Tipe Food Counter</label>
              <select
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value })}
                className="select"
              >
                <option value="SINGLE">Single Loadcell</option>
                <option value="MULTI">Multi Loadcell (3 Port)</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" className="btn btn-primary flex-1">
                <Save size={16} /> Simpan
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Food Counter Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {foodCounters.map(counter => (
          <div key={counter.id} className="card p-5">
            {/* Top Row */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="badge badge-info">{counter.type}</span>
                  <span className="text-xs text-[var(--text-muted)]">ID: {counter.id}</span>
                </div>
                <h3 className="text-lg font-semibold">{counter.name}</h3>
              </div>
              <span className="badge badge-success">Online</span>
            </div>

            {/* Food Items */}
            <div className="space-y-1.5 mb-4">
              {counter.foods && counter.foods.length > 0 ? (
                counter.foods.map(food => (
                  <div key={food.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--bg-input)] text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold bg-[var(--primary-50)] text-[var(--primary)] px-1.5 py-0.5 rounded">P{food.port_index + 1}</span>
                      <span className="font-medium">{food.name}</span>
                    </div>
                    <span className="font-semibold text-[var(--primary)]">Rp {food.price_per_gram}/g</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[var(--text-muted)] italic py-2">Belum ada menu makanan.</p>
              )}
            </div>

            {/* Display Link */}
            <a
              href={`/counter/${counter.id}/display`}
              target="_blank"
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--info-bg)] text-[var(--info)] text-sm font-medium hover:bg-[var(--info)] hover:text-white transition-colors mb-4"
            >
              <Monitor size={14} />
              <span>Buka Display</span>
              <ExternalLink size={12} className="ml-auto" />
            </a>

            {/* Actions */}
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => handleReset(counter.id)} className="btn btn-danger text-xs py-2">
                <Power size={14} /> Reset
              </button>
              <button onClick={() => toggleMaintenance(counter.id)} className="btn btn-warning text-xs py-2">
                <Wrench size={14} /> Isi Ulang
              </button>
              <button onClick={() => openFoodEditor(counter)} className="btn btn-secondary text-xs py-2">
                <Edit size={14} /> Edit Menu
              </button>
            </div>
          </div>
        ))}
      </div>

      {foodCounters.length === 0 && !loading && (
        <div className="card p-12 text-center">
          <Monitor size={40} className="text-[var(--text-muted)] mx-auto mb-4" />
          <h2 className="text-[var(--text-secondary)]">Belum ada food counter</h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">Klik "Tambah Food Counter" untuk mendaftarkan food counter pertama.</p>
        </div>
      )}

      {/* Food Editor Modal */}
      {foodModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-xl border border-[var(--border)]">
            <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
              <h2>Atur Menu Food Counter</h2>
              <button onClick={() => setFoodModal({ ...foodModal, open: false })} className="btn btn-ghost p-1.5">
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar">
              {foodModal.foods.map((food, index) => (
                <div key={index} className="p-4 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] space-y-3">
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <label className="label">Nama Makanan</label>
                      <input
                        value={food.name}
                        onChange={e => {
                          const nf = [...foodModal.foods]
                          nf[index].name = e.target.value
                          setFoodModal({ ...foodModal, foods: nf })
                        }}
                        className="input"
                        placeholder="Wagyu A5"
                      />
                    </div>
                    <div className="w-28">
                      <label className="label">Rp/gram</label>
                      <input
                        type="number"
                        value={food.price}
                        onChange={e => {
                          const nf = [...foodModal.foods]
                          nf[index].price = parseFloat(e.target.value)
                          setFoodModal({ ...foodModal, foods: nf })
                        }}
                        className="input"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="label">Port Sensor</label>
                      <div className="flex gap-1.5">
                        {[0, 1, 2].map(p => (
                          <button
                            key={p}
                            onClick={() => {
                              const nf = [...foodModal.foods]
                              nf[index].port = p
                              setFoodModal({ ...foodModal, foods: nf })
                            }}
                            className={`btn text-xs px-3 py-1.5 ${food.port === p ? 'btn-primary' : 'btn-secondary'}`}
                          >
                            P{p + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const nf = foodModal.foods.filter((_, i) => i !== index)
                        setFoodModal({ ...foodModal, foods: nf })
                      }}
                      className="btn btn-danger p-2"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 border-t border-[var(--border)] space-y-3">
              <button
                onClick={() => setFoodModal({ ...foodModal, foods: [...foodModal.foods, { name: '', price: 100, port: 0 }] })}
                className="btn btn-secondary w-full"
              >
                <Plus size={14} /> Tambah Makanan
              </button>
              <div className="flex gap-3">
                <button onClick={() => setFoodModal({ ...foodModal, open: false })} className="btn btn-secondary flex-1">Batal</button>
                <button onClick={handleSaveFoods} className="btn btn-primary flex-1">
                  <Save size={14} /> Simpan Menu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
