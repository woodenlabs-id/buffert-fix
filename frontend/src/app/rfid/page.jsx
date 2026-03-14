'use client'

import { useState, useEffect, useRef } from 'react'
import { Plus, CreditCard, Trash2, Search } from 'lucide-react'

export default function RFIDPage() {
  const [tags, setTags] = useState([])
  const [form, setForm] = useState({ id: '', name: '' })
  const [search, setSearch] = useState('')
  const idRef = useRef(null)

  const fetchTags = async () => {
    try {
      const res = await fetch('/api/tags')
      setTags(await res.json())
    } catch (err) { console.error(err) }
  }

  useEffect(() => { fetchTags() }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    await fetch('/api/tags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    setForm({ id: '', name: '' })
    fetchTags()
    idRef.current?.focus()
  }

  const handleDelete = async (id) => {
    if (confirm('Hapus kartu RFID ini?')) {
      await fetch(`/api/tags/${id}`, { method: 'DELETE' })
      fetchTags()
    }
  }

  const filtered = tags.filter(t =>
    t.id.toLowerCase().includes(search.toLowerCase()) ||
    t.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div>
        <h1>Registrasi RFID Nampan</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Daftarkan dan kelola kartu RFID untuk nampan pelanggan.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2">
            <CreditCard size={18} className="text-[var(--primary)]" />
            Daftarkan Kartu Baru
          </h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="label">Tag UID <span className="text-[var(--text-muted)]">(Scan atau ketik manual)</span></label>
              <input
                ref={idRef}
                value={form.id}
                onChange={e => setForm({ ...form, id: e.target.value })}
                className="input font-mono"
                placeholder="04 A1 B2 C3 D4 E5"
                required
              />
            </div>
            <div>
              <label className="label">Nama Pemilik / Nampan</label>
              <input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="input"
                placeholder="Nampan A-01"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary w-full">
              <Plus size={16} /> Daftarkan Kartu
            </button>
          </form>
        </div>

        {/* Table */}
        <div className="lg:col-span-2">
          <div className="mb-4">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input pl-9"
                placeholder="Cari berdasarkan UID atau nama..."
              />
            </div>
          </div>

          <div className="table-container">
            <table className="w-full text-left">
              <thead>
                <tr className="table-header">
                  <th className="px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase">UID RFID</th>
                  <th className="px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase">Nama Terdaftar</th>
                  <th className="px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase">Tanggal Dibuat</th>
                  <th className="px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase w-16">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(tag => (
                  <tr key={tag.id} className="table-row">
                    <td className="px-4 py-3 font-mono text-sm text-[var(--info)]">{tag.id}</td>
                    <td className="px-4 py-3 font-medium text-sm">{tag.name}</td>
                    <td className="px-4 py-3 text-sm text-[var(--text-muted)]">{new Date(tag.created_at).toLocaleDateString('id-ID')}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleDelete(tag.id)} className="btn btn-ghost p-1.5 text-[var(--text-muted)] hover:text-[var(--error)]">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-4 py-12 text-center text-sm text-[var(--text-muted)]">
                      {search ? 'Tidak ditemukan.' : 'Belum ada kartu terdaftar.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
