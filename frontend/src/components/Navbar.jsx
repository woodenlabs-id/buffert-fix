'use client'

import { Bell, Search, ChevronDown } from 'lucide-react'

export default function Navbar() {
  return (
    <header
      className="
        h-[var(--navbar-height)] bg-white border-b border-[var(--border)]
        flex items-center justify-between px-6
        sticky top-0 z-30
      "
    >
      {/* Left: spacer for mobile hamburger + breadcrumb area */}
      <div className="flex items-center gap-4">
        <div className="lg:hidden w-8" /> {/* space for hamburger */}
        <div className="hidden md:flex items-center gap-2">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Cari menu, counter, transaksi..."
              className="input pl-9 pr-4 py-2 w-72 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        <button className="btn btn-ghost p-2 relative">
          <Bell size={18} className="text-[var(--text-secondary)]" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--error)] rounded-full" />
        </button>

        <div className="h-6 w-px bg-[var(--border)]" />

        <button className="flex items-center gap-2 btn btn-ghost px-2 py-1.5">
          <div className="w-8 h-8 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-xs font-bold">
            AD
          </div>
          <span className="hidden md:block text-sm font-medium text-[var(--text)]">Admin</span>
          <ChevronDown size={14} className="text-[var(--text-muted)]" />
        </button>
      </div>
    </header>
  )
}
