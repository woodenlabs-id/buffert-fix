'use client'

import { useParams } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import useSWR from 'swr'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, Loader2, Utensils, Wifi, Scale, Store } from 'lucide-react'

const fetcher = (url) => fetch(url).then(r => r.json())

/* Animated number that smoothly counts up/down */
function AnimatedNumber({ value, className }) {
  const [display, setDisplay] = useState(value)
  const rafRef = useRef(null)
  const startRef = useRef(display)
  const startTimeRef = useRef(null)

  useEffect(() => {
    startRef.current = display
    startTimeRef.current = null
    const duration = 600

    const animate = (timestamp) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // easeOutCubic
      const current = startRef.current + (value - startRef.current) * eased
      setDisplay(current)
      if (progress < 1) rafRef.current = requestAnimationFrame(animate)
    }

    rafRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(rafRef.current)
  }, [value])

  return <span className={className}>{display.toFixed(1)}</span>
}

export default function FoodCounterDisplay() {
  const { id } = useParams()
  const { data: status, error } = useSWR(`/api/counter/${id}/status`, fetcher, { refreshInterval: 1000 })
  const { data: config } = useSWR('/api/config', fetcher, { refreshInterval: 10000 })

  if (error) return (
    <div className="h-screen flex items-center justify-center text-red-400 text-xl" style={{ background: '#0B1220' }}>
      Error: Food Counter tidak ditemukan.
    </div>
  )
  if (!status) return (
    <div className="h-screen flex items-center justify-center" style={{ background: '#0B1220' }}>
      <Loader2 size={48} className="text-emerald-500 animate-spin" />
    </div>
  )

  const isIdle = status.status === 'IDLE'
  const isActive = status.status === 'ACTIVE'
  const isComplete = status.status === 'COMPLETE'

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden text-white flex flex-col"
      style={{ background: 'linear-gradient(160deg, #0B1220 0%, #0F172A 50%, #0B1220 100%)' }}
    >
      {/* Subtle ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-1/2 -left-1/4 w-[600px] h-[600px] rounded-full opacity-[0.03]"
          style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }} />
        <div className="absolute -bottom-1/3 -right-1/4 w-[500px] h-[500px] rounded-full opacity-[0.03]"
          style={{ background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)' }} />
      </div>

      {/* Header — Logo + Resto Name */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="relative z-50 flex flex-col items-center justify-center pt-8 2xl:pt-12 pb-4 text-center"
      >
        {config?.resto_logo ? (
          <img src={config.resto_logo} alt="Logo" className="h-16 2xl:h-20 w-auto object-contain mb-4 drop-shadow-xl" />
        ) : (
          <div className="w-16 h-16 2xl:w-20 2xl:h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 drop-shadow-xl">
            <Store size={32} className="text-white" />
          </div>
        )}
        <h1 className="text-3xl 2xl:text-4xl font-black tracking-[0.2em] uppercase !text-white drop-shadow-md">
          {config?.resto_name || 'Smart Buffet'}
        </h1>
      </motion.header>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-8">
        <AnimatePresence mode="wait">
          {/* ─── IDLE STATE ─── */}
          {isIdle && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center text-center"
            >
              {/* Pulsing icon */}
              <div className="relative mb-12 2xl:mb-16">
                <div className="absolute inset-0 rounded-full animate-ping opacity-10 bg-emerald-500" style={{ animationDuration: '3s' }} />
                <div className="w-32 h-32 2xl:w-40 2xl:h-40 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur-sm flex items-center justify-center">
                  <Utensils size={56} className="text-emerald-400" />
                </div>
              </div>

              <h2 className="text-5xl 2xl:text-7xl font-black tracking-wider uppercase text-emerald-400 mb-6">
                Siap Melayani
              </h2>
              <p className="text-xl 2xl:text-2xl text-slate-200 max-w-2xl font-light leading-relaxed">
                {status.welcome_message || 'Selamat Datang! Silakan letakkan nampan Anda pada food counter.'}
              </p>

              {/* Status badges */}
              <div className="mt-12 2xl:mt-16 flex items-center gap-4">
                <div className="px-5 py-2.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-sm font-bold tracking-widest uppercase">
                  {status.name || `FOOD COUNTER ${id}`}
                </div>
                <div className="px-5 py-2.5 rounded-full border border-white/20 bg-white/[0.05] text-white text-sm font-medium tracking-wider flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Online
                </div>
              </div>
            </motion.div>
          )}

          {/* ─── ACTIVE STATE ─── */}
          {isActive && (
            <motion.div
              key="active"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.05, opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center text-center w-full max-w-3xl"
            >
              {/* Food icon */}
              <div className="mb-6 2xl:mb-10">
                <div className="w-24 h-24 2xl:w-28 2xl:h-28 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <Utensils size={44} className="text-emerald-400" />
                </div>
              </div>

              <p className="text-base 2xl:text-lg text-emerald-300 uppercase tracking-[0.3em] font-semibold mb-2">
                Berat Diambil
              </p>

              {/* Weight — THE BIGGEST NUMBER */}
              <div className="my-4 2xl:my-6">
                <div className="flex items-baseline justify-center gap-3">
                  <span className="font-black text-white tabular-nums" style={{ fontSize: 'clamp(70px, 12vw, 140px)', lineHeight: 1 }}>
                    {status.info || '0.0'}
                  </span>
                  <span className="text-3xl 2xl:text-4xl text-slate-300 font-light">gram</span>
                </div>
              </div>

              {/* Price indicator */}
              <div className="flex items-center gap-2 mt-2 px-6 py-3 rounded-2xl bg-white/[0.08] border border-white/15">
                <Scale size={18} className="text-slate-300" />
                <span className="text-base 2xl:text-lg text-slate-200">
                  Harga: <span className="text-white font-semibold">Rp {parseFloat(config?.price_per_gram || '100')}/gram</span>
                </span>
              </div>

              {/* Tag ID */}
              <div className="mt-8 2xl:mt-12 px-6 py-3 rounded-xl bg-white/[0.05] border border-white/10">
                <span className="text-sm text-slate-300 font-mono tracking-wider">NAMPAN: <span className="text-white font-bold">{status.tag}</span></span>
              </div>
            </motion.div>
          )}

          {/* ─── COMPLETE STATE ─── */}
          {isComplete && (
            <motion.div
              key="complete"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
                className="w-32 h-32 2xl:w-40 2xl:h-40 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center mb-10 shadow-[0_0_80px_rgba(16,185,129,0.3)]"
              >
                <CheckCircle2 size={64} className="text-white" />
              </motion.div>
              <h2 className="text-5xl 2xl:text-7xl font-black mb-4 text-white">Terima Kasih!</h2>
              <p className="text-xl 2xl:text-2xl text-slate-300 font-light">Transaksi Anda telah dicatat dengan sukses.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="relative z-10 py-5 text-center"
      >
        <p className="text-xs text-slate-400 tracking-widest opacity-80">Smart Buffet by WoodenLabs.ID</p>
      </motion.footer>
    </div>
  )
}
