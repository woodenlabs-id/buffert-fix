'use client'

import { useState, useEffect } from 'react'
import { Monitor, ExternalLink } from 'lucide-react'

export default function DisplayCountersPage() {
  const [counters, setCounters] = useState([])

  useEffect(() => {
    const fetchCounters = async () => {
      try {
        const res = await fetch('/api/food-counters')
        setCounters(await res.json())
      } catch (err) { console.error(err) }
    }
    fetchCounters()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1>Display Food Counter</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Buka halaman display untuk tablet atau TV di setiap food counter.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {counters.map(counter => (
          <div key={counter.id} className="card p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[var(--info-bg)] flex items-center justify-center">
                <Monitor size={20} className="text-[var(--info)]" />
              </div>
              <div>
                <h3 className="font-semibold">{counter.name}</h3>
                <span className="badge badge-info text-[10px]">{counter.type}</span>
              </div>
            </div>

            <a
              href={`/counter/${counter.id}/display`}
              target="_blank"
              className="btn btn-primary w-full"
            >
              <Monitor size={16} /> Buka Display <ExternalLink size={14} />
            </a>

            <p className="text-[10px] text-[var(--text-muted)] mt-2 text-center font-mono">
              /counter/{counter.id}/display
            </p>
          </div>
        ))}

        {counters.length === 0 && (
          <div className="col-span-full card p-12 text-center">
            <Monitor size={40} className="text-[var(--text-muted)] mx-auto mb-4" />
            <h2 className="text-[var(--text-secondary)]">Belum ada food counter</h2>
            <p className="text-sm text-[var(--text-muted)] mt-1">Daftarkan food counter terlebih dahulu di menu Manajemen Food Counter.</p>
          </div>
        )}
      </div>
    </div>
  )
}
