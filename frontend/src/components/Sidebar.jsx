'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useState } from 'react'
import {
  LayoutDashboard,
  Monitor,
  Utensils,
  BadgeDollarSign,
  CreditCard,
  Users,
  ShoppingCart,
  Tv,
  TvMinimal,
  BarChart3,
  ShieldAlert,
  Leaf,
  Gauge,
  Settings,
  ChevronLeft,
  Menu,
  X
} from 'lucide-react'

const menuItems = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { type: 'divider', label: 'Manajemen' },
  { label: 'Manajemen Food Counter', href: '/admin', icon: Utensils },
  { label: 'Item Makanan', href: '/admin/foods', icon: Utensils },
  { label: 'Harga Makanan', href: '/admin/pricing', icon: BadgeDollarSign },
  { label: 'Registrasi RFID', href: '/rfid', icon: CreditCard },
  { label: 'Manajemen Pengguna', href: '/admin/users', icon: Users },
  { type: 'divider', label: 'Operasional' },
  { label: 'POS Kasir', href: '/cashier', icon: ShoppingCart },
  { label: 'Display Food Counter', href: '/display/counters', icon: Tv },
  { label: 'Display Kasir', href: '/display/kasir', icon: TvMinimal },
  { type: 'divider', label: 'Analitik' },
  { label: 'Analitik Penjualan', href: '/analytics', icon: BarChart3 },
  { label: 'Deteksi Fraud', href: '/analytics/fraud', icon: ShieldAlert },
  { label: 'Analitik Food Waste', href: '/analytics/waste', icon: Leaf },
  { label: 'Log Kalibrasi', href: '/admin/calibration', icon: Gauge },
  { type: 'divider', label: 'Sistem' },
  { label: 'Pengaturan Sistem', href: '/settings', icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Mobile Hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 btn btn-ghost p-2"
        aria-label="Open menu"
      >
        <Menu size={22} />
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/30 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-screen z-40
          bg-white border-r border-[var(--border)]
          flex flex-col
          transition-all duration-200 ease-in-out
          ${collapsed ? 'w-[var(--sidebar-collapsed)]' : 'w-[var(--sidebar-width)]'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="h-[var(--navbar-height)] flex items-center justify-between px-4 border-b border-[var(--border)]">
          {!collapsed && (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center">
                <Utensils size={16} className="text-white" />
              </div>
              <span className="text-base font-bold text-[var(--text)]">Smart Buffet</span>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center mx-auto">
              <Utensils size={16} className="text-white" />
            </div>
          )}
          {/* Mobile close */}
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden btn btn-ghost p-1.5"
          >
            <X size={18} />
          </button>
          {/* Desktop collapse */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex btn btn-ghost p-1.5"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft size={16} className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-0.5">
          {menuItems.map((item, idx) => {
            if (item.type === 'divider') {
              return (
                <div key={idx} className="pt-4 pb-1.5 px-2">
                  {!collapsed && (
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                      {item.label}
                    </span>
                  )}
                  {collapsed && <div className="border-t border-[var(--border)]" />}
                </div>
              )
            }

            const Icon = item.icon
            const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href))

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`sidebar-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-0' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} className="shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-[var(--border)]">
          {!collapsed ? (
            <div className="flex items-center gap-3 px-2 py-2">
              <div className="w-8 h-8 rounded-full bg-[var(--primary-50)] flex items-center justify-center">
                <Users size={14} className="text-[var(--primary)]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--text)] truncate">Admin</p>
                <p className="text-[10px] text-[var(--text-muted)]">Smart Buffet Pro</p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="w-8 h-8 rounded-full bg-[var(--primary-50)] flex items-center justify-center">
                <Users size={14} className="text-[var(--primary)]" />
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
