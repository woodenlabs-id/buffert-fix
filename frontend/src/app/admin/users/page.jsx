'use client'

import { Users, UserPlus, Shield } from 'lucide-react'

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1>Manajemen Pengguna</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Kelola akun pengguna dan hak akses sistem.</p>
      </div>

      {/* Current User */}
      <div className="card p-6 max-w-lg">
        <h2 className="mb-4 flex items-center gap-2">
          <Shield size={18} className="text-[var(--primary)]" />
          Pengguna Aktif
        </h2>
        <div className="flex items-center gap-4 p-4 rounded-lg bg-[var(--bg-input)]">
          <div className="w-12 h-12 rounded-full bg-[var(--primary)] flex items-center justify-center text-white font-bold text-lg">
            AD
          </div>
          <div>
            <p className="font-semibold">Administrator</p>
            <p className="text-xs text-[var(--text-muted)]">Admin · Akses penuh</p>
          </div>
          <span className="badge badge-success ml-auto">Aktif</span>
        </div>
      </div>

      {/* Coming Soon */}
      <div className="card p-12 text-center max-w-lg">
        <Users size={40} className="text-[var(--text-muted)] mx-auto mb-4 opacity-40" />
        <h2 className="text-[var(--text-secondary)]">Multi-User Management</h2>
        <p className="text-sm text-[var(--text-muted)] mt-2">
          Fitur manajemen pengguna multi-akun akan tersedia pada versi berikutnya.
          Saat ini sistem menggunakan akses admin tunggal.
        </p>
      </div>
    </div>
  )
}
