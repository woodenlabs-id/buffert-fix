import './globals.css'
import { Inter } from 'next/font/google'
import AppShell from '@/components/AppShell'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata = {
  title: 'Smart Buffet Pro — Sistem Prasmanan Pintar',
  description: 'Sistem monitoring otomatis berbasis RFID dan sensor berat untuk restoran prasmanan modern.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className={`${inter.className} ${inter.variable}`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
