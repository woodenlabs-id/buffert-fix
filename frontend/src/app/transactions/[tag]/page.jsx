'use client'

import { useParams, useRouter } from 'next/navigation'
import useSWR from 'swr'
import { ArrowLeft, Receipt, User, Clock, Store, MapPin, Phone } from 'lucide-react'

const fetcher = (url) => fetch(url).then(r => r.json())

export default function TransactionPage() {
  const { tag } = useParams()
  const router = useRouter()

  const { data: transactions, error: tError } = useSWR(`/api/transactions?tag=${tag}`, fetcher, {
    refreshInterval: 3000
  })
  const { data: config, error: cError } = useSWR('/api/config', fetcher)

  if (tError || cError) return <div className="text-center py-20 text-[var(--text-muted)]">Error loading data.</div>
  if (!transactions || !config) return <div className="text-center py-20 text-[var(--text-muted)]">Loading...</div>

  const pricePerGram = parseFloat(config.price_per_gram || '100')

  // Calculate total using subtotals from enriched items, fallback to weight * pricePerGram
  const totalPrice = transactions.reduce((sum, t) =>
    sum + t.items.reduce((iSum, item) => iSum + (item.subtotal || item.weight * pricePerGram), 0), 0
  )
  const totalWeight = transactions.reduce((sum, t) =>
    sum + t.items.reduce((iSum, item) => iSum + item.weight, 0), 0
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        onClick={() => router.push('/cashier')}
        className="flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
      >
        <ArrowLeft size={16} /> Kembali ke Kasir
      </button>

      {/* Resto Profile Header */}
      <div className="flex flex-col items-center justify-center text-center pb-6 border-b border-[var(--border-light)]">
        {config.resto_logo ? (
          <img src={config.resto_logo} alt="Logo" className="h-16 w-auto object-contain mb-3" />
        ) : (
          <div className="w-16 h-16 rounded-2xl bg-[var(--primary-50)] text-[var(--primary)] flex items-center justify-center mb-3">
            <Store size={32} />
          </div>
        )}
        <h1 className="text-2xl font-bold">{config.resto_name || 'Smart Buffet'}</h1>
        <div className="flex items-center justify-center gap-3 text-sm text-[var(--text-muted)] mt-2">
          {config.resto_address && (
            <span className="flex items-center gap-1"><MapPin size={14} /> {config.resto_address}</span>
          )}
          {config.resto_phone && (
            <span className="flex items-center gap-1"><Phone size={14} /> {config.resto_phone}</span>
          )}
        </div>
      </div>

      {/* Header */}
      <div className="card p-6 border-t-4 border-t-[var(--primary)]">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold mb-1">Total Tagihan</h2>
            <p className="text-sm text-[var(--text-muted)] flex items-center gap-1.5">
              <User size={14} /> Tag ID: <span className="font-mono text-[var(--info)]">{tag}</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[var(--primary-50)] flex items-center justify-center">
            <Receipt size={24} className="text-[var(--primary)]" />
          </div>
        </div>
      </div>

      {/* Transaction Items */}
      {transactions.length > 0 ? (
        <div className="space-y-3">
          {transactions.map(t => (
            <div key={t.id} className="card p-5">
              <div className="flex items-center gap-1.5 mb-3 text-xs text-[var(--text-muted)]">
                <Clock size={12} />
                {new Date(t.timestamp).toLocaleTimeString('id-ID')}
                <span className="mx-1">·</span>
                Counter {t.counter_id}
              </div>
              <div className="space-y-2">
                {t.items.map((item, iIdx) => (
                  <div key={iIdx} className="flex justify-between items-center">
                    <span className="font-medium text-sm">{item.type}</span>
                    <div className="text-right">
                      <span className="text-sm font-semibold">Rp {(item.subtotal || item.weight * pricePerGram).toLocaleString()}</span>
                      <p className="text-xs text-[var(--text-muted)]">{item.weight.toFixed(1)}g</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <p className="text-sm text-[var(--text-muted)]">Belum ada item yang diambil.</p>
        </div>
      )}

      {/* Total */}
      <div className="card p-6">
        <div className="flex justify-between items-center mb-2 text-sm text-[var(--text-secondary)]">
          <span>Total Berat</span>
          <span className="font-mono">{totalWeight.toFixed(1)} g</span>
        </div>
        <div className="flex justify-between items-center pt-3 border-t border-[var(--border)]">
          <span className="text-lg font-semibold">Total Pembayaran</span>
          <span className="text-2xl font-bold text-[var(--primary)]">
            Rp {totalPrice.toLocaleString('id-ID')}
          </span>
        </div>
      </div>

      <button
        className="btn btn-primary w-full py-4 text-lg"
        onClick={() => alert(`Pembayaran Selesai! Terima kasih telah bersantap di ${config.resto_name || 'Smart Buffet'}.`)}
      >
        Selesaikan Transaksi
      </button>
    </div>
  )
}
