'use client'

import { usePathname } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import Navbar from '@/components/Navbar'

// Pages that should NOT have sidebar/navbar (fullscreen pages)
const publicPaths = ['/counter/', '/display/']

export default function AppShell({ children }) {
  const pathname = usePathname()
  const isPublicPage = publicPaths.some(p => pathname?.startsWith(p))

  if (isPublicPage) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Sidebar />
      <div className="lg:ml-[var(--sidebar-width)] transition-all duration-200">
        <Navbar />
        <main className="p-6 max-w-[1400px] mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
