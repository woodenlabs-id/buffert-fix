'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Scan, ShoppingCart, User, CreditCard, RefreshCw, Clock, DollarSign, Check } from 'lucide-react'

export default function CashierPage() {
  const [tagId, setTagId] = useState('')
  const [userInfo, setUserInfo] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [isScanning, setIsScanning] = useState(true)
  const inputRef = useRef(null)

  useEffect(() => {
    const focus = () => inputRef.current?.focus()
    focus()
    document.addEventListener('click', focus)
    return () => document.removeEventListener('click', focus)
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      if (tagId.length >= 4) {
        try {
          const resTags = await fetch('/api/tags')
          const tags = await resTags.json()
          const user = tags.find(t => t.id === tagId)
          setUserInfo(user || { id: tagId, name: 'Tamu / Tag Tidak Terdaftar' })
          setIsScanning(false)

          const resTrans = await fetch(`/api/transactions?tag=${tagId}`)
          setTransactions(await resTrans.json())
        } catch (err) { console.error(err) }
      }
    }
    fetchData()
  }, [tagId])

  const resetScanner = () => {
    setTagId('')
    setUserInfo(null)
    setTransactions([])
    setIsScanning(true)
    setTimeout(() => inputRef.current?.focus(), 100)
  }

  const latestTx = transactions[0]
  const items = latestTx?.items || []
  const totalPrice = items.reduce((a, c) => a + (c.subtotal || c.weight * 100), 0)

  return (
    <div className="space-y-6">
      <div>
        <h1>POS Kasir</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Scan nampan RFID untuk memproses pembayaran.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Scan Area */}
        <div className="lg:col-span-3 space-y-4">
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isScanning ? 'bg-[var(--info-bg)]' : 'bg-[var(--success-bg)]'}`}>
                <Scan size={20} className={isScanning ? 'text-[var(--info)]' : 'text-[var(--success)]'} />
              </div>
              <div>
                <h2>{isScanning ? 'Scan Nampan' : 'Nampan Terdeteksi'}</h2>
                <p className="text-xs text-[var(--text-muted)]">Tempelkan kartu RFID pada reader</p>
              </div>
            </div>

            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                value={tagId}
                onChange={e => setTagId(e.target.value)}
                placeholder="Menunggu scan kartu..."
                className="input text-2xl font-mono py-4 px-5"
              />
              {tagId && (
                <button onClick={resetScanner} className="absolute right-3 top-1/2 -translate-y-1/2 btn btn-ghost p-2">
                  <RefreshCw size={18} />
                </button>
              )}
            </div>
          </div>

          {/* Customer Info */}
          {userInfo && (
            <div className="card p-5">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-[var(--primary-50)] flex items-center justify-center shrink-0">
                  <User size={24} className="text-[var(--primary)]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold truncate">{userInfo.name}</h3>
                  <p className="text-xs text-[var(--text-muted)] font-mono">{userInfo.id}</p>
                </div>
              </div>
            </div>
          )}

          {/* Items List */}
          {items.length > 0 && (
            <div className="card overflow-hidden">
              <div className="px-5 py-3 border-b border-[var(--border)] bg-[var(--bg-input)]">
                <h3 className="text-sm font-semibold text-[var(--text-secondary)]">Daftar Item Pesanan</h3>
              </div>
              <div className="divide-y divide-[var(--border-light)]">
                {items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between px-5 py-4">
                    <div>
                      <p className="font-medium">{item.type}</p>
                      <p className="text-xs text-[var(--text-muted)]">{item.weight}g × Rp {item.price_per_gram || 100}/g</p>
                    </div>
                    <span className="text-lg font-bold">Rp {(item.subtotal || item.weight * 100).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-2">
          <div className="card sticky top-20">
            <div className="p-5 border-b border-[var(--border)]">
              <h2 className="flex items-center gap-2">
                <ShoppingCart size={18} className="text-[var(--primary)]" />
                Ringkasan Pesanan
              </h2>
            </div>

            <div className="p-5">
              {items.length > 0 ? (
                <div className="space-y-5">
                  <div className="space-y-2">
                    {items.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span className="text-[var(--text-secondary)]">{item.type} ({item.weight}g)</span>
                        <span className="font-medium">Rp {(item.subtotal || item.weight * 100).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-[var(--border)] pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold">Total</span>
                      <span className="text-2xl font-bold text-[var(--primary)]">Rp {totalPrice.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10">
                  <ShoppingCart size={32} className="text-[var(--text-muted)] mx-auto mb-3 opacity-30" />
                  <p className="text-sm text-[var(--text-muted)]">Scan nampan untuk melihat pesanan.</p>
                </div>
              )}
            </div>

            <div className="p-5 border-t border-[var(--border)] space-y-2">
              <button
                disabled={items.length === 0}
                className={`btn w-full py-4 text-lg ${items.length > 0 ? 'btn-primary' : 'bg-[var(--bg-input)] text-[var(--text-muted)] cursor-not-allowed'}`}
              >
                <Check size={20} /> Bayar
              </button>
              <button onClick={resetScanner} className="btn btn-secondary w-full">
                <RefreshCw size={16} /> Scan Berikutnya
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
