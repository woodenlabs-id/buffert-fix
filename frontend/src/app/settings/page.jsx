'use client'

import { useState, useEffect, useRef } from 'react'
import { Settings, Save, RefreshCw, Store, CreditCard, LayoutTemplate, Upload, KeyRound } from 'lucide-react'

export default function SettingsPage() {
  const [config, setConfig] = useState({ 
    price_per_gram: '100',
    resto_name: 'Smart Buffet',
    resto_logo: '',
    resto_address: '',
    resto_phone: '',
    payment_methods: 'Tunai, QRIS, Debit/Kredit',
    pg_midtrans_server_key: '',
    pg_midtrans_client_key: '',
    pg_xendit_api_key: ''
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch('/api/config')
        const data = await res.json()
        setConfig(prev => ({ ...prev, ...data }))
      } catch (err) { console.error(err) }
    }
    fetchConfig()
  }, [])

  const handleSave = async (e) => {
    e?.preventDefault()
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

  const handleChange = (key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }))
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.type !== 'image/png') {
      alert('Hanya file berformat PNG yang diperbolehkan.')
      return
    }

    setUploading(true)
    const formData = new FormData()
    formData.append('logo', file)

    try {
      const res = await fetch('/api/upload/logo', {
        method: 'POST',
        body: formData
      })
      const data = await res.json()
      if (res.ok) {
        setConfig(prev => ({ ...prev, resto_logo: data.url }))
        // Optionally save the rest of config immediately as well
        handleSave()
      } else {
        alert(data.error || 'Gagal mengunggah logo.')
      }
    } catch (err) {
      console.error(err)
      alert('Terjadi kesalahan saat mengunggah.')
    }
    setUploading(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1>Pengaturan Sistem</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Konfigurasi operasional dan profil restoran.</p>
        </div>
        <button onClick={handleSave} className="btn btn-primary" disabled={saving || uploading}>
          {(saving || uploading) ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
          {saved ? 'Tersimpan!' : 'Simpan Perubahan'}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Nav */}
        <div className="w-full lg:w-56 space-y-1">
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'profile' 
                ? 'bg-[var(--primary-50)] text-[var(--primary)]' 
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-input)]'
            }`}
          >
            <Store size={18} /> Profil Restoran
          </button>
          <button
            onClick={() => setActiveTab('payment')}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'payment' 
                ? 'bg-[var(--primary-50)] text-[var(--primary)]' 
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-input)]'
            }`}
          >
            <CreditCard size={18} /> Metode Pembayaran
          </button>
          <button
            onClick={() => setActiveTab('pg')}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'pg' 
                ? 'bg-[var(--primary-50)] text-[var(--primary)]' 
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-input)]'
            }`}
          >
            <KeyRound size={18} /> API Payment Gateway
          </button>
          <button
            onClick={() => setActiveTab('pricing')}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'pricing' 
                ? 'bg-[var(--primary-50)] text-[var(--primary)]' 
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-input)]'
            }`}
          >
            <Settings size={18} /> Harga Default
          </button>
          <button
            onClick={() => setActiveTab('system')}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'system' 
                ? 'bg-[var(--primary-50)] text-[var(--primary)]' 
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-input)]'
            }`}
          >
            <LayoutTemplate size={18} /> Info Sistem
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 card p-6 min-h-[400px]">
          {activeTab === 'profile' && (
            <div className="space-y-4 max-w-xl">
              <h2 className="mb-6">Profil Restoran</h2>
              
              <div>
                <label className="label">Logo Restoran (Hanya PNG)</label>
                <div className="flex items-center gap-4 mt-2">
                  <div className="w-16 h-16 rounded-xl border border-[var(--border)] bg-[var(--bg-input)] flex items-center justify-center overflow-hidden shrink-0">
                    {config.resto_logo ? (
                      <img src={config.resto_logo} alt="Logo" className="w-full h-full object-contain" />
                    ) : (
                      <Store size={24} className="text-[var(--text-muted)]" />
                    )}
                  </div>
                  <div className="flex-1">
                    <input 
                      type="file" 
                      accept=".png,image/png" 
                      ref={fileInputRef} 
                      className="hidden" 
                      onChange={handleFileUpload} 
                    />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="btn btn-secondary text-sm"
                    >
                      {uploading ? <RefreshCw size={14} className="animate-spin" /> : <Upload size={14} />}
                      {uploading ? 'Mengunggah...' : 'Upload Logo (.png)'}
                    </button>
                    <p className="text-xs text-[var(--text-muted)] mt-1.5">Maks. 5MB. Logo akan ditampilkan di layar pelanggan dan alat kasir.</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="label">Nama Restoran</label>
                <input
                  type="text"
                  value={config.resto_name}
                  onChange={e => handleChange('resto_name', e.target.value)}
                  className="input"
                  placeholder="Smart Buffet"
                />
              </div>
              
              <div>
                <label className="label">Nomor Telepon</label>
                <input
                  type="text"
                  value={config.resto_phone}
                  onChange={e => handleChange('resto_phone', e.target.value)}
                  className="input"
                  placeholder="0812-3456-7890"
                />
              </div>
              <div>
                <label className="label">Alamat Lengkap</label>
                <textarea
                  value={config.resto_address}
                  onChange={e => handleChange('resto_address', e.target.value)}
                  className="input min-h-[100px] resize-y"
                  placeholder="Jl. Raya Prasmanan No. 1..."
                />
              </div>
            </div>
          )}

          {activeTab === 'payment' && (
            <div className="space-y-4 max-w-xl">
              <h2 className="mb-6">Metode Pembayaran</h2>
              <div>
                <label className="label">Metode Pembayaran yang Diterima</label>
                <input
                  type="text"
                  value={config.payment_methods}
                  onChange={e => handleChange('payment_methods', e.target.value)}
                  className="input"
                  placeholder="Tunai, QRIS, GoPay, OVO, ShopeePay..."
                />
                <p className="text-xs text-[var(--text-muted)] mt-1.5">
                  Pisahkan dengan koma. Opsi ini akan ditampilkan di layar kasir untuk memandu pelanggan.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'pg' && (
            <div className="space-y-4 max-w-xl">
              <h2 className="mb-6">Kredensial Payment Gateway</h2>
              <p className="text-sm text-[var(--text-secondary)] mb-4">
                Masukkan API Keys dari provider Payment Gateway Anda untuk mengaktifkan pembayaran QRIS dan E-Wallet otomatis (OVO, GoPay, Dana, LinkAja, BCA, dll).
              </p>
              
              <div className="p-4 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] space-y-4">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span> Midtrans
                </h3>
                <div>
                  <label className="label">Server Key</label>
                  <input
                    type="password"
                    value={config.pg_midtrans_server_key}
                    onChange={e => handleChange('pg_midtrans_server_key', e.target.value)}
                    className="input font-mono text-sm"
                    placeholder="SB-Mid-server-..."
                  />
                </div>
                <div>
                  <label className="label">Client Key</label>
                  <input
                    type="text"
                    value={config.pg_midtrans_client_key}
                    onChange={e => handleChange('pg_midtrans_client_key', e.target.value)}
                    className="input font-mono text-sm"
                    placeholder="SB-Mid-client-..."
                  />
                </div>
              </div>

              <div className="p-4 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] mt-4 space-y-4">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-500"></span> Xendit
                </h3>
                <div>
                  <label className="label">Secret API Key</label>
                  <input
                    type="password"
                    value={config.pg_xendit_api_key}
                    onChange={e => handleChange('pg_xendit_api_key', e.target.value)}
                    className="input font-mono text-sm"
                    placeholder="xnd_development_..."
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div className="space-y-4 max-w-xl">
              <h2 className="mb-6">Konfigurasi Harga</h2>
              <div>
                <label className="label">Harga Default per Gram (IDR)</label>
                <input
                  type="number"
                  value={config.price_per_gram}
                  onChange={e => handleChange('price_per_gram', e.target.value)}
                  className="input text-lg font-semibold"
                  min="0"
                />
                <p className="text-xs text-[var(--text-muted)] mt-1.5">
                  Harga reguler yang digunakan jika item makanan di food counter belum memiliki harga individual.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="space-y-4 max-w-xl">
              <h2 className="mb-6">Informasi Sistem</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-[var(--border-light)]">
                  <div>
                    <span className="block text-sm font-medium">Versi Perangkat Lunak</span>
                    <span className="text-xs text-[var(--text-muted)]">Build terbaru</span>
                  </div>
                  <span className="text-sm font-medium">Smart Buffet Pro v2.0</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-[var(--border-light)]">
                  <div>
                    <span className="block text-sm font-medium">Status Koneksi API</span>
                    <span className="text-xs text-[var(--text-muted)]">Konektivitas ke server backend</span>
                  </div>
                  <span className="badge badge-success">Online</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-[var(--border-light)]">
                  <div>
                    <span className="block text-sm font-medium">Sistem Database</span>
                    <span className="text-xs text-[var(--text-muted)]">Mode penyimpanan lokal</span>
                  </div>
                  <span className="text-sm font-medium">SQLite3</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
