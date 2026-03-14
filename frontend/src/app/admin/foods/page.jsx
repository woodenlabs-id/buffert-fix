'use client'

import { useState, useEffect } from 'react'
import { Utensils, Search, Edit, Save, X, Trash2, Plus } from 'lucide-react'

export default function FoodsPage() {
  const [foodCounters, setFoodCounters] = useState([])
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({})

  const fetchCounters = async () => {
    try {
      const res = await fetch('/api/food-counters')
      setFoodCounters(await res.json())
    } catch (err) { console.error(err) }
  }

  useEffect(() => {
    fetchCounters()
  }, [])

  const handleEdit = (food) => {
    setEditingId(`${food.counterId}-${food.originalIndex}`)
    setEditForm({ ...food })
  }

  const handleCancel = () => {
    setEditingId(null)
    setEditForm({})
  }

  const handleSave = async (counterId) => {
    const counter = foodCounters.find(c => c.id === counterId)
    const newFoods = [...counter.foods]
    newFoods[editForm.originalIndex] = {
      name: editForm.name,
      price_per_gram: parseFloat(editForm.price_per_gram),
      port_index: parseInt(editForm.port_index)
    }

    try {
      await fetch(`/api/counter/${counterId}/foods`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foods: newFoods })
      })
      await fetchCounters()
      setEditingId(null)
    } catch (err) { console.error(err) }
  }

  const handleDelete = async (counterId, index) => {
    if (!confirm('Yakin ingin menghapus item ini?')) return
    const counter = foodCounters.find(c => c.id === counterId)
    const newFoods = [...counter.foods]
    newFoods.splice(index, 1)

    try {
      await fetch(`/api/counter/${counterId}/foods`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foods: newFoods })
      })
      await fetchCounters()
    } catch (err) { console.error(err) }
  }

  const allFoods = foodCounters.flatMap(c =>
    (c.foods || []).map((f, idx) => ({ 
      ...f, 
      counterName: c.name, 
      counterId: c.id, 
      originalIndex: idx 
    }))
  )

  const filtered = allFoods.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.counterName.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1>Item Makanan</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Kelola seluruh item makanan dan ubah harga secara langsung.</p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input pl-9"
          placeholder="Cari nama makanan atau counter..."
        />
      </div>

      <div className="table-container">
        <table className="w-full text-left">
          <thead>
            <tr className="table-header">
              <th className="px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase">Nama Makanan</th>
              <th className="px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase">Food Counter</th>
              <th className="px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase">Port</th>
              <th className="px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase">Harga/gram</th>
              <th className="px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((food, i) => {
              const isEditing = editingId === `${food.counterId}-${food.originalIndex}`
              return (
                <tr key={i} className="table-row">
                  <td className="px-4 py-3 font-medium text-sm">
                    {isEditing ? (
                      <input 
                        value={editForm.name} 
                        onChange={e => setEditForm({...editForm, name: e.target.value})}
                        className="input text-sm py-1.5 px-2 w-full max-w-[150px]"
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        <Utensils size={14} className="text-[var(--primary)] shrink-0" />
                        {food.name}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-[var(--text-secondary)]">
                    {food.counterName}
                  </td>
                  <td className="px-4 py-3">
                    {isEditing ? (
                      <select 
                        value={editForm.port_index}
                        onChange={e => setEditForm({...editForm, port_index: e.target.value})}
                        className="input text-sm py-1.5 px-2 w-20"
                      >
                        <option value="0">P1</option>
                        <option value="1">P2</option>
                        <option value="2">P3</option>
                      </select>
                    ) : (
                      <span className="badge badge-info">P{food.port_index + 1}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-[var(--primary)]">
                    {isEditing ? (
                      <div className="flex items-center gap-1">
                        <span className="text-[var(--text-muted)]">Rp</span>
                        <input 
                          type="number"
                          value={editForm.price_per_gram} 
                          onChange={e => setEditForm({...editForm, price_per_gram: e.target.value})}
                          className="input text-sm py-1.5 px-2 w-24"
                        />
                      </div>
                    ) : (
                      `Rp ${food.price_per_gram}`
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isEditing ? (
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleSave(food.counterId)} className="p-1.5 bg-[var(--success-bg)] text-[var(--success)] rounded-md hover:bg-[var(--success)] hover:text-white transition-colors">
                          <Save size={16} />
                        </button>
                        <button onClick={handleCancel} className="p-1.5 bg-[var(--danger-bg)] text-[var(--danger)] rounded-md hover:bg-[var(--danger)] hover:text-white transition-colors">
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleEdit(food)} className="p-1.5 bg-[var(--info-bg)] text-[var(--info)] rounded-md hover:bg-[var(--info)] hover:text-white transition-colors">
                          <Edit size={16} />
                        </button>
                        <button onClick={() => handleDelete(food.counterId, food.originalIndex)} className="p-1.5 bg-[var(--danger-bg)] text-[var(--danger)] rounded-md hover:bg-[var(--danger)] hover:text-white transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="5" className="px-4 py-12 text-center text-sm text-[var(--text-muted)]">
                  {search ? 'Tidak ditemukan.' : 'Belum ada item makanan. Tambahkan melalui menu Manajemen Food Counter.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
