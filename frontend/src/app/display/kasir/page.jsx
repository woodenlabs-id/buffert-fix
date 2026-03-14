'use client'

import { useState, useEffect, useRef } from 'react'
import useSWR from 'swr'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart, CreditCard, Store, Utensils, Scale, Wifi } from 'lucide-react'

const fetcher = (url) => fetch(url).then(r => r.json())

export default function DisplayKasirPage() {
  const [tagId, setTagId] = useState('')
  const inputRef = useRef(null)

  // Auto-focus the hidden input for RFID scan
  useEffect(() => {
    const focus = () => inputRef.current?.focus()
    focus()
    document.addEventListener('click', focus)
    return () => document.removeEventListener('click', focus)
  }, [])

  const { data: config } = useSWR('/api/config', fetcher, { refreshInterval: 10000 })
  const { data: transactions } = useSWR(
    tagId.length >= 4 ? `/api/transactions?tag=${tagId}` : null,
    fetcher,
    { refreshInterval: 2000 }
  )

  const latestTx = transactions?.[0]
  const items = latestTx?.items || []
  const pricePerGram = parseFloat(config?.price_per_gram || '100')
  const totalPrice = items.reduce((a, c) => a + (c.subtotal || c.weight * pricePerGram), 0)
  const totalWeight = items.reduce((a, c) => a + c.weight, 0)

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && tagId.length >= 4) { /* Tag submitted */ }
  }

  return (
    <div className="fixed inset-0 z-[100] text-white flex flex-col overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #0B1220 0%, #0F172A 50%, #0B1220 100%)' }}
    >
      {/* Hidden input for RFID */}
      <input
        ref={inputRef}
        type="text"
        value={tagId}
        onChange={e => setTagId(e.target.value)}
        onKeyDown={handleKeyDown}
        className="opacity-0 absolute top-0 left-0 w-0 h-0"
        autoFocus
      />

      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-1/3 left-1/4 w-[600px] h-[600px] rounded-full opacity-[0.04]"
          style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }} />
        <div className="absolute -bottom-1/4 -right-1/4 w-[500px] h-[500px] rounded-full opacity-[0.03]"
          style={{ background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)' }} />
      </div>

      {/* ─── HEADER ─── */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-50 flex flex-col items-center justify-center pt-8 pb-6 border-b border-white/5"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          {config?.resto_logo ? (
            <img src={config.resto_logo} alt="Logo" className="h-16 2xl:h-20 w-auto object-contain drop-shadow-lg" />
          ) : (
            <div className="w-16 h-16 2xl:w-20 2xl:h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center drop-shadow-lg">
              <Store size={32} className="text-white border-b-emerald-400" />
            </div>
          )}
          <div>
            <h1 className="text-2xl 2xl:text-3xl font-bold tracking-[0.2em] uppercase !text-white drop-shadow-md">
              {config?.resto_name || 'Smart Buffet'}
            </h1>
            <p className="text-sm 2xl:text-base text-emerald-400 mt-1 tracking-[0.3em] font-medium uppercase">Ringkasan Tagihan</p>
          </div>
        </div>

        {/* Tag ID badge */}
        {tagId && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute right-8 2xl:right-12 top-1/2 -translate-y-1/2 flex items-center gap-3 bg-white/[0.04] border border-white/10 px-5 py-3 rounded-2xl backdrop-blur-md"
          >
            <CreditCard size={20} className="text-emerald-400" />
            <div className="text-right">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest">Nampan</p>
            <p className="text-lg font-mono font-bold text-white tracking-wider">{tagId}</p>
            </div>
          </motion.div>
        )}
      </motion.header>

      {/* ─── MAIN CONTENT ─── */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 2xl:p-10">
        <AnimatePresence mode="wait">
          {items.length > 0 ? (
            <motion.div
              key="receipt"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-4xl space-y-4 2xl:space-y-6"
            >
              {/* Items list */}
              <div className="space-y-2 2xl:space-y-3">
                {items.map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-center justify-between px-6 2xl:px-8 py-5 2xl:py-6 rounded-2xl bg-white/[0.03] border border-white/5 backdrop-blur-sm"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                        <Utensils size={20} className="text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-xl 2xl:text-2xl font-bold text-white">{item.type}</p>
                        <p className="text-sm 2xl:text-base text-slate-500 mt-0.5">
                          {item.weight.toFixed(1)}g × Rp {(item.price_per_gram || pricePerGram).toLocaleString()}/g
                        </p>
                      </div>
                    </div>
                    <span className="text-2xl 2xl:text-3xl font-bold text-emerald-400 tabular-nums">
                      Rp {(item.subtotal || item.weight * pricePerGram).toLocaleString()}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Separator */}
              <div className="border-t border-dashed border-white/10 mx-6" />

              {/* Total */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="px-6 2xl:px-8 py-6 2xl:py-8 rounded-2xl bg-emerald-500/[0.07] border border-emerald-500/15"
              >
                <div className="flex items-center justify-between mb-3 text-slate-300">
                  <span className="text-sm 2xl:text-base uppercase tracking-widest font-medium">Total Berat</span>
                  <span className="text-base 2xl:text-lg font-mono">{totalWeight.toFixed(1)}g</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl 2xl:text-3xl font-bold uppercase tracking-wider text-white">Total Pembayaran</span>
                  <span className="font-black text-emerald-400 tabular-nums" style={{ fontSize: 'clamp(48px, 8vw, 96px)', lineHeight: 1 }}>
                    Rp {totalPrice.toLocaleString()}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          ) : (
            /* Empty / Idle state */
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center"
            >
              <div className="relative mb-10 2xl:mb-14 mx-auto w-fit">
                <div className="absolute inset-0 rounded-full animate-ping opacity-20 bg-emerald-500" style={{ animationDuration: '3s' }} />
                <div className="w-28 h-28 2xl:w-36 2xl:h-36 rounded-full border border-white/20 bg-white/[0.05] flex items-center justify-center">
                  <ShoppingCart size={48} className="text-slate-300" />
                </div>
              </div>
              <p className="font-bold text-slate-300 mb-3" style={{ fontSize: 'clamp(28px, 5vw, 56px)' }}>
                Scan Nampan Anda
              </p>
              <p className="text-base 2xl:text-xl text-slate-400 max-w-lg mx-auto">
                Tempelkan nampan pada reader kasir untuk melihat tagihan Anda.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ─── FOOTER ─── */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="relative z-10 px-8 py-4 border-t border-white/5 flex items-center justify-between"
      >
        <div className="flex items-center gap-3 text-slate-400 text-xs">
          <span className="font-medium text-slate-300 uppercase tracking-wider">Pembayaran:</span>
          <div className="flex gap-1.5">
            {(config?.payment_methods || 'Tunai, QRIS').split(',').map((m, i) => (
              <span key={i} className="px-2.5 py-1 bg-white/[0.08] border border-white/10 rounded-full text-[10px] font-medium text-slate-300">
                {m.trim()}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Online</span>
          </div>
          <span className="tracking-widest opacity-80">Smart Buffet by WoodenLabs.ID</span>
        </div>
      </motion.footer>
    </div>
  )
}
