import type { Metadata } from 'next'
import Link from 'next/link'
import './globals.css'

export const metadata: Metadata = {
  title: 'Эзотерика-исследователь',
  description: 'Исследование эзотерических тем с помощью AI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru">
      <body>
        <nav className="bg-gray-800 text-white p-4">
          <div className="container mx-auto flex gap-6">
            <Link href="/" className="hover:text-gray-300">
              Главная
            </Link>
            <Link href="/history" className="hover:text-gray-300">
              История
            </Link>
            <Link href="/analytics" className="hover:text-gray-300">
              Аналитика
            </Link>
          </div>
        </nav>
        <main className="container mx-auto p-4">
          {children}
        </main>
      </body>
    </html>
  )
}
